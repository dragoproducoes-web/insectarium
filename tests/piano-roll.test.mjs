import test from 'node:test';
import assert from 'node:assert/strict';
import { createPianoRollNote, normalizePianoRollNotes, isPitchCapableTrack, snapMidiToScale, constrainPianoRollNotesToScale, constrainSessionPianoRollNotesToGlobalPitch, getPianoRollScaleField, pianoRollScalePatch, resolvePianoRollPitch } from '../src/piano-roll.js';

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


test('global scale changes immediately retune every global-following Piano Roll and preserve individual tracks', () => {
  const session = {
    globalPitch: { mode: 'tonal', root: 0, scaleId: 'lydian', method: 'modal', collectionId: 'chromatic' },
    tracks: [
      { pitch: { theorySource: 'global' }, pianoRollSnapToScale: true, pianoRollNotes: [{ id: 'global-f', midi: 65, start: 3, duration: 2, velocity: 0.7 }] },
      { pitch: { theorySource: 'individual', mode: 'tonal', root: 0, scaleId: 'major' }, pianoRollSnapToScale: true, pianoRollNotes: [{ id: 'individual-f', midi: 65, start: 4, duration: 1, velocity: 0.5 }] },
      { pitch: { theorySource: 'global' }, pianoRollSnapToScale: false, pianoRollNotes: [{ id: 'snap-off-f', midi: 65, start: 5, duration: 1, velocity: 0.4 }] },
    ],
    djeridungPitch: { theorySource: 'global' },
    djeridungPianoRollSnapToScale: true,
    djeridungPianoRollNotes: [{ id: 'djeridung-f', midi: 65, start: 6, duration: 3, velocity: 0.8 }],
  };

  constrainSessionPianoRollNotesToGlobalPitch(session, session.globalPitch);

  assert.equal(session.tracks[0].pianoRollNotes[0].midi, 64, 'C Lydian moves F natural to the nearest allowed pitch');
  assert.equal(session.tracks[1].pianoRollNotes[0].midi, 65, 'individual theory must not be overwritten by project theory');
  assert.equal(session.tracks[2].pianoRollNotes[0].midi, 65, 'disabled scale snap must remain untouched');
  assert.equal(session.djeridungPianoRollNotes[0].midi, 64, 'the Djeridung Piano Roll follows global theory by default');
  assert.deepEqual(
    [session.tracks[0].pianoRollNotes[0].id, session.tracks[0].pianoRollNotes[0].start, session.tracks[0].pianoRollNotes[0].duration, session.tracks[0].pianoRollNotes[0].velocity],
    ['global-f', 3, 2, 0.7],
  );
});

test('individual Piano Roll selectors target collectionId in atonal modal mode and scaleId in tonal mode', () => {
  assert.equal(getPianoRollScaleField({ mode: 'tonal', scaleId: 'major' }), 'scaleId');
  assert.equal(getPianoRollScaleField({ mode: 'atonal', method: 'modal', collectionId: 'chromatic' }), 'collectionId');
  assert.deepEqual(
    pianoRollScalePatch({ mode: 'atonal', method: 'modal' }, 'whole-tone'),
    { collectionId: 'whole-tone' },
  );
  assert.deepEqual(
    pianoRollScalePatch({ mode: 'tonal' }, 'lydian'),
    { scaleId: 'lydian' },
  );
});

test('Piano Roll scale edits resolve against the correct individual or project pitch', () => {
  const projectPitch = { mode: 'tonal', root: 0, scaleId: 'lydian' };
  const individual = resolvePianoRollPitch(
    { pitch: { theorySource: 'individual', mode: 'tonal', root: 4, scaleId: 'phrygian' } },
    { scaleId: 'natural-minor' },
    projectPitch,
  );
  const global = resolvePianoRollPitch(
    { pitch: { theorySource: 'global', mode: 'tonal', root: 0, scaleId: 'major' } },
    {},
    projectPitch,
  );
  assert.equal(individual.scaleId, 'natural-minor');
  assert.equal(individual.root, 4);
  assert.equal(global.scaleId, 'lydian');
});

test('E Phrygian removes F sharp from existing notes', () => {
  const [note] = constrainPianoRollNotesToScale(
    [{ id: 'f-sharp', midi: 66, start: 0, duration: 1, velocity: 0.9 }],
    { mode: 'tonal', root: 4, scaleId: 'phrygian' },
  );
  assert.equal(note.midi, 65);
});
