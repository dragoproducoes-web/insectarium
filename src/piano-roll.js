import { getScale } from './music-theory.js';

const clamp = (value, minimum, maximum, fallback) => {
  const number = Number(value);
  return Math.max(minimum, Math.min(maximum, Number.isFinite(number) ? number : fallback));
};

export function createPianoRollNote({ id, midi, start, duration, velocity = 0.8 } = {}) {
  return {
    id: String(id || globalThis.crypto?.randomUUID?.() || `note-${Date.now()}-${Math.random().toString(16).slice(2)}`),
    midi: Math.round(clamp(midi, 0, 127, 60)),
    start: Math.max(0, Math.trunc(Number(start) || 0)),
    duration: Math.max(1, Math.trunc(Number(duration) || 1)),
    velocity: clamp(velocity, 0, 1, 0.8),
  };
}

export function normalizePianoRollNotes(notes, stepCount = 16) {
  const count = Math.max(1, Math.min(128, Math.trunc(Number(stepCount) || 16)));
  if (!Array.isArray(notes)) return [];
  const ids = new Set();
  const result = [];
  for (const candidate of notes) {
    if (!candidate || typeof candidate !== 'object') continue;
    const midi = Number(candidate.midi);
    const start = Number(candidate.start);
    const duration = Number(candidate.duration);
    if (!Number.isInteger(midi) || midi < 0 || midi > 127
      || !Number.isInteger(start) || start < 0 || start >= count
      || !Number.isInteger(duration) || duration < 1 || duration > count) continue;
    const note = createPianoRollNote(candidate);
    if (ids.has(note.id)) continue;
    ids.add(note.id);
    result.push(note);
  }
  return result;
}

export function isPitchCapableTrack(track) {
  if (!track || typeof track !== 'object') return false;
  const source = track.source || { type: 'synth' };
  if (source.type === 'drum') return Object.hasOwn(source.parameters || {}, 'pitch');
  if (source.type === 'bioacoustic') return Object.hasOwn(source.parameters || {}, 'frequency');
  return ['PULSE', 'TONE', 'FM', 'ADD', 'SUB', 'GRANULAR'].includes(String(track.engine || '').toUpperCase());
}

export function snapMidiToScale(midi, pitch = {}) {
  const target = Math.max(0, Math.min(127, Math.round(Number(midi) || 0)));
  const scaleId = pitch.mode === 'atonal'
    ? (pitch.method === 'serial' ? 'chromatic' : pitch.collectionId)
    : pitch.scaleId;
  const selected = getScale(scaleId || 'major');
  const root = pitch.mode === 'tonal' ? Math.round(Number(pitch.root) || 0) : 0;
  const allowed = new Set(selected.intervals.map(interval => ((Math.round(interval) + root) % 12 + 12) % 12));
  let best = target;
  let distance = Infinity;
  for (let candidate = 0; candidate <= 127; candidate += 1) {
    if (!allowed.has(candidate % 12)) continue;
    const nextDistance = Math.abs(candidate - target);
    if (nextDistance < distance) { best = candidate; distance = nextDistance; }
  }
  return best;
}


export function constrainPianoRollNotesToScale(notes, pitch = {}) {
  if (!Array.isArray(notes)) return [];
  return notes.map(note => ({
    ...note,
    midi: snapMidiToScale(note.midi, pitch),
  }));
}


export function getPianoRollScaleField(pitch = {}) {
  return pitch.mode === 'atonal' && pitch.method !== 'serial' ? 'collectionId' : 'scaleId';
}

export function pianoRollScalePatch(pitch = {}, scaleId) {
  return { [getPianoRollScaleField(pitch)]: String(scaleId || 'major') };
}

export function resolvePianoRollPitch(track, patch = {}, globalPitch = null) {
  const next = { ...(track?.pitch || {}), ...(patch || {}) };
  const theorySource = next.theorySource || 'global';
  return theorySource === 'individual' || !globalPitch ? next : globalPitch;
}

export function constrainSessionPianoRollNotesToGlobalPitch(session, pitch = session?.globalPitch) {
  if (!session || !pitch) return session;
  for (const track of session.tracks || []) {
    if (track?.pitch?.theorySource === 'individual' || track?.pianoRollSnapToScale === false) continue;
    track.pianoRollNotes = constrainPianoRollNotesToScale(track.pianoRollNotes || [], pitch);
  }
  if (session.djeridungPitch?.theorySource !== 'individual' && session.djeridungPianoRollSnapToScale !== false) {
    session.djeridungPianoRollNotes = constrainPianoRollNotesToScale(session.djeridungPianoRollNotes || [], pitch);
  }
  return session;
}
