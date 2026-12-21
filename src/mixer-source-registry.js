import { createDefaultFxStrip, normalizeFxStrip } from './mixer-fx.js';

const MAX_SUBGROUPS = 16;
const clamp = (value, minimum, maximum, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(minimum, Math.min(maximum, number)) : fallback;
};

export function normalizeMixerSends(sends, subgroupIds = null, outputGroupId = null) {
  if (!Array.isArray(sends)) return [];
  const allowed = Array.isArray(subgroupIds) ? new Set(subgroupIds.map(String)) : null;
  const seen = new Set();
  const normalized = [];
  for (const item of sends) {
    if (!item || typeof item !== 'object') continue;
    const groupId = String(item.groupId || '').trim();
    if (!groupId || groupId === outputGroupId || (allowed && !allowed.has(groupId)) || seen.has(groupId)) continue;
    seen.add(groupId);
    normalized.push({ groupId, level: clamp(item.level, 0, 1, 0) });
  }
  return normalized;
}

export function normalizeSubgroups(input) {
  if (!Array.isArray(input)) return [];
  const seen = new Set();
  const result = [];
  for (const item of input.slice(0, MAX_SUBGROUPS)) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const id = String(item.id || '').trim().slice(0, 64);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    const requestedName = String(item.name || '').trim().slice(0, 32);
    result.push({
      id,
      name: requestedName || id,
      muted: item.muted === true,
      solo: item.solo === true,
      volume: clamp(item.volume, 0, 1, 1),
      pan: clamp(item.pan, -1, 1, 0),
      fx: normalizeFxStrip(item.fx || createDefaultFxStrip()),
    });
  }
  return result;
}

export function createMixerSourceRegistry(session = {}) {
  const tracks = Array.isArray(session.tracks) ? session.tracks : [];
  const slots = Array.isArray(session.drumKit?.slots) ? session.drumKit.slots : [];
  const groups = Array.isArray(session.subgroups) ? session.subgroups : [];
  const registry = [];

  for (const track of tracks) {
    const id = String(track?.id || '');
    if (!id) continue;
    registry.push({
      key: `track:${id}`,
      kind: 'source',
      sourceKind: 'track',
      id,
      name: String(track.name || id),
      muted: track.muted === true,
      solo: track.solo === true,
      fx: track.fx || createDefaultFxStrip(),
      outputGroupId: track.outputGroupId || null,
      outputBus: track.outputBus === 'drum' ? 'drum' : 'master',
      sends: normalizeMixerSends(track.sends, groups.map(group => group.id), track.outputGroupId),
      volume: clamp(track.volume, 0, 1, 0.8),
      pan: clamp(track.params?.pan, -1, 1, 0),
    });
  }

  for (const slot of slots) {
    const id = String(slot?.id || '');
    if (!id) continue;
    registry.push({
      key: `drum-piece:${id}`,
      kind: 'source',
      sourceKind: 'drum-piece',
      id,
      name: String(slot.voice || id).toUpperCase().replaceAll('-', ' '),
      muted: slot.muted === true,
      solo: slot.solo === true,
      fx: slot.fx || createDefaultFxStrip(),
      outputGroupId: slot.outputGroupId || null,
      outputBus: slot.outputBus === 'master' ? 'master' : 'drum',
      sends: normalizeMixerSends(slot.sends, groups.map(group => group.id), slot.outputGroupId),
      volume: clamp(slot.level, 0, 1, 0.82),
      pan: clamp(slot.pan, -1, 1, 0),
      defaultOutput: 'drum',
    });
  }

  const djeridung = session.djeridungMixer || {};
  registry.push({
    key: 'djeridung', kind: 'source', sourceKind: 'djeridung', id: 'djeridung', name: 'DJERIDUNG',
    muted: djeridung.muted === true, solo: djeridung.solo === true,
    fx: djeridung.fx || createDefaultFxStrip(),
    outputGroupId: djeridung.outputGroupId || null,
    outputBus: djeridung.outputBus === 'drum' ? 'drum' : 'master',
    sends: normalizeMixerSends(djeridung.sends, groups.map(group => group.id), djeridung.outputGroupId),
    volume: clamp(djeridung.volume, 0, 1, 1), pan: clamp(djeridung.pan, -1, 1, 0),
  });

  for (const group of groups) {
    const id = String(group?.id || '');
    if (!id) continue;
    registry.push({
      key: `group:${id}`,
      kind: 'group',
      sourceKind: 'subgroup',
      id,
      name: String(group.name || id),
      muted: group.muted === true,
      solo: group.solo === true,
      fx: group.fx || createDefaultFxStrip(),
      volume: clamp(group.volume, 0, 1, 1),
      pan: clamp(group.pan, -1, 1, 0),
      sends: [],
    });
  }

  const drumState = session.drumBusState || {};
  registry.push({
    key: 'drum',
    kind: 'bus',
    sourceKind: 'drum-bus',
    id: 'drum',
    name: 'DRUM BUS',
    muted: drumState.muted === true,
    solo: drumState.solo === true,
    volume: clamp(drumState.volume, 0, 1, 1),
    pan: clamp(drumState.pan, -1, 1, 0),
    fx: session.drumFx || createDefaultFxStrip(),
  });
  registry.push({
    key: 'master',
    kind: 'bus',
    sourceKind: 'master',
    id: 'master',
    name: 'MASTER',
    muted: false,
    solo: false,
    fx: session.masterFx || createDefaultFxStrip(),
  });
  return registry;
}

