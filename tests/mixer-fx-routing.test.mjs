import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumAudio } from '../src/audio.js';
import { createDefaultSession } from '../src/core.js';

const param = value => ({ value, setTargetAtTime(next) { this.value = next; }, setValueAtTime(next) { this.value = next; }, linearRampToValueAtTime(next) { this.value = next; }, exponentialRampToValueAtTime(next) { this.value = next; }, cancelScheduledValues() {} });
class FakeNode {
  constructor() { this.connections = []; this.gain = param(1); this.frequency = param(350); this.Q = param(1); this.threshold = param(-24); this.ratio = param(12); this.attack = param(.003); this.release = param(.25); this.knee = param(30); this.delayTime = param(0); this.reduction = 0; }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; this.connections = []; }
}
class FakeContext {
  constructor() { this.currentTime = 2; this.sampleRate = 44100; this.state = 'running'; this.nodes = []; this.destination = new FakeNode(); }
  make() { const node = new FakeNode(); this.nodes.push(node); return node; }
  createGain() { return this.make(); }
  createBiquadFilter() { return this.make(); }
  createDynamicsCompressor() { return this.make(); }
  createDelay() { return this.make(); }
  createConvolver() { return this.make(); }
  createWaveShaper() { return this.make(); }
  createBufferSource() { const node=this.make(); node.playbackRate=param(1); node.start=()=>{}; node.stop=()=>{}; return node; }
  createBuffer(channels, length, sampleRate) { const data = Array.from({ length: channels }, () => new Float32Array(length)); return { getChannelData: index => data[index], length, sampleRate }; }
  createStereoPanner() { const node = new FakeNode(); node.pan = param(0); return node; }
  createOscillator() { const node = this.make(); node.frequency = param(440); node.start = () => {}; node.stop = () => {}; return node; }
  resume() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
}

test('each synth track routes through its own FX strip into the master bus', async () => {
  const audio = new InsectariumAudio();
  const context = new FakeContext();
  audio.ctx = context;
  audio.masterGain = new FakeNode();
  audio.masterFxInput = new FakeNode();
  audio.masterGain.gain = param(0.8);
  const session = createDefaultSession();
  audio.setSession(session);
  const strip = audio.trackStrips.get(session.tracks[0].id);
  audio.setSession(session);
  assert.equal(audio.trackStrips.get(session.tracks[0].id), strip, 'reapplying a session must update rather than duplicate the strip graph');
  session.tracks[0].engine = 'TONE';
  assert.ok(strip);
  assert.equal(strip.output.connections[0], audio.trackRoutes.get(session.tracks[0].id).input);
  assert.equal(audio.trackRoutes.get(session.tracks[0].id).mainGain.connections[0], audio.masterFxInput);
  await audio.auditionTrack(session.tracks[0]);
  const trackBus = audio.trackBuses.get(session.tracks[0].id);
  assert.ok(trackBus, 'track owns a persistent live output bus');
  assert.equal(trackBus.panner.connections[0], strip.input, 'the live panner feeds the track FX strip');
  assert.ok(context.nodes.some(node => node.connections.includes(trackBus.input)), 'the voice output must connect to the live track bus');
  audio.destroy();
});

test('deleting a track disposes its FX graph without disturbing other strips', () => {
  const audio = new InsectariumAudio();
  audio.ctx = new FakeContext(); audio.masterGain = new FakeNode(); audio.masterGain.gain = param(0.8);
  audio.masterFxInput = new FakeNode();
  const session = createDefaultSession();
  audio.setSession(session);
  const removedId = session.tracks[0].id;
  const removed = audio.trackStrips.get(removedId);
  const retainedId = session.tracks[1].id;
  session.tracks = session.tracks.slice(1);
  audio.setSession(session);
  assert.equal(audio.trackStrips.has(removedId), false);
  assert.equal(audio.trackStrips.has(retainedId), true);
  assert.ok(removed.nodes.every(node => node.disconnected));
  audio.destroy();
});

test('duplicated tracks own independent FX configuration and graph instances', () => {
  const audio = new InsectariumAudio();
  audio.ctx = new FakeContext(); audio.masterGain = new FakeNode(); audio.masterGain.gain = param(0.8);
  audio.masterFxInput = new FakeNode();
  const session = createDefaultSession();
  const original = session.tracks[0]; original.fx.eq.enabled = true; original.fx.eq.lowMidGainDb = 4;
  const duplicate = structuredClone(original); duplicate.id = 'track-duplicate'; duplicate.name = 'COPY';
  session.tracks.push(duplicate); audio.setSession(session);
  const first = audio.trackStrips.get(original.id); const second = audio.trackStrips.get(duplicate.id);
  assert.notEqual(first, second);
  assert.notEqual(first.input, second.input);
  duplicate.fx.eq.lowMidGainDb = -6; audio.updateFxStrip(`track:${duplicate.id}`, duplicate.fx);
  assert.equal(first.getConfig().eq.lowMidGainDb, 4);
  assert.equal(second.getConfig().eq.lowMidGainDb, -6);
  audio.destroy();
});


