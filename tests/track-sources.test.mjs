import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSession, createNewTrack } from '../src/core.js';
import { InsectariumAudio } from '../src/audio.js';
import { BIOACOUSTIC_OBJECTS } from '../src/bioacoustics.js';
import { DRUM_VOICES } from '../src/drums.js';

test('legacy tracks default to synth source without losing granular sample references', () => {
  const session = normalizeSession({ version: 4, tracks: [{ id: 'legacy-granular', engine: 'GRANULAR', sourceId: 'sample-1', sourceName: 'Field recording', steps: [true] }] });
  assert.deepEqual(session.tracks[0].source, { type: 'synth', bankId: null });
  assert.equal(session.tracks[0].sourceId, 'sample-1');
  assert.equal(session.tracks[0].sourceName, 'Field recording');
});

test('normalizes drum source voices and constrains parameters using the selected DSP voice schema', () => {
  const session = normalizeSession({ tracks: [{ source: { type: 'drum', voice: 'kick', parameters: { pitch: 99999, decay: 0.3 } }, steps: [true] }] });
  const source = session.tracks[0].source;
  assert.equal(source.type, 'drum');
  assert.equal(source.voice, 'kick');
  assert.ok(DRUM_VOICES.includes(source.voice));
  assert.ok(source.parameters.pitch <= 15000);
  assert.equal(source.parameters.decay, 0.3);
});

test('normalizes bioacoustic sources against the procedural object catalog', () => {
  const session = normalizeSession({ tracks: [{ source: { type: 'bioacoustic', objectId: 'cicada-tymbal', parameters: { frequency: 999999, density: 4 } }, steps: [true] }] });
  const source = session.tracks[0].source;
  assert.equal(source.type, 'bioacoustic');
  assert.ok(BIOACOUSTIC_OBJECTS.some(object => object.id === source.objectId));
  assert.equal(source.parameters.frequency, 12000);
  assert.equal(source.parameters.density, 4);
});

test('invalid source descriptors fall back safely instead of breaking old sessions', () => {
  const session = normalizeSession({ tracks: [{ source: { type: 'unknown', dangerous: true }, steps: [true] }] });
  assert.deepEqual(session.tracks[0].source, { type: 'synth', bankId: null });
});

test('drum and bioacoustic track events use the same track output bus as synth lanes', async () => {
  const audio = new InsectariumAudio();
  const output = { label: 'track-fx-input' };
  audio.ctx = { state: 'running', currentTime: 3 };
  audio.trackStrips.set('drum-lane', { input: output });
  audio.trackStrips.set('bio-lane', { input: output });
  const scheduled = [];
  audio.drumEngine = { schedule: (slot, when, destination) => scheduled.push({ kind: 'drum', slot, when, destination }) };
  audio.bioacousticEngine = { schedule: (voice, when, destination) => scheduled.push({ kind: 'bioacoustic', voice, when, destination }) };
  const base = { params: { velocity: 0.5, pan: -0.25 }, volume: 0.8 };
  await audio.audition({ ...base, id: 'drum-lane', source: { type: 'drum', voice: 'snare', parameters: { decay: 0.2 } } });
  await audio.audition({ ...base, id: 'bio-lane', source: { type: 'bioacoustic', objectId: 'cicada-tymbal', parameters: { frequency: 2100, decay: 0.6 } } });
  assert.deepEqual(scheduled.map(item => item.kind), ['drum', 'bioacoustic']);
  assert.ok(scheduled.every(item => item.destination === output));
  assert.equal(scheduled[0].slot.voice, 'snare');
  assert.equal(scheduled[0].slot.level, 0.4);
  assert.equal(scheduled[1].voice.objectId, 'cicada-tymbal');
  assert.equal(scheduled[1].voice.level, 0.4);
});

test('new tracks start with a normalized synth source', () => {
  assert.deepEqual(createNewTrack(0).source, { type: 'synth', bankId: null });
});
