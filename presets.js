import { ENGINES, normalizeSession, normalizeTrack } from './core.js';
import { normalizeDrumKit } from './drum-kit.js';
import { DRUM_VOICES, normalizeDrumParameters } from './drums.js';
import { normalizeBioacousticParameters } from './bioacoustics.js';

export const PRESET_SCHEMA_VERSION = 1;
export const PRESET_KINDS = Object.freeze(['instrument', 'drum-piece', 'kit', 'track', 'session', 'bioacoustic']);

const PARAMETER_RANGES = Object.freeze({
  frequency: [30, 12000], decay: [0.05, 2.5], attackMs: [0.1, 100], velocity: [0, 1], pan: [-1, 1],
  harmonics: [1, 32], harmonicTilt: [0, 3.5], fmRatio: [0.1, 8], fmIndex: [0, 24],
  filterCutoff: [100, 18000], filterResonance: [0, 1], noiseColor: [0, 1],
  grainMs: [10, 180], grainDensity: [1, 60], pitchJitter: [0, 12], positionSpread: [0, 1],
});

let fallbackIdCounter = 0;

function cloneValue(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function createId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') return globalThis.crypto.randomUUID();
  fallbackIdCounter += 1;
  return `preset-${Date.now().toString(36)}-${fallbackIdCounter.toString(36)}`;
}

function isoDate(value, field) {
  const date = value === undefined ? new Date() : new Date(value);
  if (Number.isNaN(date.getTime())) throw new TypeError(`Invalid ${field} timestamp.`);
  return date.toISOString();
}

function assertJsonObject(value, label = 'payload', depth = 0) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new TypeError(`${label} must be a JSON object.`);
  if (depth > 12) throw new TypeError(`${label} exceeds the maximum nesting depth.`);
  const encoded = JSON.stringify(value);
  if (encoded === undefined || encoded.length > 1_000_000) throw new TypeError(`${label} is not valid JSON or exceeds 1 MB.`);
  const visit = (item, currentDepth) => {
    if (currentDepth > 12) throw new TypeError(`${label} exceeds the maximum nesting depth.`);
    if (typeof item === 'number' && !Number.isFinite(item)) throw new TypeError(`${label} contains a non-finite number.`);
    if (typeof item === 'function' || typeof item === 'undefined' || typeof item === 'bigint') throw new TypeError(`${label} contains a non-JSON value.`);
    if (Array.isArray(item)) item.forEach(child => visit(child, currentDepth + 1));
    else if (item && typeof item === 'object') Object.values(item).forEach(child => visit(child, currentDepth + 1));
  };
  visit(value, depth);
}

function assertParameterRanges(params = {}) {
  if (!params || typeof params !== 'object' || Array.isArray(params)) throw new TypeError('Instrument params must be an object.');
  for (const [key, value] of Object.entries(params)) {
    if (!(key in PARAMETER_RANGES)) continue;
    const numeric = Number(value);
    const [minimum, maximum] = PARAMETER_RANGES[key];
    if (!Number.isFinite(numeric) || numeric < minimum || numeric > maximum) {
      throw new RangeError(`${key} must be between ${minimum} and ${maximum}.`);
    }
  }
}

function assertPitchRanges(pitch = {}) {
  if (!pitch || typeof pitch !== 'object' || Array.isArray(pitch)) throw new TypeError('Pitch settings must be an object.');
  const ranges = { root: [0, 11], octaveLow: [1, 7], octaveHigh: [1, 7], transposition: [0, 11] };
  for (const [key, [minimum, maximum]] of Object.entries(ranges)) {
    if (pitch[key] === undefined) continue;
    const value = Number(pitch[key]);
    if (!Number.isInteger(value) || value < minimum || value > maximum) {
      throw new RangeError(`pitch.${key} must be an integer between ${minimum} and ${maximum}.`);
    }
  }
}

function normalizePayload(kind, payload) {
  assertJsonObject(payload);
  const source = cloneValue(payload);
  if (kind === 'instrument') {
    if (!ENGINES.includes(String(source.engine || '').toUpperCase())) throw new TypeError('Instrument engine is unsupported.');
    assertParameterRanges(source.params || {});
    assertPitchRanges(source.pitch || {});
    const normalized = normalizeTrack({ engine: source.engine, params: source.params, pitch: source.pitch }, 0, 16);
    return { engine: normalized.engine, params: normalized.params, pitch: normalized.pitch };
  }
  if (kind === 'track') {
    if (!ENGINES.includes(String(source.engine || '').toUpperCase())) throw new TypeError('Track engine is unsupported.');
    assertParameterRanges(source.params || {});
    assertPitchRanges(source.pitch || {});
    if (source.volume !== undefined && (!Number.isFinite(Number(source.volume)) || Number(source.volume) < 0 || Number(source.volume) > 1)) {
      throw new RangeError('Track volume must be between 0 and 1.');
    }
    if (source.steps !== undefined && (!Array.isArray(source.steps) || source.steps.length > 128 || source.steps.some(step => typeof step !== 'boolean'))) {
      throw new TypeError('Track steps must be an array of up to 128 booleans.');
    }
    if (source.stepPitches !== undefined && (!Array.isArray(source.stepPitches) || source.stepPitches.length > 128
      || source.stepPitches.some(value => value !== null && (!Number.isFinite(Number(value)) || Number(value) < 0 || Number(value) > 127)))) {
      throw new TypeError('Track stepPitches must contain MIDI values from 0 to 127 or null.');
    }
    const stepCount = Math.max(1, Math.min(128, source.steps?.length || source.stepPitches?.length || 16));
    return normalizeTrack(source, 0, stepCount);
  }
  if (kind === 'session') return normalizeSession(source);
  if (kind === 'kit') return normalizeDrumKit(source, source.slots?.[0]?.steps?.length || 16);
  if (kind === 'bioacoustic') {
    if (typeof source.objectId !== 'string' || !source.objectId.trim()) throw new TypeError('Bioacoustic objectId is required.');
    return { objectId: source.objectId, parameters: normalizeBioacousticParameters(source.objectId, source.parameters || {}) };
  }
  return source;
}

