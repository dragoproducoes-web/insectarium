import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSession, normalizeSession } from '../src/core.js';

test('the default session keeps its loop length as an exact beat count', () => {
  const session = createDefaultSession();
  assert.equal(session.loopBeats, 4);
  assert.equal(session.stepsPerLoop, 16);
  assert.equal(session.stepsPerMeasure, 16);
});

test('an irregular seven-beat loop is independent of a four-beat bar', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    loopBeats: 7,
    tracks: [{ id: 'odd-lane', steps: [true, false, true, false, true] }],
  });
  assert.equal(session.loopBeats, 7);
  assert.equal(session.stepsPerLoop, 28);
  assert.equal(session.stepsPerBar, 28);
  assert.equal(session.loopBars, null);
  assert.equal(session.tracks[0].steps.length, 28);
  assert.deepEqual(session.tracks[0].steps.slice(0, 5), [true, false, true, false, true]);
});

test('a seven-beat loop on an eighth-note beat has fourteen sixteenth-note steps', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 8,
    loopBeats: 7,
  });
  assert.equal(session.loopBeats, 7);
  assert.equal(session.stepsPerMeasure, 8);
  assert.equal(session.stepsPerLoop, 14);
});

test('a bar shortcut translates into an exact beat count but does not control the loop length', () => {
  const session = normalizeSession({
    beatsPerBar: 5,
    beatUnit: 8,
    loopBars: 2,
  });
  assert.equal(session.loopBeats, 10);
  assert.equal(session.stepsPerLoop, 20);
  assert.equal(session.loopBars, 2);
});

test('legacy sessions migrate from their previous bar-count loop length', () => {
  const session = normalizeSession({
    version: 4,
    beatsPerBar: 7,
    beatUnit: 8,
    loopBars: 2,
  });
  assert.equal(session.loopBeats, 14);
  assert.equal(session.stepsPerLoop, 28);
});

test('an exact beat count is clamped to the 128-step engine limit', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 2,
    loopBeats: 99,
  });
  assert.equal(session.loopBeats, 16);
  assert.equal(session.stepsPerLoop, 128);
  assert.ok(session.tracks.every(track => track.steps.length === 128));
});

test('changing the meter preserves the exact beat count while recalculating the grid', () => {
  const source = normalizeSession({ beatsPerBar: 4, beatUnit: 4, loopBeats: 7 });
  const changed = normalizeSession({ ...source, beatsPerBar: 5, beatUnit: 8 });
  assert.equal(changed.loopBeats, 7);
  assert.equal(changed.stepsPerLoop, 14);
  assert.equal(changed.stepsPerMeasure, 10);
});
