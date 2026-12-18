import { midiNoteToFrequency } from './music-theory.js';

export const DJERIDUNG_DEFAULTS = Object.freeze({
  note: 36,
  waveform: 'triangle',
  level: 0.18,
  subLevel: 0.28,
  fifthLevel: 0.10,
  octaveLevel: 0.06,
  cutoff: 2400,
  resonance: 1.2,
  vibratoRate: 0.18,
  vibratoDepth: 3.5,
  pan: 0,
  fadeIn: 1.5,
  fadeOut: 2,
  partial3Level: 0,
  partial4Level: 0,
  partial5Level: 0,
  breathLevel: 0,
  breathCutoff: 5200,
  bodyLevel: 0,
  formant1Frequency: 420,
  formant1Q: 2,
  formant2Frequency: 1800,
  formant2Q: 3,
});

const WAVEFORMS = new Set(['sine', 'triangle', 'sawtooth', 'square']);
const LIMITS = Object.freeze({
  note: [24, 95],
  level: [0, 0.6],
  subLevel: [0, 0.6],
  fifthLevel: [0, 0.45],
  octaveLevel: [0, 0.35],
  cutoff: [80, 12000],
  resonance: [0.1, 18],
  vibratoRate: [0.05, 8],
  vibratoDepth: [0, 25],
  pan: [-1, 1],
  fadeIn: [0, 10],
  fadeOut: [0, 10],
  partial3Level: [0, 0.6],
  partial4Level: [0, 0.6],
  partial5Level: [0, 0.6],
  breathLevel: [0, 0.5],
  breathCutoff: [80, 12000],
  bodyLevel: [0, 0.5],
  formant1Frequency: [80, 12000],
  formant1Q: [0.1, 18],
  formant2Frequency: [80, 12000],
  formant2Q: [0.1, 18],
});

const clamp = (value, [minimum, maximum]) => Math.max(minimum, Math.min(maximum, value));
const readNumber = (value, fallback, bounds) => {
  const number = Number(value);
  return clamp(Number.isFinite(number) ? number : fallback, bounds);
};

export function normalizeDjeridungSettings(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  const settings = {};
  for (const [key, bounds] of Object.entries(LIMITS)) {
    settings[key] = readNumber(source[key], DJERIDUNG_DEFAULTS[key], bounds);
  }
  settings.note = Math.round(settings.note);
  settings.waveform = WAVEFORMS.has(source.waveform) ? source.waveform : DJERIDUNG_DEFAULTS.waveform;
  return settings;
}

function smoothParam(param, value, time, timeConstant = 0.025) {
  if (!param) return;
  param.cancelScheduledValues?.(time);
  if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(value, time, timeConstant);
  else if (typeof param.setValueAtTime === 'function') param.setValueAtTime(value, time);
  else param.value = value;
}

function rampParam(param, value, time, duration) {
  if (!param) return;
  param.cancelScheduledValues?.(time);
  const current = Number.isFinite(param.value) ? Math.max(0.0001, param.value) : 0.0001;
  param.setValueAtTime?.(current, time);
  if (typeof param.linearRampToValueAtTime === 'function') param.linearRampToValueAtTime(value, time + duration);
  else if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(value, time, Math.max(0.01, duration / 4));
  else param.value = value;
}

export class DjeridungGenerator {
  constructor({ context, destination } = {}) {
    this.context = context || null;
    this.destination = destination || null;
    this.settings = normalizeDjeridungSettings();
    this.graph = null;
    this.isPlaying = false;
  }

  #createGraph() {
    if (!this.context || !this.destination) throw new Error('Djeridung precisa de um contexto de áudio e uma saída ativos.');
    const context = this.context;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    const panner = typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : null;
    const outputGain = context.createGain();
    if (panner) {
      filter.connect(panner);
      panner.connect(outputGain);
    } else filter.connect(outputGain);
    outputGain.connect(this.destination);

