import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultSession,
  normalizeSession,
  stepDurationSeconds,
  renderGranularCloud,
  renderGranularBuffer,
  encodeWav24,
} from '../src/core.js';

test('default session has eight tracks with sixteen boolean steps each', () => {
  const session = createDefaultSession();
  assert.equal(session.tracks.length, 8);
  for (const track of session.tracks) {
    assert.equal(track.steps.length, 16);
    assert.ok(track.steps.every(step => typeof step === 'boolean'));
  }
});

test('session import clamps unsafe values and normalizes unsupported engines', () => {
  const session = normalizeSession({
    bpm: 999,
    swing: -20,
    master: 3,
    tracks: [{ engine: 'ALIEN', frequency: 999999, steps: [true, false] }],
  });
  assert.equal(session.bpm, 240);
  assert.equal(session.swing, 0);
  assert.equal(session.master, 1);
  assert.equal(session.tracks[0].engine, 'PULSE');
  assert.equal(session.tracks[0].params.frequency, 12000);
  assert.deepEqual(session.tracks[0].steps.slice(0, 3), [true, false, false]);
});

test('swing changes the long and short sixteenth notes without changing pair duration', () => {
  const straight = stepDurationSeconds(0, 120, 0);
  const long = stepDurationSeconds(0, 120, 40);
  const short = stepDurationSeconds(1, 120, 40);
  assert.ok(long > straight);
  assert.ok(short < straight);
  assert.ok(Math.abs((long + short) - 2 * straight) < 1e-12);
});

test('granular renderer is deterministic for a seed and returns requested duration', () => {
  const source = Float32Array.from({ length: 4096 }, (_, i) => Math.sin(i * 0.08));
  const options = { grainMs: 42, density: 20, pitchJitter: 3, positionSpread: 0.7, seed: 1234 };
  const first = renderGranularCloud(source, 44100, 0.1, options);
  const second = renderGranularCloud(source, 44100, 0.1, options);
  assert.equal(first.length, 4410);
  assert.deepEqual(first, second);
  assert.ok(first.every(Number.isFinite));
});

test('WAV encoder writes stereo 24-bit PCM with the selected sample rate', async () => {
  const wav = encodeWav24(new Float32Array([0, 0.5]), new Float32Array([0, -0.5]), 48000);
  const bytes = new Uint8Array(await wav.arrayBuffer());
  const view = new DataView(bytes.buffer);
  assert.equal(wav.type, 'audio/wav');
  assert.equal(String.fromCharCode(...bytes.slice(0, 4)), 'RIFF');
  assert.equal(String.fromCharCode(...bytes.slice(8, 12)), 'WAVE');
  assert.equal(view.getUint32(24, true), 48000);
  assert.equal(view.getUint16(34, true), 24);
  assert.equal(view.getUint32(40, true), 12);
  assert.equal(bytes.length, 56);
});


test('granular rendering preserves the imported audio sample rate', () => {
  const source = Float32Array.from({ length: 48000 }, (_, i) => Math.sin(i * 0.02));
  const audioBuffer = { sampleRate: 48000, getChannelData: () => source };
  const rendered = renderGranularBuffer(audioBuffer, 0.1, { grainMs: 40, density: 20, seed: 7 });
  assert.equal(rendered.sampleRate, 48000);
  assert.equal(rendered.samples.length, 4800);
});

test('default voice parameters preserve audible nonzero defaults when track overrides are omitted', () => {
  const session = createDefaultSession();
  for (const track of session.tracks) {
    assert.equal(track.params.velocity, 0.72, `${track.name} must start with audible velocity`);
    assert.equal(track.params.pan, 0, `${track.name} must start centered`);
    assert.equal(track.params.attackMs, 2, `${track.name} must retain the default attack`);
  }
});

test('partial imported tracks inherit default parameters instead of clamping missing values to zero', () => {
  const session = normalizeSession({ tracks: [{ name: 'CUSTOM', engine: 'TONE', steps: [true] }] });
  const track = session.tracks[0];
  assert.equal(track.params.velocity, 0.72);
  assert.equal(track.params.pan, 0);
  assert.equal(track.params.attackMs, 2);
  assert.equal(track.params.frequency, 52, 'the first default voice keeps its track-specific pitch');
});

