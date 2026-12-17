export const ENGINES = ['PULSE', 'TONE', 'NOISE', 'FM', 'ADD', 'SUB', 'GRANULAR'];
export const HARMONIC_PROFILES = ['Natural', 'Odd', 'Even', 'Bell', 'Formant', 'Inharmonic'];
export const MAX_TRACKS = 32;
export const BEAT_UNITS = [2, 4, 8, 16];
import { getScale } from './music-theory.js';
import { createDefaultDrumKit, normalizeDrumKit } from './drum-kit.js';
import { createDefaultFxStrip, normalizeFxStrip } from './mixer-fx.js';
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
};

const TRACK_LIMITS = {
  frequency: [30, 12000], decay: [0.05, 2.5], attackMs: [0.1, 100], velocity: [0, 1], pan: [-1, 1],
  harmonics: [1, 32], harmonicTilt: [0, 3.5], fmRatio: [0.1, 8], fmIndex: [0, 24],
  filterCutoff: [100, 18000], filterResonance: [0, 1], noiseColor: [0, 1],
  grainMs: [10, 180], grainDensity: [1, 60], pitchJitter: [0, 12], positionSpread: [0, 1],
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, Number.isFinite(Number(value)) ? Number(value) : min));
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

export function stepsPerBarForMeter(beatsPerBar = 4, beatUnit = 4) {
  const beats = Math.max(1, Math.min(16, Math.round(Number(beatsPerBar) || 4)));
  const unit = BEAT_UNITS.includes(Number(beatUnit)) ? Number(beatUnit) : 4;
  return Math.max(1, Math.min(128, Math.round(beats * 16 / unit)));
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

export function normalizeTrack(track, index, stepCount = 16, { migrateLegacyDefaults = false } = {}) {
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
  const pitchInput = input.pitch && typeof input.pitch === 'object' ? input.pitch : {};
  const pitchMode = pitchInput.mode === 'atonal' ? 'atonal' : 'tonal';
  const scaleId = getScale(pitchInput.scaleId || 'major').id;
  const collectionId = getScale(pitchInput.collectionId || 'chromatic').id;
  const serialRow = Array.isArray(pitchInput.serialRow) && pitchInput.serialRow.length === 12
    && new Set(pitchInput.serialRow.map(Number)).size === 12
    && pitchInput.serialRow.every(value => Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 11)
    ? pitchInput.serialRow.map(Number) : [];
  const pitch = {
    mode: pitchMode,
    root: Math.round(clamp(pitchInput.root ?? 0, 0, 11)),
    scaleId,
    octaveLow: Math.round(clamp(pitchInput.octaveLow ?? 3, 1, 7)),
    octaveHigh: Math.max(Math.round(clamp(pitchInput.octaveLow ?? 3, 1, 7)), Math.round(clamp(pitchInput.octaveHigh ?? 5, 1, 7))),
    method: pitchInput.method === 'serial' ? 'serial' : 'modal',
    collectionId,
    serialRow,
    serialForm: ['P','I','R','RI'].includes(String(pitchInput.serialForm || 'P').toUpperCase()) ? String(pitchInput.serialForm || 'P').toUpperCase() : 'P',
    transposition: Math.round(clamp(pitchInput.transposition ?? 0, 0, 11)),
  };
  const stepValues = Array.isArray(input.steps) ? input.steps : (base.steps || []);
  const stepPitches = Array.isArray(input.stepPitches) ? input.stepPitches : [];
  return {
    id: String(input.id || base.id || `track-${index + 1}`),
    name: String(input.name || base.name || `VOICE ${String(index + 1).padStart(2, '0')}`).slice(0, 24),
    engine: ENGINES.includes(String(input.engine || input.params?.engine || base.engine).toUpperCase())
      ? String(input.engine || input.params?.engine || base.engine).toUpperCase() : base.engine,
    params,
    pitch,
    steps: Array.from({ length: stepCount }, (_, step) => Boolean(stepValues[step])),
    stepPitches: Array.from({ length: stepCount }, (_, step) => {
      const value = Number(stepPitches[step]);
      return stepPitches[step] !== null && stepPitches[step] !== undefined && Number.isFinite(value) && value >= 0 && value <= 127 ? value : null;
    }),
    muted: Boolean(input.muted),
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
  return {
    version: 4,
    bpm: 112,
    swing: 0,
    master: 0.8,
    beatsPerBar: 4,
    beatUnit: 4,
    stepsPerBar,
    tracks: DEFAULT_TRACKS.map((track, index) => normalizeTrack({
      ...track,
      steps: Array.from({ length: stepsPerBar }, (_, step) => track.steps.includes(step)),
    }, index, stepsPerBar)),
    drumKit: createDefaultDrumKit(stepsPerBar),
    drumFx: createDefaultFxStrip(),
    masterFx: createDefaultFxStrip(),
  };
}

export function normalizeSession(input) {
  const source = input && typeof input === 'object' ? input : {};
  const fallback = createDefaultSession();
  const migrateLegacyDefaults = Number(source.version ?? 1) < 2;
  const beatsPerBar = Math.round(clamp(source.beatsPerBar ?? source.meter?.beatsPerBar ?? 4, 1, 16));
  const beatUnitCandidate = Number(source.beatUnit ?? source.meter?.beatUnit ?? 4);
  const beatUnit = BEAT_UNITS.includes(beatUnitCandidate) ? beatUnitCandidate : 4;
  const stepsPerBar = stepsPerBarForMeter(beatsPerBar, beatUnit);
  const importedTracks = Array.isArray(source.tracks) ? source.tracks : fallback.tracks;
  const tracks = importedTracks.length
    ? importedTracks.slice(0, MAX_TRACKS).map((track, index) => normalizeTrack(track, index, stepsPerBar, { migrateLegacyDefaults }))
    : fallback.tracks.map(track => normalizeTrack(track, 0, stepsPerBar, { migrateLegacyDefaults }));
  const rawDrumKit = source.drumKit ?? fallback.drumKit;
  const drumKit = normalizeDrumKit(rawDrumKit, stepsPerBar);
  return {
    version: 4,
    bpm: clamp(source.bpm, 30, 300),
    swing: clamp(source.swing, 0, 0.75),
    master: clamp(source.master, 0, 1),
    beatsPerBar,
    beatUnit,
    stepsPerBar,
    tracks,
    drumKit,
    drumFx: normalizeFxStrip(source.drumFx),
    masterFx: normalizeFxStrip(source.masterFx),
  };
}
