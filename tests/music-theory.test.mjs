import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SCALE_CATALOG, generatePitchOffsets, createSerialRow, transformSerialRow,
  normalForm, primeForm, intervalVector, transposePitchClasses, invertPitchClasses,
} from '../src/music-theory.js';

const seeded = (seed = 12345) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
};

test('scale catalogue includes traditional, symmetric, Japanese, Indian and maqam collections', () => {
  const ids = new Set(SCALE_CATALOG.map(scale => scale.id));
  for (const id of ['major','natural-minor','harmonic-minor','melodic-minor','dorian','whole-tone','octatonic-hw','hirajoshi','bhupali','thaat-todi','maqam-rast-24','maqam-bayati-24','slendro-approx','pelog-approx']) {
    assert.ok(ids.has(id), `missing ${id}`);
  }
});

test('tonal pitch generation only emits notes from the selected scale and octave range', () => {
  const notes = generatePitchOffsets({ mode: 'tonal', root: 2, scaleId: 'dorian', octaveLow: 3, octaveHigh: 4 }, 48, seeded());
  assert.equal(notes.length, 48);
  const valid = new Set([0,2,3,5,7,9,10]);
  for (const midi of notes) {
    assert.ok(midi >= 50 && midi <= 71, `out of range ${midi}`);
    assert.ok(valid.has(((midi - 2) % 12 + 12) % 12), `outside D Dorian: ${midi}`);
  }
});

test('24-EDO maqam generation preserves fractional semitone positions', () => {
  const notes = generatePitchOffsets({ mode: 'tonal', root: 2, scaleId: 'maqam-bayati-24', octaveLow: 3, octaveHigh: 4 }, 64, seeded(44));
  assert.ok(notes.some(note => Math.abs(note - Math.round(note)) > 0.001));
});

test('serial row contains every pitch class exactly once', () => {
  const row = createSerialRow(seeded(7));
  assert.equal(row.length, 12);
  assert.deepEqual([...row].sort((a,b)=>a-b), Array.from({length:12},(_,i)=>i));
});

test('serial transformations implement prime, inversion, retrograde and retrograde-inversion', () => {
  const row = [0, 1, 4, 2, 7, 5, 9, 3, 8, 6, 10, 11];
  assert.deepEqual(transformSerialRow(row, 'P', 3), row.map(n => (n + 3) % 12));
  assert.deepEqual(transformSerialRow(row, 'I', 0), row.map(n => (12 - n) % 12));
  assert.deepEqual(transformSerialRow(row, 'R', 0), [...row].reverse());
  assert.deepEqual(transformSerialRow(row, 'RI', 0), [...row].reverse().map(n => (12 - n) % 12));
});

test('pitch-class operations normalize, transpose and invert modulo twelve', () => {
  assert.deepEqual(transposePitchClasses([0, 4, 7], 5), [5, 9, 0]);
  assert.deepEqual(invertPitchClasses([0, 4, 7], 0), [0, 8, 5]);
  assert.deepEqual(normalForm([7, 0, 1, 4]), [0, 1, 4, 7]);
  assert.deepEqual(primeForm([0, 1, 4]), [0, 1, 4]);
  assert.deepEqual(intervalVector([0, 1, 4]), [1, 0, 1, 1, 0, 0]);
});

test('atonal modal pitch generation stays within its selected pitch-class collection', () => {
  const notes = generatePitchOffsets({ mode: 'atonal', method: 'modal', collectionId: 'whole-tone', octaveLow: 2, octaveHigh: 5 }, 50, seeded(90));
  assert.equal(notes.length, 50);
  const valid = new Set([0,2,4,6,8,10]);
  assert.ok(notes.every(note => valid.has(((note % 12) + 12) % 12)));
});

test('fractional MIDI note numbers map to finite microtonal oscillator frequencies', async () => {
  const { midiNoteToFrequency } = await import('../src/music-theory.js');
  const a = midiNoteToFrequency(69);
  const quarter = midiNoteToFrequency(69.5);
  assert.equal(a,440);
  assert.ok(Number.isFinite(quarter) && quarter > 440);
});


test('atonal modal collection is not transposed by the hidden tonal root', async () => {
  const { generatePitchOffsets } = await import('../src/music-theory.js');
  const config = { mode:'atonal', method:'modal', collectionId:'chromatic', octaveLow:3, octaveHigh:3, root:9 };
  const a = generatePitchOffsets({...config,root:0}, 12, () => 0);
  const b = generatePitchOffsets(config, 12, () => 0);
  assert.deepEqual(b,a);
});
