export const ENGINES = ['PULSE', 'TONE', 'NOISE', 'FM', 'ADD', 'SUB', 'GRANULAR'];
export const HARMONIC_PROFILES = ['Natural', 'Odd', 'Even', 'Bell', 'Formant', 'Inharmonic'];
export const MAX_TRACKS = 32;
export const BEAT_UNITS = [2, 4, 8, 16];
import { getScale, generatePitchOffsets } from './music-theory.js';
import { normalizePianoRollNotes } from './piano-roll.js';
import { createDefaultDrumKit, normalizeDrumKit } from './drum-kit.js';
import { createDefaultFxStrip, normalizeFxStrip } from './mixer-fx.js';
import { normalizeMixerSends, normalizeSubgroups } from './mixer-source-registry.js';
import { DRUM_FACTORY_PRESETS, DRUM_VOICES, normalizeDrumParameters } from './drums.js';
import { BIOACOUSTIC_OBJECTS, createBioacousticParameters, normalizeBioacousticParameters } from './bioacoustics.js';

export const DEFAULT_TRACKS = [
  { id: 'track-1', name: 'RASP', engine: 'PULSE', frequency: 52, decay: 0.18, filterCutoff: 4200, steps: [0, 4, 8, 12] },
  { id: 'track-2', name: 'GRILO', engine: 'TONE', frequency: 4200, harmonics: 3, decay: 0.27, steps: [2, 6, 10, 14] },
  { id: 'track-3', name: 'CIGARRA', engine: 'FM', frequency: 1250, fmRatio: 1.41, fmIndex: 8, decay: 0.55, steps: [0, 7, 8, 15] },
  { id: 'track-4', name: 'ASAS', engine: 'NOISE', frequency: 620, filterCutoff: 1850, noiseColor: 0.75, decay: 0.65, steps: [3, 7, 11, 15] },
  { id: 'track-5', name: 'HARMÔNICOS', engine: 'ADD', frequency: 330, harmonics: 14, harmonicTilt: 1.1, decay: 0.8, steps: [0, 5, 10] },
  { id: 'track-6', name: 'TÍMBALO', engine: 'SUB', frequency: 145, filterCutoff: 950, filterResonance: 0.65, decay: 0.38, steps: [0, 8] },
  { id: 'track-7', name: 'MICROCLICKS', engine: 'PULSE', frequency: 24, decay: 0.13, filterCutoff: 7200, steps: [4, 5, 12, 13] },
  { id: 'track-8', name: 'GRANULAR', engine: 'GRANULAR', frequency: 440, grainMs: 58, grainDensity: 16, decay: 1.1, steps: [0, 8] },
];

const DEFAULT_PARAMS = {
  frequency: 440, decay: 0.42, attackMs: 2, velocity: 0.72, pan: 0,
  harmonics: 12, harmonicTilt: 1, harmonicProfile: 'Natural',
  fmRatio: 1.41, fmIndex: 5, filterCutoff: 2600, filterResonance: 0.35,
  noiseColor: 0.5, grainMs: 55, grainDensity: 18, pitchJitter: 0, positionSpread: 1,
  grainLayerLevel: 0.35, grainRandomness: 0.8, grainHarmonics: 0.15,
};

const TRACK_LIMITS = {
  frequency: [30, 12000], decay: [0.05, 2.5], attackMs: [0.1, 100], velocity: [0, 1], pan: [-1, 1],
  harmonics: [1, 32], harmonicTilt: [0, 3.5], fmRatio: [0.1, 8], fmIndex: [0, 24],
  filterCutoff: [100, 18000], filterResonance: [0, 1], noiseColor: [0, 1],
  grainMs: [10, 500], grainDensity: [1, 80], pitchJitter: [0, 24], positionSpread: [0, 1],
  grainLayerLevel: [0, 1], grainRandomness: [0, 1], grainHarmonics: [0, 1],
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : min));

export function stepsPerBarForMeter(beatsPerBar = 4, beatUnit = 4) {
  const beats = Math.max(1, Math.min(16, Math.round(Number(beatsPerBar) || 4)));
  const unit = BEAT_UNITS.includes(Number(beatUnit)) ? Number(beatUnit) : 4;
  return Math.max(1, Math.min(128, Math.round(beats * 16 / unit)));
}

const LOOP_BAR_CHOICES = Object.freeze([1, 2, 4, 8]);

