import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumStore } from '../src/storage.js';

test('storage fallback keeps sessions and recordings available in memory-only contexts', async () => {
  const store = new InsectariumStore();
  await store.open();
  assert.equal(store.storageMode, 'memory');

  const session = { bpm: 123, tracks: [] };
  await store.saveSession(session);
  assert.deepEqual(await store.loadSession(), session);

  const recording = {
    id: 'take-1', name: 'take.wav', blob: new Blob(['wav']),
    duration: 2, sampleRate: 44100, kind: 'take',
  };
  await store.addRecording(recording);
  assert.equal((await store.getRecording('take-1')).name, 'take.wav');
  assert.equal((await store.listRecordings()).length, 1);
  await store.deleteRecording('take-1');
  assert.equal((await store.listRecordings()).length, 0);
});

test('stores, lists, reads and deletes versioned presets in memory fallback', async () => {
  const store = new InsectariumStore();
  await store.open();
  const preset = {
    id: 'preset-1', kind: 'instrument', name: 'Cigarra', schemaVersion: 1,
    createdAt: '2026-12-17T00:00:00.000Z', updatedAt: '2026-12-17T00:00:00.000Z',
    payload: { engine: 'FM', params: { frequency: 880 } },
  };
  await store.savePreset(preset);
  assert.deepEqual(await store.getPreset('preset-1'), preset);
  assert.deepEqual(await store.listPresets(), [preset]);
  await store.deletePreset('preset-1');
  assert.deepEqual(await store.listPresets(), []);
});

test('preset storage isolates caller mutations from the stored copy', async () => {
  const store = new InsectariumStore();
  await store.open();
  const preset = {
    id: 'preset-isolation', kind: 'instrument', name: 'Isolation', schemaVersion: 1,
    createdAt: '2026-12-17T00:00:00.000Z', updatedAt: '2026-12-17T00:00:00.000Z',
    payload: { engine: 'FM', params: { frequency: 880 } },
  };
  await store.savePreset(preset);
  preset.payload.params.frequency = 12000;
  const restored = await store.getPreset('preset-isolation');
  assert.equal(restored.payload.params.frequency, 880);
  restored.payload.params.frequency = 200;
  assert.equal((await store.getPreset('preset-isolation')).payload.params.frequency, 880);
});

test('persists a complete versioned drum kit without leaking caller mutations', async () => {
  const { createDefaultDrumKit } = await import('../src/drum-kit.js');
  const { createDrumKitPreset } = await import('../src/presets.js');
  const store = new InsectariumStore();
  await store.open();
  const kit = createDefaultDrumKit(14);
  kit.slots[0].steps[0] = true;
  kit.slots[3].steps[13] = true;
  const preset = createDrumKitPreset({ id: 'kit-roundtrip', name: 'Ritual', kit });
  await store.savePreset(preset);
  const restored = await store.getPreset('kit-roundtrip');
  assert.equal(restored.kind, 'kit');
  assert.equal(restored.payload.slots[3].steps[13], true);
  restored.payload.slots[0].steps[0] = false;
  assert.equal((await store.getPreset('kit-roundtrip')).payload.slots[0].steps[0], true);
});
