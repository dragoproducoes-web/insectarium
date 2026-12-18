import test from 'node:test';
import assert from 'node:assert/strict';
import { DrumAudioEngine } from '../src/drum-audio.js';

class FakeParam {
  constructor(value = 0) { this.value = value; this.events = []; }
  setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); }
  linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['linear', value, time]); }
  cancelScheduledValues(time) { this.events.push(['cancel', time]); }
  cancelAndHoldAtTime(time) { this.events.push(['hold', time]); }
}
class FakeNode {
  constructor() { this.connections = []; this.disconnected = false; }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; }
}
class FakeGain extends FakeNode { constructor() { super(); this.gain = new FakeParam(1); } }
class FakePanner extends FakeNode { constructor() { super(); this.pan = new FakeParam(0); } }
class FakeSource extends FakeNode {
  constructor() { super(); this.starts = []; this.stops = []; this.playbackRate = new FakeParam(1); }
  start(time) { this.starts.push(time); }
  stop(time) { this.stops.push(time); }
}
class FakeContext {
  constructor() { this.sampleRate = 48000; this.currentTime = 2; this.destination = new FakeNode(); this.sources = []; this.buffers = []; }
  createBuffer(channels, length, rate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); const buffer = { numberOfChannels: channels, length, sampleRate: rate, getChannelData: index => data[index] }; this.buffers.push(buffer); return buffer; }
  createBufferSource() { const node = new FakeSource(); this.sources.push(node); return node; }
  createGain() { return new FakeGain(); }
  createStereoPanner() { return new FakePanner(); }
}
const slot = (id, voice, chokeGroup = null, level = 0.7, pan = -0.2) => ({
  id, voice, chokeGroup, level, pan, parameters: { pitch: 48, decay: 0.2 },
});

test('schedules a rendered voice at the exact audio-clock time and applies level and pan', () => {
  const context = new FakeContext();
  const master = new FakeNode();
  let renders = 0;
  const engine = new DrumAudioEngine({ context, masterGain: master, renderVoice: () => { renders += 1; return Float32Array.from([0.1, 0.2, 0.3]); } });
  const result = engine.schedule(slot('kick', 'kick'), 2.375);
  assert.equal(result.when, 2.375);
  assert.deepEqual(context.sources[0].starts, [2.375]);
  assert.equal(result.gain.gain.value, 0.7);
  assert.equal(result.panner.pan.value, -0.2);
  assert.equal(renders, 1);
});

test('reuses the rendered AudioBuffer for an identical voice, parameter set and sample rate', () => {
  const context = new FakeContext();
  let renders = 0;
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => { renders += 1; return new Float32Array(8); } });
  engine.schedule(slot('kick-a', 'kick'), 2.1);
  engine.schedule(slot('kick-b', 'kick'), 2.2);
  assert.equal(renders, 1);
  assert.equal(context.sources[0].buffer, context.sources[1].buffer);
  assert.equal(engine.cacheStats().entries, 1);
});

test('a new hit in the same choke group ramps the previous voice down and stops it', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const open = engine.schedule(slot('open-hat', 'open-hat', 'hihat'), 2.1);
  engine.schedule(slot('closed-hat', 'closed-hat', 'hihat'), 2.5);
  assert.ok(open.gain.gain.events.some(event => event[0] === 'linear' && event[1] === 0.0001 && event[2] === 2.508));
  assert.deepEqual(open.source.stops, [2.51]);
  assert.equal(engine.activeCount(), 2);
  assert.equal(engine.cacheStats().groups, 1);
  const firstRampCount = open.gain.gain.events.length;
  engine.schedule(slot('closed-hat-2', 'closed-hat', 'hihat'), 2.6);
  assert.equal(open.gain.gain.events.length, firstRampCount, 'an already-choked voice is removed from the choke registry');
});

test('different choke groups and ungrouped voices do not cut one another', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const kick = engine.schedule(slot('kick', 'kick', 'low'), 2.1);
  const hat = engine.schedule(slot('hat', 'closed-hat', 'hihat'), 2.2);
  const shaker = engine.schedule(slot('shaker', 'shaker', null), 2.3);
  engine.schedule(slot('snare', 'snare', 'mid'), 2.4);
  assert.deepEqual(kick.source.stops, []);
  assert.deepEqual(hat.source.stops, []);
  assert.deepEqual(shaker.source.stops, []);
});

test('stopAll stops active and future voices and clears choke tracking', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const first = engine.schedule(slot('open', 'open-hat', 'hihat'), 2.4);
  const second = engine.schedule(slot('kick', 'kick'), 3.2);
  engine.stopAll(2.0);
  assert.deepEqual(first.source.stops, [2.0]);
  assert.deepEqual(second.source.stops, [2.0]);
  assert.equal(engine.activeCount(), 0);
  assert.equal(engine.cacheStats().active, 0);
});

test('all ten DSP voices can be rendered and scheduled through one drum engine', async () => {
  const { DRUM_FACTORY_PRESETS } = await import('../src/drums.js');
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode() });
  for (const voice of ['kick','snare','closed-hat','open-hat','low-tom','high-tom','clap','rim','shaker','metal-percussion']) {
    const preset = DRUM_FACTORY_PRESETS.find(item => item.voice === voice);
    assert.ok(preset, `factory preset exists for ${voice}`);
    const result = engine.schedule({ id: voice, voice, parameters: preset.parameters, level: 0.5, pan: 0, chokeGroup: preset.parameters.chokeGroup || null }, 2.75);
    assert.equal(result.source.starts[0], 2.75);
    assert.ok(result.source.buffer.length > 0);
  }
  assert.equal(context.sources.length, 10);
});

