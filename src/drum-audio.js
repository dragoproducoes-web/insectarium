import { renderDrumVoice } from './drums.js';

const CACHE_LIMIT = 96;
const SILENCE = 0.0001;
const CHOKE_RAMP_SECONDS = 0.008;
const CHOKE_STOP_SECONDS = 0.01;

function cacheKeyFor(slot, sampleRate) {
  return JSON.stringify([slot.voice, sampleRate, slot.parameters]);
}

export class DrumAudioEngine {
  constructor({ context, masterGain, renderVoice = renderDrumVoice, cacheLimit = CACHE_LIMIT } = {}) {
    if (!context || typeof context.createBuffer !== 'function') throw new TypeError('A live AudioContext is required for drum scheduling.');
    if (!masterGain || typeof masterGain.connect !== 'function') throw new TypeError('A master gain node is required for drum scheduling.');
    if (typeof renderVoice !== 'function') throw new TypeError('A drum voice renderer is required.');
    this.context = context;
    this.masterGain = masterGain;
    this.renderVoice = renderVoice;
    const requestedCacheLimit = Number(cacheLimit);
    this.cacheLimit = Number.isFinite(requestedCacheLimit) ? Math.max(1, Math.min(512, Math.trunc(requestedCacheLimit))) : CACHE_LIMIT;
    this.bufferCache = new Map();
    this.activeVoices = new Set();
    this.chokeGroups = new Map();
  }

