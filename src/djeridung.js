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
    this.scheduledVoices = new Set();
  }

  #createGraph() {
    if (!this.context || !this.destination) throw new Error('Djeridung precisa de um contexto de áudio e uma saída ativos.');
    const context = this.context;
    const sourceBus = context.createGain();
    const mainFilter = context.createBiquadFilter();
    mainFilter.type = 'lowpass';
    const mainGain = context.createGain();
    const mixBus = context.createGain();
    const panner = typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : null;
    const outputGain = context.createGain();
    sourceBus.connect(mainFilter); mainFilter.connect(mainGain); mainGain.connect(mixBus);
    const formants = [1, 2].map(index => {
      const filter = context.createBiquadFilter(); filter.type = 'bandpass';
      const gain = context.createGain(); sourceBus.connect(filter); filter.connect(gain); gain.connect(mixBus);
      return { filter, gain, index };
    });
    const breathHighpass = context.createBiquadFilter(); breathHighpass.type = 'highpass'; breathHighpass.frequency.value = 350;
    const breathLowpass = context.createBiquadFilter(); breathLowpass.type = 'lowpass';
    const breathGain = context.createGain(); breathHighpass.connect(breathLowpass); breathLowpass.connect(breathGain); breathGain.connect(sourceBus);
    const noiseSource = context.createBufferSource();
    const noiseBuffer = context.createBuffer(1, Math.max(1, Math.floor(context.sampleRate * 2)), context.sampleRate);
    const noiseData = noiseBuffer.getChannelData(0); let seed = 0x1f123bb5;
    for (let index = 0; index < noiseData.length; index += 1) { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; noiseData[index] = ((seed >>> 0) / 2147483648) - 1; }
    noiseSource.buffer = noiseBuffer; noiseSource.loop = true; noiseSource.connect(breathHighpass);
    const voices = [
      { name: 'fundamental', multiplier: 1, levelKey: null },
      { name: 'sub', multiplier: 0.5, levelKey: 'subLevel' },
      { name: 'fifth', multiplier: 1.5, levelKey: 'fifthLevel' },
      { name: 'octave', multiplier: 2, levelKey: 'octaveLevel' },
      { name: 'partial3', multiplier: 3, levelKey: 'partial3Level' },
      { name: 'partial4', multiplier: 4, levelKey: 'partial4Level' },
      { name: 'partial5', multiplier: 5, levelKey: 'partial5Level' },
    ].map(voice => {
      const oscillator = context.createOscillator(); const gain = context.createGain();
      oscillator.connect(gain); gain.connect(sourceBus); return { ...voice, oscillator, gain };
    });
    const vibrato = context.createOscillator(); const vibratoGain = context.createGain();
    vibrato.type = 'sine'; vibrato.connect(vibratoGain);
    for (const voice of voices) vibratoGain.connect(voice.oscillator.detune);
    if (panner) { mixBus.connect(panner); panner.connect(outputGain); } else mixBus.connect(outputGain);
    outputGain.connect(this.destination);
    return { sourceBus, mainFilter, mainGain, mixBus, panner, outputGain, voices, vibrato, vibratoGain, formants, breathHighpass, breathLowpass, breathGain, noiseSource, startedAt: context.currentTime || 0, stopping: false, cleaned: false, envelope: null };
  }

  #applySettings(settings) {
    const graph = this.graph; if (!graph) return;
    const time = this.context.currentTime || 0; const baseFrequency = midiNoteToFrequency(settings.note);
    smoothParam(graph.mainFilter.frequency, settings.cutoff, time); smoothParam(graph.mainFilter.Q, settings.resonance, time);
    smoothParam(graph.breathLowpass.frequency, settings.breathCutoff, time); smoothParam(graph.breathGain.gain, settings.breathLevel, time);
    smoothParam(graph.mainGain.gain, 1, time);
    smoothParam(graph.formants[0].filter.frequency, settings.formant1Frequency, time); smoothParam(graph.formants[0].filter.Q, settings.formant1Q, time);
    smoothParam(graph.formants[1].filter.frequency, settings.formant2Frequency, time); smoothParam(graph.formants[1].filter.Q, settings.formant2Q, time);
    smoothParam(graph.formants[0].gain.gain, settings.bodyLevel * 0.5, time); smoothParam(graph.formants[1].gain.gain, settings.bodyLevel * 0.5, time);
    if (graph.panner) smoothParam(graph.panner.pan, settings.pan, time);
    smoothParam(graph.vibrato.frequency, settings.vibratoRate, time); smoothParam(graph.vibratoGain.gain, settings.vibratoDepth, time);
    for (const voice of graph.voices) {
      smoothParam(voice.oscillator.frequency, Math.min(baseFrequency * voice.multiplier, this.context.sampleRate * 0.45), time);
      voice.oscillator.type = voice.name === 'fundamental' ? settings.waveform : 'sine';
      smoothParam(voice.gain.gain, voice.levelKey ? settings[voice.levelKey] : 1, time);
    }
    const current = this.#envelopeLevel(graph, time);
    graph.outputGain.gain.cancelScheduledValues?.(time); graph.outputGain.gain.setValueAtTime?.(current, time);
    graph.outputGain.gain.linearRampToValueAtTime?.(settings.level, time + 0.03);
    graph.envelope = { startTime: time, startLevel: current, targetLevel: settings.level, fadeIn: 0.03 };
  }

  #envelopeLevel(graph, time) {
    const envelope = graph?.envelope; if (!envelope) return 0;
    const elapsed = Math.max(0, time - envelope.startTime);
    if (!envelope.fadeIn || elapsed >= envelope.fadeIn) return envelope.targetLevel;
    return envelope.startLevel + (envelope.targetLevel - envelope.startLevel) * (elapsed / envelope.fadeIn);
  }

  start(input = this.settings) {
    const next = normalizeDjeridungSettings({ ...this.settings, ...(input || {}) });
    if (this.isPlaying && this.graph && !this.graph.stopping) { this.settings = next; this.#applySettings(next); return true; }
    if (this.graph) this.#cleanupGraph(this.graph);
    this.settings = next; const graph = this.#createGraph(); graph.fadeOut = next.fadeOut; this.graph = graph; this.isPlaying = true;
    const time = graph.startedAt; const baseFrequency = midiNoteToFrequency(next.note);
    for (const voice of graph.voices) {
      voice.oscillator.type = voice.name === 'fundamental' ? next.waveform : 'sine';
      voice.oscillator.frequency.setValueAtTime?.(Math.min(baseFrequency * voice.multiplier, this.context.sampleRate * 0.45), time);
      voice.gain.gain.setValueAtTime?.(voice.levelKey ? next[voice.levelKey] : 1, time); voice.oscillator.start(time);
    }
    graph.mainFilter.frequency.setValueAtTime?.(next.cutoff, time); graph.mainFilter.Q.setValueAtTime?.(next.resonance, time);
    graph.breathLowpass.frequency.setValueAtTime?.(next.breathCutoff, time); graph.breathGain.gain.setValueAtTime?.(next.breathLevel, time);
    graph.formants[0].filter.frequency.setValueAtTime?.(next.formant1Frequency, time); graph.formants[0].filter.Q.setValueAtTime?.(next.formant1Q, time);
    graph.formants[1].filter.frequency.setValueAtTime?.(next.formant2Frequency, time); graph.formants[1].filter.Q.setValueAtTime?.(next.formant2Q, time);
    graph.formants[0].gain.gain.setValueAtTime?.(next.bodyLevel * 0.5, time); graph.formants[1].gain.gain.setValueAtTime?.(next.bodyLevel * 0.5, time);
    if (graph.panner) graph.panner.pan.setValueAtTime?.(next.pan, time);
    graph.vibrato.frequency.setValueAtTime?.(next.vibratoRate, time); graph.vibratoGain.gain.setValueAtTime?.(next.vibratoDepth, time);
    graph.vibrato.start(time); graph.noiseSource.start(time);
    graph.outputGain.gain.cancelScheduledValues?.(time); graph.outputGain.gain.setValueAtTime?.(0, time);
    if (next.fadeIn === 0) graph.outputGain.gain.setValueAtTime?.(next.level, time);
    else graph.outputGain.gain.linearRampToValueAtTime?.(next.level, time + next.fadeIn);
    graph.envelope = { startTime: time, startLevel: 0, targetLevel: next.level, fadeIn: next.fadeIn };
    return true;
  }

  scheduleNote(midi, startTime, endTime, velocity = 0.8, input = this.settings) {
    if (!this.context || !this.destination) throw new Error('Djeridung precisa de um contexto de áudio ativo.');
    const start = Number(startTime), end = Number(endTime), note = Math.max(0, Math.min(127, Math.round(Number(midi))));
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) throw new RangeError('Duração da nota DJERIDUNG inválida.');
    const settings = normalizeDjeridungSettings(input || {});
    const level = Math.max(0, Math.min(1, Number(velocity) || 0));
    const context = this.context;
    const base = midiNoteToFrequency(note);
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(settings.cutoff, context.sampleRate * 0.45), start);
    filter.Q.setValueAtTime(settings.resonance, start);
    const envelope = context.createGain();
    const panner = context.createStereoPanner?.() || null;
    filter.connect(envelope);
    if (panner) { envelope.connect(panner); panner.connect(this.destination); }
    else envelope.connect(this.destination);
    const noteDuration = end - start;
    const attack = Math.min(noteDuration * 0.25, 0.08, Math.max(0.003, settings.fadeIn * 0.08));
    const release = Math.min(noteDuration * 0.25, 0.12, Math.max(0.003, settings.fadeOut * 0.08));
    const peak = Math.min(0.8, settings.level * level);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.linearRampToValueAtTime(Math.max(0.0001, peak), Math.min(end, start + attack));
    envelope.gain.setValueAtTime(Math.max(0.0001, peak), Math.min(end, Math.max(start + attack, end - release)));
    envelope.gain.linearRampToValueAtTime(0.0001, end);
    if (panner) panner.pan.setValueAtTime(settings.pan, start);
    const partials = [
      [1, 1, settings.waveform], [0.5, settings.subLevel, 'sine'],
      [1.5, settings.fifthLevel, 'sine'], [2, settings.octaveLevel, 'sine'],
      [3, settings.partial3Level, 'sine'], [4, settings.partial4Level, 'sine'],
      [5, settings.partial5Level, 'sine'],
    ];
    const oscillators = partials.map(([ratio, gainValue, waveform]) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = waveform;
      oscillator.frequency.setValueAtTime(Math.min(base * ratio, context.sampleRate * 0.45), start);
      gain.gain.setValueAtTime(gainValue, start);
      oscillator.connect(gain); gain.connect(filter);
      oscillator.start(start); oscillator.stop(end + 0.015);
      return { oscillator, gain };
    });
    const vibrato = context.createOscillator();
    const vibratoGain = context.createGain();
    vibrato.type = 'sine';
    vibrato.frequency.setValueAtTime(settings.vibratoRate, start);
    vibratoGain.gain.setValueAtTime(settings.vibratoDepth, start);
    vibrato.connect(vibratoGain);
    for (const item of oscillators) vibratoGain.connect(item.oscillator.detune);
    vibrato.start(start); vibrato.stop(end + 0.015);
    const voice = { oscillators, vibrato, vibratoGain, filter, envelope, panner, active: true };
    this.scheduledVoices.add(voice);
    let remaining = oscillators.length + 1;
    const finish = () => {
      remaining -= 1;
      if (remaining > 0 || !voice.active) return;
      voice.active = false;
      this.scheduledVoices.delete(voice);
      for (const node of [...oscillators.flatMap(item => [item.oscillator, item.gain]), vibrato, vibratoGain, filter, envelope, panner]) {
        try { node?.disconnect?.(); } catch { /* already disconnected */ }
      }
    };
    for (const item of oscillators) item.oscillator.onended = finish;
    vibrato.onended = finish;
    return voice;
  }

  stopScheduledNotes(when = this.context?.currentTime ?? 0) {
    const time = Math.max(0, Number(when) || 0);
    for (const voice of [...this.scheduledVoices]) {
      if (!voice.active) continue;
      voice.envelope.gain.cancelScheduledValues?.(time);
      voice.envelope.gain.setValueAtTime?.(Math.max(0.0001, voice.envelope.gain.value || 0.1), time);
      voice.envelope.gain.linearRampToValueAtTime?.(0.0001, time + 0.02);
      for (const source of [...voice.oscillators.map(item => item.oscillator), voice.vibrato]) {
        try { source.stop(time + 0.025); } catch { /* already stopped */ }
      }
    }
  }

  update(input = {}) {
    this.settings = normalizeDjeridungSettings({ ...this.settings, ...(input || {}) });
    if (!this.isPlaying || !this.graph || this.graph.stopping) return false;
    this.#applySettings(this.settings);
    return true;
  }

  stop() {
    if (!this.isPlaying || !this.graph || this.graph.stopping) return false;
    const graph = this.graph; this.isPlaying = false; graph.stopping = true;
    const time = this.context.currentTime || 0; const currentLevel = this.#envelopeLevel(graph, time);
    const fadeOut = graph.fadeOut; const stopAt = time + fadeOut;
    graph.outputGain.gain.cancelScheduledValues?.(time); graph.outputGain.gain.setValueAtTime?.(currentLevel, time);
    if (fadeOut === 0) graph.outputGain.gain.setValueAtTime?.(0, time);
    else graph.outputGain.gain.linearRampToValueAtTime?.(0, stopAt);
    const sources = [...graph.voices.map(voice => voice.oscillator), graph.vibrato, graph.noiseSource];
    let remaining = sources.length;
    const finished = () => { remaining -= 1; if (remaining <= 0) this.#cleanupGraph(graph); };
    for (const source of sources) { source.onended = finished; try { source.stop(stopAt); } catch { finished(); } }
    return true;
  }

  #cleanupGraph(graph) {
    if (!graph || graph.cleaned) return;
    graph.cleaned = true;
    const nodes = [
      ...graph.voices.flatMap(voice => [voice.oscillator, voice.gain]), graph.vibrato, graph.vibratoGain, graph.noiseSource,
      graph.sourceBus, graph.mainFilter, graph.mainGain, graph.mixBus,
      ...graph.formants.flatMap(formant => [formant.filter, formant.gain]),
      graph.breathHighpass, graph.breathLowpass, graph.breathGain, graph.panner, graph.outputGain,
    ];
    for (const node of nodes) { try { node?.disconnect?.(); } catch { /* node already disconnected */ } }
    if (this.graph === graph) this.graph = null;
  }

  destroy() {
    this.stopScheduledNotes();
    if (this.isPlaying) this.stop();
    if (this.graph) this.#cleanupGraph(this.graph);
    this.isPlaying = false;
    this.destination = null;
    this.context = null;
  }
}
