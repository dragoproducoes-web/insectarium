export const DRUM_VOICES = Object.freeze([
  'kick', 'snare', 'closed-hat', 'open-hat', 'low-tom',
  'high-tom', 'clap', 'rim', 'shaker', 'metal-percussion',
]);

const COMMON_RANGES = Object.freeze({
  pitch: Object.freeze([30, 15000]),
  decay: Object.freeze([0.02, 4]),
  transient: Object.freeze([0, 1]),
  noise: Object.freeze([0, 1]),
  noiseColor: Object.freeze([0, 1]),
  body: Object.freeze([0, 1]),
  tone: Object.freeze([0, 1]),
  saturation: Object.freeze([0, 1]),
  velocityResponse: Object.freeze([0, 2]),
});

const SPECIAL_RANGES = Object.freeze({
  pitchSweep: Object.freeze([0, 48]),
  sweepTime: Object.freeze([0.005, 0.5]),
  modalMix: Object.freeze([0, 1]),
  snap: Object.freeze([0, 1]),
  metallicity: Object.freeze([0, 1]),
  burstCount: Object.freeze([1, 12]),
  burstSpacing: Object.freeze([0.005, 0.1]),
});

const VOICE_RANGE_KEYS = Object.freeze({
  kick: ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'pitchSweep', 'sweepTime'],
  snare: ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'modalMix', 'snap'],
  'closed-hat': ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'metallicity'],
  'open-hat': ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'metallicity'],
  'low-tom': ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'pitchSweep', 'sweepTime', 'modalMix'],
  'high-tom': ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'pitchSweep', 'sweepTime', 'modalMix'],
  clap: ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'burstCount', 'burstSpacing', 'snap'],
  rim: ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'metallicity', 'snap'],
  shaker: ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'burstCount', 'burstSpacing'],
  'metal-percussion': ['pitch', 'decay', 'transient', 'noise', 'noiseColor', 'body', 'tone', 'saturation', 'velocityResponse', 'metallicity', 'modalMix'],
});

export const DRUM_PARAMETER_RANGES = Object.freeze(Object.fromEntries(
  Object.entries(VOICE_RANGE_KEYS).map(([voice, keys]) => [voice, Object.freeze(Object.fromEntries(
    keys.map(key => [key, COMMON_RANGES[key] || SPECIAL_RANGES[key]]),
  ))]),
));

const DEFAULT_PARAMETERS = Object.freeze({
  kick: Object.freeze({ pitch: 52, decay: 0.52, transient: 0.58, noise: 0.2, noiseColor: 0.82, body: 0.94, tone: 0.48, saturation: 0.14, velocityResponse: 0.85, pitchSweep: 30, sweepTime: 0.065 }),
  snare: Object.freeze({ pitch: 190, decay: 0.34, transient: 0.78, noise: 0.88, noiseColor: 0.86, body: 0.54, tone: 0.55, saturation: 0.12, velocityResponse: 0.9, modalMix: 0.38, snap: 0.72 }),
  'closed-hat': Object.freeze({ pitch: 6200, decay: 0.13, transient: 0.36, noise: 0.82, noiseColor: 0.98, body: 0.14, tone: 0.7, saturation: 0.09, velocityResponse: 0.78, metallicity: 0.92, chokeGroup: 'hihat' }),
  'open-hat': Object.freeze({ pitch: 5700, decay: 0.82, transient: 0.3, noise: 0.78, noiseColor: 0.96, body: 0.12, tone: 0.72, saturation: 0.07, velocityResponse: 0.8, metallicity: 0.9, chokeGroup: 'hihat' }),
  'low-tom': Object.freeze({ pitch: 92, decay: 0.56, transient: 0.42, noise: 0.12, noiseColor: 0.68, body: 0.86, tone: 0.58, saturation: 0.1, velocityResponse: 0.88, pitchSweep: 17, sweepTime: 0.11, modalMix: 0.76 }),
  'high-tom': Object.freeze({ pitch: 178, decay: 0.38, transient: 0.48, noise: 0.1, noiseColor: 0.74, body: 0.82, tone: 0.65, saturation: 0.08, velocityResponse: 0.9, pitchSweep: 13, sweepTime: 0.075, modalMix: 0.72 }),
  clap: Object.freeze({ pitch: 1500, decay: 0.38, transient: 0.86, noise: 0.94, noiseColor: 0.9, body: 0.08, tone: 0.62, saturation: 0.1, velocityResponse: 0.82, burstCount: 5, burstSpacing: 0.018, snap: 0.9 }),
  rim: Object.freeze({ pitch: 2450, decay: 0.16, transient: 0.88, noise: 0.35, noiseColor: 0.98, body: 0.32, tone: 0.86, saturation: 0.16, velocityResponse: 0.84, metallicity: 0.76, snap: 0.95 }),
  shaker: Object.freeze({ pitch: 7800, decay: 0.34, transient: 0.44, noise: 0.98, noiseColor: 0.99, body: 0.04, tone: 0.76, saturation: 0.05, velocityResponse: 0.72, burstCount: 8, burstSpacing: 0.027 }),
  'metal-percussion': Object.freeze({ pitch: 1050, decay: 0.94, transient: 0.24, noise: 0.18, noiseColor: 0.94, body: 0.76, tone: 0.72, saturation: 0.1, velocityResponse: 0.9, metallicity: 0.98, modalMix: 0.88 }),
});