  #bufferFor(slot) {
    const key = cacheKeyFor(slot, this.context.sampleRate);
    if (this.bufferCache.has(key)) {
      const buffer = this.bufferCache.get(key);
      this.bufferCache.delete(key);
      this.bufferCache.set(key, buffer);
      return buffer;
    }
    const samples = this.renderVoice(slot.voice, {
      sampleRate: this.context.sampleRate,
      velocity: 1,
      seed: 1,
      parameters: slot.parameters,
    });
    if (!(samples instanceof Float32Array) || samples.length < 1) throw new TypeError(`DSP renderer returned no samples for ${slot.voice}.`);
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
    if (voice.chokeGroup) {
      const group = this.chokeGroups.get(voice.chokeGroup);
      group?.delete(voice);
      if (group?.size === 0) this.chokeGroups.delete(voice.chokeGroup);
    }
    try { voice.source.disconnect(); } catch { /* already disconnected */ }
    try { voice.gain.disconnect(); } catch { /* already disconnected */ }
    try { voice.panner?.disconnect(); } catch { /* already disconnected */ }
  }

  #choke(groupName, when) {
    const group = this.chokeGroups.get(groupName);
    if (!group?.size) return;
    for (const voice of [...group]) {
      if (!voice.active) continue;
      const gain = voice.gain.gain;
      if (voice.when >= when - 0.000001) {
        gain.cancelScheduledValues?.(when);
        gain.setValueAtTime(SILENCE, when);
        try { voice.source.stop(when); } catch { /* source already stopped */ }
      } else {
        if (typeof gain.cancelAndHoldAtTime === 'function') gain.cancelAndHoldAtTime(when);
        else {
          gain.cancelScheduledValues?.(when);
          gain.setValueAtTime(Math.max(SILENCE, Number(gain.value) || 1), when);
        }
        gain.linearRampToValueAtTime(SILENCE, when + CHOKE_RAMP_SECONDS);
        try { voice.source.stop(when + CHOKE_STOP_SECONDS); } catch { /* source already stopped */ }
      }
      group.delete(voice);
    }
    if (group.size === 0) this.chokeGroups.delete(groupName);
  }

  schedule(slot, when, destination = this.masterGain) {
    if (!this.context) throw new Error('Drum audio engine has been destroyed.');
    if (!slot || typeof slot !== 'object') throw new TypeError('A drum kit slot is required.');
    if (!destination || typeof destination.connect !== 'function') throw new TypeError('A drum destination audio node is required.');
    if (!Number.isFinite(when) || when < 0) throw new RangeError('Drum event time must be a non-negative audio-clock time.');
    if (!Number.isFinite(slot.level) || slot.level < 0 || slot.level > 1) throw new RangeError('Drum slot level must be between 0 and 1.');
    if (!Number.isFinite(slot.pan) || slot.pan < -1 || slot.pan > 1) throw new RangeError('Drum slot pan must be between -1 and 1.');
    const buffer = this.#bufferFor(slot);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    const panner = this.context.createStereoPanner?.() || null;
    source.buffer = buffer;
    const targetLevel = slot.level === 0 ? 0 : Math.max(SILENCE, slot.level);
    gain.gain.setValueAtTime(slot.level === 0 ? 0 : SILENCE, when);
    gain.gain.linearRampToValueAtTime(targetLevel, when + 0.002);
    source.connect(gain);
    if (panner) {
      panner.pan.setValueAtTime(slot.pan, when);
      gain.connect(panner);
      panner.connect(destination);
    } else gain.connect(destination);

    const voice = { source, gain, panner, destination, slotId: String(slot.id), trackId: String(slot.trackId || ''), stepIndex: Number.isInteger(slot.stepIndex) ? slot.stepIndex : null, voice: slot.voice, parameters: { ...(slot.parameters || {}) }, level: slot.level, pan: slot.pan, renderedPitch: Number(slot.parameters?.pitch) || 440, when, chokeGroup: slot.chokeGroup || null, active: true };
    this.activeVoices.add(voice);
    source.onended = () => this.#removeVoice(voice);
    try { source.start(when); } catch (error) { this.#removeVoice(voice); throw error; }
    // Only choke previous voices after the replacement has rendered and scheduled successfully.
    if (voice.chokeGroup) this.#choke(voice.chokeGroup, when);
    if (voice.active && voice.chokeGroup) {
      if (!this.chokeGroups.has(voice.chokeGroup)) this.chokeGroups.set(voice.chokeGroup, new Set());
      this.chokeGroups.get(voice.chokeGroup).add(voice);
    }
    return voice;
  }

  updateSlotMix(slotId, level, pan) {
    if (!this.context) return 0;
    const id = String(slotId);
    const safeLevel = Math.max(0, Math.min(1, Number(level) || 0));
    const safePan = Math.max(-1, Math.min(1, Number(pan) || 0));
    const time = this.context.currentTime || 0;
    let updated = 0;
    for (const voice of this.activeVoices) {
      if (!voice.active || voice.slotId !== id) continue;
      const gain = voice.gain.gain;
      voice.level = safeLevel; voice.pan = safePan;
      gain.cancelScheduledValues?.(time);
      if (typeof gain.setTargetAtTime === 'function') gain.setTargetAtTime(safeLevel, time, 0.015);
      else if (typeof gain.setValueAtTime === 'function') gain.setValueAtTime(safeLevel, time);
      else gain.value = safeLevel;
      if (voice.panner?.pan) {
        voice.panner.pan.cancelScheduledValues?.(time);
        if (typeof voice.panner.pan.setTargetAtTime === 'function') voice.panner.pan.setTargetAtTime(safePan, time, 0.015);
        else if (typeof voice.panner.pan.setValueAtTime === 'function') voice.panner.pan.setValueAtTime(safePan, time);
        else voice.panner.pan.value = safePan;
      }
      updated += 1;
    }
    return updated;
  }

  #replaceActiveVoiceParameters(voice, voiceName, parameters) {
    if (!voice.active || !voice.source || !voice.gain) return false;
    const nextParameters = { ...(parameters || {}) };
    if (JSON.stringify(nextParameters) === JSON.stringify(voice.parameters)) return false;
    const buffer = this.#bufferFor({ voice: voiceName, parameters: nextParameters });
    const time = this.context.currentTime || 0;
    const elapsed = Math.max(0, time - voice.when);
    const bufferDuration = Number(buffer.duration) || buffer.length / Math.max(1, buffer.sampleRate);
    const offset = Math.min(elapsed, Math.max(0, bufferDuration - 0.002));
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    if (source.playbackRate) source.playbackRate.value = 1;
    gain.gain.setValueAtTime(SILENCE, time);
    gain.gain.linearRampToValueAtTime(voice.level, time + 0.018);
    source.connect(gain);
    if (voice.panner) gain.connect(voice.panner);
    else gain.connect(voice.destination);
    const oldSource = voice.source;
    const oldGain = voice.gain;
    oldGain.gain.cancelScheduledValues?.(time);
    oldGain.gain.setValueAtTime?.(Math.max(SILENCE, Number(oldGain.gain.value) || voice.level), time);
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
    } catch {
      try { source.disconnect(); } catch { /* already disconnected */ }
      try { gain.disconnect(); } catch { /* already disconnected */ }
      return false;
    }
    voice.source = source;
    voice.gain = gain;
    voice.when = time - offset;
    voice.parameters = nextParameters;
    voice.voice = voiceName;
    voice.renderedPitch = Number(nextParameters.pitch) || voice.renderedPitch;
    return true;
  }

  updateSlotParameters(slotId, voiceName, nextParameters) {
    if (!this.context) return 0;
    let updated = 0;
    for (const voice of this.activeVoices) {
      if (voice.active && voice.slotId === String(slotId) && voice.voice === voiceName) {
        if (this.#replaceActiveVoiceParameters(voice, voiceName, nextParameters)) updated += 1;
      }
    }
    return updated;
  }

  updateTrackParameters(trackId, voiceName, parameters) {
    if (!this.context) return 0;
    let updated = 0;
    for (const voice of this.activeVoices) {
      if (voice.active && voice.trackId === String(trackId) && voice.voice === voiceName) {
        if (this.#replaceActiveVoiceParameters(voice, voiceName, parameters)) updated += 1;
      }
    }
    return updated;
  }

  updateTrackPitch(trackId, stepPitches = []) {
    if (!this.context) return 0;
    const id = String(trackId);
    const time = this.context.currentTime || 0;
    let updated = 0;
    for (const voice of this.activeVoices) {
      if (!voice.active || voice.trackId !== id || !Number.isInteger(voice.stepIndex)) continue;
      const midi = stepPitches[voice.stepIndex];
      if (!Number.isFinite(midi) || !voice.source.playbackRate) continue;
      const target = Math.max(20, Math.min(12000, 440 * (2 ** ((midi - 69) / 12))));
      const ratio = Math.max(0.25, Math.min(4, target / Math.max(1, voice.renderedPitch)));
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
      try { voice.source.stop(stopAt); } catch { /* source already stopped */ }
      this.#removeVoice(voice);
    }
    this.chokeGroups.clear();
  }

  activeCount() { return this.activeVoices.size; }

  cacheStats() {
    return { entries: this.bufferCache.size, active: this.activeVoices.size, groups: this.chokeGroups.size };
  }

  destroy() {
    this.stopAll();
    this.bufferCache.clear();
    this.context = null;
    this.masterGain = null;
  }
}
