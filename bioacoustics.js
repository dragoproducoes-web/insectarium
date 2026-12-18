export const BIOACOUSTIC_OBJECTS = Object.freeze([
  Object.freeze({ id: 'cricket-rail', name: 'Cricket Rail', family: 'STRIDULATION', mechanism: 'Friction between a file and scraper produces a train of short pulses; the body resonance colors the frictional excitation.', note: 'Rasping pulse train · granular friction · resonant body' }),
  Object.freeze({ id: 'katydid-lattice', name: 'Katydid Lattice', family: 'STRIDULATION', mechanism: 'A second stridulatory abstraction: dense pulse packets with a pitched carrier and irregular micro-timing.', note: 'Dense chirp packets · carrier resonance · micro-jitter' }),
  Object.freeze({ id: 'cicada-tymbal', name: 'Cicada Tymbal', family: 'TYMBALATION', mechanism: 'Rapid buckling and release of a specialized membrane creates sharp clicks and a resonant train.', note: 'Buckling clicks · membrane modes · asymmetric release' }),
  Object.freeze({ id: 'wingbeat-drone', name: 'Wingbeat Drone', family: 'FLIGHT TONE', mechanism: 'Periodic wing motion creates an amplitude-modulated aerodynamic tone with harmonics and turbulent noise.', note: 'Periodic wingbeat · harmonic body tone · aerodynamic noise' }),
  Object.freeze({ id: 'swarm-chorus', name: 'Swarm Chorus', family: 'FLIGHT TONE', mechanism: 'Several independent wingbeat oscillators overlap with slight detuning and changing density.', note: 'Detuned oscillators · phase drift · collective density' }),
  Object.freeze({ id: 'substrate-drummer', name: 'Substrate Drummer', family: 'PERCUSSION', mechanism: 'Repeated impacts excite resonant modes of a surface; the substrate determines the ringing and damping.', note: 'Impact train · resonant substrate · damped modes' }),
  Object.freeze({ id: 'click-snap', name: 'Click-Snap', family: 'SNAP MECHANISM', mechanism: 'A rapid snap-through event produces a broadband impulse followed by short inharmonic body resonances.', note: 'Snap-through impulse · inharmonic body · short tail' }),
  Object.freeze({ id: 'tremor-piping', name: 'Tremor Piping', family: 'TREMULATION', mechanism: 'Body vibration is represented as a low-frequency modulated signal with a resonant, substrate-like component.', note: 'Low-frequency tremor · modulation · coupled resonance' }),
  Object.freeze({ id: 'air-jet-whistle', name: 'Air-Jet Whistle', family: 'AIR EXPULSION', mechanism: 'Turbulent airflow excites a narrow cavity resonance, with breath noise and unstable pitch.', note: 'Turbulent jet · cavity whistle · unstable breath' }),
  Object.freeze({ id: 'wing-crepitation', name: 'Wing Crepitation', family: 'CREPITATION', mechanism: 'Irregular wing snaps form clustered broadband transients with brief resonant tails.', note: 'Irregular snap clusters · broadband transient · short resonant tails' }),
]);

const PARAMETER_RANGES = Object.freeze({
  frequency: Object.freeze([40, 12000]),
  rate: Object.freeze([1, 240]),
  density: Object.freeze([1, 24]),
  decay: Object.freeze([0.04, 2.5]),
  resonance: Object.freeze([0.05, 1]),
  roughness: Object.freeze([0, 1]),
  modulation: Object.freeze([0, 1]),
  brightness: Object.freeze([0, 1]),
});

export const BIOACOUSTIC_PARAMETER_RANGES = Object.freeze(Object.fromEntries(
  BIOACOUSTIC_OBJECTS.map(item => [item.id, PARAMETER_RANGES]),
));

