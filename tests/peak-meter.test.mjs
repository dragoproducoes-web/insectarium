import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePeak, advancePeakHold, decayPeakHold, linearToDbfs } from '../src/peak-meter.js';

test('peak meter reports stereo sample peak, RMS and overload without calling it true peak', () => {
  const result = analyzePeak([Float32Array.from([0, 0.5, -1, 0]), Float32Array.from([0, 0.25, 0.5, 0])]);
  assert.equal(result.peakDbfs, 0);
  assert.ok(Math.abs(result.rmsDbfs - (-7.09)) < 0.02);
  assert.equal(result.clipped, true);
  assert.equal(linearToDbfs(0), -120);
});

test('peak hold decays in dB per second and never rises without a new peak', () => {
  assert.equal(decayPeakHold(-20, -3, 0.5, 12), -9);
  assert.equal(decayPeakHold(-20, -12, 0.5, 12), -18);
});

test('peak hold retains a new maximum briefly before its dB-per-second decay', () => {
  const fresh = advancePeakHold(-3, -12, 0.016, 0, 12, 0.75);
  assert.deepEqual(fresh, { value: -3, remaining: 0.75 });
  const held = advancePeakHold(-20, fresh.value, 0.5, fresh.remaining, 12, 0.75);
  assert.equal(held.value, -3);
  assert.ok(Math.abs(held.remaining - 0.25) < 1e-9);
  const decayed = advancePeakHold(-20, held.value, 0.5, held.remaining, 12, 0.75);
  assert.equal(decayed.value, -6);
});
