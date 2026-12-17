import { createNewTrack } from './core.js';
import { createDefaultDrumKit } from './drum-kit.js';
import { createPreset, createDrumKitPreset, validatePreset } from './presets.js';
import { createBioacousticParameters } from './bioacoustics.js';

const clone = value => typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));

function deepFreeze(value) {
  if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
  Object.freeze(value);
  Object.values(value).forEach(deepFreeze);
  return value;
}

function macro(id, label, path, min, center, max, unit = '') {
  return { id, label, default: 0.5, min: 0, max: 1, unit, targets: [{ path, min, center, max }] };
}

function trackPatch({ id, bankId, bankName, name, description, engine, params, steps, tags }) {
  const track = createNewTrack(0, 16);
  track.id = `factory-${id}`;
  track.name = name.toUpperCase();
  track.engine = engine;
  track.params = { ...track.params, ...params };
  track.steps = Array.from({ length: 16 }, (_, index) => steps.includes(index));
  const frequency = track.params.frequency;
  const decay = track.params.decay;
  const preset = createPreset({
    id: `factory-preset-${id}`, name, kind: 'track', description,
    payload: track,
  });
  return {
    id, bankId, bankName, kind: 'track', preset, description, tags,
    macros: [
      macro('mass', 'MASS', 'payload.params.frequency', Math.max(30, frequency * 0.45), frequency, Math.min(12000, frequency * 2.2), 'Hz'),
      macro('tail', 'TAIL', 'payload.params.decay', 0.05, decay, 2.5, 's'),
      macro('edge', 'EDGE', 'payload.params.noiseColor', 0, track.params.noiseColor, 1),
      macro('orbit', 'ORBIT', 'payload.params.pan', -1, track.params.pan, 1),
    ],
  };
}

function kitPatch({ id, bankId, bankName, name, description, stepCount = 16, patterns, tags }) {
  const kit = createDefaultDrumKit(stepCount);
  kit.slots.forEach((slot, index) => {
    slot.steps = Array.from({ length: stepCount }, (_, step) => (patterns[slot.id] || []).includes(step));
    slot.level = 0.78;
    slot.pan = 0;
    if (Object.hasOwn(slot.parameters, 'saturation')) slot.parameters.saturation = 0.18;
    if (Object.hasOwn(slot.parameters, 'noise')) slot.parameters.noise = 0.35;
  });
  const preset = createDrumKitPreset({ id: `factory-preset-${id}`, name, kit, description });
  return {
    id, bankId, bankName, kind: 'kit', preset, description, tags,
    ...(stepCount === 14 ? { meter: { beatsPerBar: 7, beatUnit: 8 } } : {}),
    macros: [
      macro('body', 'BODY', 'payload.slots.*.level', 0.35, 0.78, 1),
      macro('orbit', 'ORBIT', 'payload.slots.*.pan', -0.85, 0, 0.85),
      macro('grit', 'GRIT', 'payload.slots.*.parameters.saturation', 0, 0.18, 0.82),
      macro('air', 'AIR', 'payload.slots.*.parameters.noise', 0.05, 0.35, 1),
    ],
  };
}

function bioPatch({ id, bankId, bankName, name, objectId, description, parameters, tags }) {
  const payload = { objectId, parameters: { ...createBioacousticParameters(objectId), ...parameters } };
  const preset = createPreset({ id: `factory-preset-${id}`, name, kind: 'bioacoustic', description, payload });
  const values = preset.payload.parameters;
  const ranges = {
    frequency: [40, 12000], rate: [1, 240], density: [1, 24], decay: [0.04, 2.5],
    resonance: [0.05, 1], roughness: [0, 1], modulation: [0, 1], brightness: [0, 1],
  };
  const keys = ['frequency', 'density', 'decay', 'roughness'];
  const labels = ['PITCH', 'SWARM', 'TAIL', 'GRIT'];
  const macros = keys.map((key, index) => {
    const [min, max] = ranges[key];
    return macro(key, labels[index], `payload.parameters.${key}`, min, values[key], max, key === 'frequency' ? 'Hz' : key === 'decay' ? 's' : '');
  });
  return { id, bankId, bankName, kind: 'bioacoustic', preset, description, tags, macros };
}

