import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { InsectariumStore } from '../src/storage.js';
import { createDefaultSession } from '../src/core.js';
import { SUPPORTED_LANGUAGES, translate } from '../src/i18n.js';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('main transport exposes RESET ALL separately from CLEAR and LOAD', async () => {
  const html = await read('../index.html');
  assert.match(html, /id="resetAllBtn"/);
  assert.match(html, /data-i18n="transport\.resetAll"/);
  assert.match(html, /id="clearSequencerBtn"/);
  assert.match(html, /id="loadBtn"/);
  assert.match(html, /aria-label="Reset all/);
});

test('RESET ALL is guarded, confirmed, and restores the canonical factory session', async () => {
  const app = await read('../src/app.js');
  const core = await read('../src/core.js');
  const start = app.indexOf('async function resetAll()');
  assert.notEqual(start, -1, 'resetAll() must exist');
  const tail = app.slice(start + 10);
  const nextFunction = tail.search(/\n(?:async )?function /);
  const body = app.slice(start, nextFunction < 0 ? app.length : start + 10 + nextFunction);

  assert.match(app, /createDefaultSession/);
  assert.match(body, /isRecording|isMicRecording|pendingMicCapture/);
  assert.match(body, /audio\.recordedFrames\s*>\s*0/);
  assert.match(body, /confirm\(/);
  assert.match(body, /createDefaultSession\(\)/);
  assert.match(body, /audio\.stop\(/);
  assert.match(body, /stopContinuousGranularLayer\(/);
  assert.match(body, /audio\.stopDjeridung\(/);
  assert.match(body, /cancelDrumPreview\(/);
  assert.match(body, /bioacousticPreview\.stop\(/);
  assert.match(body, /liveRandomizers\.clear\(/);
  assert.match(body, /clearTimeout\(saveTimer\)/);
  assert.match(body, /store\.saveSession\(session\)/);
  assert.match(body, /djeridungUI\.reset\(/);
  assert.match(body, /createDrumEditorState\(/);
  assert.match(body, /await refreshDrumBrowser\(\)/);
  assert.match(body, /createBioacousticParameters\(/);
  assert.match(core, /export function createDefaultSession\(/);
  assert.doesNotMatch(body, /deletePreset|deleteSample|deleteRecording|\.clear\(\).*samples/);
});

test('the capture guard and confirmation happen before any destructive reset side effects', async () => {
  const app = await read('../src/app.js');
  const start = app.indexOf('async function resetAll()');
  const tail = app.slice(start + 10);
  const nextFunction = tail.search(/\n(?:async )?function /);
  const body = app.slice(start, nextFunction < 0 ? app.length : start + 10 + nextFunction);
  const guard = body.search(/isRecording|isMicRecording|pendingMicCapture/);
  const confirmation = body.indexOf('confirm(');
  const stop = body.indexOf('audio.stop(');
  assert.ok(guard >= 0 && confirmation > guard && stop > confirmation);
});

test('CLEAR retains its existing narrow step-clearing behavior', async () => {
  const app = await read('../src/app.js');
  const start = app.indexOf('function clearSequencer()');
  const tail = app.slice(start + 10);
  const nextFunction = tail.search(/\n(?:async )?function /);
  const body = app.slice(start, nextFunction < 0 ? app.length : start + 10 + nextFunction);
  assert.notEqual(start, -1);
  assert.match(body, /track\.steps = Array\(session\.stepsPerBar\)\.fill\(false\)/);
  assert.match(body, /track\.stepPitches = Array\(session\.stepsPerBar\)\.fill\(null\)/);
  assert.doesNotMatch(body, /createDefaultSession|session =/);
});

test('RESET ALL is localized and uses a fresh PWA cache version', async () => {
  const i18n = await read('../src/i18n.js');
  const serviceWorker = await read('../sw.js');
  assert.match(i18n, /'transport\.resetAll':/);
  assert.match(i18n, /'transport\.resetAllConfirm':/);
  assert.match(i18n, /'transport\.resetAllBusy':/);
  assert.match(serviceWorker, /insectarium-iphone-v33/);
  for (const language of SUPPORTED_LANGUAGES) {
    assert.notEqual(translate('transport.resetAll', language), 'transport.resetAll', language);
    assert.notEqual(translate('transport.resetAllConfirm', language), 'transport.resetAllConfirm', language);
  }
});

test('saving factory defaults changes only the working session, not the local library stores', async () => {
  const store = new InsectariumStore();
  await store.open();
  const preset = {
    id: 'preserved-preset', kind: 'instrument', name: 'Keep Me', schemaVersion: 1,
    createdAt: '2026-12-20T00:00:00.000Z', updatedAt: '2026-12-20T00:00:00.000Z',
    payload: { engine: 'FM', params: { frequency: 880 } },
  };
  const sample = { id: 'preserved-sample', name: 'field.wav', blob: new Blob(['sample']), sampleRate: 44100, channels: 1, duration: 1 };
  const recording = { id: 'preserved-recording', name: 'take.wav', blob: new Blob(['recording']), duration: 1, sampleRate: 44100, kind: 'take' };
  await store.savePreset(preset);
  await store.saveSample(sample);
  await store.addRecording(recording);
  await store.saveSession({ bpm: 200, tracks: [{ id: 'temporary' }] });

  const presetsBefore = await store.listPresets();
  const samplesBefore = await store.listSamples();
  const recordingsBefore = await store.listRecordings();
  const defaults = createDefaultSession();
  await store.saveSession(defaults);

  assert.deepEqual(await store.loadSession(), defaults);
  assert.deepEqual(await store.listPresets(), presetsBefore);
  assert.deepEqual(await store.listSamples(), samplesBefore);
  assert.deepEqual(await store.listRecordings(), recordingsBefore);
});