const DEFAULTS = Object.freeze({
  'cricket-rail': Object.freeze({ frequency: 4200, rate: 18, density: 9, decay: 0.42, resonance: 0.72, roughness: 0.72, modulation: 0.46, brightness: 0.84 }),
  'katydid-lattice': Object.freeze({ frequency: 6100, rate: 32, density: 17, decay: 0.3, resonance: 0.84, roughness: 0.54, modulation: 0.72, brightness: 0.92 }),
  'cicada-tymbal': Object.freeze({ frequency: 2900, rate: 46, density: 13, decay: 0.8, resonance: 0.91, roughness: 0.3, modulation: 0.88, brightness: 0.78 }),
  'wingbeat-drone': Object.freeze({ frequency: 380, rate: 170, density: 7, decay: 1.4, resonance: 0.56, roughness: 0.28, modulation: 0.68, brightness: 0.42 }),
  'swarm-chorus': Object.freeze({ frequency: 510, rate: 145, density: 18, decay: 1.8, resonance: 0.42, roughness: 0.42, modulation: 0.82, brightness: 0.55 }),
  'substrate-drummer': Object.freeze({ frequency: 185, rate: 12, density: 5, decay: 0.9, resonance: 0.88, roughness: 0.24, modulation: 0.3, brightness: 0.22 }),
  'click-snap': Object.freeze({ frequency: 2400, rate: 7, density: 3, decay: 0.22, resonance: 0.68, roughness: 0.92, modulation: 0.24, brightness: 0.96 }),
  'tremor-piping': Object.freeze({ frequency: 780, rate: 26, density: 6, decay: 1.1, resonance: 0.62, roughness: 0.36, modulation: 0.94, brightness: 0.32 }),
  'air-jet-whistle': Object.freeze({ frequency: 3200, rate: 14, density: 8, decay: 0.72, resonance: 0.96, roughness: 0.64, modulation: 0.52, brightness: 0.88 }),
  'wing-crepitation': Object.freeze({ frequency: 3600, rate: 22, density: 14, decay: 0.18, resonance: 0.48, roughness: 0.96, modulation: 0.76, brightness: 0.98 }),
});

const OBJECT_IDS = new Set(BIOACOUSTIC_OBJECTS.map(item => item.id));
const MIN_SAMPLE_RATE = 8000;
const MAX_SAMPLE_RATE = 192000;
const MAX_DURATION = 4;
const OUTPUT_CEILING = 0.88;

export function createBioacousticParameters(id) {
  assertObjectId(id);
  return { ...DEFAULTS[id] };
}