test('version 1 saved sessions migrate the old missing-parameter minimums to audible defaults', () => {
  const legacy = normalizeSession({
    version: 1,
    tracks: [{
      name: 'RASP', engine: 'PULSE', frequency: 52, decay: 0.18,
      params: {
        frequency: 52, decay: 0.18, attackMs: 0.1, velocity: 0, pan: -1,
        harmonics: 1, harmonicTilt: 0, fmRatio: 0.1, fmIndex: 0,
        filterCutoff: 4200, filterResonance: 0, noiseColor: 0,
        grainMs: 10, grainDensity: 1, pitchJitter: 0, positionSpread: 0,
        harmonicProfile: 'Natural',
      },
      steps: [true],
    }],
  });
  assert.equal(legacy.version, 6);
  assert.equal(legacy.tracks[0].params.velocity, 0.72);
  assert.equal(legacy.tracks[0].params.pan, 0);
  assert.equal(legacy.tracks[0].params.attackMs, 2);
  assert.equal(legacy.tracks[0].params.harmonics, 12);
  assert.equal(legacy.tracks[0].params.positionSpread, 1);
  assert.equal(legacy.tracks[0].params.filterCutoff, 4200, 'explicit track settings must be preserved');
});

test('meter configuration calculates sixteenth-note steps for common and odd signatures', () => {
  const signatures = [[4,4,16],[3,4,12],[5,4,20],[6,8,12],[7,8,14]];
  for (const [beatsPerBar, beatUnit, expected] of signatures) {
    const session = normalizeSession({ beatsPerBar, beatUnit });
    assert.equal(session.stepsPerBar, expected, `${beatsPerBar}/${beatUnit}`);
    assert.equal(session.beatsPerBar, beatsPerBar);
    assert.equal(session.beatUnit, beatUnit);
    assert.ok(session.tracks.every(track => track.steps.length === expected));
  }
});

test('session preserves dynamic track counts from one to thirty-two and caps unsafe imports', () => {
  for (const count of [1, 8, 16, 32]) {
    const tracks = Array.from({length:count},(_,i)=>({id:`custom-${i}`,name:`VOICE ${i+1}`,steps:[true,false]}));
    const session = normalizeSession({version:3,tracks});
    assert.equal(session.tracks.length,count);
    assert.equal(session.tracks[count-1].name,`VOICE ${count}`);
  }
  const tooMany = normalizeSession({version:3,tracks:Array.from({length:40},(_,i)=>({name:`T${i+1}`}))});
  assert.equal(tooMany.tracks.length,32);
});

test('version 2 sessions migrate to version 6 without losing their original tracks or steps', () => {
  const legacy = normalizeSession({version:2,tracks:[{name:'OLD',steps:[true,false,true]}]});
  assert.equal(legacy.version,6);
  assert.equal(legacy.tracks.length,1);
  assert.deepEqual(legacy.tracks[0].steps.slice(0,4),[true,false,true,false]);
  assert.equal(legacy.tracks[0].pitch.mode,'tonal');
  assert.equal(legacy.tracks[0].pitch.scaleId,'major');
});

test('randomized parameter values stay inside the actual control range and use log distribution for frequency', async () => {
  const { randomizeParameterValue } = await import('../src/core.js');
  const values = Array.from({length:100},(_,i)=>randomizeParameterValue('frequency',()=>i/100));
  assert.ok(values.every(value=>value>=30 && value<=12000));
  assert.ok(values[0] < values[99]);
  for (const key of ['decay','velocity','pan','harmonics','filterCutoff','grainDensity']) {
    const value = randomizeParameterValue(key,()=>0.5);
    assert.ok(Number.isFinite(value));
  }
});

test('sequencer step wraps at the configured bar length instead of a fixed sixteen', async () => {
  const { nextStepIndex } = await import('../src/core.js');
  assert.equal(nextStepIndex(12,14),13);
  assert.equal(nextStepIndex(13,14),0);
  assert.equal(nextStepIndex(15,16),0);
});

test('legacy sessions without drumKit migrate to ten silent drum slots', () => {
  const legacy = normalizeSession({ bpm: 96, tracks: [{ name: 'Old voice', steps: [true, false] }] });
  assert.equal(legacy.drumKit.slots.length, 10);
  assert.ok(legacy.drumKit.slots.every(slot => slot.steps.length === legacy.stepsPerBar && slot.steps.every(step => !step)));
  assert.equal(legacy.tracks[0].steps[0], true);
});

test('session meter changes resize all drum patterns without shifting active early steps', () => {
  const session = createDefaultSession();
  session.drumKit.slots[0].steps[0] = true;
  session.drumKit.slots[0].steps[15] = true;
  const resized = normalizeSession({ ...session, beatsPerBar: 3, beatUnit: 4 });
  assert.equal(resized.drumKit.slots[0].steps.length, 12);
  assert.equal(resized.drumKit.slots[0].steps[0], true);
  assert.equal(resized.drumKit.slots[0].steps[11], false);
});

