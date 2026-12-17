import { renderGranularCloud } from './core.js';
import { renderDrumVoice } from './drums.js';
import { renderBioacousticObject } from './bioacoustics.js';
import { validatePreset } from './presets.js';

const MIN_SAMPLE_RATE = 8000;
const MAX_SAMPLE_RATE = 192000;
const CEILING = 0.88;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function randomGenerator(seed) {
  let state = (Math.trunc(seed) >>> 0) || 0x6d2b79f5;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

function softClip(value) {
  return clamp(Math.tanh(value * 1.35) * CEILING, -CEILING, CEILING);
}

function harmonicWeight(index, params) {
  let weight = 1 / (index ** (1 + params.harmonicTilt));
  if (params.harmonicProfile === 'Odd' && index % 2 === 0) weight = 0;
  if (params.harmonicProfile === 'Even' && index % 2 === 1) weight = 0;
  if (params.harmonicProfile === 'Bell') weight *= Math.exp(-0.16 * index);
  if (params.harmonicProfile === 'Formant') weight *= Math.exp(-(((index - 5) / 2.7) ** 2));
  return weight;
}

function renderTrackVoice(track, sampleRate, seed, duration) {
  const { params, engine } = track;
  const frames = Math.max(1, Math.round(sampleRate * duration));
  const output = new Float32Array(frames);
  const random = randomGenerator(seed);
  const base = clamp(params.frequency, 25, sampleRate * 0.42);
  const attack = Math.max(0.001, params.attackMs / 1000);
  const decay = Math.max(0.045, Math.min(2.5, params.decay));
  const gain = clamp(params.velocity * track.volume * 0.72, 0, 0.72);
  const partials = Math.max(1, Math.min(32, Math.round(params.harmonics)));
  const noiseState = { low: 0 };
  const filterCoefficient = 1 - Math.exp((-2 * Math.PI * clamp(params.filterCutoff, 100, sampleRate * 0.42)) / sampleRate);
  let filterState = 0;
  const source = engine === 'GRANULAR' ? new Float32Array(Math.max(128, Math.round(sampleRate * 1.2))) : null;
  if (source) {
    for (let index = 0; index < source.length; index += 1) {
      const t = index / sampleRate;
      source[index] = Math.sin(2 * Math.PI * base * t) * 0.3 + (random() * 2 - 1) * 0.7;
    }
    const grains = renderGranularCloud(source, sampleRate, duration, {
      grainMs: params.grainMs, density: params.grainDensity, pitchJitter: params.pitchJitter,
      positionSpread: params.positionSpread, seed,
    });
    output.set(grains.subarray(0, output.length));
  } else {
    for (let index = 0; index < frames; index += 1) {
      const t = index / sampleRate;
      const envelope = t < attack ? t / attack : Math.exp((-5 * (t - attack)) / decay);
      const noise = random() * 2 - 1;
      noiseState.low += (1 - Math.exp((-2 * Math.PI * (180 + params.noiseColor * 14500)) / sampleRate)) * (noise - noiseState.low);
      const coloredNoise = noiseState.low * (1 - params.noiseColor) + (noise - noiseState.low) * params.noiseColor;
      let sample = 0;
      if (engine === 'PULSE') {
        const interval = 1 / clamp(base, 5, 150);
        const phase = t % interval;
        sample = phase < 0.0025 ? coloredNoise * Math.exp(-phase * 1250) : 0;
      } else if (engine === 'NOISE') {
        sample = coloredNoise;
      } else if (engine === 'TONE') {
        sample = Math.sin(2 * Math.PI * base * t);
        for (let harmonic = 2; harmonic <= Math.min(8, partials); harmonic += 1) {
          sample += Math.sin(2 * Math.PI * base * harmonic * t) * harmonicWeight(harmonic, params) * 0.28;
        }
      } else if (engine === 'FM') {
        const modulator = Math.sin(2 * Math.PI * base * params.fmRatio * t);
        sample = Math.sin(2 * Math.PI * base * t + modulator * params.fmIndex) * 0.82;
      } else if (engine === 'ADD') {
        let total = 0; let weightSum = 0;
        for (let harmonic = 1; harmonic <= partials; harmonic += 1) {
          const frequency = params.harmonicProfile === 'Inharmonic' ? base * (harmonic ** 1.035) : base * harmonic;
          if (frequency >= sampleRate * 0.46) break;
          const weight = harmonicWeight(harmonic, params);
          sample += Math.sin(2 * Math.PI * frequency * t) * weight;
          total += Math.abs(weight); weightSum += 1;
        }
        sample *= total > 0 ? 1.7 / total : 0;
      } else if (engine === 'SUB') {
        for (let harmonic = 1; harmonic <= 32; harmonic += 1) {
          const frequency = base * harmonic;
          if (frequency >= params.filterCutoff || frequency >= sampleRate * 0.45) break;
          sample += Math.sin(2 * Math.PI * frequency * t) / harmonic;
        }
        sample *= 0.55;
      }
      filterState += filterCoefficient * (sample - filterState);
      const resonanceLift = 1 + params.filterResonance * 0.12;
      output[index] = softClip(filterState * envelope * gain * resonanceLift);
    }
  }
  if (source) {
    for (let index = 0; index < output.length; index += 1) {
      const t = index / sampleRate;
      const envelope = t < attack ? t / attack : Math.exp((-5 * (t - attack)) / decay);
      output[index] = softClip(output[index] * envelope * gain);
    }
  }
  return output;
}

function addPanned(targetLeft, targetRight, source, offset, pan, level = 1) {
  const leftGain = Math.cos((clamp(pan, -1, 1) + 1) * Math.PI / 4) * level;
  const rightGain = Math.sin((clamp(pan, -1, 1) + 1) * Math.PI / 4) * level;
  for (let index = 0; index < source.length && offset + index < targetLeft.length; index += 1) {
    targetLeft[offset + index] += source[index] * leftGain;
    targetRight[offset + index] += source[index] * rightGain;
  }
}

function finishStereo(left, right) {
  for (let index = 0; index < left.length; index += 1) {
    left[index] = softClip(left[index] * 0.82);
    right[index] = softClip(right[index] * 0.82);
  }
  return { left, right };
}

function renderTrackPatch(track, sampleRate, seed) {
  const stepCount = track.steps.length;
  const stepDuration = 60 / 112 / 4;
  const tail = Math.max(0.25, track.params.decay);
  const length = Math.ceil((stepCount * stepDuration + tail + 0.08) * sampleRate);
  const left = new Float32Array(length); const right = new Float32Array(length);
  let hit = 0;
  for (let step = 0; step < stepCount; step += 1) {
    if (!track.steps[step] || track.muted) continue;
    const voice = renderTrackVoice(track, sampleRate, seed + hit * 7919, tail + 0.08);
    addPanned(left, right, voice, Math.round(step * stepDuration * sampleRate), track.params.pan, 1);
    hit += 1;
  }
  return finishStereo(left, right);
}

function renderKitPatch(kit, sampleRate, seed) {
  const stepCount = kit.slots[0]?.steps.length || 16;
  const stepDuration = 60 / 112 / 4;
  const tail = Math.max(0.3, ...kit.slots.map(slot => slot.parameters.decay));
  const length = Math.ceil((stepCount * stepDuration + tail + 0.1) * sampleRate);
  const left = new Float32Array(length); const right = new Float32Array(length);
  let hit = 0;
  for (const slot of kit.slots) {
    for (let step = 0; step < slot.steps.length; step += 1) {
      if (!slot.steps[step]) continue;
      const voice = renderDrumVoice(slot.voice, { sampleRate, velocity: 0.92, seed: seed + hit * 3571, parameters: slot.parameters });
      addPanned(left, right, voice, Math.round(step * stepDuration * sampleRate), slot.pan, slot.level);
      hit += 1;
    }
  }
  return finishStereo(left, right);
}

export function renderSoundBankPatchOffline(patch, { sampleRate = 44100, seed = 1, bioacousticDuration = 1.6 } = {}) {
  if (!patch || !patch.preset || !['track', 'kit', 'bioacoustic'].includes(patch.kind) || patch.preset.kind !== patch.kind) throw new TypeError('Unsupported sound bank patch kind.');
  const validation = validatePreset(patch.preset);
  if (!validation.valid) throw new TypeError(`Invalid sound bank patch: ${validation.errors.join('; ')}`);
  if (!Number.isInteger(sampleRate) || sampleRate < MIN_SAMPLE_RATE || sampleRate > MAX_SAMPLE_RATE) throw new RangeError(`sampleRate must be from ${MIN_SAMPLE_RATE} to ${MAX_SAMPLE_RATE}.`);
  if (!Number.isSafeInteger(seed)) throw new TypeError('seed must be a safe integer.');
  if (patch.kind === 'track') return { ...renderTrackPatch(patch.preset.payload, sampleRate, seed), sampleRate };
  if (patch.kind === 'kit') return { ...renderKitPatch(patch.preset.payload, sampleRate, seed), sampleRate };
  const mono = renderBioacousticObject(patch.preset.payload.objectId, {
    sampleRate, duration: bioacousticDuration, seed,
    velocity: 0.92, parameters: patch.preset.payload.parameters,
  });
  return { left: mono, right: mono.slice(), sampleRate };
}