test('init builds track FX strips for a session loaded before the first audio gesture', async () => {
  const previous = globalThis.AudioContext;
  globalThis.AudioContext = FakeContext;
  const audio = new InsectariumAudio();
  const session = createDefaultSession();
  audio.setSession(session);
  assert.equal(audio.trackStrips.size, 0, 'the Web Audio graph does not exist before init');
  try {
    await audio.init();
    const strip = audio.trackStrips.get(session.tracks[0].id);
    assert.ok(strip, 'init must materialize the track channel strips before the first audition');
    assert.equal(strip.output.connections[0], audio.trackRoutes.get(session.tracks[0].id).input);
  assert.equal(audio.trackRoutes.get(session.tracks[0].id).mainGain.connections[0], audio.masterFxInput);
  } finally {
    audio.destroy();
    if (previous === undefined) delete globalThis.AudioContext;
    else globalThis.AudioContext = previous;
  }
});


test('track level and pan buses update live when a session is changed', () => {
  const audio = new InsectariumAudio();
  const context = new FakeContext();
  audio.ctx = context;
  audio.masterGain = new FakeNode();
  audio.masterFxInput = new FakeNode();
  const session = createDefaultSession();
  audio.setSession(session);
  const track = session.tracks[0];
  const bus = audio.trackBuses.get(track.id);
  assert.ok(bus, 'each track has a persistent live gain/pan bus');
  track.volume = 0.31;
  track.params.velocity = 0.42;
  track.params.pan = 0.65;
  audio.setSession(session);
  assert.ok(Math.abs(bus.gain.gain.value - 0.1302) < 1e-9);
  assert.equal(bus.panner.pan.value, 0.65);
  audio.destroy();
});


test('active synth oscillator pitch and filter cutoff respond while the note is still sounding', async () => {
  const audio = new InsectariumAudio();
  const context = new FakeContext();
  audio.ctx = context;
  audio.masterGain = new FakeNode();
  audio.masterFxInput = new FakeNode();
  const session = createDefaultSession();
  const track = session.tracks[0];
  track.engine = 'TONE';
  track.params.frequency = 110;
  audio.setSession(session);
  await audio.auditionTrack(track);
  const oscillator = context.nodes.find(node => node.trackVoiceOscillator);
  const filter = context.nodes.find(node => node.trackVoiceFilter);
  assert.ok(oscillator && filter, 'synth voice exposes live oscillator and filter controls');
  track.params.frequency = 220;
  track.params.filterCutoff = 7200;
  track.params.filterResonance = 0.4;
  audio.setSession(session);
  assert.equal(oscillator.frequency.value, 220);
  assert.equal(filter.frequency.value, 7200);
  assert.equal(filter.Q.value, 7.2);
  audio.destroy();
});


test('continuous granular layer routes through its track channel and survives sequencer STOP', () => {
  const audio=new InsectariumAudio();
  audio.ctx=new FakeContext();
  audio.masterGain=new FakeNode();
  audio.masterFxInput=new FakeNode();
  const session=createDefaultSession();
  const track=session.tracks[0];
  track.sourceId='field-recording';
  audio.sourceBuffers.set('field-recording',{duration:3,numberOfChannels:2});
  audio.setSession(session);
  assert.equal(audio.startGranularLayer(track),true);
  const layer=audio.granularLayer;
  assert.equal(layer.destination,audio.trackBuses.get(track.id).input);
  audio.stop();
  assert.equal(layer.isRunning,true,'sequencer transport stop must not stop the independent granular bed');
  audio.stopGranularLayer();
  assert.equal(audio.granularLayer,null);
  audio.destroy();
});

test('muting or deleting the owning track stops its continuous granular layer safely', () => {
  const audio=new InsectariumAudio();
  audio.ctx=new FakeContext(); audio.masterGain=new FakeNode(); audio.masterFxInput=new FakeNode();
  const session=createDefaultSession();
  const track=session.tracks[0];
  track.sourceId='field-recording';
  audio.sourceBuffers.set('field-recording',{duration:3,numberOfChannels:2});
  audio.setSession(session);
  audio.startGranularLayer(track);
  track.muted=true;
  audio.setSession(session);
  assert.equal(audio.granularLayer,null);
  track.muted=false;
  audio.setSession(session);
  audio.startGranularLayer(track);
  session.tracks=session.tracks.filter(item=>item.id!==track.id);
  audio.setSession(session);
  assert.equal(audio.granularLayer,null);
  audio.destroy();
});
