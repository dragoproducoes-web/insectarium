import test from 'node:test';
import assert from 'node:assert/strict';
import { createDrumPiecePreset, createPreset } from '../src/presets.js';
import {
  DRUM_VOICES,
  DRUM_PARAMETER_RANGES,
  DRUM_FACTORY_PRESETS,
  normalizeDrumParameters,
  renderDrumVoice,
} from '../src/drums.js';

function rms(buffer, start = 0, end = buffer.length) {
  const from = Math.max(0, Math.min(buffer.length, Math.floor(start)));
  const to = Math.max(from, Math.min(buffer.length, Math.floor(end)));
  if (to === from) return 0;
  let sum = 0;
  for (let i = from; i < to; i += 1) sum += buffer[i] * buffer[i];
  return Math.sqrt(sum / (to - from));
}

function windowRms(buffer, sampleRate, startSeconds, endSeconds) {
  return rms(buffer, startSeconds * sampleRate, endSeconds * sampleRate);
}

function zeroCrossings(buffer, start, end) {
  let count = 0;
  for (let i = Math.max(1, start); i < Math.min(buffer.length, end); i += 1) {
    if ((buffer[i - 1] < 0 && buffer[i] >= 0) || (buffer[i - 1] >= 0 && buffer[i] < 0)) count += 1;
  }
  return count;
}

function spectralCentroid(buffer, sampleRate, startSeconds = 0.015, windowSize = 2048) {
  const start = Math.min(buffer.length - windowSize, Math.floor(startSeconds * sampleRate));
  let weighted = 0;
  let total = 0;
  for (let bin = 1; bin < windowSize / 2; bin += 1) {
    let real = 0;
    let imaginary = 0;
    for (let n = 0; n < windowSize; n += 1) {
      const value = buffer[start + n] * (0.5 - 0.5 * Math.cos((2 * Math.PI * n) / (windowSize - 1)));
      const angle = (2 * Math.PI * bin * n) / windowSize;
      real += value * Math.cos(angle);
      imaginary -= value * Math.sin(angle);
    }
    const magnitude = Math.hypot(real, imaginary);
    weighted += (bin * sampleRate / windowSize) * magnitude;
    total += magnitude;
  }
  return total > 0 ? weighted / total : 0;
}