const INTEGER_PARAMETERS = new Set(['burstCount']);
const MAX_DURATION_SECONDS = 4;
const MIN_SAMPLE_RATE = 8000;
const MAX_SAMPLE_RATE = 192000;
const OUTPUT_CEILING = 0.88;
const HAT_CHOKE_GROUP = 'hihat';

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}

function createRandom(seed) {
  let state = (Math.trunc(seed) >>> 0) || 0x6d2b79f5;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x100000000;
  };
}

function assertVoice(voice) {
  if (!DRUM_VOICES.includes(voice)) throw new TypeError(`Unsupported drum voice: ${String(voice)}.`);
}

export function normalizeDrumParameters(voice, parameters = {}) {
  assertVoice(voice);
  if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) {
    throw new TypeError('Drum parameters must be an object.');
  }
  const ranges = DRUM_PARAMETER_RANGES[voice];
  const allowed = new Set([...Object.keys(ranges), ...(voice === 'closed-hat' || voice === 'open-hat' ? ['chokeGroup'] : [])]);
  for (const key of Object.keys(parameters)) {
    if (!allowed.has(key)) throw new TypeError(`Unknown parameter for ${voice}: ${key}.`);
  }
  const normalized = { ...DEFAULT_PARAMETERS[voice] };
  for (const [key, value] of Object.entries(parameters)) {
    if (key === 'chokeGroup') {
      if (typeof value !== 'string' || !value.trim() || value.length > 32) {
        throw new TypeError('chokeGroup must be a non-empty string of at most 32 characters.');
      }
      normalized.chokeGroup = value.trim();
      continue;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${key} must be a finite number.`);
    const numeric = value;
    const [minimum, maximum] = ranges[key];
    const clamped = Math.max(minimum, Math.min(maximum, numeric));
    normalized[key] = INTEGER_PARAMETERS.has(key) ? Math.round(clamped) : clamped;
  }
  if (voice === 'closed-hat' || voice === 'open-hat') {
    normalized.chokeGroup = normalized.chokeGroup || HAT_CHOKE_GROUP;
  }
  return normalized;
}

function noiseSample(random, state, color, sampleRate) {
  const white = random() * 2 - 1;
  const cutoff = 280 + (color * 13700);
  const coefficient = 1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate);
  state.low += coefficient * (white - state.low);
  return state.low * (1 - color) + (white - state.low) * color;
}

function envelope(time, decay, exponent = 5) {
  return Math.exp((-exponent * time) / decay);
}

function pitchDrop(pitch, sweep, sweepTime, time) {
  return pitch * (2 ** ((sweep * Math.exp(-time / sweepTime)) / 12));
}

function softClip(value, saturation) {
  const drive = 1 + saturation * 4;
  return Math.max(-OUTPUT_CEILING, Math.min(OUTPUT_CEILING, Math.tanh(value * drive) * OUTPUT_CEILING));
}

function outputGain(velocity, velocityResponse) {
  if (velocity <= 0) return 0;
  return 0.78 * (velocity ** (2 - velocityResponse));
}

function renderKick(output, params, sampleRate, random, gain) {
  let phase = 0;
  let overtonePhase = 0;
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    const frequency = Math.min(sampleRate * 0.42, pitchDrop(params.pitch, params.pitchSweep, params.sweepTime, time));
    phase += (2 * Math.PI * frequency) / sampleRate;
    overtonePhase += (2 * Math.PI * Math.min(sampleRate * 0.42, frequency * (2.01 + params.tone * 0.11))) / sampleRate;
    const body = (Math.sin(phase) + (0.2 + params.tone * 0.16) * Math.sin(overtonePhase)) * params.body;
    const click = noiseSample(random, noiseState, params.noiseColor, sampleRate)
      * params.transient * params.noise * Math.exp(-time / 0.009) * 0.48;
    output[i] = softClip((body * 0.88 + click) * envelope(time, params.decay, 5.3) * gain, params.saturation);
  }
}

function renderSnare(output, params, sampleRate, random, gain) {
  let modeA = 0;
  let modeB = 0;
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    const noise = noiseSample(random, noiseState, params.noiseColor, sampleRate);
    modeA += (2 * Math.PI * params.pitch) / sampleRate;
    modeB += (2 * Math.PI * Math.min(sampleRate * 0.42, params.pitch * (1.57 + params.tone * 0.38))) / sampleRate;
    const tonal = (Math.sin(modeA) * 0.68 + Math.sin(modeB) * 0.32) * params.body * params.modalMix;
    const snap = noise * params.transient * params.snap * Math.exp(-time / 0.007) * 0.74;
    const rattle = noise * params.noise * (0.62 + params.tone * 0.18);
    output[i] = softClip((tonal * 0.6 + rattle + snap) * envelope(time, params.decay, 5.1) * gain, params.saturation);
  }
}

const METAL_RATIOS = Object.freeze([1, 1.342, 1.517, 1.793, 2.021, 2.379, 2.711, 3.117, 3.731]);

function renderHat(output, params, sampleRate, random, gain, isOpen) {
  const phases = new Float64Array(METAL_RATIOS.length);
  const noiseState = { low: 0 };
  const partials = METAL_RATIOS.map((ratio, index) => ({
    ratio: ratio * (1 + params.metallicity * (index % 2 ? 0.013 : -0.008)),
    amplitude: 1 / Math.sqrt(index + 1),
  }));
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    let metallic = 0;
    for (let partial = 0; partial < partials.length; partial += 1) {
      const item = partials[partial];
      const frequency = Math.min(sampleRate * 0.44, params.pitch * item.ratio);
      phases[partial] += (2 * Math.PI * frequency) / sampleRate;
      metallic += Math.sin(phases[partial]) * item.amplitude;
    }
    metallic /= 2.35;
    const noise = noiseSample(random, noiseState, params.noiseColor, sampleRate);
    const hiss = noise * params.noise * (0.58 + params.tone * 0.16);
    const body = metallic * params.metallicity * (0.3 + params.body * 0.2);
    const transient = noise * params.transient * Math.exp(-time / 0.004) * 0.24;
    const curve = isOpen ? 5.5 : 7.5;
    output[i] = softClip((body + hiss + transient) * envelope(time, params.decay, curve) * gain, params.saturation);
  }
}

function renderTom(output, params, sampleRate, random, gain, isHigh) {
  const phases = [0, 0, 0];
  const ratios = isHigh ? [1, 1.51, 2.17] : [1, 1.48, 2.04];
  const amplitudes = [1, 0.28, 0.12];
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    const frequency = Math.min(sampleRate * 0.42, pitchDrop(params.pitch, params.pitchSweep, params.sweepTime, time));
    let modes = 0;
    for (let mode = 0; mode < phases.length; mode += 1) {
      const modeRatio = ratios[mode] * (1 + (params.tone - 0.5) * mode * 0.075);
      phases[mode] += (2 * Math.PI * Math.min(sampleRate * 0.42, frequency * modeRatio)) / sampleRate;
      modes += Math.sin(phases[mode]) * amplitudes[mode];
    }
    const click = noiseSample(random, noiseState, params.noiseColor, sampleRate)
      * params.noise * params.transient * Math.exp(-time / 0.012) * 0.28;
    const modal = modes * params.body * (0.48 + params.modalMix * 0.38);
    output[i] = softClip((modal + click) * envelope(time, params.decay, 5.6) * gain, params.saturation);
  }
}

function createBurstEvents(params, random, isShaker = false) {
  const events = [];
  const count = params.burstCount;
  for (let index = 0; index < count; index += 1) {
    const nominal = index * params.burstSpacing;
    const jitter = isShaker ? (random() - 0.5) * params.burstSpacing * 0.36 : 0;
    events.push({
      time: Math.max(0, nominal + jitter),
      gain: isShaker ? 0.66 + random() * 0.34 : 1 - index * 0.045,
    });
  }
  return events;
}

function renderClap(output, params, sampleRate, random, gain) {
  const events = createBurstEvents(params, random, false);
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    let bursts = 0;
    for (const event of events) {
      const age = time - event.time;
      if (age >= 0 && age < 0.075) bursts += event.gain * Math.exp(-age / (0.014 + params.tone * 0.012));
    }
    const noise = noiseSample(random, noiseState, params.noiseColor, sampleRate);
    const body = Math.sin((2 * Math.PI * params.pitch * time)) * params.body * 0.08;
    const snap = noise * params.transient * params.snap * Math.exp(-time / 0.006) * 0.5;
    output[i] = softClip((noise * params.noise * bursts * 0.23 + body + snap) * envelope(time, params.decay, 4.2) * gain, params.saturation);
  }
}

function renderRim(output, params, sampleRate, random, gain) {
  const ratios = [1, 2.414, 3.732, 5.19];
  const phases = new Float64Array(ratios.length);
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    let modes = 0;
    for (let mode = 0; mode < ratios.length; mode += 1) {
      const spread = 1 + (params.tone - 0.5) * mode * 0.045;
      phases[mode] += (2 * Math.PI * Math.min(sampleRate * 0.44, params.pitch * ratios[mode] * spread)) / sampleRate;
      modes += Math.sin(phases[mode]) / Math.sqrt(mode + 1);
    }
    const noise = noiseSample(random, noiseState, params.noiseColor, sampleRate);
    const click = noise * params.transient * params.snap * Math.exp(-time / 0.0028) * 0.62;
    const metallic = modes * params.metallicity * params.body * 0.16;
    output[i] = softClip((click + metallic + noise * params.noise * 0.12) * envelope(time, params.decay, 9) * gain, params.saturation);
  }
}

function renderShaker(output, params, sampleRate, random, gain) {
  const events = createBurstEvents(params, random, true);
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    let bursts = 0;
    for (const event of events) {
      const age = time - event.time;
      if (age >= 0 && age < 0.045) bursts += event.gain * Math.exp(-age / (0.007 + params.tone * 0.006));
    }
    const pitchColor = Math.max(0, Math.min(1, params.pitch / 12000));
    const noise = noiseSample(random, noiseState, (params.noiseColor * 0.55) + (pitchColor * 0.45), sampleRate);
    const pitchedGrain = Math.sin(2 * Math.PI * params.pitch * time) * params.body * 0.035;
    output[i] = softClip((noise * params.noise * (0.2 + params.transient * 0.16) * bursts + pitchedGrain)
      * envelope(time, params.decay, 3.8) * gain, params.saturation);
  }
}

function renderMetal(output, params, sampleRate, random, gain) {
  const ratios = [1, 1.414, 1.732, 2.236, 2.618, 3.317, 4.123, 5.027];
  const phases = new Float64Array(ratios.length);
  const noiseState = { low: 0 };
  for (let i = 0; i < output.length; i += 1) {
    const time = i / sampleRate;
    let modes = 0;
    for (let mode = 0; mode < ratios.length; mode += 1) {
      const detuned = ratios[mode] * (1 + params.metallicity * (mode % 2 ? 0.006 : -0.004));
      phases[mode] += (2 * Math.PI * Math.min(sampleRate * 0.44, params.pitch * detuned)) / sampleRate;
      const amplitude = 1 / Math.pow(mode + 1, 0.72);
      modes += Math.sin(phases[mode]) * amplitude;
    }
    const beating = 0.76 + 0.24 * Math.sin(2 * Math.PI * (0.7 + params.tone * 2.1) * time);
    const noise = noiseSample(random, noiseState, params.noiseColor, sampleRate) * params.noise * 0.18;
    const transient = noise * params.transient * Math.exp(-time / 0.008) * 0.22;
    output[i] = softClip((modes * params.body * params.modalMix * 0.22 * beating + noise + transient)
      * envelope(time, params.decay, 3.4) * gain, params.saturation);
  }
}

export function renderDrumVoice(voice, {
  sampleRate = 44100,
  velocity = 1,
  seed = 1,
  parameters = {},
} = {}) {
  assertVoice(voice);
  if (!Number.isInteger(sampleRate) || sampleRate < MIN_SAMPLE_RATE || sampleRate > MAX_SAMPLE_RATE) {
    throw new RangeError(`sampleRate must be an integer between ${MIN_SAMPLE_RATE} and ${MAX_SAMPLE_RATE} Hz.`);
  }
  if (!Number.isFinite(velocity) || velocity < 0 || velocity > 1) {
    throw new RangeError('velocity must be a finite number between 0 and 1.');
  }
  if (!Number.isSafeInteger(seed)) throw new TypeError('seed must be a finite safe integer.');

  const params = normalizeDrumParameters(voice, parameters);
  const duration = Math.min(MAX_DURATION_SECONDS, params.decay);
  const frames = Math.max(1, Math.min(MAX_DURATION_SECONDS * sampleRate, Math.ceil(duration * sampleRate)));
  const output = new Float32Array(frames);
  const gain = outputGain(velocity, params.velocityResponse);
  if (gain === 0) return output;

  const random = createRandom(seed);
  switch (voice) {
    case 'kick': renderKick(output, params, sampleRate, random, gain); break;
    case 'snare': renderSnare(output, params, sampleRate, random, gain); break;
    case 'closed-hat': renderHat(output, params, sampleRate, random, gain, false); break;
    case 'open-hat': renderHat(output, params, sampleRate, random, gain, true); break;
    case 'low-tom': renderTom(output, params, sampleRate, random, gain, false); break;
    case 'high-tom': renderTom(output, params, sampleRate, random, gain, true); break;
    case 'clap': renderClap(output, params, sampleRate, random, gain); break;
    case 'rim': renderRim(output, params, sampleRate, random, gain); break;
    case 'shaker': renderShaker(output, params, sampleRate, random, gain); break;
    case 'metal-percussion': renderMetal(output, params, sampleRate, random, gain); break;
    default: assertVoice(voice);
  }
  return output;
}

function factory(id, name, voice, description, parameters) {
  return deepFreeze({ id, name, voice, description, parameters: normalizeDrumParameters(voice, parameters) });
}

export const DRUM_FACTORY_PRESETS = deepFreeze([
  factory('kick-sub-bloom', 'Kick · Sub Bloom', 'kick', 'Subgrave redondo, queda pronunciada de altura e ataque macio.', { pitch: 48, decay: 0.68, pitchSweep: 34, sweepTime: 0.075, transient: 0.34, noise: 0.11, body: 1, saturation: 0.08 }),
  factory('kick-neon-tight', 'Kick · Neon Tight', 'kick', 'Corpo curto, ataque definido e pouca cauda.', { pitch: 63, decay: 0.34, pitchSweep: 25, sweepTime: 0.045, transient: 0.76, noise: 0.28, body: 0.82, tone: 0.68, saturation: 0.18 }),
  factory('kick-cracked-steel', 'Kick · Cracked Steel', 'kick', 'Transiente áspero, massa mista e saturação mais evidente.', { pitch: 57, decay: 0.48, pitchSweep: 41, sweepTime: 0.052, transient: 0.92, noise: 0.54, noiseColor: 0.96, body: 0.7, saturation: 0.42 }),
  factory('snare-dry-cell', 'Snare · Dry Cell', 'snare', 'Ruído seco, snap rápido e ressonância contida.', { pitch: 205, decay: 0.24, transient: 0.82, noise: 0.72, body: 0.35, modalMix: 0.22, snap: 0.94 }),
  factory('snare-copper-room', 'Snare · Copper Room', 'snare', 'Mistura modal/ruído equilibrada, com corpo médio.', { pitch: 178, decay: 0.42, transient: 0.68, noise: 0.86, noiseColor: 0.73, body: 0.72, modalMix: 0.62, snap: 0.65, tone: 0.45 }),
  factory('snare-static-crush', 'Snare · Static Crush', 'snare', 'Ruído brilhante, ataque agressivo e saturação alta.', { pitch: 242, decay: 0.31, transient: 1, noise: 1, noiseColor: 1, body: 0.46, modalMix: 0.3, snap: 1, saturation: 0.48 }),
  factory('hat-carbon-closed', 'Hat · Carbon Closed', 'closed-hat', 'Chimbal fechado escuro, curto e com corpo metálico discreto.', { pitch: 4800, decay: 0.085, noise: 0.62, noiseColor: 0.82, metallicity: 0.78, tone: 0.38, transient: 0.26 }),
  factory('hat-glass-closed', 'Hat · Glass Closed', 'closed-hat', 'Chimbal fechado brilhante, com parciais mais presentes.', { pitch: 7200, decay: 0.12, noise: 0.88, noiseColor: 1, metallicity: 1, body: 0.2, tone: 0.88, transient: 0.46 }),
  factory('hat-grain-closed', 'Hat · Grain Closed', 'closed-hat', 'Massa mais granulada e ataque suave.', { pitch: 5600, decay: 0.17, noise: 1, noiseColor: 0.94, metallicity: 0.58, body: 0.08, tone: 0.58, transient: 0.16 }),
  factory('hat-cobalt-open', 'Hat · Cobalt Open', 'open-hat', 'Cauda aberta longa, metal brilhante e hiss amplo.', { pitch: 6500, decay: 1.05, noise: 0.82, noiseColor: 0.99, metallicity: 0.98, tone: 0.86, transient: 0.32 }),
  factory('hat-mist-open', 'Hat · Mist Open', 'open-hat', 'Cauda mais suave, massa ruidosa e espectro menos agressivo.', { pitch: 5100, decay: 0.72, noise: 0.68, noiseColor: 0.8, metallicity: 0.7, tone: 0.42, transient: 0.18 }),
  factory('hat-orbit-open', 'Hat · Orbit Open', 'open-hat', 'Cauda longa com parciais inarmônicos e brilho metálico.', { pitch: 7900, decay: 0.92, noise: 0.9, noiseColor: 1, metallicity: 1, body: 0.34, tone: 1, transient: 0.52, saturation: 0.2 }),
  factory('tom-low-orbit', 'Low Tom · Orbit', 'low-tom', 'Tom grave com queda de altura suave.', { pitch: 82, decay: 0.65, pitchSweep: 18, sweepTime: 0.13, modalMix: 0.86 }),
  factory('tom-high-orbit', 'High Tom · Orbit', 'high-tom', 'Tom agudo e compacto, com ataque evidente.', { pitch: 208, decay: 0.31, pitchSweep: 22, sweepTime: 0.06, transient: 0.62, modalMix: 0.8 }),
  factory('clap-polyburst', 'Clap · Polyburst', 'clap', 'Cinco rajadas curtas com snap destacado.', { burstCount: 5, burstSpacing: 0.019, decay: 0.38, snap: 0.94, noise: 1, transient: 0.92 }),
  factory('rim-glass-edge', 'Rim · Glass Edge', 'rim', 'Ataque seco e parciais metálicos agudos.', { pitch: 2850, decay: 0.12, metallicity: 0.94, snap: 1, transient: 0.98 }),
  factory('shaker-swarm', 'Shaker · Swarm', 'shaker', 'Oito eventos com microvariação determinística.', { burstCount: 8, burstSpacing: 0.026, decay: 0.36, noise: 1, noiseColor: 1, transient: 0.6 }),
  factory('metal-bell-lattice', 'Metal · Bell Lattice', 'metal-percussion', 'Ressonâncias inarmônicas longas e batimentos lentos.', { pitch: 920, decay: 1.25, metallicity: 1, modalMix: 1, body: 0.94, noise: 0.1 }),
]);
