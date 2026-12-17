import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRUM_FAMILIES,
  createDrumEditorState,
  selectDrumVoice,
  selectDrumPreset,
  selectImportedDrumPreset,
  updateDrumParameter,
  resetDrumEditor,
  captureDrumSnapshot,
  restoreDrumSnapshot,
  createEditedDrumPreset,
  suggestDrumDuplicateName,
  DrumPreview,
} from '../src/drum-editor.js';
import { DRUM_FACTORY_PRESETS, DRUM_PARAMETER_RANGES } from '../src/drums.js';

const preset = (id, voice, parameters = {}) => ({
  id, kind: 'drum-piece', schemaVersion: 1, name: id, description: '',
  payload: { voice, parameters, modelVersion: 1 },
});

test('organizes all ten voices into stable musical browser families', () => {
  const all = Object.values(DRUM_FAMILIES).flat();
  assert.equal(new Set(all).size, 10);
  assert.equal(all.length, 10);
});

test('creates isolated default editor state and selects a voice with its own defaults', () => {
  const state = createDrumEditorState('kick');
  assert.equal(state.voice, 'kick');
  assert.equal(state.parameters.pitch, 52);
  const next = selectDrumVoice(state, 'snare');
  assert.equal(next.voice, 'snare');
  assert.equal(next.parameters.pitch, 190);
  assert.notEqual(next.parameters, state.parameters);
});

test('loads factory and local drum-piece presets without mutating the source', () => {
  const factory = DRUM_FACTORY_PRESETS.find(item => item.id === 'kick-sub-bloom');
  const state = selectDrumPreset(createDrumEditorState(), factory);
  assert.equal(state.voice, 'kick');
  assert.equal(state.parameters.pitch, 48);
  const local = selectDrumPreset(state, preset('my-snare', 'snare', { pitch: 222 }));
  assert.equal(local.voice, 'snare');
  assert.equal(local.parameters.pitch, 222);
  assert.equal(factory.parameters.pitch, 48);
});

test('updates only supported voice parameters and clamps to the DSP range', () => {
  const state = createDrumEditorState('kick');
  const next = updateDrumParameter(state, 'pitch', 99999);
  assert.equal(next.parameters.pitch, DRUM_PARAMETER_RANGES.kick.pitch[1]);
  assert.equal(state.parameters.pitch, 52);
  assert.throws(() => updateDrumParameter(state, 'metallicity', 0.5), /unknown|unsupported/i);
  assert.throws(() => updateDrumParameter(state, 'pitch', Number.NaN), /finite|number/i);
});

test('captures and restores exact A/B snapshots without aliasing', () => {
  let state = createDrumEditorState('kick');
  state = updateDrumParameter(state, 'pitch', 44);
  state = captureDrumSnapshot(state, 'A');
  state = updateDrumParameter(state, 'pitch', 72);
  state = captureDrumSnapshot(state, 'B');
  state = updateDrumParameter(state, 'pitch', 90);
  state = restoreDrumSnapshot(state, 'A');
  assert.equal(state.parameters.pitch, 44);
  state = restoreDrumSnapshot(state, 'B');
  assert.equal(state.parameters.pitch, 72);
  assert.throws(() => restoreDrumSnapshot(state, 'C'), /slot/i);
});

test('reset restores DSP defaults and clears the selected preset identity', () => {
  let state = selectDrumPreset(createDrumEditorState('kick'), DRUM_FACTORY_PRESETS[0]);
  state = updateDrumParameter(state, 'pitch', 99);
  state = resetDrumEditor(state);
  assert.equal(state.parameters.pitch, 52);
  assert.equal(state.selectedPresetId, null);
});

test('creates a versioned drum-piece preset from the edited values', () => {
  const state = updateDrumParameter(createDrumEditorState('kick'), 'pitch', 61);
  const saved = createEditedDrumPreset(state, 'Kick handmade');
  assert.equal(saved.kind, 'drum-piece');
  assert.equal(saved.payload.voice, 'kick');
  assert.equal(saved.payload.parameters.pitch, 61);
});

function fakeContext() {
  const calls = [];
  const context = {
    sampleRate: 48000, currentTime: 12, state: 'running', destination: {},
    async resume() { calls.push('resume'); },
    createBuffer(channels, length, sampleRate) {
      calls.push(['buffer', channels, length, sampleRate]);
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    },
    createBufferSource() {
      const source = {
        connect(target) { calls.push(['source-connect', target]); },
        start(at) { calls.push(['start', at]); },
        stop() { calls.push('stop'); source.onended?.(); },
        disconnect() { calls.push('source-disconnect'); },
      };
      return source;
    },
    createGain() {
      return { gain: { value: 1 }, connect(target) { calls.push(['gain-connect', target]); }, disconnect() { calls.push('gain-disconnect'); } };
    },
    async close() { calls.push('close'); this.state = 'closed'; },
  };
  return { context, calls };
}

