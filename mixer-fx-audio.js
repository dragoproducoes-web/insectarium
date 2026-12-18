import { createDefaultFxStrip, normalizeFxStrip } from './mixer-fx.js';

const DB_MIN = -120;
const dbToGain = db => 10 ** (Math.max(DB_MIN, Number(db) || 0) / 20);
const smooth = (param, value, context, seconds = 0.02) => {
  if (!param) return;
  const time = Number(context.currentTime) || 0;
  try {
    param.cancelScheduledValues?.(time);
    if (typeof param.setTargetAtTime === 'function') param.setTargetAtTime(value, time, seconds);
    else param.value = value;
  } catch { param.value = value; }
};

function makeNode(context, factory, role, nodes) {
  const node = factory();
  node.fxRole = role;
  nodes.push(node);
  return node;
}

export function createReverbImpulse(context, decaySeconds = 1.8, damping = 0.5) {
  const sampleRate = Math.max(8000, Number(context.sampleRate) || 44100);
  const decay = Math.max(0.1, Math.min(6, Number(decaySeconds) || 1.8));
  const length = Math.max(1, Math.round(sampleRate * decay));
  const buffer = context.createBuffer(2, length, sampleRate);
  let seed = 0x51f15e;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 4294967296) * 2 - 1;
  };
  const damp = Math.max(0, Math.min(1, Number(damping) || 0));
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let low = 0;
    for (let i = 0; i < length; i += 1) {
      const time = i / sampleRate;
      const envelope = Math.exp(-6.907755 * time / decay);
      const noise = random();
      low += (1 - damp * 0.92) * (noise - low);
      const early = i < sampleRate * 0.012 ? (1 - i / (sampleRate * 0.012)) * 0.12 : 0;
      data[i] = (low * envelope * 0.72) + (noise * envelope * 0.18) + early;
    }
    let energy = 0;
    for (let i = 0; i < length; i += 1) energy += data[i] * data[i];
    const scale = energy > 0 ? 0.32 / Math.sqrt(energy) : 1;
    for (let i = 0; i < length; i += 1) data[i] *= scale;
  }
  return buffer;
}

