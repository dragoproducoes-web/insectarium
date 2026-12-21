import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumAudio } from '../src/audio.js';
import { createDefaultSession } from '../src/core.js';
import { createDefaultFxStrip } from '../src/mixer-fx.js';
import { createFxStrip } from '../src/mixer-fx-audio.js';

const param = value => ({
  value,
  setTargetAtTime(next) { this.value = next; },
  setValueAtTime(next) { this.value = next; },
  linearRampToValueAtTime(next) { this.value = next; },
  exponentialRampToValueAtTime(next) { this.value = next; },
  cancelScheduledValues() {},
});
class FakeNode {
  constructor() {
    this.connections = [];
    this.gain = param(1);
    this.frequency = param(350);
    this.Q = param(1);
    this.threshold = param(-24);
    this.ratio = param(12);
    this.attack = param(.003);
    this.release = param(.25);
    this.knee = param(30);
    this.delayTime = param(0);
    this.pan = param(0);
    this.reduction = 0;
  }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; this.connections = []; }
}
class FakeContext {
  constructor() { this.currentTime = 1; this.sampleRate = 44100; this.state = 'running'; this.destination = new FakeNode(); this.nodes = []; }
  make() { const node = new FakeNode(); this.nodes.push(node); return node; }
  createGain() { return this.make(); }
  createBiquadFilter() { return this.make(); }
  createDynamicsCompressor() { return this.make(); }
  createDelay() { return this.make(); }
  createConvolver() { return this.make(); }
  createWaveShaper() { return this.make(); }
  createStereoPanner() { return this.make(); }
  createOscillator() { const node=this.make(); node.start=()=>{}; node.stop=()=>{}; return node; }
  createBufferSource() { const node=this.make(); node.playbackRate=param(1); node.start=()=>{}; node.stop=()=>{}; return node; }
  createBuffer(channels,length,sampleRate) { const data=Array.from({length:channels},()=>new Float32Array(length)); return {getChannelData:index=>data[index],length,sampleRate}; }
  resume() { return Promise.resolve(); }
  close() { return Promise.resolve(); }
}

function prepareAudio(session) {
  const audio = new InsectariumAudio();
  const context = new FakeContext();
  audio.ctx = context;
  audio.masterGain = context.createGain();
  audio.masterGain.gain = param(0.8);
  audio.masterStrip = createFxStrip(context, session.masterFx || createDefaultFxStrip(), audio.masterGain);
  audio.masterFxInput = audio.masterStrip.input;
  audio.drumBusGate = context.createGain();
  audio.drumBusGate.connect(audio.masterFxInput);
  audio.drumStrip = createFxStrip(context, session.drumFx || createDefaultFxStrip(), audio.drumBusGate);
  audio.setSession(session);
  return { audio, context };
}

test('each of the ten drum kit pieces owns an independent FX strip routed into Drum Bus', () => {
  const session = createDefaultSession();
  const { audio } = prepareAudio(session);
  assert.equal(audio.drumPieceStrips.size, 10);
  assert.equal(audio.drumPieceRoutes.size, 10);
  const kick = audio.drumPieceStrips.get('kick');
  const snare = audio.drumPieceStrips.get('snare');
  assert.ok(kick && snare);
  assert.notEqual(kick, snare);
  assert.notEqual(kick.input, snare.input);
  assert.equal(kick.output.connections[0], audio.drumPieceRoutes.get('kick').input);
  assert.equal(audio.drumPieceRoutes.get('kick').mainGain.connections[0], audio.drumStrip.input);
  assert.equal(audio.drumStrip.output.connections[0], audio.drumBusGate);
  audio.destroy();
});

test('drum piece FX changes remain isolated and repeated session updates do not duplicate strips', () => {
  const session = createDefaultSession();
  const { audio } = prepareAudio(session);
  const kick = audio.drumPieceStrips.get('kick');
  const snare = audio.drumPieceStrips.get('snare');
  const route = audio.drumPieceRoutes.get('kick');
  session.drumKit.slots[0].fx.eq.lowMidGainDb = 7;
  session.drumKit.slots[0].fx.eq.enabled = true;
  audio.setSession(session);
  audio.updateFxStrip('drum-piece:kick', session.drumKit.slots[0].fx);
  assert.equal(audio.drumPieceStrips.get('kick'), kick);
  assert.equal(audio.drumPieceRoutes.get('kick'), route);
  assert.equal(audio.drumPieceStrips.get('snare'), snare);
  assert.equal(kick.getConfig().eq.lowMidGainDb, 7);
  assert.equal(snare.getConfig().eq.lowMidGainDb, 0);
  audio.destroy();
});