const biopunk = {
  id: 'biopunkprei', name: 'BioPunkPrei', subtitle: 'CHITIN / COLONY / IMPACT',
  description: 'Um ecossistema elétrico de fricção, matéria, pulsação e coordenação coletiva. Texturas ásperas e ataques incisivos, com graves de substrato e densidade que cresce como uma colônia.',
  palette: 'violet-green',
  culturalNote: 'Metamorfose e vida coletiva são metáforas autorais; não são modelos de comportamento humano derivados da zoologia.',
  patches: [
    trackPatch({ id: 'biopunkprei-chitin-pulse', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Chitin Pulse', description: 'Pulsação curta e áspera: corpo grave, ataque incisivo e ruído controlado.', engine: 'PULSE', params: { frequency: 74, decay: 0.19, attackMs: 0.4, filterCutoff: 1900, filterResonance: 0.68, noiseColor: 0.82, harmonicProfile: 'Odd' }, steps: [0, 3, 7, 8, 11, 14], tags: ['kinetic', 'pulse', 'low'] }),
    trackPatch({ id: 'biopunkprei-larval-fm', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Larval FM', description: 'FM com bandas laterais ásperas e envelope curto; som de transformação em andamento.', engine: 'FM', params: { frequency: 310, decay: 0.38, fmRatio: 2.71, fmIndex: 13.5, filterCutoff: 6800, noiseColor: 0.64 }, steps: [1, 4, 6, 9, 12, 15], tags: ['fm', 'metallic', 'motion'] }),
    trackPatch({ id: 'biopunkprei-mycelium-granular', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Mycelium Granulator', description: 'Nuvem granular compacta com jitter e dispersão; matéria sonora em rede.', engine: 'GRANULAR', params: { frequency: 185, decay: 1.25, grainMs: 42, grainDensity: 36, pitchJitter: 5.5, positionSpread: 0.82, noiseColor: 0.7 }, steps: [0, 5, 10, 13], tags: ['granular', 'network', 'texture'] }),
    trackPatch({ id: 'biopunkprei-substrate-bass', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Substrate Bass', description: 'Subgrave articulado com ressonância e decaimento firme; impacto transmitido pelo chão.', engine: 'SUB', params: { frequency: 48, decay: 0.62, filterCutoff: 520, filterResonance: 0.76, noiseColor: 0.18, harmonicProfile: 'Inharmonic' }, steps: [0, 6, 8, 10, 15], tags: ['sub', 'impact', 'bass'] }),
    bioPatch({ id: 'biopunkprei-cicada-ignition', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Cicada Ignition', objectId: 'cicada-tymbal', description: 'Cliques de membrana e ressonância; uma abstração procedural de tymbalização.', parameters: { frequency: 2750, rate: 42, density: 17, decay: 0.42, resonance: 0.84, roughness: 0.72, modulation: 0.68, brightness: 0.93 }, tags: ['bioacoustic', 'tymbal', 'click'] }),
    bioPatch({ id: 'biopunkprei-swarm-lattice', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Swarm Lattice', objectId: 'swarm-chorus', description: 'Três fontes defasadas formam uma massa coletiva instável, sem representar uma espécie específica.', parameters: { frequency: 640, rate: 188, density: 23, decay: 1.85, resonance: 0.54, roughness: 0.68, modulation: 0.91, brightness: 0.63 }, tags: ['bioacoustic', 'swarm', 'chorus'] }),
    bioPatch({ id: 'biopunkprei-mantid-friction', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Mantid Friction', objectId: 'cricket-rail', description: 'Estudo autoral de estridulação. A literatura registra mecanismos estridulatórios em Mantidae, mas este patch não é gravação nem modelo biomecânico de uma espécie.', parameters: { frequency: 1850, rate: 31, density: 8, decay: 0.31, resonance: 0.76, roughness: 0.88, modulation: 0.24, brightness: 0.86 }, tags: ['bioacoustic', 'mantid', 'stridulation'] }),
    kitPatch({ id: 'biopunkprei-chitin-forge', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Chitin Forge', description: 'Kit de ataque industrial orgânico com subgrave, snaps secos e metais curtos.', patterns: { kick: [0, 6, 8, 14], snare: [4, 12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12, 14], 'open-hat': [7, 15], 'low-tom': [3, 11], 'high-tom': [5, 13], clap: [4, 12], rim: [2, 10], shaker: [1, 3, 5, 7, 9, 11, 13, 15], 'metal-percussion': [6, 14] }, tags: ['kit', 'industrial', '4-4'] }),
    kitPatch({ id: 'biopunkprei-seven-cell', bankId: 'biopunkprei', bankName: 'BioPunkPrei', name: 'Seven Cell', description: 'Kit em 7/8 com agrupamento 2+2+3 como estudo métrico editável, não rótulo de tradição.', stepCount: 14, patterns: { kick: [0, 4, 8, 11], snare: [2, 6, 12], 'closed-hat': [0, 2, 4, 6, 8, 10, 12], 'open-hat': [5, 13], 'low-tom': [3, 9], 'high-tom': [1, 11], clap: [6], rim: [2, 8], shaker: [1, 3, 5, 7, 9, 11, 13], 'metal-percussion': [4, 10] }, tags: ['kit', '7-8', 'odd-meter'] }),
  ],
};

const dragon = {
  id: 'dragon-fly', name: 'Dragon Fly', subtitle: 'AIR / GLASS / SUSPENSION',
  description: 'Um instrumento de suspensão e deslocamento: parciais inarmônicos, batimentos lentos, envelopes longos e movimento aéreo. Menos impacto, mais espaço entre os eventos.',
  palette: 'blue-rose',
  culturalNote: 'A associação japonesa da libélula à vitória e agilidade é uma referência histórica específica, não um significado universal nem uma regra astrológica.',
  patches: [
    trackPatch({ id: 'dragon-fly-glasswing-add', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Glasswing Additive', description: 'Síntese aditiva com parciais inclinados e cauda longa; vidro sem imitar um instrumento acústico específico.', engine: 'ADD', params: { frequency: 392, decay: 2.1, attackMs: 18, harmonics: 23, harmonicTilt: 2.15, harmonicProfile: 'Bell', filterCutoff: 10800, noiseColor: 0.08 }, steps: [0, 7, 12], tags: ['additive', 'glass', 'long-tail'] }),
    trackPatch({ id: 'dragon-fly-aerial-fm', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Aerial FM', description: 'FM de baixa intensidade com batimentos e modulação lenta, aberto no registro médio-alto.', engine: 'FM', params: { frequency: 880, decay: 1.8, attackMs: 22, fmRatio: 1.414, fmIndex: 2.8, filterCutoff: 9400, filterResonance: 0.18, noiseColor: 0.12 }, steps: [0, 5, 10, 15], tags: ['fm', 'aerial', 'slow'] }),
    trackPatch({ id: 'dragon-fly-blue-current', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Blue Current', description: 'TONE quase senoidal com corpo leve, movimento de filtro e respiração lenta.', engine: 'TONE', params: { frequency: 523.25, decay: 2.35, attackMs: 35, harmonics: 2, harmonicTilt: 0.28, harmonicProfile: 'Natural', filterCutoff: 4200, filterResonance: 0.12, noiseColor: 0.04 }, steps: [0, 8], tags: ['tone', 'ambient', 'clear'] }),
    trackPatch({ id: 'dragon-fly-waterline-granular', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Waterline Granular', description: 'Grãos longos, dispersão estéreo e jitter discreto; superfície refletida em movimento.', engine: 'GRANULAR', params: { frequency: 660, decay: 2.4, attackMs: 28, grainMs: 126, grainDensity: 9, pitchJitter: 1.4, positionSpread: 0.96, noiseColor: 0.22 }, steps: [0, 6, 12], tags: ['granular', 'water', 'spatial'] }),
    bioPatch({ id: 'dragon-fly-wingbeat-halo', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Wingbeat Halo', objectId: 'wingbeat-drone', description: 'Modulação periódica inspirada em tons de voo audíveis; abstração de síntese, não gravação.', parameters: { frequency: 510, rate: 168, density: 8, decay: 2.25, resonance: 0.72, roughness: 0.12, modulation: 0.78, brightness: 0.38 }, tags: ['bioacoustic', 'flight', 'drone'] }),
    bioPatch({ id: 'dragon-fly-air-cavity', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Air Cavity', objectId: 'air-jet-whistle', description: 'Ruído de fluxo excitando uma ressonância estreita; sopro e cavidade em equilíbrio.', parameters: { frequency: 4650, rate: 9, density: 4, decay: 1.35, resonance: 0.98, roughness: 0.18, modulation: 0.64, brightness: 0.9 }, tags: ['bioacoustic', 'air', 'resonance'] }),
    bioPatch({ id: 'dragon-fly-substrate-mist', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Substrate Mist', objectId: 'tremor-piping', description: 'Tremulação baixa transformada em uma nuvem de modulação suave e ressonância acoplada.', parameters: { frequency: 920, rate: 18, density: 5, decay: 2.2, resonance: 0.7, roughness: 0.12, modulation: 0.96, brightness: 0.28 }, tags: ['bioacoustic', 'tremor', 'soft'] }),
    kitPatch({ id: 'dragon-fly-glass-garden', bankId: 'dragon-fly', bankName: 'Dragon Fly', name: 'Glass Garden', description: 'Kit leve e espaçado com metais longos, ataques macios e silêncio como parte do groove.', patterns: { kick: [0, 10], snare: [8], 'closed-hat': [2, 6, 10, 14], 'open-hat': [15], 'low-tom': [5], 'high-tom': [13], clap: [8], rim: [6, 14], shaker: [3, 11], 'metal-percussion': [0, 7, 12] }, tags: ['kit', 'ambient', 'sparse'] }),
  ],
};

export const SOUND_BANKS = deepFreeze([biopunk, dragon]);
const BANK_INDEX = new Map(SOUND_BANKS.map(bank => [bank.id, bank]));
const UNSAFE_SEGMENTS = new Set(['__proto__', 'prototype', 'constructor']);

function validateMacroPath(path) {
  if (typeof path !== 'string' || !path.startsWith('payload.')) throw new TypeError('Macro target path must begin with payload.');
  const parts = path.split('.');
  if (parts.some(part => !part || UNSAFE_SEGMENTS.has(part))) throw new TypeError('Unsafe macro target path.');
  return parts;
}

function interpolateTarget(value, target) {
  const { min, center, max } = target;
  if (![min, center, max].every(Number.isFinite) || min > center || center > max) throw new RangeError('Macro target range is invalid.');
  if (value === 0.5) return center;
  const start = value < 0.5 ? min : center;
  const end = value < 0.5 ? center : max;
  const amount = value < 0.5 ? value * 2 : (value - 0.5) * 2;
  if (target.curve === 'log') {
    if (start <= 0 || end <= 0) throw new RangeError('Log macro targets must be positive.');
    return Math.exp(Math.log(start) + (Math.log(end) - Math.log(start)) * amount);
  }
  if (target.curve && target.curve !== 'linear') throw new TypeError(`Unsupported macro curve: ${target.curve}.`);
  return start + (end - start) * amount;
}

function setTarget(root, parts, value) {
  const [head, ...tail] = parts;
  if (head === '*') {
    if (!Array.isArray(root)) throw new TypeError('Wildcard macro target must address an array.');
    for (const item of root) setTarget(item, tail, value);
    return;
  }
  if (!root || typeof root !== 'object' || !Object.hasOwn(root, head)) throw new TypeError(`Unknown macro target path segment: ${head}.`);
  if (tail.length === 0) {
    if (typeof root[head] !== 'number' || !Number.isFinite(root[head])) throw new TypeError('Macro target must resolve to a finite numeric parameter.');
    root[head] = value;
    return;
  }
  setTarget(root[head], tail, value);
}

export function getSoundBank(bankId) {
  const bank = BANK_INDEX.get(bankId);
  if (!bank) throw new TypeError(`Unknown sound bank: ${String(bankId)}.`);
  return clone(bank);
}

export function getBankPatch(bankId, patchId) {
  const bank = BANK_INDEX.get(bankId);
  if (!bank) throw new TypeError(`Unknown sound bank: ${String(bankId)}.`);
  const patch = bank.patches.find(item => item.id === patchId);
  if (!patch) throw new TypeError(`Unknown patch: ${String(patchId)}.`);
  return clone(patch);
}

export function getPatchMacroDefaults(patch) {
  if (!patch || !Array.isArray(patch.macros)) throw new TypeError('Invalid sound bank patch.');
  return Object.fromEntries(patch.macros.map(item => [item.id, item.default]));
}

export function applyPatchMacros(patch, macroValues = {}) {
  if (!patch || !patch.preset || !Array.isArray(patch.macros)) throw new TypeError('Invalid sound bank patch.');
  if (!macroValues || typeof macroValues !== 'object' || Array.isArray(macroValues)) throw new TypeError('Macro values must be an object.');
  const allowed = new Set(patch.macros.map(item => item.id));
  for (const key of Object.keys(macroValues)) if (!allowed.has(key)) throw new TypeError(`Unknown macro: ${key}.`);
  const result = clone(patch.preset);
  for (const item of patch.macros) {
    const value = macroValues[item.id] === undefined ? item.default : macroValues[item.id];
    if (typeof value !== 'number' || !Number.isFinite(value) || value < item.min || value > item.max) throw new RangeError(`Macro ${item.id} must be finite and between ${item.min} and ${item.max}.`);
    for (const target of item.targets) {
      const parts = validateMacroPath(target.path);
      setTarget(result, parts, interpolateTarget(value, target));
    }
  }
  const validation = validatePreset(result);
  if (!validation.valid) throw new TypeError(`Macro result is not a valid preset: ${validation.errors.join('; ')}`);
  return result;
}
