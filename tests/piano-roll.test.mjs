import test from 'node:test';
import assert from 'node:assert/strict';
import { createPianoRollNote, normalizePianoRollNotes, isPitchCapableTrack, snapMidiToScale, constrainPianoRollNotesToScale } from '../src/piano-roll.js';

test('normalizes valid MIDI notes and preserves independent durations and velocities', () => {
  const notes = normalizePianoRollNotes([
    { id: 'a', midi: 60, start: 0, duration: 4, velocity: 0.4 },
    { id: 'b', midi: 64, start: 2, duration: 7, velocity: 1 },
  ], 16);
  assert.deepEqual(notes.map(({ id, midi, start, duration, velocity }) => ({ id, midi, start, duration, velocity })), [
    { id: 'a', midi: 60, start: 0, duration: 4, velocity: 0.4 },
    { id: 'b', midi: 64, start: 2, duration: 7, velocity: 1 },
  ]);
});

test('rejects malformed notes and duplicate IDs without rejecting overlaps', () => {
  const notes = normalizePianoRollNotes([
    { id: 'same', midi: 60, start: 0, duration: 4 },
    { id: 'same', midi: 64, start: 0, duration: 4 },
    { id: 'bad-midi', midi: 128, start: 0, duration: 1 },
    { id: 'bad-start', midi: 60, start: 16, duration: 1 },
    { id: 'bad-duration', midi: 60, start: 0, duration: 17 },
    null,
  ], 16);
  assert.deepEqual(notes.map(note => note.id), ['same']);
});

test('clamps note velocity and MIDI at note creation', () => {
  assert.deepEqual(createPianoRollNote({ id: 'x', midi: 200, start: 0, duration: 1, velocity: 3 }), {
    id: 'x', midi: 127, start: 0, duration: 1, velocity: 1,
  });
});

test('empty and legacy note data normalize to an empty list', () => {
  assert.deepEqual(normalizePianoRollNotes(undefined, 16), []);
  assert.deepEqual(normalizePianoRollNotes('legacy', 16), []);
});

test('only sources with declared pitch capability expose piano roll', () => {
  assert.equal(isPitchCapableTrack({ engine: 'TONE', source: { type: 'synth' } }), true);
  assert.equal(isPitchCapableTrack({ engine: 'NOISE', source: { type: 'synth' } }), false);
  assert.equal(isPitchCapableTrack({ engine: 'TONE', source: { type: 'drum', parameters: {} } }), false);
  assert.equal(isPitchCapableTrack({ engine: 'TONE', source: { type: 'drum', parameters: { pitch: 1 } } }), true);
  assert.equal(isPitchCapableTrack({ source: { type: 'bioacoustic', parameters: { frequency: 440 } } }), true);
});

test('scale snapping follows project root and individual mode without changing existing notes', () => {
  assert.equal(snapMidiToScale(61, { mode: 'tonal', root: 0, scaleId: 'major' }), 60);
  assert.equal(snapMidiToScale(63, { mode: 'tonal', root: 2, scaleId: 'natural-minor' }), 62);
  assert.equal(snapMidiToScale(61, { mode: 'atonal', method: 'serial', collectionId: 'chromatic' }), 61);
});


test('changing the selected scale immediately constrains existing notes without changing event timing', () => {
  const notes = [
    { id: 'lydian-fourth', midi: 65, start: 3, duration: 4, velocity: 0.6 },
    { id: 'phrygian-second', midi: 66, start: 7, duration: 2, velocity: 0.9 },
  ];
  const lydian = constrainPianoRollNotesToScale(notes.slice(0, 1), { mode: 'tonal', root: 0, scaleId: 'lydian' });
  const phrygian = constrainPianoRollNotesToScale(notes.slice(1), { mode: 'tonal', root: 4, scaleId: 'phrygian' });
  assert.notEqual(lydian[0].midi % 12, 5, 'F natural must not remain in C Lydian');
  assert.notEqual(phrygian[0].midi % 12, 6, 'F sharp must not remain in E Phrygian');
  assert.deepEqual(
    [lydian[0].id, lydian[0].start, lydian[0].duration, lydian[0].velocity],
    ['lydian-fourth', 3, 4, 0.6],
  );
  assert.deepEqual(
    [phrygian[0].id, phrygian[0].start, phrygian[0].duration, phrygian[0].velocity],
    ['phrygian-second', 7, 2, 0.9],
  );
});

test('atonal modal collections constrain notes while serial mode remains chromatic', () => {
  const note = [{ id: 'n', midi: 61, start: 0, duration: 1, velocity: 0.8 }];
  const collection = constrainPianoRollNotesToScale(note, { mode: 'atonal', method: 'modal', collectionId: 'major' });
  const serial = constrainPianoRollNotesToScale(note, { mode: 'atonal', method: 'serial', collectionId: 'major' });
  assert.notEqual(collection[0].midi, 61);
  assert.equal(serial[0].midi, 61);
});
