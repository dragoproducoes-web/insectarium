import test from 'node:test';
import assert from 'node:assert/strict';
import { pianoRollEventsAtStep } from '../src/piano-roll-scheduler.js';

test('returns simultaneous note events with independent durations and velocities', () => {
  const events = pianoRollEventsAtStep([
    { id: 'a', midi: 48, start: 0, duration: 4, velocity: 0.4 },
    { id: 'b', midi: 60, start: 0, duration: 2, velocity: 0.9 },
    { id: 'c', midi: 72, start: 1, duration: 1, velocity: 1 },
  ], 0, 16, 120, 0);
  assert.equal(events.length, 2);
  assert.equal(events[0].note.id, 'a');
  assert.equal(events[1].note.id, 'b');
  assert.ok(events[0].durationSeconds > events[1].durationSeconds);
  assert.equal(events[0].note.velocity, 0.4);
  assert.equal(pianoRollEventsAtStep([{ start: 1, duration: 1 }], 0, 16, 120).length, 0);
});

test('note duration uses the existing swing clock and wraps the configured loop grid', () => {
  const straight = pianoRollEventsAtStep([{ start: 15, duration: 2 }], 15, 16, 120, 0)[0];
  const swung = pianoRollEventsAtStep([{ start: 15, duration: 2 }], 15, 16, 120, 40)[0];
  assert.equal(straight.durationSeconds, 0.25);
  assert.ok(Math.abs(swung.durationSeconds - 0.25) < 1e-12);
});

test('odd-length loops restart swing phase at the loop boundary', () => {
  const events = pianoRollEventsAtStep([{ start: 2, duration: 2 }], 2, 3, 120, 40);
  assert.equal(events.length, 1);
  assert.ok(Math.abs(events[0].durationSeconds - 0.35) < 1e-12);
});
