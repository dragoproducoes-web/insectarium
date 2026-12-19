import test from 'node:test';
import assert from 'node:assert/strict';
import { createFxStrip } from '../src/mixer-fx-audio.js';
import { createDefaultFxStrip } from '../src/mixer-fx.js';

class Param {
  constructor(value = 0) { this.value = value; this.events = []; }
  setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); }
  setTargetAtTime(value, time, constant) { this.value = value; this.events.push(['target', value, time, constant]); }
  cancelScheduledValues(time) { this.events.push(['cancel', time]); }
}
class Node {
  constructor(type) { this.type = type; this.connections = []; this.disconnected = false; this.gain = new Param(1); this.frequency = new Param(350); this.Q = new Param(1); this.delayTime = new Param(0); this.threshold = new Param(-24); this.ratio = new Param(12); this.attack = new Param(.003); this.release = new Param(.25); this.knee = new Param(30); this.reduction = 0; this.pan = new Param(0); }
  connect(node) { this.connections.push(node); return node; }
  start() { this.started = true; }
  stop() { this.stopped = true; }
  disconnect() { this.disconnected = true; this.connections = []; }
}
class FakeContext {
  constructor() { this.sampleRate = 48000; this.currentTime = 4; this.nodes = []; }
  make(type) { const node = new Node(type); this.nodes.push(node); return node; }
  createGain() { return this.make('gain'); }
  createBiquadFilter() { return this.make('biquad'); }
  createDynamicsCompressor() { return this.make('compressor'); }
  createDelay() { return this.make('delay'); }
  createConvolver() { return this.make('convolver'); }
  createWaveShaper() { return this.make('waveshaper'); }
  createOscillator() { return this.make('oscillator'); }
  createStereoPanner() { return this.make('panner'); }
  createBuffer(channels, length, sampleRate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); return { numberOfChannels: channels, length, sampleRate, getChannelData: index => data[index] }; }
}

test('flat strip has a unity dry path and zero wet returns', () => {
  const context = new FakeContext();
  const destination = new Node('destination');
  const strip = createFxStrip(context, createDefaultFxStrip(), destination);
  assert.equal(strip.input.connections.length, 1, 'the outer input enters the first ordered insert stage');
  assert.equal(strip.output.connections[0], destination);
  assert.equal(strip.nodes.find(node => node.fxRole === 'dry-gain').gain.value, 1);
  assert.equal(strip.nodes.find(node => node.fxRole === 'reverb-wet').gain.value, 0);
  assert.equal(strip.nodes.find(node => node.fxRole === 'delay-wet').gain.value, 0);
  strip.dispose();
  assert.ok(strip.nodes.every(node => node.disconnected));
});

test('enabled EQ applies bounded filters and compressor settings without rebuilding the graph', () => {
  const context = new FakeContext();
  const config = createDefaultFxStrip();
  config.eq.enabled = true; config.eq.lowMidGainDb = 5; config.eq.lowMidFreq = 420;
  config.compressor.enabled = true; config.compressor.ratio = 4; config.compressor.thresholdDb = -22;
  const strip = createFxStrip(context, config);
  const filter = strip.nodes.find(node => node.fxRole === 'eq-peaking-low-mid');
  const compressor = strip.nodes.find(node => node.fxRole === 'compressor');
  assert.equal(filter.gain.value, 5);
  assert.equal(filter.frequency.value, 420);
  assert.equal(compressor.ratio.value, 4);
  assert.equal(compressor.threshold.value, -22);
  const count = context.nodes.length;
  strip.update({ ...config, eq: { ...config.eq, lowMidGainDb: -3 } });
  assert.equal(filter.gain.value, -3);
  assert.equal(context.nodes.length, count);
});

test('reverb impulse is deterministic and delay feedback is kept below unity', () => {
  const context = new FakeContext();
  const config = createDefaultFxStrip();
  config.reverb.enabled = true; config.reverb.mix = 0.5;
  config.delay.enabled = true; config.delay.mix = 0.4; config.delay.feedback = 4;
  const strip = createFxStrip(context, config);
  const impulse = strip.nodes.find(node => node.fxRole === 'convolver').buffer;
  assert.equal(impulse.numberOfChannels, 2);
  assert.equal(impulse.length, 86400);
  assert.ok(impulse.getChannelData(0).some(value => value !== 0));
  const energy = Array.from(impulse.getChannelData(0)).reduce((sum, value) => sum + value * value, 0);
  assert.ok(Math.abs(Math.sqrt(energy) - 0.32) < 0.001);
  const second = createFxStrip(new FakeContext(), config).nodes.find(node => node.fxRole === 'convolver').buffer;
  assert.deepEqual(Array.from(impulse.getChannelData(0).slice(0, 64)), Array.from(second.getChannelData(0).slice(0, 64)));
  assert.equal(strip.nodes.find(node => node.fxRole === 'delay-feedback').gain.value, 0.95);
  assert.ok(Math.abs(strip.nodes.find(node => node.fxRole === 'reverb-wet').gain.value - Math.SQRT1_2) < 1e-12);
});

