import {
  DRUM_VOICES,
  DRUM_PARAMETER_RANGES,
  DRUM_FACTORY_PRESETS,
  normalizeDrumParameters,
  renderDrumVoice,
} from './drums.js';
import { createDrumPiecePreset } from './presets.js';

export const DRUM_FAMILIES = Object.freeze({
  kick: Object.freeze(['kick']),
  snare: Object.freeze(['snare']),
  hats: Object.freeze(['closed-hat', 'open-hat']),
  toms: Object.freeze(['low-tom', 'high-tom']),
  auxiliary: Object.freeze(['clap', 'rim', 'shaker', 'metal-percussion']),
});

function assertVoice(voice) {
  if (!DRUM_VOICES.includes(voice)) throw new TypeError(`Unsupported drum voice: ${String(voice)}.`);
}

function copy(value) {
  return typeof structuredClone === 'function' ? structuredClone(value) : JSON.parse(JSON.stringify(value));
}

function snapshotOf(state) {
  return { voice: state.voice, parameters: copy(state.parameters), selectedPresetId: state.selectedPresetId };
}

export function createDrumEditorState(voice = 'kick') {
  assertVoice(voice);
  return {
    voice,
    parameters: normalizeDrumParameters(voice),
    selectedPresetId: null,
    slots: { A: null, B: null },
  };
}

export function selectDrumVoice(state, voice) {
  assertVoice(voice);
  if (state.voice === voice) return { ...state, parameters: copy(state.parameters) };
  return { ...state, voice, parameters: normalizeDrumParameters(voice), selectedPresetId: null };
}

export function selectDrumPreset(state, preset) {
  if (!preset || typeof preset !== 'object') throw new TypeError('A drum preset is required.');
  const voice = preset.voice || preset.payload?.voice;
  const parameters = preset.parameters || preset.payload?.parameters;
  assertVoice(voice);
  return {
    ...state,
    voice,
    parameters: normalizeDrumParameters(voice, parameters || {}),
    selectedPresetId: preset.id || null,
  };
}

export function selectImportedDrumPreset(state, preset) {
  if (preset?.kind !== 'drum-piece') throw new TypeError('Only versioned drum-piece presets can be imported into the Drum Piece Lab.');
  return selectDrumPreset(state, preset);
}

export function updateDrumParameter(state, parameter, value) {
  const range = DRUM_PARAMETER_RANGES[state.voice]?.[parameter];
  if (!range) throw new TypeError(`Unknown or unsupported parameter for ${state.voice}: ${parameter}.`);
  if (typeof value !== 'number' || !Number.isFinite(value)) throw new TypeError(`${parameter} must be a finite number.`);
  const normalized = normalizeDrumParameters(state.voice, { ...state.parameters, [parameter]: value });
  return { ...state, parameters: normalized, selectedPresetId: null };
}

export function resetDrumEditor(state) {
  return { ...state, parameters: normalizeDrumParameters(state.voice), selectedPresetId: null };
}

export function captureDrumSnapshot(state, slot) {
  if (!['A', 'B'].includes(slot)) throw new TypeError('Snapshot slot must be A or B.');
  return { ...state, slots: { ...state.slots, [slot]: snapshotOf(state) } };
}

export function restoreDrumSnapshot(state, slot) {
  if (!['A', 'B'].includes(slot)) throw new TypeError('Snapshot slot must be A or B.');
  const snapshot = state.slots[slot];
  if (!snapshot) throw new Error(`Snapshot slot ${slot} is empty.`);
  return { ...state, ...copy(snapshot), slots: state.slots };
}

export function suggestDrumDuplicateName(requestedName, originalName) {
  const requested = String(requestedName || '').trim();
  const original = String(originalName || '').trim() || 'Drum piece';
  return requested && requested !== original ? requested : `${original} copy`;
}

export function createEditedDrumPreset(state, name, options = {}) {
  return createDrumPiecePreset({
    ...options,
    name,
    voice: state.voice,
    parameters: state.parameters,
    description: options.description || 'Preset de síntese bioacústica editado no INSECTARIUM.',
  });
}

export class DrumPreview {
  constructor({ contextFactory = defaultContextFactory, render = renderDrumVoice, onState = () => {} } = {}) {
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

  async play(voice, parameters = {}, { velocity = 0.9, seed = 1, level = 0.82 } = {}) {
    this.stop();
    const requestId = ++this.requestId;
    const context = await this.#getContext();
    if (requestId !== this.requestId) return;
    const samples = this.render(voice, { sampleRate: context.sampleRate, velocity, seed, parameters });
    const buffer = context.createBuffer(1, samples.length, context.sampleRate);
    buffer.getChannelData(0).set(samples);
    const source = context.createBufferSource();
    const gain = context.createGain();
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
    try {
      source.start(context.currentTime);
    } catch (error) {
      this.#disconnect(source, gain);
      this.source = null;
      this.gain = null;
      this.isPlaying = false;
      this.onState('error');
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

function defaultContextFactory() {
  const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Context) throw new Error('Web Audio API indisponível neste navegador.');
  return new Context({ latencyHint: 'interactive' });
}

export function getFactoryPresetsForVoice(voice) {
  assertVoice(voice);
  return DRUM_FACTORY_PRESETS.filter(preset => preset.voice === voice);
}

export function getFactoryPresetsForFamily(family) {
  const voices = DRUM_FAMILIES[family];
  if (!voices) throw new TypeError(`Unknown drum family: ${family}.`);
  return DRUM_FACTORY_PRESETS.filter(preset => voices.includes(preset.voice));
}
