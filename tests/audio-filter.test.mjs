import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumAudio } from '../src/audio.js';

function parameter(value = 0) {
  return {
    value,
    setValueAtTime(next) { this.value = next; },
    linearRampToValueAtTime(next) { this.value = next; },
    exponentialRampToValueAtTime(next) { this.value = next; },
    setTargetAtTime(next) { this.value = next; },
  };
}

function node(extra = {}) {
  return {
    connections: [],
    connect(destination) { this.connections.push(destination); return destination; },
    disconnect() {},
    ...extra,
  };
}

function fakeContext() {
  const filters = [];
  const ctx = {
    currentTime: 1,
    sampleRate: 44100,
    createGain() { return node({ gain: parameter(1) }); },
    createStereoPanner() { return node({ pan: parameter(0) }); },
    createBiquadFilter() {
      const filter = node({ type: 'lowpass', frequency: parameter(), Q: parameter() });
      filters.push(filter);
      return filter;
    },
    createOscillator() { return node({ type: 'sine', frequency: parameter(), start() {}, stop() {} }); },
  };
  return { ctx, filters };
}

test('common filter is connected in the audio path for TONE voices', async () => {
  const { ctx, filters } = fakeContext();
  const audio = new InsectariumAudio();
  audio.ctx = ctx;
  audio.masterGain = node();
  const track = {
    engine: 'TONE',
    volume: 0.8,
    sourceId: null,
    params: {
      frequency: 440, decay: 0.2, attackMs: 2, velocity: 0.7, pan: 0,
      filterCutoff: 1200, filterResonance: 0.6, harmonics: 1,
      harmonicTilt: 1, harmonicProfile: 'Natural', fmRatio: 1.4, fmIndex: 5,
      noiseColor: 0.5, grainMs: 55, grainDensity: 18, pitchJitter: 0, positionSpread: 1,
    },
  };

  await audio.auditionTrack(track);

  assert.equal(filters.length, 1);
  assert.ok(filters[0].connections.length > 0,
    'the common low-pass filter must not be a disconnected, ineffective control');
  assert.equal(filters[0].frequency.value, 1200);
  assert.ok(Math.abs(filters[0].Q.value - 10.8) < 1e-9);
});