test('previews through a dedicated context and starts against the audio clock', async () => {
  const { context, calls } = fakeContext();
  const preview = new DrumPreview({ contextFactory: () => context });
  await preview.play('kick', { pitch: 52, decay: 0.05 });
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'start' && call[1] === 12));
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'buffer' && call[3] === 48000));
  assert.equal(preview.isPlaying, true);
  preview.stop();
  assert.equal(preview.isPlaying, false);
  assert.ok(calls.includes('stop'));
  await preview.destroy();
  assert.ok(calls.includes('close'));
});

test('preview cancellation stops and disconnects the active source before another audition', async () => {
  const { context, calls } = fakeContext();
  const preview = new DrumPreview({ contextFactory: () => context });
  await preview.play('kick', { decay: 0.05 });
  await preview.play('snare', { decay: 0.05 });
  assert.equal(calls.filter(call => call === 'stop').length, 1);
  assert.ok(calls.includes('source-disconnect'));
  preview.stop();
  await preview.destroy();
});

test('preview reports unavailable audio context without leaving a playing state', async () => {
  const preview = new DrumPreview({ contextFactory: () => { throw new Error('audio unavailable'); } });
  await assert.rejects(preview.play('kick'), /audio unavailable/);
  assert.equal(preview.isPlaying, false);
});

test('edited drum-piece presets round-trip through the existing local preset store', async () => {
  const { InsectariumStore } = await import('../src/storage.js');
  const store = new InsectariumStore();
  await store.open();
  const edited = updateDrumParameter(createDrumEditorState('snare'), 'pitch', 231);
  const saved = createEditedDrumPreset(edited, 'Copper test');
  await store.savePreset(saved);
  const restored = await store.getPreset(saved.id);
  assert.equal(restored.kind, 'drum-piece');
  assert.equal(restored.payload.voice, 'snare');
  assert.equal(restored.payload.parameters.pitch, 231);
});

test('suggests a distinct copy name when the name field still contains the selected preset name', () => {
  assert.equal(suggestDrumDuplicateName('Copper Room', 'Copper Room'), 'Copper Room copy');
  assert.equal(suggestDrumDuplicateName('', 'Copper Room'), 'Copper Room copy');
  assert.equal(suggestDrumDuplicateName('Copper Room v2', 'Copper Room'), 'Copper Room v2');
});

test('a newer audition supersedes an older preview still waiting for AudioContext resume', async () => {
  const { context, calls } = fakeContext();
  context.state = 'suspended';
  let releaseResume;
  const resumePromise = new Promise(resolve => { releaseResume = () => { context.state = 'running'; resolve(); }; });
  context.resume = () => resumePromise;
  const preview = new DrumPreview({ contextFactory: () => context });
  const first = preview.play('kick', { decay: 0.05 });
  const second = preview.play('snare', { decay: 0.05 });
  releaseResume();
  await Promise.all([first, second]);
  assert.equal(calls.filter(call => Array.isArray(call) && call[0] === 'start').length, 1);
  preview.stop();
  await preview.destroy();
});

test('stop cancels an audition that is still waiting for AudioContext resume', async () => {
  const { context, calls } = fakeContext();
  context.state = 'suspended';
  let releaseResume;
  const resumePromise = new Promise(resolve => { releaseResume = () => { context.state = 'running'; resolve(); }; });
  context.resume = () => resumePromise;
  const preview = new DrumPreview({ contextFactory: () => context });
  const pending = preview.play('kick', { decay: 0.05 });
  preview.stop();
  releaseResume();
  await pending;
  assert.equal(calls.filter(call => Array.isArray(call) && call[0] === 'start').length, 0);
  assert.equal(preview.isPlaying, false);
  await preview.destroy();
});

test('drum editor import accepts only versioned drum-piece presets', () => {
  const state = createDrumEditorState('kick');
  const imported = selectImportedDrumPreset(state, preset('imported-kick', 'kick', { pitch: 68 }));
  assert.equal(imported.parameters.pitch, 68);
  assert.throws(() => selectImportedDrumPreset(state, { kind: 'session', payload: { tracks: [] } }), /drum-piece/i);
});
