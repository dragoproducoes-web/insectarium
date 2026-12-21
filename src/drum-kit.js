import { DRUM_VOICES, DRUM_FACTORY_PRESETS, normalizeDrumParameters } from './drums.js';
import { createDefaultFxStrip, normalizeFxStrip } from './mixer-fx.js';
import { normalizeMixerSends } from './mixer-source-registry.js';

export const DRUM_KIT_VERSION = 2;
export const DRUM_KIT_SLOTS = Object.freeze([
  Object.freeze({ id: 'kick', voice: 'kick' }),
  Object.freeze({ id: 'snare', voice: 'snare' }),
  Object.freeze({ id: 'closed-hat', voice: 'closed-hat' }),
  Object.freeze({ id: 'open-hat', voice: 'open-hat' }),
  Object.freeze({ id: 'low-tom', voice: 'low-tom' }),
  Object.freeze({ id: 'high-tom', voice: 'high-tom' }),
  Object.freeze({ id: 'clap', voice: 'clap' }),
  Object.freeze({ id: 'rim', voice: 'rim' }),
  Object.freeze({ id: 'shaker', voice: 'shaker' }),
  Object.freeze({ id: 'metal-percussion', voice: 'metal-percussion' }),
]);

function factoryFor(voice) {
  return DRUM_FACTORY_PRESETS.find(preset => preset.voice === voice);
}

function defaultSlot(definition, stepCount) {
  const factory = factoryFor(definition.voice);
  const parameters = normalizeDrumParameters(definition.voice, factory?.parameters || {});
  return {
    id: definition.id,
    voice: definition.voice,
    presetId: factory?.id || null,
    parameters,
    steps: Array(stepCount).fill(false),
    level: 0.82,
    pan: 0,
    muted: false,
    solo: false,
    fx: createDefaultFxStrip(),
    outputGroupId: null,
    outputBus: 'drum',
    sends: [],
    chokeGroup: parameters.chokeGroup || null,
  };
}

function normalizeFxStripForSlot(value) {
  return normalizeFxStrip(value);
}

function normalizeSlotOutputGroup(value, subgroupIds) {
  const id = typeof value === 'string' ? value.trim() : '';
  if (!id) return null;
  return subgroupIds === null || subgroupIds === undefined || subgroupIds.includes(id) ? id : null;
}

function assertStepCount(stepCount) {
  if (!Number.isInteger(stepCount) || stepCount < 1 || stepCount > 128) throw new RangeError('Drum kit step count must be an integer from 1 to 128.');
}

export function createDefaultDrumKit(stepCount = 16) {
  assertStepCount(stepCount);
  return { version: DRUM_KIT_VERSION, slots: DRUM_KIT_SLOTS.map(definition => defaultSlot(definition, stepCount)) };
}

export function normalizeDrumKit(input, stepCount = 16, subgroupIds = null) {
  assertStepCount(stepCount);
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new TypeError('Drum kit must be an object.');
  const version = Number(input.version ?? DRUM_KIT_VERSION);
  if (!Number.isInteger(version) || version < 1 || version > DRUM_KIT_VERSION) throw new RangeError(`Unsupported drum kit version ${version}.`);
  if (!Array.isArray(input.slots) || input.slots.length > DRUM_KIT_SLOTS.length) throw new TypeError('Drum kit slots must be an array of up to ten slots.');
  const definitions = new Map(DRUM_KIT_SLOTS.map(definition => [definition.id, definition]));
  const provided = new Map();
  for (const slot of input.slots) {
    if (!slot || typeof slot !== 'object' || Array.isArray(slot)) throw new TypeError('Drum kit slot must be an object.');
    const id = String(slot.id || '');
    if (!definitions.has(id)) throw new TypeError(`Unknown drum kit slot: ${id || '(empty)'}.`);
    if (provided.has(id)) throw new TypeError(`Duplicate drum kit slot: ${id}.`);
    provided.set(id, slot);
  }
  const slots = DRUM_KIT_SLOTS.map(definition => {
    const source = provided.get(definition.id);
    if (!source) return defaultSlot(definition, stepCount);
    if (source.voice !== definition.voice || !DRUM_VOICES.includes(source.voice)) {
      throw new TypeError(`Drum kit slot ${definition.id} voice must be ${definition.voice}.`);
    }
    if (source.steps !== undefined && (!Array.isArray(source.steps) || source.steps.length > 128 || source.steps.some(step => typeof step !== 'boolean'))) {
      throw new TypeError(`Drum kit slot ${definition.id} steps must contain booleans.`);
    }
    const level = Number(source.level ?? 0.82);
    const pan = Number(source.pan ?? 0);
    if (!Number.isFinite(level) || level < 0 || level > 1) throw new RangeError(`Drum kit slot ${definition.id} level must be between 0 and 1.`);
    if (!Number.isFinite(pan) || pan < -1 || pan > 1) throw new RangeError(`Drum kit slot ${definition.id} pan must be between -1 and 1.`);
    const parameters = normalizeDrumParameters(definition.voice, source.parameters || {});
    const chokeGroup = source.chokeGroup === undefined ? (parameters.chokeGroup || null) : source.chokeGroup;
    if (chokeGroup !== null && (typeof chokeGroup !== 'string' || !chokeGroup.trim() || chokeGroup.length > 32)) {
      throw new TypeError(`Drum kit slot ${definition.id} chokeGroup must be null or a non-empty string up to 32 characters.`);
    }
    return {
      id: definition.id,
      voice: definition.voice,
      presetId: source.presetId === null || source.presetId === undefined ? null : String(source.presetId).slice(0, 120),
      parameters,
      steps: Array.from({ length: stepCount }, (_, index) => Boolean(source.steps?.[index] ?? false)),
      level,
      pan,
      muted: source.muted === true,
      solo: source.solo === true,
      fx: normalizeFxStripForSlot(source.fx),
      outputGroupId: normalizeSlotOutputGroup(source.outputGroupId, subgroupIds),
      outputBus: source.outputBus === 'master' ? 'master' : 'drum',
      sends: normalizeMixerSends(source.sends, subgroupIds, source.outputGroupId),
      chokeGroup: chokeGroup?.trim() || null,
    };
  });
  return { version: DRUM_KIT_VERSION, slots };
}