export function maxLoopBarsForMeter(beatsPerBar = 4, beatUnit = 4) {
  const measureSteps = stepsPerBarForMeter(beatsPerBar, beatUnit);
  return LOOP_BAR_CHOICES.filter(bars => measureSteps * bars <= 128).at(-1) || 1;
}

export function maxBeatsInLoopForMeter(beatsPerBar = 4, beatUnit = 4) {
  const stepsPerBeat = 16 / (BEAT_UNITS.includes(Number(beatUnit)) ? Number(beatUnit) : 4);
  return Math.max(1, Math.floor(128 / stepsPerBeat));
}

function normalizeLoopBars(value, beatsPerBar, beatUnit) {
  const maximum = maxLoopBarsForMeter(beatsPerBar, beatUnit);
  const requested = Number(value);
  if (!Number.isFinite(requested)) return 1;
  const allowed = LOOP_BAR_CHOICES.filter(bars => bars <= maximum);
  return allowed.reduce((best, candidate) =>
    Math.abs(candidate - requested) < Math.abs(best - requested) ? candidate : best, allowed[0] || 1);
}

function normalizeBeatsInLoop(value, beatsPerBar, beatUnit, loopBars) {
  const requested = Number(value);
  const legacyBars = normalizeLoopBars(loopBars ?? 1, beatsPerBar, beatUnit);
  const shortcutBeats = beatsPerBar * legacyBars;
  // A selected symmetric shortcut is authoritative; a custom selection uses the exact beat count.
  // A missing loopBars value identifies imported sessions that may already carry an exact count.
  const exact = loopBars === 'custom'
    ? requested
    : Number.isFinite(requested) && (loopBars === undefined || loopBars === null)
      ? requested
      : shortcutBeats;
  return Math.round(clamp(Number.isFinite(exact) ? exact : shortcutBeats, 1, maxBeatsInLoopForMeter(beatsPerBar, beatUnit)));
}

function loopBarsForBeatCount(beatsInLoop, beatsPerBar, beatUnit) {
  const bars = beatsInLoop / beatsPerBar;
  return Number.isInteger(bars) && LOOP_BAR_CHOICES.includes(bars) && bars <= maxLoopBarsForMeter(beatsPerBar, beatUnit)
    ? bars : 'custom';
}

export function randomizeParameterValue(key, rng = Math.random) {
  const bounds = TRACK_LIMITS[key];
  if (!bounds) return null;
  const random = Math.max(0, Math.min(0.999999999, Number(rng()) || 0));
  const [min, max] = bounds;
  let value;
  if (key === 'frequency' || key === 'filterCutoff') {
    value = Math.exp(Math.log(min) + random * (Math.log(max) - Math.log(min)));
  } else if (key === 'harmonics' || key === 'grainDensity') {
    value = Math.round(min + random * (max - min));
  } else {
    value = min + random * (max - min);
  }
  return clamp(value, min, max);
}

const BANK_IDS = new Set(['biopunkprei', 'dragon-fly']);
const BIOACOUSTIC_IDS = new Set(BIOACOUSTIC_OBJECTS.map(object => object.id));

export function normalizeTrackSource(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const bankId = BANK_IDS.has(source.bankId) ? source.bankId : null;
  if (source.type === 'drum') {
    const voice = DRUM_VOICES.includes(source.voice) ? source.voice : 'kick';
    const factory = DRUM_FACTORY_PRESETS.find(preset => preset.voice === voice);
    let parameters;
    try { parameters = normalizeDrumParameters(voice, source.parameters ?? factory?.parameters ?? {}); }
    catch { parameters = normalizeDrumParameters(voice, factory?.parameters ?? {}); }
    return { type: 'drum', voice, parameters, bankId };
  }
  if (source.type === 'bioacoustic') {
    const objectId = BIOACOUSTIC_IDS.has(source.objectId) ? source.objectId : 'cricket-rail';
    let parameters;
    try { parameters = normalizeBioacousticParameters(objectId, source.parameters ?? createBioacousticParameters(objectId)); }
    catch { parameters = createBioacousticParameters(objectId); }
    return { type: 'bioacoustic', objectId, parameters, bankId };
  }
  return { type: 'synth', bankId };
}

