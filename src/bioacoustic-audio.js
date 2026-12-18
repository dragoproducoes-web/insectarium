import { BIOACOUSTIC_OBJECTS, normalizeBioacousticParameters, renderBioacousticObject } from './bioacoustics.js';

const CACHE_LIMIT = 64;
const SILENCE = 0.0001;
const OBJECT_IDS = new Set(BIOACOUSTIC_OBJECTS.map(item => item.id));

function cacheKey(voice, sampleRate) {
  return JSON.stringify([voice.objectId, sampleRate, voice.parameters || {}]);
}

export class BioacousticAudioEngine {
  constructor({ context, destination = context?.destination, renderVoice = renderBioacousticObject, cacheLimit = CACHE_LIMIT } = {}) {
    if (!context || typeof context.createBuffer !== 'function') throw new TypeError('A live AudioContext is required for bioacoustic scheduling.');
    if (!destination || typeof destination.connect !== 'function') throw new TypeError('A valid Web Audio destination with a connect() method is required.');
    if (typeof renderVoice !== 'function') throw new TypeError('A bioacoustic renderer is required.');
    this.context = context;
    this.destination = destination;
    this.renderVoice = renderVoice;
    const limit = Number(cacheLimit);
    this.cacheLimit = Number.isFinite(limit) ? Math.max(1, Math.min(256, Math.trunc(limit))) : CACHE_LIMIT;
    this.bufferCache = new Map();
    this.activeVoices = new Set();
  }