test('tempo-synced delay follows the session BPM and selected rhythmic division', () => {
  const context = new FakeContext();
  const config = createDefaultFxStrip();
  config.delay.enabled = true; config.delay.mix = 0.5; config.delay.sync = true; config.delay.division = '1/8';
  const strip = createFxStrip(context, config, null, { bpm: 120 });
  const delay = strip.nodes.find(node => node.fxRole === 'delay-line');
  assert.equal(delay.delayTime.value, 0.25);
  strip.update(config, 90);
  assert.ok(Math.abs(delay.delayTime.value - (1 / 3)) < 1e-9);
});

test('tempo-synced half-note delay stays inside the node maximum at the slowest supported BPM', () => {
  const context = new FakeContext();
  const config = createDefaultFxStrip();
  config.delay.enabled = true; config.delay.mix = 0.5; config.delay.sync = true; config.delay.division = '1/2';
  const strip = createFxStrip(context, config, null, { bpm: 40 });
  const delay = strip.nodes.find(node => node.fxRole === 'delay-line');
  assert.equal(delay.delayTime.value, 3);
});


test('reordering FX stages reconnects the real graph without recreating DSP nodes', () => {
  const context = new FakeContext();
  const destination = new Node('destination');
  const strip = createFxStrip(context, createDefaultFxStrip(), destination);
  const stageInput = key => strip.nodes.find(node => node.fxRole === `fx-stage-${key}-input`);
  const stageOutput = key => strip.nodes.find(node => node.fxRole === `fx-stage-${key}-output`);
  const count = context.nodes.length;
  assert.ok(stageInput('eq').connections.length > 0, 'EQ stage has an internal DSP path');
  assert.equal(strip.output.connections[0], destination, 'the final ordered stage reaches the channel destination');
  strip.setOrder(['delay', 'eq', 'distortion', 'compressor', 'chorus', 'reverb']);
  assert.equal(strip.getOrder()[0], 'delay');
  assert.ok(strip.input.connections.includes(stageInput('delay')));
  assert.ok(stageOutput('delay').connections.includes(stageInput('eq')));
  assert.ok(stageOutput('eq').connections.includes(stageInput('distortion')));
  assert.ok(stageOutput('distortion').connections.includes(stageInput('compressor')));
  assert.ok(stageOutput('compressor').connections.includes(stageInput('chorus')));
  assert.ok(stageOutput('chorus').connections.includes(stageInput('reverb')));
  assert.ok(stageOutput('reverb').connections.includes(strip.output));
  assert.equal(context.nodes.length, count, 'reordering must not recreate DSP nodes');
  assert.equal(strip.getConfig().order[0], 'delay');
});


test('distortion and stereo chorus have real DSP paths, bypass defaults and live controls', () => {
  const context=new FakeContext();
  const config=createDefaultFxStrip();
  config.distortion.enabled=true; config.distortion.mix=0.65; config.distortion.drive=8;
  config.chorus.enabled=true; config.chorus.mix=0.4; config.chorus.rateHz=0.7; config.chorus.depthMs=5;
  const strip=createFxStrip(context,config);
  const shaper=strip.nodes.find(node=>node.fxRole==='distortion-waveshaper');
  const chorusL=strip.nodes.find(node=>node.fxRole==='chorus-delay-left');
  const chorusR=strip.nodes.find(node=>node.fxRole==='chorus-delay-right');
  assert.ok(shaper?.curve?.length>0);
  assert.equal(strip.nodes.find(node=>node.fxRole==='distortion-send').gain.value,1);
  assert.equal(strip.nodes.find(node=>node.fxRole==='chorus-send').gain.value,1);
  assert.equal(shaper.oversample,'4x');
  assert.ok(chorusL && chorusR);
  assert.ok(strip.nodes.some(node=>node.fxRole==='chorus-lfo-left'));
  assert.ok(strip.nodes.some(node=>node.fxRole==='chorus-depth-right'));
  const bypass=createFxStrip(new FakeContext(),createDefaultFxStrip());
  assert.equal(bypass.nodes.find(node=>node.fxRole==='distortion-send').gain.value,0);
  assert.equal(bypass.nodes.find(node=>node.fxRole==='chorus-send').gain.value,0);
  assert.equal(bypass.nodes.some(node=>node.fxRole==='chorus-lfo-left'),false,'bypassed chorus must not run an LFO');
  bypass.dispose();
  const count=context.nodes.length;
  strip.update({...config,distortion:{...config.distortion,drive:16},chorus:{...config.chorus,rateHz:1.2}});
  assert.equal(context.nodes.length,count,'live parameter changes reuse the graph');
  assert.ok(shaper.curve.length>0);
  assert.equal(strip.getOrder().includes('distortion'),true);
  assert.equal(strip.getOrder().includes('chorus'),true);
  strip.dispose();
  assert.ok(strip.nodes.every(node=>node.disconnected));
});
