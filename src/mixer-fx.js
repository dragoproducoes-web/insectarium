const clamp = (value, min, max, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : fallback;
};
const enabled = value => value === true;

const FX_ORDER = Object.freeze(['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay']);

function normalizeFxOrder(value) {
  const requested = Array.isArray(value) ? value : FX_ORDER;
  const order = [];
  for (const key of requested) {
    if (FX_ORDER.includes(key) && !order.includes(key)) order.push(key);
  }
  for (const key of FX_ORDER) if (!order.includes(key)) order.splice(FX_ORDER.indexOf(key), 0, key);
  return order;
}

export function createDefaultFxStrip() {
  return {
    order: [...FX_ORDER],
    eq: {
      enabled: false, highpassHz: 25, lowShelfHz: 120, lowShelfDb: 0,
      lowMidFreq: 250, lowMidGainDb: 0, lowMidQ: 1,
      midFreq: 1000, midGainDb: 0, midQ: 1,
      highMidFreq: 4000, highMidGainDb: 0, highMidQ: 1,
      highShelfHz: 10000, highShelfDb: 0, lowpassHz: 20000,
    },
    distortion: { enabled: false, mix: 0, drive: 1, toneHz: 12000, oversample: '4x' },
    compressor: { enabled: false, thresholdDb: -18, ratio: 3, attackMs: 10, releaseMs: 120, kneeDb: 6, makeupDb: 0 },
    chorus: { enabled: false, mix: 0, rateHz: 0.8, depthMs: 4, feedback: 0.08 },
    reverb: { enabled: false, mix: 0, decaySeconds: 1.8, preDelayMs: 20, damping: 0.5 },
    delay: { enabled: false, mix: 0, timeMs: 280, feedback: 0.25, toneHz: 6500, sync: false, division: '1/8' },
    limiter: { enabled: false, ceilingDb: -1, lookaheadMs: 5, releaseMs: 80 },
  };
}

export function normalizeFxStrip(input) {
  const defaults = createDefaultFxStrip();
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const part = key => source[key] && typeof source[key] === 'object' && !Array.isArray(source[key]) ? source[key] : {};
  const eq = part('eq'); const distortion = part('distortion'); const compressor = part('compressor'); const chorus = part('chorus'); const reverb = part('reverb'); const delay = part('delay'); const limiter = part('limiter');
  const division = ['1/2', '1/4', '1/8', '1/16', '1/8D', '1/8T', '1/16T'].includes(delay.division) ? delay.division : defaults.delay.division;
  return {
    order: normalizeFxOrder(source.order),
    eq: {
      enabled: enabled(eq.enabled),
      highpassHz: clamp(eq.highpassHz, 20, 1000, defaults.eq.highpassHz),
      lowShelfHz: clamp(eq.lowShelfHz, 30, 1000, defaults.eq.lowShelfHz),
      lowShelfDb: clamp(eq.lowShelfDb, -18, 18, 0),
      lowMidFreq: clamp(eq.lowMidFreq, 20, 20000, defaults.eq.lowMidFreq),
      lowMidGainDb: clamp(eq.lowMidGainDb, -24, 24, 0),
      lowMidQ: clamp(eq.lowMidQ, 0.1, 18, 1),
      midFreq: clamp(eq.midFreq, 20, 20000, defaults.eq.midFreq),
      midGainDb: clamp(eq.midGainDb, -24, 24, 0),
      midQ: clamp(eq.midQ, 0.1, 18, 1),
      highMidFreq: clamp(eq.highMidFreq, 20, 20000, defaults.eq.highMidFreq),
      highMidGainDb: clamp(eq.highMidGainDb, -24, 24, 0),
      highMidQ: clamp(eq.highMidQ, 0.1, 18, 1),
      highShelfHz: clamp(eq.highShelfHz, 1000, 20000, defaults.eq.highShelfHz),
      highShelfDb: clamp(eq.highShelfDb, -18, 18, 0),
      lowpassHz: clamp(eq.lowpassHz, 1000, 20000, defaults.eq.lowpassHz),
    },
    distortion: {
      enabled: enabled(distortion.enabled), mix: clamp(distortion.mix, 0, 1, 0),
      drive: clamp(distortion.drive, 1, 24, defaults.distortion.drive),
      toneHz: clamp(distortion.toneHz, 100, 18000, defaults.distortion.toneHz),
      oversample: ['2x', '4x'].includes(distortion.oversample) ? distortion.oversample : defaults.distortion.oversample,
    },
    compressor: {
      enabled: enabled(compressor.enabled),
      thresholdDb: clamp(compressor.thresholdDb, -60, 0, defaults.compressor.thresholdDb),
      ratio: clamp(compressor.ratio, 1, 20, defaults.compressor.ratio),
      attackMs: clamp(compressor.attackMs, 0.1, 200, defaults.compressor.attackMs),
      releaseMs: clamp(compressor.releaseMs, 5, 2000, defaults.compressor.releaseMs),
      kneeDb: clamp(compressor.kneeDb, 0, 40, defaults.compressor.kneeDb),
      makeupDb: clamp(compressor.makeupDb, -12, 24, defaults.compressor.makeupDb),
    },
    chorus: {
      enabled: enabled(chorus.enabled), mix: clamp(chorus.mix, 0, 1, 0),
      rateHz: clamp(chorus.rateHz, 0.05, 5, defaults.chorus.rateHz),
      depthMs: clamp(chorus.depthMs, 0, 12, defaults.chorus.depthMs),
      feedback: clamp(chorus.feedback, 0, 0.45, defaults.chorus.feedback),
    },
    reverb: {
      enabled: enabled(reverb.enabled), mix: clamp(reverb.mix, 0, 1, 0),
      decaySeconds: clamp(reverb.decaySeconds, 0.1, 6, defaults.reverb.decaySeconds),
      preDelayMs: clamp(reverb.preDelayMs, 0, 120, defaults.reverb.preDelayMs),
      damping: clamp(reverb.damping, 0, 1, defaults.reverb.damping),
    },
    delay: {
      enabled: enabled(delay.enabled), mix: clamp(delay.mix, 0, 1, 0),
      timeMs: clamp(delay.timeMs, 1, 2000, defaults.delay.timeMs),
      feedback: clamp(delay.feedback, 0, 0.95, defaults.delay.feedback),
      toneHz: clamp(delay.toneHz, 100, 18000, defaults.delay.toneHz),
      sync: enabled(delay.sync), division,
    },
    limiter: {
      enabled: enabled(limiter.enabled), ceilingDb: clamp(limiter.ceilingDb, -12, 0, defaults.limiter.ceilingDb),
      lookaheadMs: clamp(limiter.lookaheadMs, 1, 20, defaults.limiter.lookaheadMs),
      releaseMs: clamp(limiter.releaseMs, 10, 500, defaults.limiter.releaseMs),
    },
  };
}