    const voices = [
      { name: 'fundamental', multiplier: 1, levelKey: null },
      { name: 'sub', multiplier: 0.5, levelKey: 'subLevel' },
      { name: 'fifth', multiplier: 1.5, levelKey: 'fifthLevel' },
      { name: 'octave', multiplier: 2, levelKey: 'octaveLevel' },
    ].map(voice => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.connect(gain);
      gain.connect(filter);
      return { ...voice, oscillator, gain };
    });

    const vibrato = context.createOscillator();
    const vibratoGain = context.createGain();
    vibrato.type = 'sine';
    vibrato.connect(vibratoGain);
    for (const voice of voices) vibratoGain.connect(voice.oscillator.detune);
    return { filter, panner, outputGain, voices, vibrato, vibratoGain, startedAt: context.currentTime || 0, stopping: false, cleaned: false };
  }

  #applySettings(settings, { rampOutput = false } = {}) {
    const graph = this.graph;
    if (!graph) return;
    const time = this.context.currentTime || 0;
    const baseFrequency = midiNoteToFrequency(settings.note);
    smoothParam(graph.filter.frequency, settings.cutoff, time);
    smoothParam(graph.filter.Q, settings.resonance, time);
    if (graph.panner) smoothParam(graph.panner.pan, settings.pan, time);
    smoothParam(graph.vibrato.frequency, settings.vibratoRate, time);
    smoothParam(graph.vibratoGain.gain, settings.vibratoDepth, time);

    for (const voice of graph.voices) {
      const frequency = Math.min(baseFrequency * voice.multiplier, this.context.sampleRate * 0.45);
      smoothParam(voice.oscillator.frequency, frequency, time);
      if (voice.name === 'fundamental') voice.oscillator.type = settings.waveform;
      else voice.oscillator.type = 'sine';
      const balance = voice.levelKey ? settings[voice.levelKey] : 1;
      smoothParam(voice.gain.gain, balance, time);
    }
    if (rampOutput) rampParam(graph.outputGain.gain, Math.max(0.0001, settings.level), time, 0.07);
    else smoothParam(graph.outputGain.gain, Math.max(0.0001, settings.level), time);
  }

  start(input = this.settings) {
    const next = normalizeDjeridungSettings({ ...this.settings, ...(input || {}) });
    if (this.isPlaying && this.graph && !this.graph.stopping) {
      this.settings = next;
      this.#applySettings(next);
      return true;
    }
    if (this.graph) this.#cleanupGraph(this.graph);
    this.settings = next;
    const graph = this.#createGraph();
    this.graph = graph;
    this.isPlaying = true;
    const time = graph.startedAt;
    for (const voice of graph.voices) {
      voice.oscillator.type = voice.name === 'fundamental' ? next.waveform : 'sine';
      voice.oscillator.frequency.setValueAtTime?.(midiNoteToFrequency(next.note) * voice.multiplier, time);
      voice.gain.gain.setValueAtTime?.(0.0001, time);
      voice.gain.gain.linearRampToValueAtTime?.(voice.name === 'fundamental' ? 1 : next[voice.levelKey], time + 0.04);
      voice.oscillator.start(time);
    }
    graph.filter.frequency.setValueAtTime?.(next.cutoff, time);
    graph.filter.Q.setValueAtTime?.(next.resonance, time);
    if (graph.panner) graph.panner.pan.setValueAtTime?.(next.pan, time);
    graph.vibrato.frequency.setValueAtTime?.(next.vibratoRate, time);
    graph.vibratoGain.gain.setValueAtTime?.(next.vibratoDepth, time);
    graph.vibrato.start(time);
    graph.outputGain.gain.cancelScheduledValues?.(time);
    graph.outputGain.gain.setValueAtTime?.(0, time);
    if (next.fadeIn === 0) graph.outputGain.gain.setValueAtTime?.(next.level, time);
    else graph.outputGain.gain.linearRampToValueAtTime?.(next.level, time + next.fadeIn);
    graph.envelope = { startTime: time, startLevel: 0, targetLevel: next.level, fadeIn: next.fadeIn };
    return true;
  }

  update(input = {}) {
    this.settings = normalizeDjeridungSettings({ ...this.settings, ...(input || {}) });
    if (!this.isPlaying || !this.graph || this.graph.stopping) return false;
    this.#applySettings(this.settings);
    return true;
  }

  stop() {
    if (!this.isPlaying || !this.graph || this.graph.stopping) return false;
    const graph = this.graph;
    this.isPlaying = false;
    graph.stopping = true;
    const time = this.context.currentTime || 0;
    const elapsed = Math.max(0, time - graph.envelope.startTime);
    const fadeIn = graph.envelope.fadeIn;
    const currentLevel = fadeIn === 0 || elapsed >= fadeIn
      ? graph.envelope.targetLevel
      : graph.envelope.startLevel + (graph.envelope.targetLevel - graph.envelope.startLevel) * (elapsed / fadeIn);
    const fadeOut = this.settings.fadeOut;
    const stopAt = time + fadeOut;
    graph.outputGain.gain.cancelScheduledValues?.(time);
    graph.outputGain.gain.setValueAtTime?.(currentLevel, time);
    if (fadeOut === 0) graph.outputGain.gain.setValueAtTime?.(0, time);
    else graph.outputGain.gain.linearRampToValueAtTime?.(0, stopAt);
    let remaining = graph.voices.length + 1;
    const finished = () => {
      remaining -= 1;
      if (remaining <= 0) this.#cleanupGraph(graph);
    };
    for (const voice of graph.voices) {
      voice.oscillator.onended = finished;
      try { voice.oscillator.stop(stopAt); } catch { finished(); }
    }
    graph.vibrato.onended = finished;
    try { graph.vibrato.stop(stopAt); } catch { finished(); }
    return true;
  }

  #cleanupGraph(graph) {
    if (!graph || graph.cleaned) return;
    graph.cleaned = true;
    const nodes = [
      ...graph.voices.flatMap(voice => [voice.oscillator, voice.gain]),
      graph.vibrato, graph.vibratoGain, graph.filter, graph.panner, graph.outputGain,
    ];
    for (const node of nodes) {
      try { node?.disconnect?.(); } catch { /* node already disconnected */ }
    }
    if (this.graph === graph) this.graph = null;
  }

  destroy() {
    if (this.isPlaying) this.stop();
    if (this.graph) this.#cleanupGraph(this.graph);
    this.isPlaying = false;
    this.destination = null;
    this.context = null;
  }
}
