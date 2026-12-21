import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultDrumKit } from '../src/drum-kit.js';
import {
  PRESET_KINDS,
  PRESET_SCHEMA_VERSION,
  clonePreset,
  createPreset,
  findPresetConflict,
  importPreset,
  migratePreset,
  serializePreset,
  upsertPreset,
  validatePreset,
} from '../src/presets.js';

const validInstrument = () => ({
  engine: 'FM',
  params: { frequency: 880, decay: 0.7, fmRatio: 1.5, fmIndex: 8 },
  pitch: { mode: 'atonal', collectionId: 'chromatic' },
});

const validTrack = () => ({
  id: 'track-a', name: 'CIGARRA', engine: 'FM',
  params: validInstrument().params,
  pitch: validInstrument().pitch,
  steps: [true, false, true], stepPitches: [60, null, 67],
  volume: 0.75, muted: false,
});

const validSession = () => ({
  version: 3, bpm: 112, swing: 0, master: 0.8,
  beatsPerBar: 4, beatUnit: 4, stepsPerBar: 16,
  tracks: [validTrack()],
});

test('declares all six versioned preset domains', () => {
  assert.deepEqual(PRESET_KINDS, ['instrument', 'drum-piece', 'kit', 'track', 'session', 'bioacoustic']);
  assert.equal(PRESET_SCHEMA_VERSION, 1);
});

test('creates an isolated instrument preset with normalized metadata', () => {
  const payload = validInstrument();
  const preset = createPreset({ id: 'inst-1', name: 'Cigarra FM', kind: 'instrument', payload });
  assert.equal(preset.schemaVersion, PRESET_SCHEMA_VERSION);
  assert.equal(preset.kind, 'instrument');
  assert.equal(preset.name, 'Cigarra FM');
  assert.equal(preset.payload.engine, 'FM');
  assert.notEqual(preset.payload, payload);
  payload.params.frequency = 100;
  assert.equal(preset.payload.params.frequency, 880);
});

test('rejects unknown kinds, empty names, unsupported engines and out-of-range parameters', () => {
  assert.throws(() => createPreset({ name: 'x', kind: 'mixer', payload: {} }), /kind/i);
  assert.throws(() => createPreset({ name: ' ', kind: 'instrument', payload: validInstrument() }), /name/i);
  assert.throws(() => createPreset({ name: 'Bad engine', kind: 'instrument', payload: { ...validInstrument(), engine: 'ALIEN' } }), /engine/i);
  assert.throws(() => createPreset({ name: 'Bad range', kind: 'instrument', payload: { ...validInstrument(), params: { frequency: 20000 } } }), /frequency/i);
});

test('validates and normalizes complete track and session payloads', () => {
  const track = createPreset({ id: 'track-preset', name: 'Cigarra', kind: 'track', payload: validTrack() });
  assert.equal(track.payload.steps.length, 3);
  assert.equal(track.payload.params.frequency, 880);
  const session = createPreset({ id: 'session-preset', name: 'Ritual', kind: 'session', payload: validSession() });
  assert.equal(session.payload.version, 6);
  assert.equal(session.payload.tracks.length, 1);
  assert.equal(validatePreset(session).valid, true);
});

test('supports drum-piece and kit payloads for the next synthesis stage', () => {
  const piece = createPreset({ name: 'Kick / Felt', kind: 'drum-piece', payload: { voice: 'kick', parameters: { body: 0.8 } } });
  const kit = createPreset({ name: 'BioPunk Kit', kind: 'kit', payload: createDefaultDrumKit(16) });
  assert.equal(piece.kind, 'drum-piece');
  assert.equal(kit.kind, 'kit');
  assert.equal(validatePreset(kit).valid, true);
});

test('exports and imports a preset through a stable JSON round trip', () => {
  const original = createPreset({ id: 'inst-export', name: 'Glass insect', kind: 'instrument', payload: validInstrument() });
  const encoded = serializePreset(original);
  const restored = importPreset(encoded);
  assert.deepEqual(restored, original);
});

test('migrates a raw legacy session to a versioned session preset', () => {
  const migrated = migratePreset(validSession());
  assert.equal(migrated.kind, 'session');
  assert.equal(migrated.schemaVersion, PRESET_SCHEMA_VERSION);
  assert.equal(migrated.payload.version, 6);
  assert.equal(migrated.name, 'Sessão importada');
});

test('migrates version zero preset envelopes and refuses future schemas', () => {
  const legacy = { id: 'old-1', schemaVersion: 0, kind: 'instrument', name: 'Old', payload: validInstrument() };
  assert.equal(migratePreset(legacy).schemaVersion, PRESET_SCHEMA_VERSION);
  assert.throws(() => migratePreset({ ...legacy, schemaVersion: 99 }), /future|unsupported/i);
});

