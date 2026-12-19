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

function createDistortionCurve(drive = 1, length = 2048) {
  const amount = Math.max(1, Math.min(24, Number(drive) || 1));
  const curve = new Float32Array(length);
  const norm = Math.tanh(amount);
  for (let i = 0; i < length; i += 1) {
    const x = (i * 2) / (length - 1) - 1;
    curve[i] = Math.tanh(x * amount) / norm;
  }
  return curve;
}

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

  const stageKeys = ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay'];
  const stages = {};

  // EQ: parallel dry path and seven-band filter path.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-eq-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-eq-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'eq-dry', nodes);
    const wet = makeNode(context, () => context.createGain(), 'eq-wet', nodes);
    const merge = makeNode(context, () => context.createGain(), 'eq-merge', nodes);
    const roles = [
      ['highpass', 'eq-highpass'], ['lowshelf', 'eq-low-shelf'], ['peaking', 'eq-peaking-low-mid'],
      ['peaking', 'eq-peaking-mid'], ['peaking', 'eq-peaking-high-mid'], ['highshelf', 'eq-high-shelf'], ['lowpass', 'eq-lowpass'],
    ];
    const filters = roles.map(([type, role]) => {
      const filter = makeNode(context, () => context.createBiquadFilter(), role, nodes);
      filter.type = type;
      return filter;
    });
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(filters[0]);
    for (let i = 0; i < filters.length - 1; i += 1) filters[i].connect(filters[i + 1]);
    filters.at(-1).connect(wet); wet.connect(merge); merge.connect(stageOutput);
    stages.eq = { input: stageInput, output: stageOutput, nodes: [dry, wet, merge, ...filters], filters, dry, wet };
  }


  // Distortion: parallel dry path plus a tone-shaped waveshaper insert.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-distortion-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-distortion-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'distortion-dry', nodes);
    const wet = makeNode(context, () => context.createGain(), 'distortion-wet', nodes);
    const send = makeNode(context, () => context.createGain(), 'distortion-send', nodes);
    const merge = makeNode(context, () => context.createGain(), 'distortion-merge', nodes);
    const shaper = makeNode(context, () => context.createWaveShaper(), 'distortion-waveshaper', nodes);
    const tone = makeNode(context, () => context.createBiquadFilter(), 'distortion-tone', nodes);
    tone.type = 'lowpass';
    shaper.oversample = '4x';
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(send); send.connect(shaper); shaper.connect(tone); tone.connect(wet); wet.connect(merge);
    merge.connect(stageOutput);
    stages.distortion = { input: stageInput, output: stageOutput, nodes: [dry, wet, send, merge, shaper, tone], dry, wet, send, merge, shaper, tone };
  }

  // Compressor: a genuine insert stage with a transparent bypass path.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-compressor-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-compressor-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'dry-gain', nodes);
    const wet = makeNode(context, () => context.createGain(), 'compressor-wet', nodes);
    const merge = makeNode(context, () => context.createGain(), 'compressor-merge', nodes);
    const compressor = makeNode(context, () => context.createDynamicsCompressor(), 'compressor', nodes);
    const makeup = makeNode(context, () => context.createGain(), 'makeup', nodes);
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(compressor); compressor.connect(makeup); makeup.connect(wet); wet.connect(merge); merge.connect(stageOutput);
    stages.compressor = { input: stageInput, output: stageOutput, nodes: [dry, wet, merge, compressor, makeup], dry, wet, compressor, makeup };
  }


  // Chorus: dual modulated delay lines with opposing LFO phase and stereo spread.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-chorus-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-chorus-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'chorus-dry', nodes);
    const send = makeNode(context, () => context.createGain(), 'chorus-send', nodes);
    const merge = makeNode(context, () => context.createGain(), 'chorus-merge', nodes);
    const leftDelay = makeNode(context, () => context.createDelay(0.06), 'chorus-delay-left', nodes);
    const rightDelay = makeNode(context, () => context.createDelay(0.06), 'chorus-delay-right', nodes);
    const leftPan = makeNode(context, () => context.createStereoPanner ? context.createStereoPanner() : context.createGain(), 'chorus-pan-left', nodes);
    const rightPan = makeNode(context, () => context.createStereoPanner ? context.createStereoPanner() : context.createGain(), 'chorus-pan-right', nodes);
    const leftGain = makeNode(context, () => context.createGain(), 'chorus-wet-left', nodes);
    const rightGain = makeNode(context, () => context.createGain(), 'chorus-wet-right', nodes);
    const leftFeedback = makeNode(context, () => context.createGain(), 'chorus-feedback-left', nodes);
    const rightFeedback = makeNode(context, () => context.createGain(), 'chorus-feedback-right', nodes);
    const leftDepth = makeNode(context, () => context.createGain(), 'chorus-depth-left', nodes);
    const rightDepth = makeNode(context, () => context.createGain(), 'chorus-depth-right', nodes);
    leftDelay.delayTime.value = 0.018;
    rightDelay.delayTime.value = 0.024;
    if (leftPan.pan) leftPan.pan.value = -0.72;
    if (rightPan.pan) rightPan.pan.value = 0.72;
    leftDepth.connect(leftDelay.delayTime); rightDepth.connect(rightDelay.delayTime);
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(send); send.connect(leftDelay); send.connect(rightDelay);
    leftDelay.connect(leftPan); leftPan.connect(leftGain); leftGain.connect(merge);
    rightDelay.connect(rightPan); rightPan.connect(rightGain); rightGain.connect(merge);
    leftDelay.connect(leftFeedback); leftFeedback.connect(leftDelay);
    rightDelay.connect(rightFeedback); rightFeedback.connect(rightDelay);
    merge.connect(stageOutput);
    stages.chorus = { input: stageInput, output: stageOutput, nodes: [dry, send, merge, leftDelay, rightDelay, leftPan, rightPan, leftGain, rightGain, leftFeedback, rightFeedback, leftDepth, rightDepth], dry, send, merge, leftDelay, rightDelay, leftGain, rightGain, leftFeedback, rightFeedback, lfo: null, leftDepth, rightDepth };
  }

  // Reverb: dry insert path plus a wet convolution branch.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-reverb-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-reverb-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'reverb-dry', nodes);
    const merge = makeNode(context, () => context.createGain(), 'reverb-merge', nodes);
    const send = makeNode(context, () => context.createGain(), 'reverb-send', nodes);
    const preDelay = makeNode(context, () => context.createDelay(0.2), 'reverb-pre-delay', nodes);
    const convolver = makeNode(context, () => context.createConvolver(), 'convolver', nodes);
    const damping = makeNode(context, () => context.createBiquadFilter(), 'reverb-damping', nodes);
    const wet = makeNode(context, () => context.createGain(), 'reverb-wet', nodes);
    damping.type = 'lowpass';
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(send); send.connect(preDelay); preDelay.connect(convolver); convolver.connect(damping); damping.connect(wet); wet.connect(merge);
    merge.connect(stageOutput);
    stages.reverb = { input: stageInput, output: stageOutput, nodes: [dry, merge, send, preDelay, convolver, damping, wet], dry, merge, send, preDelay, convolver, damping, wet };
  }

  // Delay: dry insert path plus a tempo-aware feedback branch.
  {
    const stageInput = makeNode(context, () => context.createGain(), 'fx-stage-delay-input', nodes);
    const stageOutput = makeNode(context, () => context.createGain(), 'fx-stage-delay-output', nodes);
    const dry = makeNode(context, () => context.createGain(), 'delay-dry', nodes);
    const merge = makeNode(context, () => context.createGain(), 'delay-merge', nodes);
    const send = makeNode(context, () => context.createGain(), 'delay-send', nodes);
    const delay = makeNode(context, () => context.createDelay(3.1), 'delay-line', nodes);
    const feedbackFilter = makeNode(context, () => context.createBiquadFilter(), 'delay-feedback-filter', nodes);
    const feedback = makeNode(context, () => context.createGain(), 'delay-feedback', nodes);
    const wet = makeNode(context, () => context.createGain(), 'delay-wet', nodes);
    feedbackFilter.type = 'lowpass';
    stageInput.connect(dry); dry.connect(merge);
    stageInput.connect(send); send.connect(delay);
    delay.connect(feedbackFilter); feedbackFilter.connect(feedback); feedback.connect(delay);
    delay.connect(wet); wet.connect(merge); merge.connect(stageOutput);
    stages.delay = { input: stageInput, output: stageOutput, nodes: [dry, merge, send, delay, feedbackFilter, feedback, wet], dry, merge, send, delay, feedbackFilter, feedback, wet };
  }

  const orderedStages = order => order.map(key => stages[key]);
  let current = normalizeFxStrip(config);
  let currentOrder = [...current.order];
  let disposed = false;
  let impulseKey = '';
  let currentBpm = Math.max(40, Math.min(240, Number(bpm) || 120));

  const reconnectOrder = order => {
    const normalized = normalizeFxStrip({ ...current, order }).order;
    try { input.disconnect(); } catch { /* already disconnected */ }
    for (const key of stageKeys) {
      try { stages[key].output.disconnect(); } catch { /* already disconnected */ }
    }
    let previous = input;
    for (const stage of orderedStages(normalized)) {
      previous.connect(stage.input);
      previous = stage.output;
    }
    previous.connect(output);
    currentOrder = normalized;
    current.order = [...normalized];
    return [...normalized];
  };

  const setOrder = order => {
    if (disposed) throw new Error('Cannot reorder a disposed FX strip.');
    return reconnectOrder(order);
  };

  const update = (nextConfig, nextBpm = currentBpm) => {
    if (disposed) throw new Error('Cannot update a disposed FX strip.');
    current = normalizeFxStrip(nextConfig);
    currentBpm = Math.max(40, Math.min(240, Number(nextBpm) || 120));
    if (current.order.join('|') !== currentOrder.join('|')) reconnectOrder(current.order);

    const eq = current.eq;
    smooth(stages.eq.dry.gain, eq.enabled ? 0 : 1, context);
    smooth(stages.eq.wet.gain, eq.enabled ? 1 : 0, context);
    const eqParams = [
      [eq.highpassHz, 0.707], [eq.lowShelfHz, eq.lowShelfDb], [eq.lowMidFreq, eq.lowMidGainDb, eq.lowMidQ],
      [eq.midFreq, eq.midGainDb, eq.midQ], [eq.highMidFreq, eq.highMidGainDb, eq.highMidQ],
      [eq.highShelfHz, eq.highShelfDb], [eq.lowpassHz, 0.707],
    ];
    stages.eq.filters.forEach((filter, index) => {
      const [frequency, gain, q] = eqParams[index];
      const safeFrequency = Math.min(frequency, (Number(context.sampleRate) || 44100) * 0.45);
      smooth(filter.frequency, safeFrequency, context);
      if (filter.gain) smooth(filter.gain, eq.enabled ? gain : 0, context);
      if (filter.Q) smooth(filter.Q, q ?? 0.707, context);
    });


    const distortion = current.distortion;
    const distortionActive = distortion.enabled && distortion.mix > 0;
    smooth(stages.distortion.send.gain, distortionActive ? 1 : 0, context);
    smooth(stages.distortion.dry.gain, distortionActive ? Math.cos(distortion.mix * Math.PI / 2) : 1, context);
    smooth(stages.distortion.wet.gain, distortionActive ? Math.sin(distortion.mix * Math.PI / 2) : 0, context);
    stages.distortion.shaper.curve = distortionActive ? createDistortionCurve(distortion.drive) : null;
    stages.distortion.shaper.oversample = distortion.oversample;
    smooth(stages.distortion.tone.frequency, Math.min(distortion.toneHz, (Number(context.sampleRate) || 44100) * 0.45), context);

    const comp = current.compressor;
    smooth(stages.compressor.dry.gain, comp.enabled ? 0 : 1, context);
    smooth(stages.compressor.wet.gain, comp.enabled ? 1 : 0, context);
    smooth(stages.compressor.compressor.threshold, comp.enabled ? comp.thresholdDb : 0, context);
    smooth(stages.compressor.compressor.ratio, comp.enabled ? comp.ratio : 1, context);
    smooth(stages.compressor.compressor.attack, comp.enabled ? comp.attackMs / 1000 : 0.003, context);
    smooth(stages.compressor.compressor.release, comp.enabled ? comp.releaseMs / 1000 : 0.25, context);
    smooth(stages.compressor.compressor.knee, comp.enabled ? comp.kneeDb : 0, context);
    smooth(stages.compressor.makeup.gain, comp.enabled ? dbToGain(comp.makeupDb) : 1, context);


    const chorus = current.chorus;
    const chorusActive = chorus.enabled && chorus.mix > 0 && chorus.depthMs > 0;
    const chorusWet = chorusActive ? Math.sin(chorus.mix * Math.PI / 2) / Math.SQRT2 : 0;
    smooth(stages.chorus.send.gain, chorusActive ? 1 : 0, context);
    smooth(stages.chorus.dry.gain, chorusActive ? Math.cos(chorus.mix * Math.PI / 2) : 1, context);
    smooth(stages.chorus.leftGain.gain, chorusWet, context);
    smooth(stages.chorus.rightGain.gain, chorusWet, context);
    smooth(stages.chorus.leftFeedback.gain, chorusActive ? chorus.feedback : 0, context);
    smooth(stages.chorus.rightFeedback.gain, chorusActive ? chorus.feedback : 0, context);
    if (chorusActive && !stages.chorus.lfo) {
      const lfo = makeNode(context, () => context.createOscillator(), 'chorus-lfo-left', nodes);
      lfo.connect(stages.chorus.leftDepth); lfo.connect(stages.chorus.rightDepth);
      lfo.frequency.value = chorus.rateHz;
      lfo.start();
      stages.chorus.lfo = lfo;
      stages.chorus.nodes.push(lfo);
    }
    if (stages.chorus.lfo) smooth(stages.chorus.lfo.frequency, chorus.rateHz, context);
    smooth(stages.chorus.leftDepth.gain, chorusActive ? chorus.depthMs / 1000 : 0, context);
    smooth(stages.chorus.rightDepth.gain, chorusActive ? -chorus.depthMs / 1000 : 0, context);

    const rev = current.reverb;
    const revActive = rev.enabled && rev.mix > 0;
    const key = `${rev.decaySeconds}:${rev.damping}:${context.sampleRate}`;
    if (revActive && key !== impulseKey) {
      stages.reverb.convolver.buffer = createReverbImpulse(context, rev.decaySeconds, rev.damping);
      stages.reverb.convolver.normalize = false;
      impulseKey = key;
    }
    smooth(stages.reverb.dry.gain, 1, context);
    smooth(stages.reverb.send.gain, revActive ? 1 : 0, context);
    smooth(stages.reverb.preDelay.delayTime, rev.preDelayMs / 1000, context);
    smooth(stages.reverb.damping.frequency, 18000 - rev.damping * 15000, context);
    smooth(stages.reverb.wet.gain, revActive ? Math.sin(rev.mix * Math.PI / 2) : 0, context);

    const del = current.delay;
    const delayActive = del.enabled && del.mix > 0;
    smooth(stages.delay.dry.gain, 1, context);
    smooth(stages.delay.send.gain, delayActive ? 1 : 0, context);
    const beats = ({ '1/1': 4, '1/2': 2, '1/4': 1, '1/8': 0.5, '1/16': 0.25, '1/8D': 0.75, '1/8T': 1 / 3, '1/16T': 1 / 6 })[del.division] || 0.5;
    const delaySeconds = del.sync ? (60 / currentBpm) * beats : del.timeMs / 1000;
    smooth(stages.delay.delay.delayTime, Math.min(3, delaySeconds), context);
    smooth(stages.delay.feedback.gain, delayActive ? del.feedback : 0, context);
    smooth(stages.delay.feedbackFilter.frequency, Math.min(del.toneHz, (Number(context.sampleRate) || 44100) * 0.45), context);
    smooth(stages.delay.wet.gain, delayActive ? Math.sin(del.mix * Math.PI / 2) : 0, context);
    return current;
  };

  const strip = {
    input, output, nodes,
    update,
    setOrder,
    getOrder: () => [...currentOrder],
    getReduction: () => Number(stages.compressor.compressor.reduction) || 0,
    getConfig: () => ({ ...normalizeFxStrip(current), order: [...currentOrder] }),
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const node of nodes) {
        try { node.stop?.(); } catch { /* oscillator already stopped */ }
        try { node.disconnect(); } catch { /* already disconnected */ }
      }
    },
  };
  output.connect(destination || context.destination);
  reconnectOrder(currentOrder);
  update(config);
  return strip;
}