export function normalizeBioacousticParameters(id, parameters = {}) {
  assertObjectId(id);
  if (!parameters || typeof parameters !== 'object' || Array.isArray(parameters)) throw new TypeError('Bioacoustic parameters must be an object.');
  const normalized = createBioacousticParameters(id);
  for (const [key, value] of Object.entries(parameters)) {
    const range = PARAMETER_RANGES[key];
    if (!range) throw new TypeError(`Unknown parameter: ${key}.`);
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${key} must be a finite number.`);
    normalized[key] = Math.max(range[0], Math.min(range[1], value));
  }
  return normalized;
}

function assertObjectId(id) {
  if (!OBJECT_IDS.has(id)) throw new TypeError(`Unsupported bioacoustic object: ${String(id)}.`);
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

function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
function softClip(value) { return clamp(Math.tanh(value * 1.35) * OUTPUT_CEILING, -OUTPUT_CEILING, OUTPUT_CEILING); }
function expEnv(time, decay, factor = 5) { return Math.exp((-factor * time) / decay); }
function pulse(phase, width) { return phase < width ? 1 : 0; }

function renderObject(id, output, params, sampleRate, random, gain) {
  const phases = new Float64Array(4);
  const noiseState = { low: 0 };
  let lastEvent = -10;
  let cluster = 0;
  const dt = 1 / sampleRate;
  if (id === 'swarm-chorus') {
    for (let voice = 0; voice < 3; voice += 1) phases[voice] = random() * Math.PI * 2;
  }
  const baseHz = Math.min(params.frequency, sampleRate * 0.4);
  const pulseHz = params.rate;
  const width = clamp(0.025 + params.density / 42, 0.04, 0.62);
  const decay = params.decay;
  const resonance = params.resonance;
  const rough = params.roughness;
  const mod = params.modulation;
  const bright = params.brightness;

  for (let i = 0; i < output.length; i += 1) {
    const t = i * dt;
    const n = random() * 2 - 1;
    noiseState.low += (1 - Math.exp((-2 * Math.PI * (180 + bright * 14500)) / sampleRate)) * (n - noiseState.low);
    const coloredNoise = noiseState.low * (1 - bright) + (n - noiseState.low) * bright;
    const flutter = 1 + mod * Math.sin(2 * Math.PI * (pulseHz * 0.173) * t);
    const phase = (t * pulseHz * flutter) % 1;
    let sample = 0;

    switch (id) {
      case 'cricket-rail': { // File/scraper friction in repeated strokes.
        const gate = pulse(phase, width * (0.3 + rough * 0.7));
        const scrape = (coloredNoise * (0.5 + rough) + Math.sin(2 * Math.PI * baseHz * t) * 0.32) * gate;
        const body = Math.sin(2 * Math.PI * baseHz * (0.48 + resonance) * t + Math.sin(t * pulseHz) * mod) * resonance;
        sample = scrape * (0.35 + bright * 0.35) + body * gate * 0.4;
        break;
      }
      case 'katydid-lattice': { // Dense chirp packet with internal pulse train.
        const packet = pulse((t * pulseHz * 0.23) % 1, clamp(0.18 + densityScale(params.density) * 0.72, 0.18, 0.92));
        const micro = pulse((t * (pulseHz * (2 + params.density * 0.5))) % 1, width * 0.42);
        const carrier = Math.sin(2 * Math.PI * baseHz * t + mod * Math.sin(t * pulseHz * 0.5));
        sample = packet * (micro * (coloredNoise * rough + carrier * resonance) + carrier * 0.18) * (0.35 + bright * 0.3);
        break;
      }
      case 'cicada-tymbal': { // Buckling membrane: sharp impulses with resonant decay.
        if (phase < 0.035 + rough * 0.04) cluster = 1;
        const click = cluster * Math.exp(-((phase * pulseHz) * (0.6 + bright * 1.2))) * (0.6 + rough * 0.4) * (0.35 + densityScale(params.density) * 0.65);
        const membrane = Math.sin(2 * Math.PI * baseHz * t) + 0.47 * Math.sin(2 * Math.PI * baseHz * (1.61 + resonance * 0.2) * t);
        if (phase > 0.22) cluster = 0;
        sample = click * (coloredNoise * 0.8 + membrane * resonance) * (0.3 + mod * 0.5);
        break;
      }
      case 'wingbeat-drone': { // Aerodynamic tone with wingbeat AM.
        const wing = 0.52 + 0.48 * Math.sin(2 * Math.PI * pulseHz * t);
        const harmonic = Math.sin(2 * Math.PI * baseHz * t) * (0.62 + resonance * 0.25)
          + Math.sin(2 * Math.PI * baseHz * 2.01 * t) * (0.12 + bright * 0.16 + densityScale(params.density) * 0.1);
        sample = wing * harmonic + coloredNoise * rough * 0.24 * wing + Math.sin(2 * Math.PI * baseHz * (1 + mod * 0.012) * t) * 0.1;
        break;
      }
      case 'swarm-chorus': { // Three asynchronous wingbeat sources.
        let chorus = 0;
        for (let voice = 0; voice < 3; voice += 1) {
          const detune = (voice - 1) * (0.002 + rough * 0.012);
          const wingRate = pulseHz * (0.88 + voice * 0.13 + detune);
          const wing = 0.55 + 0.45 * Math.sin(2 * Math.PI * wingRate * t + phases[voice]);
          chorus += Math.sin(2 * Math.PI * baseHz * (1 + detune * 8) * t + phases[voice]) * wing;
        }
        const swell = 0.72 + 0.28 * Math.sin(2 * Math.PI * (0.12 + mod * 0.7) * t);
        sample = chorus * swell * (0.12 + densityScale(params.density) * 0.1 + resonance * 0.12) + coloredNoise * rough * 0.16;
        break;
      }
      case 'substrate-drummer': { // Impact excites a damped substrate mode.
        const interval = 1 / pulseHz;
        const jittered = t - lastEvent;
        if (phase < 0.012 + rough * 0.025 && jittered > interval * 0.55) lastEvent = t + (random() - 0.5) * interval * rough * 0.22;
        const since = Math.max(0, t - lastEvent);
        const impact = since < decay * 0.65 ? Math.exp(-since * (5 + (1 - resonance) * 10) / decay) : 0;
        const modeA = Math.sin(2 * Math.PI * baseHz * t);
        const modeB = Math.sin(2 * Math.PI * baseHz * (1.37 + bright * 0.42) * t);
        sample = impact * (modeA * resonance + modeB * (0.15 + densityScale(params.density) * 0.3) + coloredNoise * rough * 0.25);
        break;
      }
      case 'click-snap': { // Snap-through transient and inharmonic body modes.
        const trigger = phase < 0.012 + rough * 0.02 + densityScale(params.density) * 0.02 ? 1 : 0;
        const snap = trigger * (coloredNoise * (0.8 + rough) + Math.sin(2 * Math.PI * baseHz * t) * 0.4);
        const tail = expEnv(phase / pulseHz, decay, 8);
        sample = snap + tail * (Math.sin(2 * Math.PI * baseHz * t) * resonance * 0.22 + Math.sin(2 * Math.PI * baseHz * (1.73 + bright) * t) * 0.14);
        break;
      }
      case 'tremor-piping': { // Body vibration, tremulation and substrate coupling.
        const tremor = Math.sin(2 * Math.PI * pulseHz * t) * (0.55 + 0.45 * Math.sin(2 * Math.PI * pulseHz * (0.31 + mod) * t));
        const carrier = Math.sin(2 * Math.PI * baseHz * t + tremor * mod * 2);
        const coupled = Math.sin(2 * Math.PI * baseHz * (1.5 + resonance) * t) * resonance;
        sample = (carrier * 0.58 + coupled * 0.28 + coloredNoise * rough * 0.18) * (0.35 + densityScale(params.density) * 0.4) * (0.7 + 0.3 * Math.sin(2 * Math.PI * pulseHz * 0.11 * t));
        break;
      }
      case 'air-jet-whistle': { // Turbulent jet excites a cavity resonance.
        const jet = coloredNoise * (0.12 + rough * 0.6) * (0.55 + 0.45 * Math.sin(2 * Math.PI * pulseHz * t));
        const whistle = Math.sin(2 * Math.PI * baseHz * t + Math.sin(t * pulseHz) * mod * 0.8);
        const side = Math.sin(2 * Math.PI * baseHz * (1.01 + resonance * 0.015) * t);
        sample = jet + whistle * resonance * (0.18 + bright * 0.3) + side * (0.1 + densityScale(params.density) * 0.12);
        break;
      }
      case 'wing-crepitation': { // Random clusters of short wing snaps.
        const eventProbability = pulseHz * dt * (0.25 + densityScale(params.density) * 1.8);
        if (random() < eventProbability) { cluster = 1; lastEvent = t; }
        cluster *= Math.exp(-dt * (24 + (1 - decay / MAX_DURATION) * 45));
        const crack = coloredNoise * cluster * (0.3 + rough * 0.9);
        const ring = Math.sin(2 * Math.PI * baseHz * t) * cluster * resonance * expEnv(t - lastEvent, decay, 9);
        sample = crack + ring * (0.15 + bright * 0.2) + (random() - 0.5) * cluster * mod * 0.15;
        break;
      }
      default: throw new TypeError(`Unsupported bioacoustic object: ${id}.`);
    }

    const durationEnv = expEnv(t, decay, id === 'wingbeat-drone' || id === 'swarm-chorus' ? 1.8 : 4.2);
    sample *= durationEnv * gain;
    output[i] = softClip(sample);
  }
}

function densityScale(value) { return clamp(value / 24, 0, 1); }

export function renderBioacousticObject(id, options = {}) {
  assertObjectId(id);
  if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Render options must be an object.');
  const sampleRate = options.sampleRate ?? 44100;
  const duration = options.duration ?? 0.8;
  const seed = options.seed ?? 1;
  const velocity = options.velocity ?? 0.9;
  if (!Number.isInteger(sampleRate) || sampleRate < MIN_SAMPLE_RATE || sampleRate > MAX_SAMPLE_RATE) throw new RangeError(`sampleRate must be an integer from ${MIN_SAMPLE_RATE} to ${MAX_SAMPLE_RATE}.`);
  if (typeof duration !== 'number' || !Number.isFinite(duration) || duration < 0.08 || duration > MAX_DURATION) throw new RangeError(`duration must be from 0.08 to ${MAX_DURATION} seconds.`);
  if (!Number.isSafeInteger(seed)) throw new TypeError('seed must be a safe integer.');
  if (typeof velocity !== 'number' || !Number.isFinite(velocity) || velocity < 0 || velocity > 1) throw new RangeError('velocity must be from 0 to 1.');
  const parameters = normalizeBioacousticParameters(id, options.parameters || {});
  const output = new Float32Array(Math.round(sampleRate * duration));
  if (velocity === 0) return output;
  const calibration = { 'cicada-tymbal': 3.4, 'tremor-piping': 2.4, 'wing-crepitation': 5.5 }[id] || 1;
  renderObject(id, output, parameters, sampleRate, createRandom(seed), 0.78 * calibration * (velocity ** 1.35));
  return output;
}

export function getBioacousticObject(id) {
  assertObjectId(id);
  return BIOACOUSTIC_OBJECTS.find(item => item.id === id);
}

export class BioacousticPreview {
  constructor({ contextFactory = defaultAudioContextFactory, render = renderBioacousticObject, onState = () => {} } = {}) {
    this.contextFactory = contextFactory;
    this.render = render;
    this.onState = onState;
    this.context = null;
    this.source = null;
    this.gain = null;
    this.isPlaying = false;
    this.requestId = 0;
  }

  async #getContext() {
    if (!this.context || this.context.state === 'closed') this.context = this.contextFactory();
    if (this.context.state === 'suspended') await this.context.resume();
    return this.context;
  }

  async play(id, options = {}) {
    if (!options || typeof options !== 'object' || Array.isArray(options)) throw new TypeError('Preview options must be an object.');
    const level = options.level ?? 0.82;
    if (typeof level !== 'number' || !Number.isFinite(level) || level < 0 || level > 1) throw new RangeError('Preview level must be from 0 to 1.');
    this.stop();
    const requestId = ++this.requestId;
    let source = null;
    let gain = null;
    try {
      const context = await this.#getContext();
      if (requestId !== this.requestId) return;
      const samples = this.render(id, { ...options, sampleRate: context.sampleRate });
      const buffer = context.createBuffer(1, samples.length, context.sampleRate);
      buffer.getChannelData(0).set(samples);
      source = context.createBufferSource();
      gain = context.createGain();
      gain.gain.value = level;
      source.buffer = buffer;
      source.connect(gain);
      gain.connect(context.destination);
      this.source = source;
      this.gain = gain;
      this.isPlaying = true;
      this.onState('playing');
      source.onended = () => {
        if (this.source !== source) return;
        this.#disconnect(source, gain);
        this.source = null;
        this.gain = null;
        this.isPlaying = false;
        this.onState('stopped');
      };
      source.start(context.currentTime);
    } catch (error) {
      if (source) this.#disconnect(source, gain);
      if (this.source === source) { this.source = null; this.gain = null; }
      if (requestId === this.requestId) {
        this.isPlaying = false;
        this.onState('error');
      }
      throw error;
    }
  }

  #disconnect(source, gain) {
    try { source.disconnect(); } catch { /* already disconnected */ }
    try { gain.disconnect(); } catch { /* already disconnected */ }
  }

  stop() {
    this.requestId += 1;
    const source = this.source;
    const gain = this.gain;
    if (!source) { this.isPlaying = false; return; }
    this.source = null;
    this.gain = null;
    this.isPlaying = false;
    this.onState('stopped');
    try { source.stop(); } catch { /* source may have ended naturally */ }
    this.#disconnect(source, gain);
  }

  async destroy() {
    this.stop();
    if (this.context && this.context.state !== 'closed') await this.context.close();
    this.context = null;
  }
}

function defaultAudioContextFactory() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Context) throw new Error('Web Audio API indisponível neste navegador.');
  return new Context({ latencyHint: 'interactive' });
}