test('clones a preset with a fresh identity and independent nested payload', () => {
  const original = createPreset({ id: 'original', name: 'Original', kind: 'instrument', payload: validInstrument() });
  const copy = clonePreset(original, { id: 'copy-1' });
  assert.notEqual(copy.id, original.id);
  assert.equal(copy.name, 'Original copy');
  copy.payload.params.frequency = 1200;
  assert.equal(original.payload.params.frequency, 880);
});

test('detects duplicate IDs and same-kind names case-insensitively', () => {
  const original = createPreset({ id: 'a', name: 'Dragon Fly', kind: 'kit', payload: createDefaultDrumKit(16) });
  const duplicateId = createPreset({ id: 'a', name: 'Other', kind: 'kit', payload: createDefaultDrumKit(16) });
  const duplicateName = createPreset({ id: 'b', name: 'dragon fly', kind: 'kit', payload: createDefaultDrumKit(16) });
  assert.equal(findPresetConflict([original], duplicateId).id, 'a');
  assert.equal(findPresetConflict([original], duplicateName).id, 'a');
  assert.equal(findPresetConflict([original], createPreset({ id: 'c', name: 'Dragon Fly', kind: 'track', payload: validTrack() })), null);
});

test('requires explicit overwrite and preserves the original identity on replacement', () => {
  const original = createPreset({ id: 'a', name: 'Cigarra', kind: 'instrument', payload: validInstrument() });
  const incoming = createPreset({ id: 'b', name: 'cigarra', kind: 'instrument', payload: { ...validInstrument(), params: { frequency: 1000 } } });
  assert.throws(() => upsertPreset([original], incoming), /conflict|overwrite/i);
  const result = upsertPreset([original], incoming, { overwrite: true });
  assert.equal(result.length, 1);
  assert.equal(result[0].id, 'a');
  assert.equal(result[0].payload.params.frequency, 1000);
});

test('rejects schema versions newer than the runtime instead of silently downgrading them', () => {
  assert.throws(() => createPreset({
    id: 'future', name: 'Future', kind: 'instrument', schemaVersion: 7, payload: validInstrument(),
  }), /future|unsupported|schema/i);
});

test('refuses a corrupted stored collection containing duplicate preset IDs', () => {
  const first = createPreset({ id: 'same', name: 'One', kind: 'kit', payload: createDefaultDrumKit(16) });
  const second = createPreset({ id: 'same', name: 'Two', kind: 'track', payload: validTrack() });
  const incoming = createPreset({ id: 'new', name: 'New', kind: 'kit', payload: createDefaultDrumKit(16) });
  assert.throws(() => upsertPreset([first, second], incoming), /duplicate.*id/i);
});

test('kit preset validates the complete ten-slot kit schema', async () => {
  const kit = createPreset({ name: 'Valid kit', kind: 'kit', payload: createDefaultDrumKit(16) });
  assert.equal(kit.payload.slots.length, 10);
  const invalid = createDefaultDrumKit(16);
  invalid.slots[0].voice = 'snare';
  assert.throws(() => createPreset({ name: 'Invalid kit', kind: 'kit', payload: invalid }), /voice/i);
});


test('creates, validates and round-trips a versioned bioacoustic object preset', async () => {
  const { BIOACOUSTIC_OBJECTS, createBioacousticParameters } = await import('../src/bioacoustics.js');
  const objectId = BIOACOUSTIC_OBJECTS[0].id;
  const preset = createPreset({
    id: 'bioacoustic-cricket', name: 'Chitin Rail', kind: 'bioacoustic',
    payload: { objectId, parameters: createBioacousticParameters(objectId) },
  });
  assert.equal(preset.kind, 'bioacoustic');
  assert.equal(preset.payload.objectId, objectId);
  assert.equal(validatePreset(preset).valid, true);
  assert.deepEqual(importPreset(serializePreset(preset)), preset);
});

test('rejects unknown bioacoustic objects and parameter names in presets', async () => {
  const { createBioacousticParameters } = await import('../src/bioacoustics.js');
  assert.throws(() => createPreset({ name: 'Unknown', kind: 'bioacoustic', payload: { objectId: 'unknown-insect', parameters: {} } }), /object|bioacoustic/i);
  const parameters = createBioacousticParameters('cricket-rail');
  parameters.imaginary = 0.5;
  assert.throws(() => createPreset({ name: 'Invalid', kind: 'bioacoustic', payload: { objectId: 'cricket-rail', parameters } }), /parameter/i);
});