test('session normalization repairs duplicate track IDs so independent channel strips cannot alias', () => {
  const session = createDefaultSession();
  session.tracks[0].id = 'collision';
  session.tracks[1].id = 'collision';
  session.tracks[2].id = 'collision-2';
  const normalized = normalizeSession(session);
  const ids = normalized.tracks.map(track => track.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(normalized.tracks[0].id, 'collision');
  assert.notEqual(normalized.tracks[1].id, 'collision');
  assert.notEqual(normalized.tracks[2].id, normalized.tracks[1].id);
});


test('loopBars controls the total loop independently from the time signature', async () => {
  const { maxLoopBarsForMeter } = await import('../src/core.js');
  assert.equal(maxLoopBarsForMeter(4, 4), 8);
  assert.equal(maxLoopBarsForMeter(16, 2), 1);
  for (const loopBars of [1, 2, 4, 8]) {
    const session = normalizeSession({ beatsPerBar: 4, beatUnit: 4, loopBars });
    assert.equal(session.loopBars, loopBars);
    assert.equal(session.stepsPerLoop, 16 * loopBars);
    assert.equal(session.stepsPerBar, 16 * loopBars);
    assert.ok(session.tracks.every(track => track.steps.length === 16 * loopBars));
    assert.ok(session.drumKit.slots.every(slot => slot.steps.length === 16 * loopBars));
  }
});

test('loop length respects the 128-step ceiling and legacy sessions default to one bar', async () => {
  const { maxLoopBarsForMeter } = await import('../src/core.js');
  const capped = normalizeSession({ beatsPerBar: 16, beatUnit: 2, loopBars: 8 });
  assert.equal(maxLoopBarsForMeter(16, 2), 1);
  assert.equal(capped.loopBars, 1);
  assert.equal(capped.stepsPerLoop, 128);
  const legacy = normalizeSession({ version: 5, beatsPerBar: 4, beatUnit: 4 });
  assert.equal(legacy.loopBars, 1);
  assert.equal(legacy.stepsPerLoop, 16);
});

test('changing loopBars preserves existing track and drum steps while extending the loop', () => {
  const session = createDefaultSession();
  session.tracks[0].steps[0] = true;
  session.tracks[0].steps[15] = true;
  session.drumKit.slots[0].steps[15] = true;
  const expanded = normalizeSession({ ...session, loopBars: 2 });
  assert.equal(expanded.tracks[0].steps.length, 32);
  assert.equal(expanded.tracks[0].steps[0], true);
  assert.equal(expanded.tracks[0].steps[15], true);
  assert.equal(expanded.tracks[0].steps[16], false);
  assert.equal(expanded.drumKit.slots[0].steps[15], true);
  const shortened = normalizeSession({ ...expanded, loopBars: 1 });
  assert.equal(shortened.tracks[0].steps.length, 16);
  assert.equal(shortened.tracks[0].steps[15], true);
});

test('legacy sessions are migrated to one composition-wide pitch collection', () => {
  const legacy = normalizeSession({
    version: 5,
    tracks: [
      { id: 'a', pitch: { mode: 'tonal', root: 0, scaleId: 'major' }, steps: [true, false] },
      { id: 'b', pitch: { mode: 'atonal', collectionId: 'chromatic' }, steps: [false, true] },
    ]
  });
  const allowed = new Set([0, 2, 4, 5, 7, 9, 11]);
  assert.equal(legacy.globalPitch.scaleId, 'major');
  for (const track of legacy.tracks) {
    for (const note of track.stepPitches.filter(Number.isFinite)) assert.ok(allowed.has(note % 12));
  }
  assert.deepEqual(legacy.tracks.map(track => track.steps.map(Boolean).slice(0,2)), [[true,false],[false,true]]);
});


test('granular layer intensity, randomness and harmonic controls persist with safe ranges', () => {
  const session=createDefaultSession();
  const track=session.tracks[0];
  assert.equal(track.params.grainLayerLevel,0.35);
  assert.equal(track.params.grainRandomness,0.8);
  assert.equal(track.params.grainHarmonics,0.15);
  const restored=normalizeSession({tracks:[{id:'grain',params:{grainLayerLevel:3,grainRandomness:-1,grainHarmonics:0.6},steps:[true]}]});
  assert.equal(restored.tracks[0].params.grainLayerLevel,1);
  assert.equal(restored.tracks[0].params.grainRandomness,0);
  assert.equal(restored.tracks[0].params.grainHarmonics,0.6);
});