function normalizePitchSettings(pitchInput = {}) {
  const input = pitchInput && typeof pitchInput === 'object' ? pitchInput : {};
  const pitchMode = input.mode === 'atonal' ? 'atonal' : 'tonal';
  const scaleId = getScale(input.scaleId || 'major').id;
  const collectionId = getScale(input.collectionId || 'chromatic').id;
  const serialRow = Array.isArray(input.serialRow) && input.serialRow.length === 12
    && new Set(input.serialRow.map(Number)).size === 12
    && input.serialRow.every(value => Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 11)
    ? input.serialRow.map(Number) : [];
  return {
    mode: pitchMode,
    theorySource: input.theorySource === 'individual' ? 'individual' : 'global',
    root: Math.round(clamp(input.root ?? 0, 0, 11)),
    scaleId,
    octaveLow: Math.round(clamp(input.octaveLow ?? 3, 1, 7)),
    octaveHigh: Math.max(Math.round(clamp(input.octaveLow ?? 3, 1, 7)), Math.round(clamp(input.octaveHigh ?? 5, 1, 7))),
    method: input.method === 'serial' ? 'serial' : 'modal',
    collectionId,
    serialRow,
    serialForm: ['P','I','R','RI'].includes(String(input.serialForm || 'P').toUpperCase()) ? String(input.serialForm || 'P').toUpperCase() : 'P',
    transposition: Math.round(clamp(input.transposition ?? 0, 0, 11)),
  };
}

export function normalizeTrack(track, index, stepCount = 16, { migrateLegacyDefaults = false, subgroupIds = [] } = {}) {
  const base = DEFAULT_TRACKS[index] ?? { id: `track-${index + 1}`, name: `VOICE ${String(index + 1).padStart(2, '0')}`, engine: 'PULSE', steps: [] };
  const input = track && typeof track === 'object' ? track : {};
  const params = { ...DEFAULT_PARAMS };
  for (const [key, bounds] of Object.entries(TRACK_LIMITS)) {
    const explicitValue = input.params?.[key] ?? input[key];
    let value = explicitValue ?? base[key] ?? DEFAULT_PARAMS[key];
    if (migrateLegacyDefaults && explicitValue !== undefined && explicitValue !== null
      && base[key] === undefined && Number(explicitValue) === bounds[0]) value = DEFAULT_PARAMS[key];
    params[key] = clamp(value, ...bounds);
  }
  const profile = input.params?.harmonicProfile ?? input.harmonicProfile ?? base.harmonicProfile ?? 'Natural';
  params.harmonicProfile = HARMONIC_PROFILES.includes(profile) ? profile : 'Natural';
  const pitch = normalizePitchSettings(input.pitch);
  const stepValues = Array.isArray(input.steps) ? input.steps : (base.steps || []);
  const stepPitches = Array.isArray(input.stepPitches) ? input.stepPitches : [];
  return {
    id: String(input.id || base.id || `track-${index + 1}`),
    name: String(input.name || base.name || `VOICE ${String(index + 1).padStart(2, '0')}`).slice(0, 24),
    engine: ENGINES.includes(String(input.engine || input.params?.engine || base.engine).toUpperCase())
      ? String(input.engine || input.params?.engine || base.engine).toUpperCase() : base.engine,
    params,
    pitch,
    pianoRollEnabled: Boolean(input.pianoRollEnabled),
    pianoRollSnapToScale: input.pianoRollSnapToScale !== false,
    pianoRollNotes: normalizePianoRollNotes(input.pianoRollNotes, stepCount),
    steps: Array.from({ length: stepCount }, (_, step) => Boolean(stepValues[step])),
    stepPitches: Array.from({ length: stepCount }, (_, step) => {
      const value = Number(stepPitches[step]);
      return stepPitches[step] !== null && stepPitches[step] !== undefined && Number.isFinite(value) && value >= 0 && value <= 127 ? value : null;
    }),
    muted: Boolean(input.muted),
    solo: input.solo === true,
    outputGroupId: typeof input.outputGroupId === 'string' && subgroupIds.includes(input.outputGroupId) ? input.outputGroupId : null,
    outputBus: input.outputBus === 'drum' ? 'drum' : 'master',
    sends: normalizeMixerSends(input.sends, subgroupIds, input.outputGroupId),
    volume: clamp(input.volume ?? 0.8, 0, 1),
    fx: normalizeFxStrip(input.fx),
    source: normalizeTrackSource(input.source),
    sourceId: input.sourceId ? String(input.sourceId) : null,
    sourceName: input.sourceName ? String(input.sourceName).slice(0, 180) : null,
  };
}

