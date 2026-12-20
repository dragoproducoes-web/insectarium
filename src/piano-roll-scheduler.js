import { stepDurationSeconds } from './core.js';

export function pianoRollEventsAtStep(notes, step, stepCount, bpm, swing = 0) {
  const count = Math.max(1, Math.min(128, Math.trunc(Number(stepCount) || 16)));
  const current = Math.max(0, Math.min(count - 1, Math.trunc(Number(step) || 0)));
  if (!Array.isArray(notes)) return [];
  return notes.filter(note => note && Number(note.start) === current).map(note => {
    const duration = Math.max(1, Math.min(count, Math.trunc(Number(note.duration) || 1)));
    let durationSeconds = 0;
    for (let offset = 0; offset < duration; offset += 1) {
      durationSeconds += stepDurationSeconds((current + offset) % count, bpm, swing);
    }
    return { note, durationSeconds };
  });
}
