import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSession } from '../src/core.js';
import { getScale, transformSerialRow } from '../src/music-theory.js';

test('one composition-wide tonal scale constrains every sequencer track', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    loopBeats: 7,
    compositionPitch: {
      mode: 'tonal', root: 2, scaleId: 'dorian',
      octaveLow: 2, octaveHigh: 5, method: 'modal',
      collectionId: 'chromatic',
    },
    tracks: [
      { id: 'synth-lane', pitch: { mode: 'atonal', collectionId: 'chromatic' }, steps: [true] },
      { id: 'drum-lane', source: { type: 'drum', voice: 'low-tom' }, steps: [true] },
      { id: 'bio-lane', source: { type: 'bioacoustic', objectId: 'wingbeat-drone' }, steps: [true] },
    ],
  });
  assert.equal(session.compositionPitch.mode, 'tonal');
  assert.equal(session.tracks.length, 3);
  const allowed = new Set(getScale('dorian').intervals.map(interval => (interval + 2) % 12));
  for (const track of session.tracks) {
    assert.equal(track.stepPitches.length, 28);
    assert.ok(track.stepPitches.every(note => Number.isFinite(note) && allowed.has(Math.round(note) % 12)),
      `track ${track.id} contains a note outside D Dorian`);
  }
});

test('legacy per-track theory migrates to the single composition authority', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    tracks: [
      { id: 'first', pitch: { mode: 'tonal', root: 9, scaleId: 'mixolydian', octaveLow: 2, octaveHigh: 4 } },
      { id: 'second', pitch: { mode: 'atonal', collectionId: 'chromatic' } },
    ],
  });
  assert.equal(session.compositionPitch.mode, 'tonal');
  assert.equal(session.compositionPitch.root, 9);
  assert.equal(session.compositionPitch.scaleId, 'mixolydian');
  for (const track of session.tracks) {
    assert.equal(track.pitch.scaleId, 'mixolydian');
    assert.equal(track.pitch.root, 9);
  }
});

test('serial P/I/R/RI forms constrain every composition lane to the selected row order', () => {
  const serialRow = [0, 7, 2, 9, 4, 11, 5, 1, 8, 3, 10, 6];
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    loopBeats: 7,
    compositionPitch: {
      mode: 'atonal', method: 'serial', collectionId: 'chromatic',
      scaleId: 'major', octaveLow: 2, octaveHigh: 5,
      serialRow, serialForm: 'RI', transposition: 3,
    },
    tracks: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
  });
  const ordered = transformSerialRow(serialRow, 'RI', 3);
  for (const track of session.tracks) {
    const firstTwelve = track.stepPitches.slice(0, 12).map(note => Math.round(note) % 12);
    assert.deepEqual([...new Set(firstTwelve)].sort((a,b) => a-b), [...Array(12).keys()]);
    assert.deepEqual(firstTwelve, ordered);
  }
});

test('imported note overrides are replaced by the composition rule instead of bypassing the scale', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    compositionPitch: { mode: 'tonal', root: 0, scaleId: 'major', octaveLow: 3, octaveHigh: 4 },
    tracks: [{ id: 'legacy', stepPitches: [61, 63, 66, 68, 70] }],
  });
  const allowed = new Set(getScale('major').intervals);
  assert.ok(session.tracks[0].stepPitches.every(note => allowed.has(Math.round(note) % 12)));
});
