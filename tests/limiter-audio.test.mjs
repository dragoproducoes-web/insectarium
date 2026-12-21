import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumAudio } from '../src/audio.js';
import { createDefaultSession } from '../src/core.js';

const param = value => ({ value, setTargetAtTime(next) { this.value = next; }, setValueAtTime(next) { this.value = next; }, cancelScheduledValues() {} });
class FakeNode {
  constructor() { this.connections = []; this.gain = param(1); this.frequency = param(350); this.Q = param(1); this.threshold = param(-24); this.ratio = param(12); this.attack = param(.003); this.release = param(.25); this.knee = param(30); this.delayTime = param(0); this.reduction = -2; }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; this.connections = []; }
  start() {}
  stop() {}
}
class FakeAnalyser extends FakeNode {
  constructor(value) { super(); this.fftSize = 2048; this.value = value; }
  getFloatTimeDomainData(array) { array.fill(0); array[0] = this.value; }
}
class FakeContext {
  constructor() { this.currentTime = 2; this.sampleRate = 44100; this.destination = new FakeNode(); this.state = 'running'; this.analyserCount = 0; }
  createGain() { return new FakeNode(); }
  createBiquadFilter() { return new FakeNode(); }
  createDynamicsCompressor() { return new FakeNode(); }
  createDelay() { return new FakeNode(); }
  createConvolver() { return new FakeNode(); }
  createWaveShaper() { return new FakeNode(); }
  createBuffer(channels, length, sampleRate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); return { getChannelData: index => data[index], length, sampleRate }; }
  createChannelSplitter() { return new FakeNode(); }
  createAnalyser() { const value = this.analyserCount++ === 0 ? 0.5 : 0.25; return new FakeAnalyser(value); }
  createOscillator() { const node = new FakeNode(); node.frequency = param(440); return node; }
  async resume() {}
  async close() {}
}

test('master limiter falls back safely and peak meter reports stereo sample peak', async () => {
  const original = globalThis.AudioContext;
  globalThis.AudioContext = FakeContext;
  const audio = new InsectariumAudio();
  try {
    await audio.init();
    const session = createDefaultSession();
    session.masterFx.limiter.enabled = true;
    session.masterFx.limiter.ceilingDb = -3;
    audio.setSession(session);
    assert.equal(audio.limiterMode, 'compressor-fallback');
    assert.equal(audio.drumEngine.masterGain, audio.drumStrip.input);
    assert.equal(audio.drumStrip.output.connections[0], audio.drumBusGate);
    assert.equal(audio.drumBusGate.connections[0], audio.drumBusVolume);
    assert.equal(audio.masterStrip.output.connections[0], audio.masterGain);
    assert.equal(audio.limiterBypassGain.gain.value, 0);
    assert.equal(audio.limiterWetGain.gain.value, 1);
    assert.equal(audio.limiterFallback.threshold.value, -3);
    assert.ok(audio.limiterFallback.connections.includes(audio.limiterWetGain));
    assert.ok(audio.limiterWetGain.connections.includes(audio.outputBus));
    const meter = audio.getMeterSnapshot();
    assert.equal(meter.mode, 'sample-peak');
    assert.ok(Math.abs(meter.peakDbfs - (-6.0206)) < 0.01);
    assert.equal(meter.clipped, false);
    assert.ok(Math.abs(meter.leftPeakDbfs - (-6.0206)) < 0.01);
    assert.ok(Math.abs(meter.rightPeakDbfs - (-12.0412)) < 0.01);
  } finally {
    audio.destroy();
    if (original === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = original;
  }
});

test('failed limiter worklet module load keeps the compressor fallback connected', async () => {
  const originalContext = globalThis.AudioContext;
  const originalNode = globalThis.AudioWorkletNode;
  class FailingWorkletContext extends FakeContext {
    constructor() { super(); this.audioWorklet = { addModule: async () => { throw new Error('module unavailable'); } }; }
  }
  globalThis.AudioContext = FailingWorkletContext;
  globalThis.AudioWorkletNode = class { constructor() { throw new Error('must not construct'); } };
  const audio = new InsectariumAudio();
  const originalWarn = console.warn; console.warn = () => {};
  try {
    await audio.init();
    assert.equal(audio.limiterMode, 'compressor-fallback');
    assert.equal(audio.masterGain.connections.includes(audio.limiterWetGain), false);
    assert.ok(audio.limiterFallback.connections.includes(audio.limiterWetGain));
    assert.ok(audio.limiterNode === audio.limiterFallback);
  } finally {
    audio.destroy();
    if (originalContext === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = originalContext;
    if (originalNode === undefined) delete globalThis.AudioWorkletNode;
    else globalThis.AudioWorkletNode = originalNode;
    console.warn = originalWarn;
  }
});

test('available AudioWorklet activates the linked look-ahead limiter before recording', async () => {
  const originalContext = globalThis.AudioContext;
  const originalNode = globalThis.AudioWorkletNode;
  class WorkletNode extends FakeNode {
    constructor(context, name) { super(); this.name = name; this.port = { onmessage: null, messages: [], postMessage(message) { this.messages.push(message); } }; }
  }
  class WorkletContext extends FakeContext {
    constructor() { super(); this.audioWorklet = { addModule: async () => {} }; }
  }
  globalThis.AudioContext = WorkletContext;
  globalThis.AudioWorkletNode = WorkletNode;
  const audio = new InsectariumAudio();
  try {
    await audio.init();
    assert.equal(audio.limiterMode, 'worklet');
    assert.ok(audio.masterGain.connections.includes(audio.limiterNode));
    assert.ok(audio.limiterNode.connections.includes(audio.limiterWetGain));
    assert.equal(audio.masterGain.connections.includes(audio.limiterWetGain), false, 'the limited branch must not receive an additional unprocessed master signal');
    assert.ok(audio.limiterWetGain.connections.includes(audio.outputBus), 'the processed limiter branch must reach the master output bus');
    const session = createDefaultSession();
    session.masterFx.limiter.enabled = true;
    session.masterFx.limiter.ceilingDb = -2;
    audio.setSession(session);
    assert.deepEqual(audio.limiterNode.port.messages.at(-1), { type: 'configure', config: session.masterFx.limiter });
    const output = audio.outputBus; const limiter = audio.limiterNode;
    audio.destroy();
    assert.equal(output.disconnected, true);
    assert.equal(limiter.disconnected, true);
  } finally {
    audio.destroy();
    if (originalContext === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = originalContext;
    if (originalNode === undefined) delete globalThis.AudioWorkletNode;
    else globalThis.AudioWorkletNode = originalNode;
  }
});

test('destroy disconnects limiter, output and meter nodes before closing the context', async () => {
  const original = globalThis.AudioContext;
  globalThis.AudioContext = FakeContext;
  const audio = new InsectariumAudio();
  try {
    await audio.init();
    const output = audio.outputBus;
    const bypass = audio.limiterBypassGain;
    const wet = audio.limiterWetGain;
    const meter = audio.meterLeft;
    const limiter = audio.limiterNode;
    audio.destroy();
    assert.equal(output.disconnected, true);
    assert.equal(bypass.disconnected, true);
    assert.equal(wet.disconnected, true);
    assert.equal(meter.disconnected, true);
    assert.equal(limiter.disconnected, true);
  } finally {
    if (original === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = original;
  }
});
