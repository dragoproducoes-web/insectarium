import test from 'node:test';
import assert from 'node:assert/strict';
import { BioacousticAudioEngine } from '../src/bioacoustic-audio.js';
import { createBioacousticParameters } from '../src/bioacoustics.js';

class Param { constructor(value = 0) { this.value = value; this.events = []; } setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); } linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['linear', value, time]); } cancelScheduledValues(time) { this.events.push(['cancel', time]); } }
class Node { constructor() { this.connections = []; this.disconnected = false; } connect(target) { this.connections.push(target); return target; } disconnect() { this.disconnected = true; } }
class Gain extends Node { constructor() { super(); this.gain = new Param(1); } }
class Source extends Node { constructor() { super(); this.starts = []; this.stops = []; this.onended = null; this.playbackRate = new Param(1); } start(time) { this.starts.push(time); } stop(time) { this.stops.push(time); } }
class Context {
  constructor() { this.sampleRate = 48000; this.currentTime = 2; this.destination = new Node(); this.sources = []; this.buffers = []; }
  createBuffer(channels, length, sampleRate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); const buffer = { length, sampleRate, getChannelData: channel => data[channel] }; this.buffers.push(buffer); return buffer; }
  createBufferSource() { const source = new Source(); this.sources.push(source); return source; }
  createGain() { return new Gain(); }
  createStereoPanner() { const panner = new Node(); panner.pan = new Param(); return panner; }
}

test('renders and schedules a bioacoustic object on the audio clock through the supplied track bus', () => {
  const context = new Context(); const destination = new Node(); let renders = 0;
  const engine = new BioacousticAudioEngine({ context, renderVoice: (id, options) => { renders += 1; assert.equal(id, 'cicada-tymbal'); assert.equal(options.sampleRate, 48000); return new Float32Array(1024).fill(0.1); } });
  const voice = { id: 'lane-1', objectId: 'cicada-tymbal', parameters: { frequency: 2400, decay: 0.4 }, level: 0.6, pan: 0.25 };
  const scheduled = engine.schedule(voice, 2.375, destination);
  assert.equal(scheduled.when, 2.375);
  assert.deepEqual(context.sources[0].starts, [2.375]);
  assert.equal(scheduled.gain.gain.value, 0.6);
  assert.equal(scheduled.panner.pan.value, 0.25);
  assert.equal(scheduled.source.connections[0], scheduled.gain);
  assert.equal(scheduled.panner.connections[0], destination);
  assert.equal(renders, 1);
});

test('reuses an immutable rendered buffer for repeated identical bioacoustic events', () => {
  const context = new Context(); let renders = 0;
  const engine = new BioacousticAudioEngine({ context, renderVoice: () => { renders += 1; return new Float32Array(256); } });
  const voice = { objectId: 'cricket-rail', parameters: { frequency: 4200, decay: 0.4 }, level: 0.5, pan: 0 };
  engine.schedule(voice, 2.1); engine.schedule(voice, 2.2);
  assert.equal(renders, 1);
  assert.equal(context.sources[0].buffer, context.sources[1].buffer);
  assert.equal(engine.cacheStats().entries, 1);
});

test('rejects invalid levels, pans, object IDs and scheduling times', () => {
  const context = new Context(); const engine = new BioacousticAudioEngine({ context, renderVoice: () => new Float32Array(32) });
  const voice = { objectId: 'cricket-rail', parameters: {}, level: 0.5, pan: 0 };
  assert.throws(() => engine.schedule({ ...voice, level: 2 }, 2), /level/i);
  assert.throws(() => engine.schedule({ ...voice, pan: 2 }, 2), /pan/i);
  assert.throws(() => engine.schedule({ ...voice, objectId: 'unknown' }, 2), /object/i);
  assert.throws(() => engine.schedule(voice, -1), /time/i);
});

test('stopAll stops scheduled bioacoustic voices and destroy clears the cache', () => {
  const context = new Context(); const engine = new BioacousticAudioEngine({ context, renderVoice: () => new Float32Array(32) });
  const first = engine.schedule({ objectId: 'cricket-rail', parameters: {}, level: 0.5, pan: 0 }, 2.2);
  engine.stopAll(2.05);
  assert.deepEqual(first.source.stops, [2.05]);
  assert.equal(engine.activeCount(), 0);
  engine.destroy();
  assert.equal(engine.cacheStats().entries, 0);
});


test('rejects destinations without the Web Audio connect interface', () => {
  const context = new Context();
  assert.throws(() => new BioacousticAudioEngine({ context, destination: {} }), /destination.*connect/i);
  const engine = new BioacousticAudioEngine({ context });
  const voice = { objectId: 'cricket-rail', parameters: {}, level: 0.5, pan: 0 };
  assert.throws(() => engine.schedule(voice, 2, {}), /destination.*connect/i);
});


test('active bioacoustic voice pitch responds to live frequency changes', () => {
  const context = new Context();
  const engine = new BioacousticAudioEngine({ context, renderVoice: () => new Float32Array(512) });
  const voice = engine.schedule({ id: 'bio-lane', objectId: 'cicada-tymbal', parameters: { frequency: 1200, decay: 0.5 }, level: 1, pan: 0 }, 2.1);
  const originalSource = voice.source;
  assert.equal(engine.updateVoiceParameters('bio-lane', { frequency: 2400, decay: 0.5 }), 1);
  assert.notEqual(voice.source, originalSource);
  assert.equal(voice.parameters.frequency, 2400);
  assert.ok(originalSource.stops.length > 0);
  assert.equal(engine.updateVoiceParameters('other-lane', { frequency: 3600 }), 0);
  engine.destroy();
});

test('global scale changes retune active bioacoustic track voices', () => {
  const context = new Context();
  const engine = new BioacousticAudioEngine({ context, destination: context.destination });
  engine.schedule({ id: 'bio-track', stepIndex: 0, objectId: 'cricket-rail', parameters: { ...createBioacousticParameters('cricket-rail'), frequency: 220 }, level: 0.8, pan: 0 }, 2.1);
  const updated = engine.updateVoicePitch('bio-track', [69]);
  assert.equal(updated, 1);
  const voice = [...engine.activeVoices][0];
  assert.equal(voice.source.playbackRate.value, 2);
  engine.destroy();
});