test('naturally ended sources leave the active and choke registries', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const voice = engine.schedule(slot('open', 'open-hat', 'hihat'), 2.1);
  voice.source.onended();
  assert.equal(engine.activeCount(), 0);
  assert.equal(engine.cacheStats().groups, 0);
});

test('zero slot level remains truly silent instead of being raised to the anti-click floor', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const result = engine.schedule(slot('muted-kick', 'kick', null, 0, 0), 2.5);
  assert.deepEqual(result.gain.gain.events.slice(0, 2), [['set', 0, 2.5], ['linear', 0, 2.502]]);
});

test('a failed new render does not choke the currently sounding voice', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({
    context, masterGain: new FakeNode(),
    renderVoice: voice => { if (voice === 'closed-hat') throw new Error('render failed'); return new Float32Array(8); },
  });
  const open = engine.schedule(slot('open', 'open-hat', 'hihat'), 2.1);
  assert.throws(() => engine.schedule(slot('closed', 'closed-hat', 'hihat'), 2.5), /render failed/);
  assert.deepEqual(open.source.stops, []);
  assert.equal(engine.activeCount(), 1);
});

test('destroy is idempotent and leaves no buffers or active sources', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  engine.schedule(slot('kick', 'kick'), 2.5);
  engine.destroy();
  assert.doesNotThrow(() => engine.destroy());
  assert.deepEqual(engine.cacheStats(), { entries: 0, active: 0, groups: 0 });
});

test('a source that ends immediately cannot remain as a ghost in active or choke registries', () => {
  class ImmediateEndSource extends FakeSource { start(time) { super.start(time); this.onended?.(); } }
  const context = new FakeContext();
  context.createBufferSource = () => { const node = new ImmediateEndSource(); context.sources.push(node); return node; };
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  engine.schedule(slot('open', 'open-hat', 'hihat'), 2.1);
  assert.equal(engine.activeCount(), 0);
  assert.equal(engine.cacheStats().groups, 0);
});

test('closed hat wins a same-time choke without delaying its own scheduled onset', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const open = engine.schedule(slot('open', 'open-hat', 'hihat'), 2.5);
  const closed = engine.schedule(slot('closed', 'closed-hat', 'hihat'), 2.5);
  assert.deepEqual(open.source.stops, [2.5]);
  assert.ok(open.gain.gain.events.some(event => event[0] === 'set' && event[1] === 0.0001 && event[2] === 2.5));
  assert.deepEqual(closed.source.starts, [2.5]);
  assert.equal(engine.activeCount(), 2);
});


test('individual drum lanes route their voice through the assigned track effects bus', () => {
  const context = new FakeContext();
  const master = new FakeNode();
  const trackBus = new FakeNode();
  const engine = new DrumAudioEngine({ context, masterGain: master, renderVoice: () => new Float32Array(8) });
  const voice = engine.schedule(slot('track-drum', 'snare'), 2.375, trackBus);
  assert.equal(voice.panner.connections[0], trackBus);
  assert.equal(master.connections.length, 0, 'the individual lane must not bypass its track FX bus');
});


test('slot level and pan faders update voices that are already sounding', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: new FakeNode(), renderVoice: () => new Float32Array(8) });
  const voice = engine.schedule(slot('kick-slot', 'kick', null, 0.7, -0.2), 2.1);
  engine.updateSlotMix('kick-slot', 0.25, 0.6);
  assert.equal(voice.gain.gain.value, 0.25);
  assert.equal(voice.panner.pan.value, 0.6);
  engine.updateSlotMix('another-slot', 0.9, -0.8);
  assert.equal(voice.gain.gain.value, 0.25);
  assert.equal(voice.panner.pan.value, 0.6);
});

test('global scale changes retune active pitched drum-track voices', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: context.destination });
  engine.schedule({ id: 'track-a', trackId: 'track-a', stepIndex: 0, voice: 'kick', parameters: { pitch: 220, decay: 0.3 }, level: 0.8, pan: 0 }, 2.1);
  const updated = engine.updateTrackPitch('track-a', [69]);
  assert.equal(updated, 1);
  const voice = [...engine.activeVoices][0];
  assert.equal(voice.source.playbackRate.value, 2);
  engine.destroy();
});

test('live drum piece edits crossfade the active rendered buffer', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: context.destination, renderVoice: () => new Float32Array(1024).fill(0.1) });
  const active = engine.schedule({ id: 'kick-slot', voice: 'kick', parameters: { pitch: 120, decay: 0.2 }, level: 0.7, pan: 0 }, 2.1);
  const originalSource = active.source;
  const changed = engine.updateSlotParameters('kick-slot', 'kick', { pitch: 180, decay: 0.35 });
  assert.equal(changed, 1);
  assert.notEqual(active.source, originalSource);
  assert.equal(active.parameters.pitch, 180);
  assert.ok(originalSource.stops.length > 0);
  engine.destroy();
});


test('individual drum tracks resolve their active voice by track ID for live synthesis edits', () => {
  const context = new FakeContext();
  const engine = new DrumAudioEngine({ context, masterGain: context.destination, renderVoice: () => new Float32Array(1024).fill(0.1) });
  const active = engine.schedule({ id: 'track-drum-a', trackId: 'track-drum-a', stepIndex: 3, voice: 'snare', parameters: { pitch: 180, decay: 0.2 }, level: 0.8, pan: 0 }, 2.1);
  const originalSource = active.source;
  assert.equal(engine.updateSlotParameters('track-drum-a', 'snare', { pitch: 260, decay: 0.4 }), 1);
  assert.notEqual(active.source, originalSource);
  assert.equal(active.parameters.pitch, 260);
  assert.equal(active.stepIndex, 3);
  engine.destroy();
});