test('tracks keep their existing independent strip while default routing remains Master', () => {
  const session = createDefaultSession();
  const { audio } = prepareAudio(session);
  const track = session.tracks[0];
  const strip = audio.trackStrips.get(track.id);
  const route = audio.trackRoutes.get(track.id);
  assert.ok(strip && route);
  assert.equal(strip.output.connections[0], route.input);
  assert.equal(route.mainGain.connections[0], audio.masterFxInput);
  audio.destroy();
});

test('main outputs and parallel sends route to subgroup buses without recreating channel DSP', () => {
  const session = createDefaultSession();
  session.subgroups = [
    {
      id: 'textures', name: 'TEXTURES', muted: false, solo: false,
      volume: 0.6, pan: -0.2, fx: createDefaultFxStrip(),
    },
    {
      id: 'ambience', name: 'AMBIENCE', muted: false, solo: false,
      volume: 0.8, pan: 0.15, fx: createDefaultFxStrip(),
    },
  ];
  const track = session.tracks[0];
  track.outputGroupId = 'textures';
  track.sends = [{ groupId: 'ambience', level: 0.35 }];
  const { audio } = prepareAudio(session);
  const strip = audio.trackStrips.get(track.id);
  const route = audio.trackRoutes.get(track.id);
  const group = audio.groupBuses.get('textures');
  const sendGroup = audio.groupBuses.get('ambience');
  assert.ok(group && sendGroup);
  assert.equal(route.mainGain.connections[0], group.input);
  assert.equal(route.sends.get('ambience').connections[0], sendGroup.input);
  assert.equal(route.sends.get('ambience').gain.value, 0.35);
  assert.equal(strip, audio.trackStrips.get(track.id));
  assert.equal(group.strip.output.connections[0], group.outputGate);
  assert.equal(group.outputGate.connections[0], audio.masterFxInput);
  assert.equal(sendGroup.strip.output.connections[0], sendGroup.outputGate);
  assert.equal(sendGroup.outputGate.connections[0], audio.masterFxInput);
  audio.destroy();
});

test('solo is cumulative across a track and a drum piece, while explicit mute overrides solo', () => {
  const session = createDefaultSession();
  const { audio } = prepareAudio(session);
  const trackA = session.tracks[0];
  const trackB = session.tracks[1];
  trackA.solo = true;
  session.drumKit.slots.find(slot => slot.id === 'snare').solo = true;
  audio.setSession(session);
  assert.equal(audio.trackRoutes.get(trackA.id).mainGain.gain.value, 1);
  assert.equal(audio.trackRoutes.get(trackB.id).mainGain.gain.value, 0);
  assert.equal(audio.drumPieceRoutes.get('snare').mainGain.gain.value, 1);
  assert.equal(audio.drumPieceRoutes.get('kick').mainGain.gain.value, 0);
  assert.equal(audio.drumBusGate.gain.value, 1);

  trackA.muted = true;
  audio.setSession(session);
  assert.equal(audio.trackRoutes.get(trackA.id).mainGain.gain.value, 0);
  assert.equal(audio.drumPieceRoutes.get('snare').mainGain.gain.value, 1);
  audio.destroy();
});

test('muted Drum Bus overrides a soloed drum piece and subgroup mute closes its output', () => {
  const session = createDefaultSession();
  session.subgroups = [{
    id: 'textures', name: 'TEXTURES', muted: true, solo: false,
    volume: 1, pan: 0, fx: createDefaultFxStrip(),
  }];
  session.tracks[0].outputGroupId = 'textures';
  session.drumKit.slots[0].solo = true;
  session.drumBusState = { muted: true, solo: false };
  const { audio } = prepareAudio(session);
  assert.equal(audio.drumPieceRoutes.get('kick').mainGain.gain.value, 0);
  assert.equal(audio.drumBusGate.gain.value, 0);
  assert.equal(audio.groupBuses.get('textures').outputGate.gain.value, 0);
  assert.equal(audio.trackRoutes.get(session.tracks[0].id).mainGain.gain.value, 0);
  audio.destroy();
});

