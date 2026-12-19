const clamp = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};

export function normalizeGranularLayerSettings(input = {}) {
  const source = input && typeof input === 'object' ? input : {};
  return {
    density: clamp(source.density, 1, 80, 18),
    grainMs: clamp(source.grainMs, 12, 500, 90),
    pitchJitter: clamp(source.pitchJitter, 0, 24, 4),
    positionSpread: clamp(source.positionSpread, 0, 1, 1),
    randomness: clamp(source.randomness, 0, 1, 0.8),
    level: clamp(source.level, 0, 1, 0.35),
    harmonicDrive: clamp(source.harmonicDrive, 0, 1, 0.15),
    toneHz: clamp(source.toneHz, 120, 18000, 12000),
    pan: clamp(source.pan, -1, 1, 0),
  };
}

function makeDriveCurve(amount, length = 2048) {
  const drive = 1 + clamp(amount, 0, 1, 0) * 17;
  const curve = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    const x = (i * 2) / (length - 1) - 1;
    curve[i] = Math.tanh(x * drive) / Math.tanh(drive);
  }
  return curve;
}

export class ContinuousGranularLayer {
  constructor() {
    this.context = null;
    this.buffer = null;
    this.destination = null;
    this.settings = normalizeGranularLayerSettings();
    this.random = Math.random;
    this.timer = globalThis;
    this.timerId = null;
    this.nextGrainTime = 0;
    this.activeSources = new Set();
    this.nodes = [];
    this.outputGain = null;
    this.filter = null;
    this.shaper = null;
    this.panner = null;
    this.running = false;
    this.destroyed = false;
  }

  get isRunning() { return this.running; }

  start({ context, buffer, destination, settings = {}, random = Math.random, timer = globalThis } = {}) {
    if (this.running) {
      this.update(settings);
      return true;
    }
    if (!context || !buffer || !destination) throw new TypeError('Continuous granular playback needs an audio context, source buffer and channel destination.');
    if (!(Number(buffer.duration) > 0)) throw new TypeError('The granular source buffer is empty.');
    this.context = context;
    this.buffer = buffer;
    this.destination = destination;
    this.random = typeof random === 'function' ? random : Math.random;
    this.timer = timer || globalThis;
    this.settings = normalizeGranularLayerSettings(settings);
    this.destroyed = false;

    this.outputGain = context.createGain();
    this.filter = context.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.shaper = typeof context.createWaveShaper === 'function' ? context.createWaveShaper() : null;
    this.panner = typeof context.createStereoPanner === 'function' ? context.createStereoPanner() : null;
    this.outputGain.gain.value = this.settings.level;
    this.filter.frequency.value = this.settings.toneHz;
    if (this.panner) this.panner.pan.value = this.settings.pan;
    if (this.shaper) {
      this.shaper.oversample = '4x';
      this.shaper.curve = this.settings.harmonicDrive > 0 ? makeDriveCurve(this.settings.harmonicDrive) : null;
      this.filter.connect(this.shaper);
      if (this.panner) { this.shaper.connect(this.panner); this.panner.connect(this.outputGain); }
      else this.shaper.connect(this.outputGain);
    } else {
      if (this.panner) { this.filter.connect(this.panner); this.panner.connect(this.outputGain); }
      else this.filter.connect(this.outputGain);
    }
    this.outputGain.connect(destination);
    this.nodes.push(this.filter, this.shaper, this.panner, this.outputGain);
    this.nextGrainTime = Number(context.currentTime) + 0.01;
    this.running = true;
    this.#tick();
    this.timerId = this.timer.setInterval(() => this.#tick(), 25);
    return true;
  }

  update(input = {}) {
    if (!this.running) return false;
    this.settings = normalizeGranularLayerSettings({ ...this.settings, ...input });
    const now = Number(this.context.currentTime) || 0;
    const set = (param, value) => {
      if (!param) return;
      if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(value, now, 0.025);
      else param.value = value;
    };
    set(this.outputGain?.gain, this.settings.level);
    set(this.filter?.frequency, this.settings.toneHz);
    set(this.panner?.pan, this.settings.pan);
    if (this.shaper) this.shaper.curve = this.settings.harmonicDrive > 0 ? makeDriveCurve(this.settings.harmonicDrive) : null;
    return true;
  }

  #tick() {
    if (!this.running || !this.context || !this.buffer) return;
    const now = Number(this.context.currentTime) || 0;
    const horizon = now + 0.12;
    if (this.nextGrainTime < now - 0.12) this.nextGrainTime = now + 0.01;
    const density = this.settings.density;
    const hop = 1 / density;
    let scheduled = 0;
    while (this.nextGrainTime < horizon && scheduled < 24) {
      this.#scheduleGrain(this.nextGrainTime);
      const intervalJitter = (Math.max(0, Math.min(0.999999, Number(this.random()) || 0)) * 2 - 1) * 0.35 * this.settings.randomness;
      this.nextGrainTime += hop * (1 + intervalJitter);
      scheduled += 1;
    }
    if (this.nextGrainTime < now) this.nextGrainTime = now + hop;
  }