function normalizeEnvelope(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Preset must be an object.');
  const schemaVersion = input.schemaVersion === undefined ? PRESET_SCHEMA_VERSION : Number(input.schemaVersion);
  if (!Number.isInteger(schemaVersion) || schemaVersion < 0) throw new TypeError('Preset schema version is invalid.');
  if (schemaVersion > PRESET_SCHEMA_VERSION) throw new RangeError(`Unsupported future preset schema version ${schemaVersion}.`);
  if (schemaVersion < PRESET_SCHEMA_VERSION) throw new RangeError(`Preset schema version ${schemaVersion} must be migrated before use.`);
  const kind = String(input.kind || '');
  if (!PRESET_KINDS.includes(kind)) throw new TypeError(`Unsupported preset kind: ${kind || '(empty)'}.`);
  const name = String(input.name || '').trim();
  if (!name) throw new TypeError('Preset name cannot be empty.');
  if (name.length > 80) throw new RangeError('Preset name cannot exceed 80 characters.');
  const id = String(input.id || '').trim() || createId();
  if (id.length > 120) throw new RangeError('Preset id cannot exceed 120 characters.');
  const payload = normalizePayload(kind, input.payload);
  return {
    id,
    kind,
    name,
    schemaVersion: PRESET_SCHEMA_VERSION,
    createdAt: isoDate(input.createdAt, 'createdAt'),
    updatedAt: isoDate(input.updatedAt, 'updatedAt'),
    description: String(input.description || '').trim().slice(0, 500),
    payload,
  };
}

export function createPreset(input) {
  return normalizeEnvelope(input);
}

export function createDrumKitPreset({ id, name, kit, description = '' }) {
  return createPreset({ id, name, kind: 'kit', description, payload: normalizeDrumKit(kit, kit?.slots?.[0]?.steps?.length || 16) });
}

export function createDrumPiecePreset({ id, name, voice, parameters = {}, description = '' }) {
  if (!DRUM_VOICES.includes(voice)) throw new TypeError(`Unsupported drum voice: ${String(voice)}.`);
  const payload = { voice, parameters: normalizeDrumParameters(voice, parameters), modelVersion: 1 };
  return createPreset({ id, name, kind: 'drum-piece', description, payload });
}

export function validatePreset(input) {
  try {
    normalizeEnvelope(input);
    return { valid: true, errors: [] };
  } catch (error) {
    return { valid: false, errors: [error.message] };
  }
}

export function migratePreset(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Preset import must be an object.');
  if (!input.kind && Array.isArray(input.tracks)) {
    return createPreset({
      id: createId(), name: String(input.name || 'Sessão importada'), kind: 'session',
      description: 'Migrated from a legacy INSECTARIUM session JSON.', payload: input,
    });
  }
  const version = Number(input.schemaVersion ?? 0);
  if (!Number.isInteger(version) || version < 0) throw new TypeError('Preset schema version is invalid.');
  if (version > PRESET_SCHEMA_VERSION) throw new RangeError(`Unsupported future preset schema version ${version}.`);
  return createPreset({ ...input, schemaVersion: PRESET_SCHEMA_VERSION });
}

export function serializePreset(preset) {
  const normalized = createPreset(preset);
  return `${JSON.stringify(normalized, null, 2)}\n`;
}

export function importPreset(input) {
  const parsed = typeof input === 'string' ? JSON.parse(input) : input;
  return migratePreset(parsed);
}

export function clonePreset(preset, { id = createId(), name = `${preset.name} copy` } = {}) {
  const now = new Date().toISOString();
  return createPreset({
    ...cloneValue(preset), id, name, createdAt: now, updatedAt: now,
  });
}

export function findPresetConflict(presets, candidate) {
  return presets.find(item => item.id === candidate.id
    || (item.kind === candidate.kind && item.name.localeCompare(candidate.name, undefined, { sensitivity: 'accent' }) === 0)) || null;
}

export function upsertPreset(presets, candidate, { overwrite = false } = {}) {
  const normalized = createPreset(candidate);
  const collection = Array.isArray(presets) ? presets.map(item => createPreset(item)) : [];
  const ids = new Set();
  for (const item of collection) {
    if (ids.has(item.id)) throw new Error(`Duplicate preset id in stored collection: ${item.id}.`);
    ids.add(item.id);
  }
  const conflict = findPresetConflict(collection, normalized);
  if (!conflict) return [...collection, normalized];
  if (!overwrite) {
    const error = new Error(`Preset conflict: "${conflict.name}" already exists. Confirm overwrite to replace it.`);
    error.name = 'PresetConflictError';
    error.conflict = conflict;
    throw error;
  }
  const replacement = createPreset({
    ...normalized,
    id: conflict.id,
    createdAt: conflict.createdAt,
    updatedAt: new Date().toISOString(),
  });
  return collection.map(item => item.id === conflict.id ? replacement : item);
}