test('removing a source and a subgroup disposes only their routing graph', () => {
  const session = createDefaultSession();
  session.subgroups = [{
    id: 'textures', name: 'TEXTURES', muted: false, solo: false,
    volume: 1, pan: 0, fx: createDefaultFxStrip(),
  }];
  session.tracks[0].outputGroupId = 'textures';
  session.tracks[0].sends = [{ groupId: 'textures', level: 0.4 }];
  const { audio } = prepareAudio(session);
  const removedTrack = session.tracks[0].id;
  const retainedTrack = session.tracks[1].id;
  const removedStrip = audio.trackStrips.get(removedTrack);
  const retainedStrip = audio.trackStrips.get(retainedTrack);
  const removedGroup = audio.groupBuses.get('textures');
  session.tracks = session.tracks.slice(1);
  session.subgroups = [];
  audio.setSession(session);
  assert.equal(audio.trackStrips.has(removedTrack), false);
  assert.equal(audio.trackRoutes.has(removedTrack), false);
  assert.equal(audio.trackStrips.get(retainedTrack), retainedStrip);
  assert.equal(audio.groupBuses.has('textures'), false);
  assert.ok(removedStrip.nodes.every(node => node.disconnected));
  assert.ok(removedGroup.nodes.every(node => node.disconnected));
  audio.destroy();
});

test('tracks and DJERIDUNG can choose Drum Bus as exclusive main output', () => {
  const session = createDefaultSession();
  session.tracks[0].outputBus = 'drum';
  session.djeridungMixer = { volume: 0.7, pan: 0.2, muted: false, solo: false, outputBus: 'drum', outputGroupId: null, sends: [] };
  const { audio } = prepareAudio(session);
  assert.equal(audio.trackRoutes.get(session.tracks[0].id).mainGain.connections[0], audio.drumStrip.input);
  assert.ok(audio.djeridungRoute);
  assert.equal(audio.djeridungRoute.mainGain.connections[0], audio.drumStrip.input);
  assert.equal(audio.djeridungEngine.destination, audio.djeridungBus);
  audio.destroy();
});

test('DJERIDUNG owns an isolated FX strip, source fader, pan and subgroup sends', () => {
  const session = createDefaultSession();
  session.subgroups = [{ id: 'textures', name: 'TEXTURES', muted: false, solo: false, volume: 1, pan: 0, fx: createDefaultFxStrip() }];
  session.djeridungMixer = { volume: 0.63, pan: -0.4, muted: false, solo: false, outputBus: 'master', outputGroupId: null, sends: [{ groupId: 'textures', level: 0.35 }], fx: createDefaultFxStrip() };
  const { audio } = prepareAudio(session);
  assert.ok(audio.djeridungStrip);
  assert.equal(audio.djeridungBus.gain.value, 0.63);
  assert.equal(audio.djeridungBus.panner.pan.value, -0.4);
  assert.equal(audio.djeridungRoute.mainGain.connections[0], audio.masterFxInput);
  assert.equal(audio.djeridungRoute.sends.get('textures').connections[0], audio.groupBuses.get('textures').input);
  audio.destroy();
});

test('DJERIDUNG mute and solo participate in the shared source audibility rules', () => {
  const session = createDefaultSession();
  session.djeridungMixer.solo = true;
  const { audio } = prepareAudio(session);
  const trackId = session.tracks[0].id;
  assert.equal(audio.djeridungRoute.mainGain.gain.value, 1);
  assert.equal(audio.trackRoutes.get(trackId).mainGain.gain.value, 0);
  assert.equal(audio.drumPieceRoutes.get('kick').mainGain.gain.value, 0);

  session.djeridungMixer.muted = true;
  audio.setSession(session);
  assert.equal(audio.djeridungRoute.mainGain.gain.value, 0);
  assert.equal(audio.trackRoutes.get(trackId).mainGain.gain.value, 0);
  audio.destroy();
});

test('Drum Bus fader and pan are independent downstream of its FX strip', () => {
  const session = createDefaultSession();
  session.drumBusState = { muted: false, solo: false, volume: 0.58, pan: 0.25 };
  const { audio } = prepareAudio(session);
  assert.equal(audio.drumStrip.output.connections[0], audio.drumBusGate);
  assert.equal(audio.drumBusGate.connections[0], audio.drumBusVolume);
  assert.equal(audio.drumBusVolume.gain.value, 0.58);
  assert.equal(audio.drumBusPanner.pan.value, 0.25);
  assert.equal(audio.drumBusPanner.connections[0], audio.masterFxInput);
  audio.destroy();
});
