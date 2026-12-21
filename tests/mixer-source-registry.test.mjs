import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSession, normalizeSession } from '../src/core.js';
import {
  createMixerSourceRegistry,
  normalizeMixerSends,
  normalizeSubgroups,
  resolveMixerAudibility,
} from '../src/mixer-source-registry.js';

const group = (id, overrides = {}) => ({
  id, name: id.toUpperCase(), muted: false, solo: false,
  volume: 0.8, pan: 0, fx: undefined, ...overrides,
});

test('legacy sessions and kit slots gain neutral mixer state without changing existing mix', () => {
  const legacy = createDefaultSession();
  const track = legacy.tracks[0];
  const slot = legacy.drumKit.slots[0];
  const original = {
    trackId: track.id, trackVolume: track.volume, trackSteps: [...track.steps],
    slotId: slot.id, slotLevel: slot.level, slotPan: slot.pan, slotSteps: [...slot.steps],
  };
  for (const key of ['solo', 'outputGroupId', 'outputBus', 'sends']) delete track[key];
  for (const key of ['muted', 'solo', 'fx', 'outputGroupId', 'sends']) delete slot[key];
  delete legacy.drumBusState;
  delete legacy.subgroups;

  const normalized = normalizeSession(legacy);
  const nextTrack = normalized.tracks[0];
  const nextSlot = normalized.drumKit.slots[0];
  assert.deepEqual(normalized.drumBusState, { muted: false, solo: false, volume: 1, pan: 0 });
  assert.deepEqual(normalized.subgroups, []);
  assert.equal(nextTrack.solo, false);
  assert.equal(nextTrack.outputGroupId, null);
  assert.equal(nextTrack.outputBus, 'master');
  assert.deepEqual(nextTrack.sends, []);
  assert.equal(nextSlot.muted, false);
  assert.equal(nextSlot.solo, false);
  assert.equal(nextSlot.outputGroupId, null);
  assert.deepEqual(nextSlot.sends, []);
  assert.equal(nextSlot.fx.eq.enabled, false);
  assert.equal(nextSlot.fx.reverb.mix, 0);
  assert.equal(nextTrack.id, original.trackId);
  assert.equal(nextTrack.volume, original.trackVolume);
  assert.deepEqual(nextTrack.steps, original.trackSteps);
  assert.equal(nextSlot.id, original.slotId);
  assert.equal(nextSlot.level, original.slotLevel);
  assert.equal(nextSlot.pan, original.slotPan);
  assert.deepEqual(nextSlot.steps, original.slotSteps);
});

test('subgroups normalize unique IDs, names, mute/solo, level, pan and FX defaults', () => {
  const normalized = normalizeSubgroups([
    group('drums', { name: 'DRUMS', volume: 1.4, pan: -1.5, solo: true }),
    group('drums', { name: 'DUPLICATE' }),
    group('textures', { name: '   ' }),
  ]);
  assert.equal(normalized.length, 2);
  assert.deepEqual(normalized.map(item => item.id), ['drums', 'textures']);
  assert.equal(normalized[0].name, 'DRUMS');
  assert.equal(normalized[0].volume, 1);
  assert.equal(normalized[0].pan, -1);
  assert.equal(normalized[0].solo, true);
  assert.equal(normalized[0].muted, false);
  assert.equal(normalized[0].fx.eq.enabled, false);
  assert.equal(normalized[1].name, 'textures');
});

test('mixer sends keep only valid unique subgroup targets and clamp level to 0..1', () => {
  const sends = normalizeMixerSends([
    { groupId: 'drums', level: 0.35 },
    { groupId: 'missing', level: 0.9 },
    { groupId: 'drums', level: 0.8 },
    { groupId: 'textures', level: 2 },
    { groupId: '', level: 0.2 },
  ], ['drums', 'textures']);
  assert.deepEqual(sends, [
    { groupId: 'drums', level: 0.35 },
    { groupId: 'textures', level: 1 },
  ]);
  assert.deepEqual(normalizeMixerSends([
    { groupId: 'drums', level: 0.7 },
    { groupId: 'textures', level: 0.4 },
  ], ['drums', 'textures'], 'drums'), [{ groupId: 'textures', level: 0.4 }]);
});

test('source registry includes every live track, kit piece, subgroup, Drum Bus and Master exactly once', () => {
  const session = createDefaultSession();
  session.subgroups = [group('textures')];
  session.tracks.push({ ...structuredClone(session.tracks[0]), id: 'track-extra', name: 'EXTRA' });
  const registry = createMixerSourceRegistry(session);
  const keys = registry.map(item => item.key);
  assert.equal(keys.length, session.tracks.length + session.drumKit.slots.length + session.subgroups.length + 2);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(keys.includes('track:track-extra'));
  assert.ok(keys.includes('drum-piece:kick'));
  assert.ok(keys.includes('group:textures'));
  assert.ok(keys.includes('drum'));
  assert.ok(keys.includes('master'));
  assert.equal(registry.find(item => item.key === 'drum-piece:kick').kind, 'source');
});