export function createFxStrip(context, config = createDefaultFxStrip(), destination = null, { bpm = 120 } = {}) {
  if (!context || typeof context.createGain !== 'function') throw new TypeError('A Web Audio context is required to create an FX strip.');
  const nodes = [];
  const input = makeNode(context, () => context.createGain(), 'strip-input', nodes);
  const output = makeNode(context, () => context.createGain(), 'strip-output', nodes);
  const eqDry = makeNode(context, () => context.createGain(), 'eq-dry', nodes);
  const eqWet = makeNode(context, () => context.createGain(), 'eq-wet', nodes);
  const eqMerge = makeNode(context, () => context.createGain(), 'eq-merge', nodes);
  const filterRoles = [
    ['highpass', 'eq-highpass'], ['lowshelf', 'eq-low-shelf'], ['peaking', 'eq-peaking-low-mid'],
    ['peaking', 'eq-peaking-mid'], ['peaking', 'eq-peaking-high-mid'], ['highshelf', 'eq-high-shelf'], ['lowpass', 'eq-lowpass'],
  ];
  const filters = filterRoles.map(([type, role]) => {
    const filter = makeNode(context, () => context.createBiquadFilter(), role, nodes);
    filter.type = type;
    return filter;
  });
  input.connect(eqDry); eqDry.connect(eqMerge);
  input.connect(filters[0]);
  for (let index = 0; index < filters.length - 1; index += 1) filters[index].connect(filters[index + 1]);
  filters.at(-1).connect(eqWet); eqWet.connect(eqMerge);

  const compressor = makeNode(context, () => context.createDynamicsCompressor(), 'compressor', nodes);
  const makeup = makeNode(context, () => context.createGain(), 'makeup', nodes);
  eqMerge.connect(compressor); compressor.connect(makeup);
  const dryGain = makeNode(context, () => context.createGain(), 'dry-gain', nodes);
  makeup.connect(dryGain); dryGain.connect(output);

  const reverbSend = makeNode(context, () => context.createGain(), 'reverb-send', nodes);
  const preDelay = makeNode(context, () => context.createDelay(0.2), 'reverb-pre-delay', nodes);
  const convolver = makeNode(context, () => context.createConvolver(), 'convolver', nodes);
  const damping = makeNode(context, () => context.createBiquadFilter(), 'reverb-damping', nodes);
  const reverbWet = makeNode(context, () => context.createGain(), 'reverb-wet', nodes);
  damping.type = 'lowpass';
  makeup.connect(reverbSend); reverbSend.connect(preDelay); preDelay.connect(convolver); convolver.connect(damping); damping.connect(reverbWet); reverbWet.connect(output);

  const delaySend = makeNode(context, () => context.createGain(), 'delay-send', nodes);
  const delay = makeNode(context, () => context.createDelay(3.1), 'delay-line', nodes);
  const feedbackFilter = makeNode(context, () => context.createBiquadFilter(), 'delay-feedback-filter', nodes);
  const feedback = makeNode(context, () => context.createGain(), 'delay-feedback', nodes);
  const delayWet = makeNode(context, () => context.createGain(), 'delay-wet', nodes);
  feedbackFilter.type = 'lowpass';
  makeup.connect(delaySend); delaySend.connect(delay); delay.connect(feedbackFilter); feedbackFilter.connect(feedback); feedback.connect(delay);
  delay.connect(delayWet); delayWet.connect(output);
  if (destination) output.connect(destination);

  let current = normalizeFxStrip(config);
  let disposed = false;
  let impulseKey = '';
  let currentBpm = Math.max(40, Math.min(240, Number(bpm) || 120));

  const update = (nextConfig, nextBpm = currentBpm) => {
    if (disposed) throw new Error('Cannot update a disposed FX strip.');
    current = normalizeFxStrip(nextConfig);
    currentBpm = Math.max(40, Math.min(240, Number(nextBpm) || 120));
    const eq = current.eq;
    smooth(eqDry.gain, eq.enabled ? 0 : 1, context);
    smooth(eqWet.gain, eq.enabled ? 1 : 0, context);
    const eqParams = [
      [eq.highpassHz, 0.707], [eq.lowShelfHz, eq.lowShelfDb], [eq.lowMidFreq, eq.lowMidGainDb, eq.lowMidQ],
      [eq.midFreq, eq.midGainDb, eq.midQ], [eq.highMidFreq, eq.highMidGainDb, eq.highMidQ],
      [eq.highShelfHz, eq.highShelfDb], [eq.lowpassHz, 0.707],
    ];
    filters.forEach((filter, index) => {
      const [frequency, gain, q] = eqParams[index];
      const nyquistSafeFrequency = Math.min(frequency, (Number(context.sampleRate) || 44100) * 0.45);
      smooth(filter.frequency, nyquistSafeFrequency, context);
      if (filter.gain) smooth(filter.gain, eq.enabled ? gain : 0, context);
      if (filter.Q) smooth(filter.Q, q ?? 0.707, context);
    });

    const comp = current.compressor;
    smooth(compressor.threshold, comp.enabled ? comp.thresholdDb : 0, context);
    smooth(compressor.ratio, comp.enabled ? comp.ratio : 1, context);
    smooth(compressor.attack, comp.enabled ? comp.attackMs / 1000 : 0.003, context);
    smooth(compressor.release, comp.enabled ? comp.releaseMs / 1000 : 0.25, context);
    smooth(compressor.knee, comp.enabled ? comp.kneeDb : 0, context);
    smooth(makeup.gain, comp.enabled ? dbToGain(comp.makeupDb) : 1, context);

    const rev = current.reverb;
    const revActive = rev.enabled && rev.mix > 0;
    const key = `${rev.decaySeconds}:${rev.damping}:${context.sampleRate}`;
    if (revActive && key !== impulseKey) {
      convolver.buffer = createReverbImpulse(context, rev.decaySeconds, rev.damping);
      convolver.normalize = false; // The procedural IR is energy-normalized above.
      impulseKey = key;
    }
    smooth(reverbSend.gain, revActive ? 1 : 0, context);
    smooth(preDelay.delayTime, rev.preDelayMs / 1000, context);
    smooth(damping.frequency, 18000 - rev.damping * 15000, context);
    smooth(reverbWet.gain, revActive ? Math.sin(rev.mix * Math.PI / 2) : 0, context);

    const del = current.delay;
    const delayActive = del.enabled && del.mix > 0;
    smooth(delaySend.gain, delayActive ? 1 : 0, context);
    const beats = ({ '1/2': 2, '1/4': 1, '1/8': 0.5, '1/16': 0.25, '1/8D': 0.75, '1/8T': 1 / 3, '1/16T': 1 / 6 })[del.division] || 0.5;
    const delaySeconds = del.sync ? (60 / currentBpm) * beats : del.timeMs / 1000;
    smooth(delay.delayTime, delaySeconds, context);
    smooth(feedback.gain, delayActive ? del.feedback : 0, context);
    smooth(feedbackFilter.frequency, Math.min(del.toneHz, (Number(context.sampleRate) || 44100) * 0.45), context);
    smooth(delayWet.gain, delayActive ? Math.sin(del.mix * Math.PI / 2) : 0, context);
    return current;
  };

  update(config);
  const strip = {
    input, output, nodes,
    update,
    getReduction: () => Number(compressor.reduction) || 0,
    getConfig: () => normalizeFxStrip(current),
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const node of nodes) {
        try { node.disconnect(); } catch { /* already disconnected */ }
      }
    },
  };
  return strip;
}