export function kitFromPreset(preset, stepCount = 16, subgroupIds = null) {
  if (preset?.kind !== 'kit') throw new TypeError('Only a versioned kit preset can be loaded into the drum kit.');
  return normalizeDrumKit(preset.payload, stepCount, subgroupIds);
}

export function createDrumKitMatrixRows(kit, stepCount = 16, subgroupIds = null) {
  return normalizeDrumKit(kit, stepCount, subgroupIds).slots.map(slot => ({
    id: slot.id, voice: slot.voice, level: slot.level, pan: slot.pan, chokeGroup: slot.chokeGroup,
    cells: slot.steps.map((active, index) => ({ index, active })),
  }));
}

export function assignDrumPieceToKitSlot(kit, slotId, piece, stepCount = 16, subgroupIds = null) {
  const normalized = normalizeDrumKit(kit, stepCount, subgroupIds);
  const target = normalized.slots.find(slot => slot.id === slotId);
  if (!target) throw new TypeError(`Unknown drum kit slot: ${String(slotId)}.`);
  const voice = piece?.voice || piece?.payload?.voice;
  const parameters = piece?.parameters || piece?.payload?.parameters || {};
  if (voice !== target.voice) throw new TypeError(`Kit slot ${target.id} voice must be ${target.voice}, not ${String(voice)}.`);
  const updatedSlots = normalized.slots.map(slot => slot.id === slotId ? {
    ...slot,
    presetId: piece.id ? String(piece.id).slice(0, 120) : null,
    parameters: normalizeDrumParameters(slot.voice, parameters),
    // Choke is a kit articulation setting, not a property of the timbre preset.
    chokeGroup: slot.chokeGroup,
  } : slot);
  return normalizeDrumKit({ version: normalized.version, slots: updatedSlots }, stepCount, subgroupIds);
}

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  for (const child of Object.values(value)) deepFreeze(child);
  return Object.freeze(value);
}

function factoryKit(id, name, stepCount, patterns, description) {
  const kit = createDefaultDrumKit(stepCount);
  for (const [slotId, activeSteps] of Object.entries(patterns)) {
    const slot = kit.slots.find(item => item.id === slotId);
    for (const index of activeSteps) if (index >= 0 && index < stepCount) slot.steps[index] = true;
  }
  return deepFreeze({ id, kind: 'kit', name, description, payload: kit });
}

export const DRUM_FACTORY_KITS = Object.freeze([
  factoryKit('biopulse-4-4', 'BioPulse 4/4', 16, {
    kick: [0, 8], snare: [4, 12], 'closed-hat': [0, 2, 4, 8, 10, 12],
    'open-hat': [6, 14], shaker: [2, 6, 10, 14],
  }, 'Groove reto com alternância de chimbal aberto e fechado.'),
  factoryKit('ritual-7-8', 'Ritual 7/8', 14, {
    kick: [0, 6, 10], snare: [4, 12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12],
    'open-hat': [13], rim: [2, 8], shaker: [1, 5, 9, 13],
  }, 'Padrão assimétrico de sete colcheias, com articulação aberta no fecho.'),
  factoryKit('industrial-4-4', 'Industrial Pulse 4/4', 16, {
    kick: [0, 3, 8, 11], snare: [4, 12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14],
    'open-hat': [7, 15], rim: [3, 11], 'metal-percussion': [6, 14],
  }, 'Padrão sincopado com rim e metal-percussion.'),
]);