test('source registry responds to runtime source and subgroup additions/removals', () => {
  const session = createDefaultSession();
  const before = createMixerSourceRegistry(session).map(item => item.key);
  session.tracks.push({ ...structuredClone(session.tracks[0]), id: 'runtime-track' });
  session.subgroups.push(group('runtime-group'));
  const after = createMixerSourceRegistry(session).map(item => item.key);
  assert.ok(after.includes('track:runtime-track'));
  assert.ok(after.includes('group:runtime-group'));
  session.tracks = session.tracks.filter(item => item.id !== 'runtime-track');
  session.subgroups = [];
  const removed = createMixerSourceRegistry(session).map(item => item.key);
  assert.equal(removed.includes('track:runtime-track'), false);
  assert.equal(removed.includes('group:runtime-group'), false);
  assert.deepEqual(before, removed);
});

test('solo is cumulative across source channels and explicit mute still wins', () => {
  const session = createDefaultSession();
  const trackA = session.tracks[0];
  const trackB = session.tracks[1];
  trackA.solo = true;
  session.drumKit.slots.find(slot => slot.id === 'snare').solo = true;
  const registry = createMixerSourceRegistry(session);
  const audibility = resolveMixerAudibility(registry, session);
  assert.equal(audibility.get('route:track:track-1:main'), true);
  assert.equal(audibility.get('route:track:track-2:main'), false);
  assert.equal(audibility.get('route:drum-piece:snare:main'), true);
  assert.equal(audibility.get('route:drum-piece:kick:main'), false);

  trackA.muted = true;
  const muted = resolveMixerAudibility(createMixerSourceRegistry(session), session);
  assert.equal(muted.get('route:track:track-1:main'), false);
  assert.equal(muted.get('route:drum-piece:snare:main'), true);
});

test('soloing a subgroup includes its main outputs and sends but excludes unrelated sources', () => {
  const session = createDefaultSession();
  session.subgroups = [group('textures', { solo: true })];
  session.tracks[0].outputGroupId = 'textures';
  session.tracks[1].sends = [{ groupId: 'textures', level: 0.45 }];
  const registry = createMixerSourceRegistry(session);
  const audibility = resolveMixerAudibility(registry, session);
  assert.equal(audibility.get('route:track:track-1:main'), true);
  assert.equal(audibility.get('route:track:track-2:main'), false);
  assert.equal(audibility.get('route:track:track-2:send:textures'), true);
  assert.equal(audibility.get('route:track:track-3:main'), false);
  assert.equal(audibility.get('group:textures'), true);
  assert.equal(audibility.get('drum'), false);
});

test('muted subgroup and Drum Bus silence their downstream outputs even when a source is soloed', () => {
  const session = createDefaultSession();
  session.subgroups = [group('textures', { muted: true })];
  session.tracks[0].outputGroupId = 'textures';
  session.tracks[0].solo = true;
  session.drumKit.slots[0].solo = true;
  session.drumBusState = { muted: true, solo: false };
  const registry = createMixerSourceRegistry(session);
  const audibility = resolveMixerAudibility(registry, session);
  assert.equal(audibility.get('group:textures'), false);
  assert.equal(audibility.get('route:track:track-1:main'), false);
  assert.equal(audibility.get('drum'), false);
  assert.equal(audibility.get('route:drum-piece:kick:main'), false);
});

test('source registry exposes DJERIDUNG as one independent source and preserves explicit bus targets', () => {
  const session = createDefaultSession();
  session.djeridungMixer = {
    volume: 0.72, pan: -0.25, muted: false, solo: false,
    outputBus: 'drum', outputGroupId: null, sends: [],
  };
  const registry = createMixerSourceRegistry(session);
  const djeridung = registry.filter(item => item.key === 'djeridung');
  assert.equal(djeridung.length, 1);
  assert.equal(djeridung[0].sourceKind, 'djeridung');
  assert.equal(djeridung[0].volume, 0.72);
  assert.equal(djeridung[0].pan, -0.25);
  assert.equal(djeridung[0].outputBus, 'drum');
  assert.equal(registry.filter(item => item.key === 'drum').length, 1);
});

test('any source can route exclusively to Drum Bus while subgroup sends remain parallel', () => {
  const session = createDefaultSession();
  session.djeridungMixer = { volume: 0.7, pan: 0, muted: false, solo: false, outputBus: 'drum', outputGroupId: null, sends: [{ groupId: 'textures', level: 0.4 }] };
  session.subgroups = [group('textures')];
  const track = session.tracks[0];
  track.outputBus = 'drum';
  const registry = createMixerSourceRegistry(session);
  const audibility = resolveMixerAudibility(registry, session);
  assert.equal(audibility.get('target:track:track-1'), 'drum');
  assert.equal(audibility.get('target:djeridung'), 'drum');
  assert.equal(audibility.get('route:track:track-1:main'), true);
  assert.equal(audibility.get('route:djeridung:main'), true);
  assert.equal(audibility.get('route:djeridung:send:textures'), true);
  assert.equal(audibility.get('drum'), true);
});

test('Drum Bus volume and pan normalize with backward-compatible defaults', () => {
  const session = createDefaultSession();
  session.drumBusState = { muted: false, solo: false, volume: 0.65, pan: 0.3 };
  const registry = createMixerSourceRegistry(session);
  const drum = registry.find(item => item.key === 'drum');
  assert.equal(drum.volume, 0.65);
  assert.equal(drum.pan, 0.3);
  const legacy = createMixerSourceRegistry({ ...session, drumBusState: { muted: false, solo: false } }).find(item => item.key === 'drum');
  assert.equal(legacy.volume, 1);
  assert.equal(legacy.pan, 0);
});