export function resolveMixerAudibility(registry, session = {}) {
  const sources = registry.filter(item => item.kind === 'source');
  const groups = registry.filter(item => item.kind === 'group');
  const drumBus = registry.find(item => item.key === 'drum');
  const solos = registry.filter(item => item.solo === true && (item.kind === 'source' || item.kind === 'group' || item.key === 'drum'));
  const hasSolo = solos.length > 0;
  const soloSourceKeys = new Set(solos.filter(item => item.kind === 'source').map(item => item.key));
  const soloGroupIds = new Set(solos.filter(item => item.kind === 'group').map(item => item.id));
  const drumSolo = solos.some(item => item.key === 'drum');
  const groupById = new Map(groups.map(group => [group.id, group]));
  const result = new Map();

  for (const source of sources) {
    const isDirectSolo = soloSourceKeys.has(source.key);
    const mainGroupSolo = Boolean(source.outputGroupId && soloGroupIds.has(source.outputGroupId));
    const mainTarget = source.outputGroupId ? `group:${source.outputGroupId}` : (source.outputBus || source.defaultOutput || (source.sourceKind === 'drum-piece' ? 'drum' : 'master'));
    const targetsDrumBus = mainTarget === 'drum';
    const drumBusSolo = targetsDrumBus && drumSolo;
    const mainSoloAllowed = !hasSolo || isDirectSolo || mainGroupSolo || drumBusSolo;
    const mainGroup = source.outputGroupId ? groupById.get(source.outputGroupId) : null;
    const mainDownstreamAllowed = !mainGroup || mainGroup.muted !== true;
    const drumDownstreamAllowed = !targetsDrumBus || drumBus?.muted !== true;
    const mainAllowed = source.muted !== true && mainSoloAllowed && mainDownstreamAllowed && drumDownstreamAllowed;
    result.set(`route:${source.key}:main`, mainAllowed);
    result.set(source.key, mainAllowed);

    for (const send of source.sends || []) {
      const targetGroup = groupById.get(send.groupId);
      const sendSoloAllowed = !hasSolo || isDirectSolo || soloGroupIds.has(send.groupId);
      const sendAllowed = source.muted !== true && sendSoloAllowed && targetGroup?.muted !== true;
      result.set(`route:${source.key}:send:${send.groupId}`, sendAllowed);
      if (sendAllowed) result.set(source.key, true);
    }
    result.set(`target:${source.key}`, mainTarget);
  }

  for (const group of groups) {
    const hasIncludedInput = sources.some(source => {
      const mainToGroup = source.outputGroupId === group.id && result.get(`route:${source.key}:main`) === true;
      const sendToGroup = (source.sends || []).some(send =>
        send.groupId === group.id && result.get(`route:${source.key}:send:${group.id}`) === true);
      return mainToGroup || sendToGroup;
    });
    result.set(group.key, group.muted !== true && (!hasSolo || group.solo === true || hasIncludedInput));
  }

  const hasIncludedDrumInput = sources.some(source =>
    (source.outputGroupId ? false : (source.outputBus || source.defaultOutput || (source.sourceKind === 'drum-piece' ? 'drum' : 'master')) === 'drum')
      && result.get(`route:${source.key}:main`) === true);
  result.set('drum', drumBus?.muted !== true && (!hasSolo || drumSolo || hasIncludedDrumInput));
  result.set('master', true);
  return result;
}
