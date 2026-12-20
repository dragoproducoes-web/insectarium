import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSession, normalizeSession } from '../src/core.js';

test('legacy sessions keep piano roll disabled and preserve the old step matrix', () => {
  const session = normalizeSession({ version: 5, tracks: [{ id: 'legacy', engine: 'TONE', steps: [true, false, true] }] });
  const track = session.tracks[0];
  assert.equal(track.pianoRollEnabled, false);
  assert.deepEqual(track.pianoRollNotes, []);
  assert.deepEqual(track.steps.slice(0, 4), [true, false, true, false]);
});

test('piano roll note events survive session normalization and use the configured loop length', () => {
  const base = createDefaultSession();
  const session = normalizeSession({
    ...base,
    loopBars: 2,
    tracks: [{ id: 'poly', engine: 'TONE', pianoRollEnabled: true, pianoRollNotes: [
      { id: 'low', midi: 48, start: 0, duration: 8, velocity: 0.5 },
      { id: 'high', midi: 64, start: 2, duration: 3, velocity: 0.9 },
    ] }],
  });
  assert.equal(session.stepsPerLoop, 32);
  assert.equal(session.tracks[0].pianoRollEnabled, true);
  assert.deepEqual(session.tracks[0].pianoRollNotes.map(note => [note.midi, note.start, note.duration]), [[48,0,8],[64,2,3]]);
  assert.equal(session.tracks[0].steps[0], false, 'new piano roll data must not rewrite the legacy matrix');
});

test('individual theory is not overwritten by the project global scale', () => {
  const session = normalizeSession({
    globalPitch: { mode: 'tonal', root: 0, scaleId: 'major', octaveLow: 3, octaveHigh: 5 },
    tracks: [{
      id: 'individual', engine: 'TONE',
      pitch: { mode: 'tonal', root: 2, scaleId: 'natural-minor', octaveLow: 3, octaveHigh: 5, theorySource: 'individual' },
      stepPitches: [62],
    }],
  });
  const track = session.tracks[0];
  assert.equal(track.pitch.theorySource, 'individual');
  assert.equal(track.pitch.root, 2);
  assert.equal(track.pitch.scaleId, 'natural-minor');
  assert.equal(track.stepPitches[0] % 12, 2);
});

test('global theory remains the default for existing tracks', () => {
  const session = normalizeSession({ globalPitch: { mode: 'tonal', root: 7, scaleId: 'major' }, tracks: [{ id: 'global', engine: 'TONE' }] });
  assert.equal(session.tracks[0].pitch.theorySource, 'global');
  assert.ok(session.tracks[0].stepPitches.every(note => note === null || [7,9,11,0,2,4,6].includes(note % 12)));
});

test('dedicated Djeridung piano roll settings and notes survive session round trips', () => {
  const session = normalizeSession({
    djeridungPianoRollEnabled: true,
    djeridungPianoRollSnapToScale: false,
    djeridungPianoRollNotes: [{ id: 'drone-a', midi: 43, start: 3, duration: 12, velocity: 0.65 }],
    djeridungPitch: { mode: 'tonal', root: 2, scaleId: 'natural-minor', theorySource: 'individual' },
  });
  assert.equal(session.djeridungPianoRollEnabled, true);
  assert.equal(session.djeridungPianoRollSnapToScale, false);
  assert.deepEqual(session.djeridungPianoRollNotes.map(note => [note.midi, note.start, note.duration]), [[43,3,12]]);
  assert.equal(session.djeridungPitch.theorySource, 'individual');
  assert.equal(session.djeridungPitch.scaleId, 'natural-minor');
});

test('track piano roll snap defaults on but preserves an explicit chromatic override', () => {
  const session = normalizeSession({ tracks: [
    { id: 'default-snap', engine: 'TONE' },
    { id: 'chromatic', engine: 'TONE', pianoRollSnapToScale: false },
  ] });
  assert.equal(session.tracks[0].pianoRollSnapToScale, true);
  assert.equal(session.tracks[1].pianoRollSnapToScale, false);
});