  #scheduleGrain(startAt) {
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = this.buffer;
    const random = () => Math.max(0, Math.min(0.999999, Number(this.random()) || 0));
    const baseDuration = Math.min(this.buffer.duration, this.settings.grainMs / 1000);
    const durationVariation = 1 + (random() * 2 - 1) * 0.45 * this.settings.randomness;
    const duration = Math.min(this.buffer.duration, Math.max(0.012, baseDuration * durationVariation));
    const maxOffset = Math.max(0, this.buffer.duration - duration - 0.002);
    const position = random();
    const spread = this.settings.randomness * this.settings.positionSpread;
    const offset = Math.max(0, Math.min(maxOffset, position * maxOffset * spread + (1 - spread) * maxOffset * ((startAt * 0.137) % 1)));
    const jitter = (random() * 2 - 1) * this.settings.pitchJitter * this.settings.randomness;
    const rate = 2 ** (jitter / 12);
    const densityCompensation = Math.sqrt(Math.max(1, this.settings.density / 10));
    const level = 1 / densityCompensation;
    const attack = Math.min(0.012, duration * 0.2);
    const releaseStart = Math.max(startAt + attack, startAt + duration * 0.68);
    source.playbackRate.setValueAtTime(rate, startAt);
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(Math.max(0.0001, level), startAt + attack);
    gain.gain.setValueAtTime(Math.max(0.0001, level), releaseStart);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
    source.connect(gain);
    const grainPanner = typeof this.context.createStereoPanner === 'function' ? this.context.createStereoPanner() : null;
    if (grainPanner) {
      grainPanner.pan.setValueAtTime((random() * 2 - 1) * 0.45 * this.settings.randomness, startAt);
      gain.connect(grainPanner);
      grainPanner.connect(this.filter);
    } else gain.connect(this.filter);
    const entry = { source, gain, panner: grainPanner };
    this.activeSources.add(entry);
    source.onended = () => {
      this.activeSources.delete(entry);
      try { source.disconnect(); gain.disconnect(); grainPanner?.disconnect(); } catch { /* already disconnected */ }
    };
    try { source.start(startAt, offset, duration); }
    catch {
      this.activeSources.delete(entry);
      try { source.disconnect(); gain.disconnect(); grainPanner?.disconnect(); } catch { /* invalid grain */ }
    }
  }

  stop(fadeSeconds = 0.08) {
    if (!this.running) return false;
    this.running = false;
    if (this.timerId !== null) this.timer.clearInterval(this.timerId);
    this.timerId = null;
    const now = Number(this.context?.currentTime) || 0;
    const fade = clamp(fadeSeconds, 0, 2, 0.08);
    if (this.outputGain?.gain) {
      this.outputGain.gain.cancelScheduledValues?.(now);
      if (fade > 0 && this.outputGain.gain.linearRampToValueAtTime) {
        const currentLevel = Number.isFinite(this.outputGain.gain.value) ? this.outputGain.gain.value : 1;
        this.outputGain.gain.setValueAtTime(currentLevel, now);
        this.outputGain.gain.linearRampToValueAtTime(0, now + fade);
      } else this.outputGain.gain.setValueAtTime?.(0, now);
    }
    const stopAt = now + fade + 0.005;
    for (const { source } of this.activeSources) {
      try { source.stop(stopAt); } catch { /* already stopped */ }
    }
    return true;
  }

  destroy() {
    if (this.destroyed) return;
    this.stop(0);
    this.destroyed = true;
    for (const { source, gain, panner } of this.activeSources) {
      try { source.stop(); source.disconnect(); gain.disconnect(); panner?.disconnect(); } catch { /* already stopped */ }
    }
    this.activeSources.clear();
    for (const node of this.nodes) {
      try { node?.disconnect(); } catch { /* already disconnected */ }
    }
    this.nodes = [];
    this.context = null;
    this.buffer = null;
    this.destination = null;
    this.outputGain = null;
    this.filter = null;
    this.shaper = null;
    this.panner = null;
  }
}
