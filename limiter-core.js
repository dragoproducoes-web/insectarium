const clamp = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};

export class LookaheadLimiterCore {
  constructor(sampleRate = 44100, options = {}) {
    this.sampleRate = clamp(sampleRate, 8000, 192000, 44100);
    this.ceilingDb = clamp(options.ceilingDb, -12, 0, -1);
    this.lookaheadMs = clamp(options.lookaheadMs, 1, 20, 5);
    this.releaseMs = clamp(options.releaseMs, 10, 500, 80);
    this.lookaheadFrames = Math.max(1, Math.round(this.sampleRate * this.lookaheadMs / 1000));
    this.ringLength = this.lookaheadFrames + 1;
    this.ring = [];
    this.writeIndex = 0;
    this.gain = 1;
    this.holdFrames = 0;
    this.#ensureChannels(2);
  }

  #ensureChannels(count) {
    while (this.ring.length < count) this.ring.push(new Float32Array(this.ringLength));
  }

  configure(options = {}) {
    const nextRate = clamp(options.sampleRate ?? this.sampleRate, 8000, 192000, this.sampleRate);
    const nextLookahead = clamp(options.lookaheadMs ?? this.lookaheadMs, 1, 20, this.lookaheadMs);
    this.ceilingDb = clamp(options.ceilingDb ?? this.ceilingDb, -12, 0, this.ceilingDb);
    this.releaseMs = clamp(options.releaseMs ?? this.releaseMs, 10, 500, this.releaseMs);
    if (nextRate !== this.sampleRate || nextLookahead !== this.lookaheadMs) {
      this.sampleRate = nextRate;
      this.lookaheadMs = nextLookahead;
      this.lookaheadFrames = Math.max(1, Math.round(this.sampleRate * this.lookaheadMs / 1000));
      this.ringLength = this.lookaheadFrames + 1;
      this.reset();
      this.ring = [];
      this.#ensureChannels(2);
    }
  }

  processBlock(inputs, outputs) {
    const input = Array.isArray(inputs) ? inputs : [];
    const output = Array.isArray(outputs) ? outputs : [];
    const channelCount = Math.max(1, Math.min(8, input.length, output.length));
    if (!output.length) return;
    this.#ensureChannels(channelCount);
    const frames = output[0]?.length || 0;
    const ceiling = 10 ** (this.ceilingDb / 20);
    const releaseCoefficient = Math.exp(-1 / (Math.max(0.01, this.releaseMs / 1000) * this.sampleRate));

    for (let channel = channelCount; channel < output.length; channel += 1) output[channel]?.fill(0);
    for (let frame = 0; frame < frames; frame += 1) {
      let peak = 0;
      for (let channel = 0; channel < channelCount; channel += 1) {
        const sample = Number(input[channel]?.[frame] ?? 0);
        const safe = Number.isFinite(sample) ? sample : 0;
        this.ring[channel][this.writeIndex] = safe;
        peak = Math.max(peak, Math.abs(safe));
      }
      const targetGain = peak > ceiling ? ceiling / peak : 1;
      if (targetGain < this.gain) {
        this.gain = targetGain;
        this.holdFrames = this.lookaheadFrames;
      } else if (this.holdFrames > 0) {
        this.holdFrames -= 1;
      } else {
        this.gain = 1 + (this.gain - 1) * releaseCoefficient;
      }
      const readIndex = (this.writeIndex - this.lookaheadFrames + this.ringLength) % this.ringLength;
      for (let channel = 0; channel < channelCount; channel += 1) {
        const delayed = this.ring[channel][readIndex];
        const limited = delayed * this.gain;
        output[channel][frame] = Number.isFinite(limited) ? Math.max(-ceiling, Math.min(ceiling, limited)) : 0;
      }
      this.writeIndex = (this.writeIndex + 1) % this.ringLength;
    }
  }

  reset() {
    for (const channel of this.ring) channel.fill(0);
    this.writeIndex = 0;
    this.gain = 1;
    this.holdFrames = 0;
  }
}
