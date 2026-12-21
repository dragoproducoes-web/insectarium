import { SCALE_CATALOG, PITCH_CLASS_NAMES, getScale } from './music-theory.js';
import { createPianoRollNote, isPitchCapableTrack, snapMidiToScale, constrainPianoRollNotesToScale, getPianoRollScaleField, pianoRollScalePatch, resolvePianoRollPitch } from './piano-roll.js';

export function createPianoRollEditor({ root = document, prefix = 'pianoRoll', getTrack, getStepCount, getGlobalPitch, onChange = () => {} } = {}) {
  const host = root.querySelector(`#${prefix}Editor`);
  if (!host) return { render() {} };

  function render() {
    const track = getTrack?.();
    if (!track || !isPitchCapableTrack(track)) {
      host.replaceChildren();
      root.querySelector(`#${prefix}Panel`)?.classList.add('hidden');
      return;
    }
    root.querySelector(`#${prefix}Panel`)?.classList.remove('hidden');
    const count = Math.max(1, getStepCount?.() || 16);
    const pitch = resolvePianoRollPitch(track, {}, getGlobalPitch?.());
    const notes = track.pianoRollNotes || [];
    const panel = root.querySelector(`#${prefix}Panel`);
    const enabled = panel.querySelector(`#${prefix}Enabled`);
    const theory = panel.querySelector(`#${prefix}TheorySource`);
    const scale = panel.querySelector(`#${prefix}Scale`);
    const rootNote = panel.querySelector(`#${prefix}Root`);
    const snap = panel.querySelector(`#${prefix}SnapToScale`);
    enabled.checked = Boolean(track.pianoRollEnabled);
    theory.value = track.pitch?.theorySource === 'individual' ? 'individual' : 'global';
    const scaleField = getPianoRollScaleField(pitch);
    const serialMode = pitch.mode === 'atonal' && pitch.method === 'serial';
    scale.value = serialMode ? 'chromatic' : (pitch[scaleField] || 'major');
    const scaleLabel = panel.querySelector('[data-scale-label]');
    if (scaleLabel) scaleLabel.textContent = serialMode ? 'SERIAL' : pitch.mode === 'atonal' ? 'COLLECTION' : 'SCALE';
    rootNote.value = String(pitch.mode === 'tonal' ? (pitch.root ?? 0) : 0);
    snap.checked = track.pianoRollSnapToScale !== false;
    scale.disabled = theory.value === 'global' || serialMode;
    rootNote.disabled = theory.value === 'global' || pitch.mode !== 'tonal';

    host.replaceChildren();
    const keyboard = document.createElement('div');
    keyboard.className = 'piano-roll-keyboard';
    const grid = document.createElement('div');
    grid.className = 'piano-roll-grid';
    grid.style.setProperty('--piano-steps', String(count));
    const low = Math.max(24, Math.min(84, (pitch.octaveLow ?? 3) * 12));
    const high = Math.min(108, Math.max(low + 12, ((pitch.octaveHigh ?? 5) + 1) * 12 - 1));
    const black = new Set([1,3,6,8,10]);
    for (let midi = high; midi >= low; midi -= 1) {
      const row = document.createElement('div');
      row.className = 'piano-roll-row';
      row.dataset.midi = String(midi);
      const selectedScale = getScale(pitch.mode === 'atonal' ? (pitch.method === 'serial' ? 'chromatic' : pitch.collectionId) : pitch.scaleId);
      const pitchClass = ((midi % 12) - (pitch.mode === 'tonal' ? (pitch.root || 0) : 0) + 12) % 12;
      if (selectedScale.intervals.some(interval => Math.round(interval) === pitchClass)) row.classList.add('in-scale');
      else row.classList.add('out-of-scale');
      const key = document.createElement('span');
      key.className = `piano-roll-key${black.has(midi % 12) ? ' black-key' : ''}`;
      key.textContent = midi % 12 === 0 ? `C${Math.floor(midi / 12) - 1}` : PITCH_CLASS_NAMES[midi % 12];
      keyboard.append(key);
      for (let step = 0; step < count; step += 1) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `piano-roll-cell${black.has(midi % 12) ? ' black-note-row' : ''}`;
        cell.dataset.midi = String(midi);
        cell.dataset.step = String(step);
        cell.setAttribute('aria-label', `MIDI ${midi}, passo ${step + 1}: adicionar nota`);
        row.append(cell);
      }
      for (const note of notes.filter(item => item.midi === midi)) {
        const block = document.createElement('button');
        block.type = 'button';
        block.className = 'piano-roll-note';
        block.style.left = `calc(100% / ${count} * ${note.start})`;
        block.style.width = `calc(100% / ${count} * ${Math.min(note.duration, count)})`;
        block.style.position = 'absolute';
        block.dataset.noteId = note.id;
        block.title = `MIDI ${midi} · passo ${note.start + 1} · duração ${note.duration}`;
        block.textContent = note.duration > 1 ? String(note.duration) : '•';
        row.append(block);
      }
      grid.append(row);
    }
    const layout = document.createElement('div');
    layout.className = 'piano-roll-layout';
    layout.style.setProperty('--piano-rows', String(high - low + 1));
    layout.append(keyboard, grid);
    host.append(layout);

    const noteList = document.createElement('div');
    noteList.className = 'piano-roll-note-list';
    for (const note of notes) {
      const item = document.createElement('div');
      item.className = 'piano-roll-note-item';
      const label = document.createElement('strong');
      label.textContent = `${PITCH_CLASS_NAMES[note.midi % 12]}${Math.floor(note.midi / 12) - 1}`;
      const midi = document.createElement('input');
      midi.type = 'number'; midi.min = '0'; midi.max = '127'; midi.value = String(note.midi);
      midi.setAttribute('aria-label', 'Altura MIDI');
      midi.addEventListener('change', () => update(note.id, { midi: Math.max(0, Math.min(127, Number(midi.value) || 0)) }));
      const start = document.createElement('input');
      start.type = 'number'; start.min = '0'; start.max = String(count - 1); start.value = String(note.start);
      start.setAttribute('aria-label', 'Início da nota');
      start.addEventListener('change', () => update(note.id, { start: Math.max(0, Math.min(count - 1, Number(start.value) || 0)) }));
      const duration = document.createElement('input');
      duration.type = 'number'; duration.min = '1'; duration.max = String(count); duration.value = String(note.duration);
      duration.setAttribute('aria-label', 'Duração da nota em passos');
      duration.addEventListener('change', () => update(note.id, { duration: Math.max(1, Math.min(count, Number(duration.value) || 1)) }));
      const velocity = document.createElement('input');
      velocity.type = 'range'; velocity.min = '0'; velocity.max = '1'; velocity.step = '0.01'; velocity.value = String(note.velocity);
      velocity.setAttribute('aria-label', 'Velocity');
      velocity.addEventListener('change', () => update(note.id, { velocity: Number(velocity.value) }));
      const remove = document.createElement('button');
      remove.type = 'button'; remove.className = 'btn btn-quiet'; remove.textContent = '×'; remove.title = 'Excluir nota';
      remove.addEventListener('click', () => onChange(notes.filter(item => item.id !== note.id)));
      item.append(label, midi, start, duration, velocity, remove);
      noteList.append(item);
    }
    host.append(noteList);
  }

  function effectivePitch(track, patch = {}) {
    return resolvePianoRollPitch(track, patch, getGlobalPitch?.());
  }

  function applyPitchPatch(patch) {
    const track = getTrack?.();
    if (!track) return;
    const notes = track.pianoRollSnapToScale !== false
      ? constrainPianoRollNotesToScale(track.pianoRollNotes || [], effectivePitch(track, patch))
      : track.pianoRollNotes || [];
    onChange(notes, patch);
  }

  function update(id, patch) {
    const track = getTrack?.();
    if (!track) return;
    const nextPatch = { ...patch };
    if (nextPatch.midi !== undefined && track.pianoRollSnapToScale !== false) {
      nextPatch.midi = snapMidiToScale(nextPatch.midi, effectivePitch(track));
    }
    onChange((track.pianoRollNotes || []).map(note => note.id === id ? { ...note, ...nextPatch } : note));
  }

  host.addEventListener('click', event => {
    const noteButton = event.target.closest('[data-note-id]');
    if (noteButton) {
      const track = getTrack?.();
      const notes = track?.pianoRollNotes || [];
      onChange(notes.filter(note => note.id !== noteButton.dataset.noteId));
      return;
    }
    const cell = event.target.closest('[data-midi][data-step]');
    if (!cell) return;
    const track = getTrack?.();
    if (!track) return;
    let midi = Number(cell.dataset.midi);
    const start = Number(cell.dataset.step);
    const notes = track.pianoRollNotes || [];
    if (notes.some(note => note.midi === midi && note.start === start)) return;
    if (track.pianoRollSnapToScale !== false) {
      const pitch = track.pitch?.theorySource === 'individual' ? track.pitch : getGlobalPitch?.() || track.pitch;
      midi = snapMidiToScale(midi, pitch);
    }
    onChange([...notes, createPianoRollNote({ midi, start, duration: 1, velocity: 0.8 })]);
  });

  const panel = root.querySelector(`#${prefix}Panel`);
  panel.querySelector(`#${prefix}Enabled`).addEventListener('change', event => {
    const track = getTrack?.(); if (!track) return;
    track.pianoRollEnabled = event.target.checked; onChange(track.pianoRollNotes || [], null, event.target.checked);
  });
  panel.querySelector(`#${prefix}TheorySource`).addEventListener('change', event => applyPitchPatch({ theorySource: event.target.value }));
  panel.querySelector(`#${prefix}Scale`).addEventListener('change', event => {
    const pitch = effectivePitch(getTrack?.());
    applyPitchPatch(pianoRollScalePatch(pitch, event.target.value));
  });
  panel.querySelector(`#${prefix}Root`).addEventListener('change', event => applyPitchPatch({ root: Number(event.target.value) }));
  panel.querySelector(`#${prefix}SnapToScale`).addEventListener('change', event => {
    const track = getTrack?.();
    const enabled = event.target.checked;
    const notes = enabled && track
      ? constrainPianoRollNotesToScale(track.pianoRollNotes || [], effectivePitch(track))
      : track?.pianoRollNotes || [];
    onChange(notes, null, undefined, enabled);
  });
  const scaleSelect = panel.querySelector(`#${prefix}Scale`);
  if (!scaleSelect.options.length) {
    for (const item of SCALE_CATALOG) {
      const option = document.createElement('option'); option.value = item.id; option.textContent = item.name;
      scaleSelect.append(option);
    }
  }
  return { render };
}