export function createNewTrack(index, stepCount = 16) {
  const name = `VOICE ${String(index + 1).padStart(2, '0')}`;
  return normalizeTrack({
    id: `track-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${index}`}`,
    name,
    engine: 'PULSE',
    steps: Array(stepCount).fill(false),
    stepPitches: Array(stepCount).fill(null),
    params: { ...DEFAULT_PARAMS },
    pitch: { mode: 'tonal', root: 0, scaleId: 'major', octaveLow: 3, octaveHigh: 5, method: 'modal', collectionId: 'chromatic' },
  }, index, stepCount);
}

export function createDefaultSession() {
  const stepsPerBar = 16;
  const globalPitch = normalizePitchSettings();
  const tracks = DEFAULT_TRACKS.map((track, index) => normalizeTrack({
    ...track,
    steps: Array.from({ length: stepsPerBar }, (_, step) => track.steps.includes(step)),
  }, index, stepsPerBar));
  for (const track of tracks) track.stepPitches = generatePitchOffsets(globalPitch, stepsPerBar, Math.random);
  return {
    version: 6,
    bpm: 112,
    swing: 0,
    master: 0.8,
    beatsPerBar: 4,
    beatUnit: 4,
    loopBars: 1,
    beatsInLoop: 4,
    stepsPerMeasure: stepsPerBar,
    stepsPerLoop: stepsPerBar,
    stepsPerBar,
    tracks,
    djeridungPianoRollEnabled: false,
    djeridungPianoRollSnapToScale: true,
    djeridungPianoRollNotes: [],
    djeridungPitch: { ...globalPitch },
    drumKit: createDefaultDrumKit(stepsPerBar),
    drumBusState: { muted: false, solo: false, volume: 1, pan: 0 },
    djeridungMixer: { muted: false, solo: false, volume: 1, pan: 0, outputBus: 'master', outputGroupId: null, sends: [], fx: createDefaultFxStrip() },
    subgroups: [],
    drumFx: createDefaultFxStrip(),
    masterFx: createDefaultFxStrip(),
    globalPitch,
  };
}

export function normalizeSession(input) {
  const source = input && typeof input === 'object' ? input : {};
  const fallback = createDefaultSession();
  const migrateLegacyDefaults = Number(source.version ?? 1) < 2;
  const beatsPerBar = Math.round(clamp(source.beatsPerBar ?? source.meter?.beatsPerBar ?? 4, 1, 16));
  const beatUnitCandidate = Number(source.beatUnit ?? source.meter?.beatUnit ?? 4);
  const beatUnit = BEAT_UNITS.includes(beatUnitCandidate) ? beatUnitCandidate : 4;
  const stepsPerMeasure = stepsPerBarForMeter(beatsPerBar, beatUnit);
  const beatsInLoop = normalizeBeatsInLoop(source.beatsInLoop, beatsPerBar, beatUnit, source.loopBars);
  const loopBars = loopBarsForBeatCount(beatsInLoop, beatsPerBar, beatUnit);
  const stepsPerLoop = Math.min(128, beatsInLoop * (16 / beatUnit));
  const stepsPerBar = stepsPerLoop;
  const subgroups = normalizeSubgroups(source.subgroups);
  const subgroupIds = subgroups.map(group => group.id);
  const importedTracks = Array.isArray(source.tracks) && source.tracks.length ? source.tracks : fallback.tracks;
  const usedTrackIds = new Set();
  const tracks = importedTracks.slice(0, MAX_TRACKS).map((track, index) => {
    const normalized = normalizeTrack(track, index, stepsPerLoop, { migrateLegacyDefaults, subgroupIds });
    const baseId = normalized.id;
    let uniqueId = baseId;
    let suffix = 2;
    while (usedTrackIds.has(uniqueId)) { uniqueId = `${baseId}-${suffix}`; suffix += 1; }
    normalized.id = uniqueId;
    usedTrackIds.add(uniqueId);
    return normalized;
  });
  const globalPitch = normalizePitchSettings(source.globalPitch ?? tracks[0]?.pitch ?? {});
  for (const track of tracks) {
    const hasPitchControl = track.source?.type !== 'drum' || Object.hasOwn(track.source?.parameters || {}, 'pitch');
    if (!hasPitchControl) continue;
    const effectivePitch = track.pitch.theorySource === 'individual' ? track.pitch : globalPitch;
    const generated = generatePitchOffsets(effectivePitch, stepsPerLoop, Math.random);
    if (effectivePitch.mode === 'atonal' && effectivePitch.method === 'serial') {
      track.stepPitches = generated;
      continue;
    }
    const trackScale = getScale(effectivePitch.mode === 'tonal' ? effectivePitch.scaleId : effectivePitch.method === 'serial' ? 'chromatic' : effectivePitch.collectionId);
    const allowedPitchClasses = new Set(trackScale.intervals.map(interval => ((Math.round(interval + (effectivePitch.mode === 'tonal' ? effectivePitch.root : 0)) % 12) + 12) % 12));
    const lowOctave = Math.max(0, Math.min(7, effectivePitch.octaveLow));
    const highOctave = Math.max(lowOctave, Math.min(8, effectivePitch.octaveHigh));
    const allowedMidiNotes = [];
    for (let octave = lowOctave; octave <= highOctave; octave += 1) for (const pitchClass of allowedPitchClasses) allowedMidiNotes.push((octave + 1) * 12 + pitchClass);
    track.stepPitches = Array.from({ length: stepsPerLoop }, (_, index) => {
      const current = track.stepPitches[index];
      if (!Number.isFinite(current)) return generated[index];
      return allowedMidiNotes.reduce((nearest, candidate) =>
        Math.abs(candidate - current) < Math.abs(nearest - current) ? candidate : nearest, allowedMidiNotes[0] ?? generated[index]);
    });
  }
  return {
    version: 6,
    bpm: Math.round(clamp(source.bpm ?? fallback.bpm, 40, 240)),
    swing: clamp(source.swing ?? 0, 0, 49),
    master: clamp(source.master ?? fallback.master, 0, 1),
    beatsPerBar,
    beatUnit,
    loopBars,
    beatsInLoop,
    stepsPerMeasure,
    stepsPerLoop,
    stepsPerBar,
    tracks,
    djeridungPianoRollEnabled: Boolean(source.djeridungPianoRollEnabled),
    djeridungPianoRollSnapToScale: source.djeridungPianoRollSnapToScale !== false,
    djeridungPianoRollNotes: normalizePianoRollNotes(source.djeridungPianoRollNotes, stepsPerLoop),
    djeridungPitch: normalizePitchSettings(source.djeridungPitch ?? globalPitch),
    drumKit: source.drumKit ? normalizeDrumKit(source.drumKit, stepsPerBar, subgroupIds) : createDefaultDrumKit(stepsPerBar),
    drumBusState: {
      muted: source.drumBusState?.muted === true,
      solo: source.drumBusState?.solo === true,
      volume: clamp(source.drumBusState?.volume ?? 1, 0, 1),
      pan: clamp(source.drumBusState?.pan ?? 0, -1, 1),
    },
    djeridungMixer: (() => {
      const mixer = source.djeridungMixer && typeof source.djeridungMixer === 'object' ? source.djeridungMixer : {};
      const outputGroupId = typeof mixer.outputGroupId === 'string' && subgroupIds.includes(mixer.outputGroupId) ? mixer.outputGroupId : null;
      return {
        muted: mixer.muted === true,
        solo: mixer.solo === true,
        volume: clamp(mixer.volume ?? 1, 0, 1),
        pan: clamp(mixer.pan ?? 0, -1, 1),
        outputBus: mixer.outputBus === 'drum' ? 'drum' : 'master',
        outputGroupId,
        sends: normalizeMixerSends(mixer.sends, subgroupIds, outputGroupId),
        fx: normalizeFxStrip(mixer.fx),
      };
    })(),
    subgroups,
    drumFx: normalizeFxStrip(source.drumFx),
    masterFx: normalizeFxStrip(source.masterFx),
    globalPitch,
  };
}

export function nextStepIndex(stepIndex, stepsPerBar = 16) {
  const count = Math.max(1, Math.min(128, Math.trunc(Number(stepsPerBar) || 16)));
  return (Math.trunc(Number(stepIndex) || 0) + 1) % count;
}

export function stepDurationSeconds(stepIndex, bpm, swingPercent = 0) {
  const safeBpm = clamp(bpm, 40, 240);
  const swing = clamp(swingPercent, 0, 49) / 100;
  const base = 60 / safeBpm / 4;
  return base * (stepIndex % 2 === 0 ? 1 + swing : 1 - swing);
}

export function sliceIntoGrains(audio, sampleRate, grainMs = 55, overlap = 0.62) {
  if (!audio || !audio.length || sampleRate <= 0) return [];
  const grainLength = Math.max(32, Math.round(sampleRate * clamp(grainMs, 10, 180) / 1000));
  const hop = Math.max(1, Math.round(grainLength * (1 - clamp(overlap, 0, 0.95))));
  const grains = [];
  for (let start = 0; start < audio.length; start += hop) {
    const length = Math.min(grainLength, audio.length - start);
    if (length < Math.min(32, grainLength / 2)) break;
    grains.push({ start, length });
  }
  return grains;
}

function randomGenerator(seed) {
  let value = (Number(seed) || 0x6d2b79f5) >>> 0;
  return () => {
    value += 0x6D2B79F5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function renderGranularCloud(source, sampleRate, durationSeconds, options = {}) {
  if (!source?.length || sampleRate <= 0) return new Float32Array(0);
  const duration = clamp(durationSeconds, 0.02, 300);
  const outputLength = Math.max(1, Math.round(sampleRate * duration));
  const output = new Float32Array(outputLength);
  const weights = new Float32Array(outputLength);
  const grainLength = Math.max(32, Math.round(sampleRate * clamp(options.grainMs ?? 55, 10, 180) / 1000));
  const density = clamp(options.density ?? 18, 1, 60);
  const jitter = clamp(options.pitchJitter ?? 0, 0, 12);
  const spread = clamp(options.positionSpread ?? 1, 0, 1);
  const random = randomGenerator(options.seed);
  const hop = Math.max(1, Math.round(sampleRate / density));
  const sourceMax = Math.max(0, source.length - 2);
  let sequentialPosition = 0;

  for (let start = 0; start < outputLength; start += hop) {
    const grainStart = Math.floor((sequentialPosition * (1 - spread) + random() * sourceMax * spread) % (sourceMax + 1));
    sequentialPosition = (sequentialPosition + hop * (1 - spread)) % (sourceMax + 1);
    const semitones = (random() * 2 - 1) * jitter;
    const rate = 2 ** (semitones / 12);
    const count = Math.min(grainLength, outputLength - start);
    const phaseOffset = random() * Math.max(1, grainLength - 1);
    for (let i = 0; i < count; i += 1) {
      const phase = i / Math.max(1, grainLength - 1);
      const hann = 0.5 - 0.5 * Math.cos(2 * Math.PI * phase);
      const sourcePosition = (grainStart + phaseOffset + i * rate) % (source.length - 1);
      const index = Math.floor(sourcePosition);
      const fraction = sourcePosition - index;
      const sample = source[index] * (1 - fraction) + source[index + 1] * fraction;
      output[start + i] += sample * hann;
      weights[start + i] += hann;
    }
  }
  let peak = 0;
  for (let i = 0; i < output.length; i += 1) {
    output[i] = weights[i] > 1e-5 ? output[i] / weights[i] : 0;
    peak = Math.max(peak, Math.abs(output[i]));
  }
  if (peak > 0.96) {
    const gain = 0.96 / peak;
    for (let i = 0; i < output.length; i += 1) output[i] *= gain;
  }
  return output;
}

export function renderGranularBuffer(audioBuffer, durationSeconds, options = {}) {
  if (!audioBuffer || typeof audioBuffer.getChannelData !== 'function') {
    throw new TypeError('A valid decoded AudioBuffer is required.');
  }
  const sampleRate = Number.isFinite(audioBuffer.sampleRate) && audioBuffer.sampleRate > 0
    ? Math.round(audioBuffer.sampleRate)
    : 44100;
  const samples = renderGranularCloud(audioBuffer.getChannelData(0), sampleRate, durationSeconds, options);
  return { samples, sampleRate };
}

export function encodeWav24(left, right, sampleRate = 44100) {
  if (!left || !right || left.length !== right.length) throw new Error('Stereo buffers must have equal length.');
  const frameCount = left.length;
  const dataBytes = frameCount * 6;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);
  const writeText = (offset, text) => { for (let i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i)); };
  writeText(0, 'RIFF'); view.setUint32(4, 36 + dataBytes, true); writeText(8, 'WAVE');
  writeText(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, 2, true); view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 6, true); view.setUint16(32, 6, true); view.setUint16(34, 24, true);
  writeText(36, 'data'); view.setUint32(40, dataBytes, true);
  let offset = 44;
  for (let i = 0; i < frameCount; i += 1) {
    for (const sample of [left[i], right[i]]) {
      const value = Math.max(-1, Math.min(1, Number.isFinite(sample) ? sample : 0));
      const integer = value < 0 ? Math.round(value * 8388608) : Math.round(value * 8388607);
      view.setUint8(offset++, integer & 0xff);
      view.setUint8(offset++, (integer >> 8) & 0xff);
      view.setUint8(offset++, (integer >> 16) & 0xff);
    }
  }
  return new Blob([buffer], { type: 'audio/wav' });
}
