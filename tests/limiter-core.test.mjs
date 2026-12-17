import test from 'node:test';
import assert from 'node:assert/strict';
import { LookaheadLimiterCore } from '../src/limiter-core.js';

test('look-ahead limiter delays audio and keeps linked stereo peaks under the ceiling', () => {
  const limiter = new LookaheadLimiterCore(8000, { ceilingDb: -6, lookaheadMs: 2, releaseMs: 500 });
  const left = new Float32Array(24); const right = new Float32Array(24);
  left[2] = 1; right[2] = 0.25;
  const outL = new Float32Array(left.length); const outR = new Float32Array(right.length);
  limiter.processBlock([left, right], [outL, outR]);
  assert.equal(outL[0], 0);
  assert.equal(outL[15], 0);
  assert.ok(Math.abs(outL[18] - 0.501187) < 0.001);
  assert.ok(Math.abs(outR[18] - 0.125297) < 0.001);
});

test('limiter sanitizes non-finite input and resets its delay and gain state', () => {
  const limiter = new LookaheadLimiterCore(48000, { ceilingDb: -1, lookaheadMs: 1, releaseMs: 80 });
  const input = new Float32Array(56); input[0] = NaN; input[1] = Infinity; input[2] = -Infinity; input[3] = 0.5;
  const output = new Float32Array(56);
  limiter.processBlock([input], [output]);
  assert.ok(Array.from(output).every(Number.isFinite));
  assert.ok(Math.abs(output[51] - 0.5) < 1e-6);
  limiter.reset();
  assert.equal(limiter.gain, 1);
  assert.equal(limiter.writeIndex, 0);
});