function sameAudio(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

const BASE_OPTIONS = Object.freeze({ sampleRate: 44100, velocity: 0.82, seed: 12345 });

test('declares ten distinct drum and percussion voice families', () => {
  assert.deepEqual(DRUM_VOICES, [
    'kick', 'snare', 'closed-hat', 'open-hat', 'low-tom',
    'high-tom', 'clap', 'rim', 'shaker', 'metal-percussion',
  ]);
});

test('normalizes each voice with only finite values inside its documented ranges', () => {
  for (const voice of DRUM_VOICES) {
    const params = normalizeDrumParameters(voice);
    assert.ok(Object.keys(DRUM_PARAMETER_RANGES[voice]).length > 0);
    for (const [key, [minimum, maximum]] of Object.entries(DRUM_PARAMETER_RANGES[voice])) {
      assert.ok(Number.isFinite(params[key]), `${voice}.${key} should be finite`);
      assert.ok(params[key] >= minimum && params[key] <= maximum, `${voice}.${key} should be in range`);
    }
  }
});

test('rejects an unknown voice and invalid render controls before rendering', () => {
  assert.throws(() => normalizeDrumParameters('bird', {}), /Unsupported drum voice/);
  assert.throws(() => renderDrumVoice('kick', { sampleRate: 7999 }), /sampleRate/);
  assert.throws(() => renderDrumVoice('kick', { sampleRate: 192001 }), /sampleRate/);
  assert.throws(() => renderDrumVoice('kick', { velocity: -0.01 }), /velocity/);
  assert.throws(() => renderDrumVoice('kick', { velocity: 1.01 }), /velocity/);
  assert.throws(() => renderDrumVoice('kick', { seed: Number.NaN }), /seed/);
  assert.throws(() => renderDrumVoice('kick', { parameters: { pitch: Number.POSITIVE_INFINITY } }), /finite/);
});

test('clamps finite parameters to the documented range and rejects unknown parameter names', () => {
  const params = normalizeDrumParameters('kick', { pitch: 99999, decay: -10 });
  assert.equal(params.pitch, DRUM_PARAMETER_RANGES.kick.pitch[1]);
  assert.equal(params.decay, DRUM_PARAMETER_RANGES.kick.decay[0]);
  assert.throws(() => normalizeDrumParameters('kick', { madeUp: 1 }), /Unknown parameter/);
});

test('all voices render finite, bounded mono buffers at the requested duration', () => {
  for (const voice of DRUM_VOICES) {
    const buffer = renderDrumVoice(voice, { ...BASE_OPTIONS, parameters: { decay: 0.24 } });
    assert.ok(buffer instanceof Float32Array);
    assert.equal(buffer.length, Math.ceil(0.24 * BASE_OPTIONS.sampleRate));
    assert.ok(buffer.every(Number.isFinite), `${voice} contains only finite samples`);
    assert.ok(buffer.every(sample => Math.abs(sample) <= 0.941), `${voice} stays below the full-scale ceiling`);
    assert.ok(rms(buffer) > 0.00001, `${voice} is audible at nonzero velocity`);
  }
});

test('a zero-velocity trigger returns a silent buffer with unchanged timing', () => {
  const silent = renderDrumVoice('snare', { sampleRate: 22050, velocity: 0, seed: 7 });
  const audible = renderDrumVoice('snare', { sampleRate: 22050, velocity: 1, seed: 7 });
  assert.equal(silent.length, audible.length);
  assert.equal(rms(silent), 0);
});

test('same voice, parameters and seed produce byte-identical audio', () => {
  const first = renderDrumVoice('shaker', { ...BASE_OPTIONS, seed: 98765 });
  const second = renderDrumVoice('shaker', { ...BASE_OPTIONS, seed: 98765 });
  assert.ok(sameAudio(first, second));
});

test('different seeds change stochastic detail without changing buffer length', () => {
  const first = renderDrumVoice('snare', { ...BASE_OPTIONS, seed: 11 });
  const second = renderDrumVoice('snare', { ...BASE_OPTIONS, seed: 12 });
  assert.equal(first.length, second.length);
  assert.ok(!sameAudio(first, second));
});

test('kick pitch envelope descends from its initial transient into its low body', () => {
  const sr = BASE_OPTIONS.sampleRate;
  const kick = renderDrumVoice('kick', { ...BASE_OPTIONS, parameters: { decay: 0.42, pitchSweep: 36, sweepTime: 0.055 } });
  const early = zeroCrossings(kick, Math.floor(0.005 * sr), Math.floor(0.035 * sr));
  const late = zeroCrossings(kick, Math.floor(0.19 * sr), Math.floor(0.24 * sr));
  assert.ok(early > late * 1.35, `expected early zero crossings ${early} to exceed late ${late}`);
});

test('snare combines a noisy mass with a separate resonant body', () => {
  const noisy = renderDrumVoice('snare', { ...BASE_OPTIONS, seed: 22, parameters: { noise: 1, modalMix: 0.6 } });
  const modal = renderDrumVoice('snare', { ...BASE_OPTIONS, seed: 22, parameters: { noise: 0, transient: 0, modalMix: 1 } });
  assert.ok(spectralCentroid(noisy, BASE_OPTIONS.sampleRate) > spectralCentroid(modal, BASE_OPTIONS.sampleRate) * 1.2);
  assert.ok(rms(modal) > 0.0001, 'modal body remains audible when noise is disabled');
});

test('closed and open hats share a choke group but have clearly different tails', () => {
  const closedParameters = normalizeDrumParameters('closed-hat');
  const openParameters = normalizeDrumParameters('open-hat');
  assert.equal(closedParameters.chokeGroup, openParameters.chokeGroup);
  const closed = renderDrumVoice('closed-hat', { ...BASE_OPTIONS, parameters: { decay: 0.13 } });
  const open = renderDrumVoice('open-hat', { ...BASE_OPTIONS, parameters: { decay: 0.9 } });
  const closedTail = windowRms(closed, BASE_OPTIONS.sampleRate, 0.09, 0.12);
  const openTail = windowRms(open, BASE_OPTIONS.sampleRate, 0.09, 0.12);
  assert.ok(openTail > closedTail * 2, `open tail ${openTail} must exceed closed ${closedTail}`);
});

test('changing an audible parameter changes the rendered object for every voice', () => {
  for (const voice of DRUM_VOICES) {
    const ranges = DRUM_PARAMETER_RANGES[voice];
    const defaults = normalizeDrumParameters(voice);
    const parameter = Object.keys(ranges).find(key => !['decay', 'velocityResponse'].includes(key));
    assert.ok(parameter, `${voice} has an audible parameter`);
    const [minimum, maximum] = ranges[parameter];
    const extreme = defaults[parameter] > (minimum + maximum) / 2 ? minimum : maximum;
    const baseline = renderDrumVoice(voice, { ...BASE_OPTIONS, parameters: defaults });
    const changed = renderDrumVoice(voice, { ...BASE_OPTIONS, parameters: { ...defaults, [parameter]: extreme } });
    assert.ok(!sameAudio(baseline, changed), `${voice}.${parameter} changes its rendered sound`);
  }
});

test('velocity response remains monotonic and cannot exceed the output ceiling', () => {
  const quiet = renderDrumVoice('kick', { ...BASE_OPTIONS, velocity: 0.35 });
  const loud = renderDrumVoice('kick', { ...BASE_OPTIONS, velocity: 1 });
  assert.ok(rms(loud) > rms(quiet));
  assert.ok(Math.max(...loud) <= 0.941);
});

test('22.05, 44.1 and 48 kHz render durations stay within one sample of target', () => {
  const durations = [22050, 44100, 48000].map(sampleRate => {
    const buffer = renderDrumVoice('metal-percussion', { sampleRate, parameters: { decay: 0.37 } });
    return buffer.length / sampleRate;
  });
  for (const duration of durations) assert.ok(Math.abs(duration - 0.37) <= 1 / 22050);
});

test('maximum decay is capped at four seconds and never allocates an oversized buffer', () => {
  const maximum = renderDrumVoice('open-hat', { sampleRate: 192000, parameters: { decay: 4 } });
  assert.equal(maximum.length, 4 * 192000);
  assert.ok(maximum.length <= 768000);
});

test('clap and shaker use controllable burst density', () => {
  const sparseClap = renderDrumVoice('clap', { ...BASE_OPTIONS, parameters: { burstCount: 2 } });
  const denseClap = renderDrumVoice('clap', { ...BASE_OPTIONS, parameters: { burstCount: 8 } });
  const sparseShaker = renderDrumVoice('shaker', { ...BASE_OPTIONS, parameters: { burstCount: 2 } });
  const denseShaker = renderDrumVoice('shaker', { ...BASE_OPTIONS, parameters: { burstCount: 10 } });
  assert.ok(!sameAudio(sparseClap, denseClap));
  assert.ok(!sameAudio(sparseShaker, denseShaker));
});

test('factory presets contain at least three different kicks, snares and hats', () => {
  const count = voice => DRUM_FACTORY_PRESETS.filter(item => item.voice === voice).length;
  assert.ok(count('kick') >= 3);
  assert.ok(count('snare') >= 3);
  assert.ok(count('closed-hat') + count('open-hat') >= 3);
});

test('factory presets have measurable variation in level or spectral centroid', () => {
  for (const voice of ['kick', 'snare', 'closed-hat', 'open-hat']) {
    const presets = DRUM_FACTORY_PRESETS.filter(item => item.voice === voice);
    const signatures = presets.map(preset => {
      const buffer = renderDrumVoice(voice, { ...BASE_OPTIONS, parameters: preset.parameters });
      return [rms(buffer), spectralCentroid(buffer, BASE_OPTIONS.sampleRate)];
    });
    const unique = new Set(signatures.map(([level, centroid]) => `${level.toFixed(5)}:${centroid.toFixed(0)}`));
    assert.ok(unique.size >= Math.min(3, presets.length), `${voice} factory voices must be measurably distinct`);
  }
});

test('createDrumPiecePreset returns a valid versioned preset accepted by createPreset', () => {
  const factory = DRUM_FACTORY_PRESETS.find(item => item.voice === 'kick');
  const preset = createDrumPiecePreset({
    id: 'drum-test-kick', name: 'Kick teste', voice: factory.voice,
    parameters: factory.parameters, description: 'Kick sintetizado para teste',
  });
  const validated = createPreset(preset);
  assert.equal(validated.kind, 'drum-piece');
  assert.equal(validated.payload.voice, 'kick');
  assert.equal(validated.payload.modelVersion, 1);
  assert.ok(validated.payload.parameters.pitch > 0);
});

test('preset factory rejects invalid voice names and normalizes parameter ranges', () => {
  assert.throws(() => createDrumPiecePreset({ name: 'Invalid', voice: 'bird', parameters: {} }), /Unsupported drum voice/);
  const preset = createDrumPiecePreset({ name: 'Clamped', voice: 'kick', parameters: { pitch: 50000 } });
  assert.equal(preset.payload.parameters.pitch, DRUM_PARAMETER_RANGES.kick.pitch[1]);
});


test('every numeric parameter has an audible or temporal effect in its own voice', () => {
  for (const voice of DRUM_VOICES) {
    const defaults = normalizeDrumParameters(voice);
    const ranges = DRUM_PARAMETER_RANGES[voice];
    for (const [key, [minimum, maximum]] of Object.entries(ranges)) {
      const alternate = defaults[key] > (minimum + maximum) / 2 ? minimum : maximum;
      const baseline = renderDrumVoice(voice, { ...BASE_OPTIONS, velocity: 0.73, parameters: defaults });
      const changed = renderDrumVoice(voice, { ...BASE_OPTIONS, velocity: 0.73, parameters: { ...defaults, [key]: alternate } });
      assert.ok(!sameAudio(baseline, changed), `${voice}.${key} must alter its sound or duration`);
    }
  }
});

test('rejects null and numeric strings instead of silently coercing bad preset data', () => {
  assert.throws(() => normalizeDrumParameters('kick', { pitch: null }), /finite number/);
  assert.throws(() => normalizeDrumParameters('kick', { pitch: '440' }), /finite number/);
});

test('every factory descriptor can be converted into the existing versioned drum-piece preset', () => {
  const ids = new Set();
  for (const factory of DRUM_FACTORY_PRESETS) {
    assert.ok(!ids.has(factory.id), `factory id ${factory.id} is unique`);
    ids.add(factory.id);
    const preset = createDrumPiecePreset(factory);
    const validated = createPreset(preset);
    assert.equal(validated.kind, 'drum-piece');
    assert.equal(validated.payload.voice, factory.voice);
    assert.equal(validated.payload.modelVersion, 1);
  }
});