  #bufferFor(voice) {
    if (!OBJECT_IDS.has(voice.objectId)) throw new TypeError(`Unsupported bioacoustic object: ${String(voice.objectId)}.`);
    const parameters = normalizeBioacousticParameters(voice.objectId, voice.parameters || {});
    const normalized = { ...voice, parameters };
    const key = cacheKey(normalized, this.context.sampleRate);
    if (this.bufferCache.has(key)) {
      const buffer = this.bufferCache.get(key);
      this.bufferCache.delete(key);
      this.bufferCache.set(key, buffer);
      return buffer;
    }
    const duration = Math.max(0.08, Math.min(4, parameters.decay * 1.2));
    const samples = this.renderVoice(voice.objectId, {
      sampleRate: this.context.sampleRate,
      duration,
      seed: 1,
      velocity: 1,
      parameters,
    });
    if (!(samples instanceof Float32Array) || samples.length < 1) throw new TypeError(`Bioacoustic renderer returned no samples for ${voice.objectId}.`);
    const buffer = this.context.createBuffer(1, samples.length, this.context.sampleRate);
    buffer.getChannelData(0).set(samples);
    this.bufferCache.set(key, buffer);
    while (this.bufferCache.size > this.cacheLimit) this.bufferCache.delete(this.bufferCache.keys().next().value);
    return buffer;
  }

  #removeVoice(voice) {
    if (!voice || !voice.active) return;
    voice.active = false;
    this.activeVoices.delete(voice);
    try { voice.source.disconnect(); } catch { /* already disconnected */ }
    try { voice.gain.disconnect(); } catch { /* already disconnected */ }
    try { voice.panner?.disconnect(); } catch { /* already disconnected */ }
  }

  schedule(voice, when, destination = this.destination) {
    if (!this.context) throw new Error('Bioacoustic audio engine has been destroyed.');
    if (!voice || typeof voice !== 'object') throw new TypeError('A bioacoustic voice is required.');
    if (!Number.isFinite(when) || when < 0) throw new RangeError('Bioacoustic event time must be a non-negative audio-clock time.');
    if (!destination || typeof destination.connect !== 'function') throw new TypeError('A valid Web Audio destination with a connect() method is required.');
    const level = Number(voice.level);
    const pan = Number(voice.pan);
    if (!Number.isFinite(level) || level < 0 || level > 1) throw new RangeError('Bioacoustic voice level must be between 0 and 1.');
    if (!Number.isFinite(pan) || pan < -1 || pan > 1) throw new RangeError('Bioacoustic voice pan must be between -1 and 1.');
    const parameters = normalizeBioacousticParameters(voice.objectId, voice.parameters || {});
    const normalizedVoice = { ...voice, parameters };
    const buffer = this.#bufferFor(normalizedVoice);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    const panner = this.context.createStereoPanner?.() || null;
    source.buffer = buffer;
    if (source.playbackRate) source.playbackRate.value = 1;
    gain.gain.setValueAtTime(level === 0 ? 0 : SILENCE, when);
    gain.gain.linearRampToValueAtTime(level, when + 0.002);
    source.connect(gain);
    if (panner) {
      panner.pan.setValueAtTime(pan, when);
      gain.connect(panner);
      panner.connect(destination);
    } else gain.connect(destination);
    const active = {
      source, gain, panner, when, level, active: true,
      voiceId: String(voice.id ?? ''),
      objectId: voice.objectId,
      parameters,
      renderedFrequency: parameters.frequency,
      stepIndex: Number.isInteger(voice.stepIndex) ? voice.stepIndex : null,
    };
    this.activeVoices.add(active);
    source.onended = () => this.#removeVoice(active);
    try { source.start(when); } catch (error) { this.#removeVoice(active); throw error; }
    return active;
  }

  updateVoiceParameters(voiceId, nextParameters) {
    if (!this.context) return 0;
    const id = String(voiceId);
    let updated = 0;
    const time = this.context.currentTime || 0;
    for (const voice of this.activeVoices) {
      if (!voice.active || voice.voiceId !== id) continue;
      const parameters = normalizeBioacousticParameters(voice.objectId, nextParameters || {});
      if (JSON.stringify(parameters) === JSON.stringify(voice.parameters)) continue;
      const buffer = this.#bufferFor({ objectId: voice.objectId, parameters });
      const elapsed = Math.max(0, time - voice.when);
      const bufferDuration = Number(buffer.duration) || (buffer.length / Math.max(1, buffer.sampleRate));
      const offset = Math.min(elapsed, Math.max(0, bufferDuration - 0.002));
      const source = this.context.createBufferSource();
      const gain = this.context.createGain();
      source.buffer = buffer;
      if (source.playbackRate) source.playbackRate.value = 1;
      gain.gain.setValueAtTime(SILENCE, time);
      gain.gain.linearRampToValueAtTime(voice.level, time + 0.018);
      source.connect(gain);
      if (voice.panner) gain.connect(voice.panner);
      else gain.connect(this.destination);
      const oldSource = voice.source;
      const oldGain = voice.gain;
      oldGain.gain.cancelScheduledValues?.(time);
      oldGain.gain.setValueAtTime?.(Math.max(SILENCE, oldGain.gain.value || voice.level), time);
      oldGain.gain.linearRampToValueAtTime(SILENCE, time + 0.018);
      oldSource.onended = () => {
        try { oldSource.disconnect(); } catch { /* already disconnected */ }
        try { oldGain.disconnect(); } catch { /* already disconnected */ }
      };
      source.onended = () => {
        if (voice.active && voice.source === source) this.#removeVoice(voice);
        else {
          try { source.disconnect(); } catch { /* already disconnected */ }
          try { gain.disconnect(); } catch { /* already disconnected */ }
        }
      };
      try {
        source.start(time, offset);
        try { oldSource.stop(time + 0.025); } catch { /* already stopped */ }
      } catch (error) {
        try { source.disconnect(); } catch { /* already disconnected */ }
        try { gain.disconnect(); } catch { /* already disconnected */ }
        continue;
      }
      voice.source = source;
      voice.gain = gain;
      voice.when = time - offset;
      voice.parameters = parameters;
      voice.renderedFrequency = parameters.frequency;
      updated += 1;
    }
    return updated;
  }

  updateVoicePitch(voiceId, stepPitches = []) {
    if (!this.context) return 0;
    const id = String(voiceId);
    const time = this.context.currentTime || 0;
    let updated = 0;
    for (const voice of this.activeVoices) {
      if (!voice.active || voice.voiceId !== id || !Number.isInteger(voice.stepIndex) || !voice.source.playbackRate) continue;
      const midi = stepPitches[voice.stepIndex];
      if (!Number.isFinite(midi)) continue;
      const target = Math.max(40, Math.min(12000, 440 * (2 ** ((midi - 69) / 12))));
      const ratio = Math.max(0.25, Math.min(4, target / Math.max(1, voice.renderedFrequency)));
      const param = voice.source.playbackRate;
      param.cancelScheduledValues?.(time);
      if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(ratio, time, 0.02);
      else if (typeof param.setValueAtTime === 'function') param.setValueAtTime(ratio, time);
      else param.value = ratio;
      updated += 1;
    }
    return updated;
  }

  stopAll(when = this.context?.currentTime ?? 0) {
    const stopAt = Number.isFinite(when) ? Math.max(0, when) : this.context.currentTime;
    for (const voice of [...this.activeVoices]) {
      try { voice.gain.gain.cancelScheduledValues?.(stopAt); } catch { /* unsupported */ }
      try { voice.source.stop(stopAt); } catch { /* already stopped */ }
      this.#removeVoice(voice);
    }
  }

  activeCount() { return this.activeVoices.size; }
  cacheStats() { return { entries: this.bufferCache.size, active: this.activeVoices.size }; }

  destroy() {
    this.stopAll();
    this.bufferCache.clear();
    this.context = null;
    this.destination = null;
  }
}
