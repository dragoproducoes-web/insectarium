# Piano Roll Polifônico e Escalas por Pista Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a shared, polyphonic piano-roll event model and editor for DJERIDUNG and pitched tracks, with project-global or per-track theory, while preserving legacy sequencing.

**Architecture:** Keep `steps` and `stepPitches` as the legacy path. Add normalized MIDI-note events behind an explicit per-track enable flag, use the existing loop step grid and AudioContext transport, and route timed note events through the existing instrument engines. DJERIDUNG gains a scheduled polyphonic voice path while its sustained manual pedal remains intact.

**Tech Stack:** Native JavaScript ES modules, Web Audio API, DOM UI, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-20-drone-piano-roll-polytonal-scales-design.md`

## Global Constraints

- Work only on `feat/drone-piano-roll-polytonal-scales`; do not modify `main`.
- Do not remove or reinterpret legacy `steps` or `stepPitches`.
- Piano-roll playback is opt-in; disabled tracks retain the exact legacy trigger path.
- Reuse `beatsInLoop`, `stepsPerLoop`, `stepDurationSeconds()`, BPM, swing, and the current AudioContext clock.
- Global theory follows the session; individual theory must not be overwritten by global normalization.
- Changing theory must never silently transpose existing MIDI events.
- Preserve DJERIDUNG manual pedal start/stop and all current timbral controls.
- Do not change unrelated iOS audio unlock, recording, effects, PWA, localization, theory, serialism, atonalism, or drum behavior.

## Review Focus

- Old sessions without MIDI events must normalize and sound exactly as before.
- Events at the final loop step and events whose duration crosses the loop boundary must wrap or be constrained consistently without duplicate triggers.
- Swing must affect both note onset and note-off timing consistently.
- Muting, soloing, stopping, and restarting transport must not leave scheduled or hanging voices.
- Non-pitched sources must not expose the piano roll; pitched bioacoustic/drum sources must only expose it when the source declares pitch support.

---

### Task 1: MIDI event model and normalization

**Files:**
- Create: `src/piano-roll.js`
- Modify: `src/core.js`
- Test: `tests/piano-roll.test.mjs`
- Test: `tests/core.test.mjs`

**Interfaces:**
- Produces `normalizePianoRollNotes(notes, stepCount)`, `createPianoRollNote({ id, midi, start, duration, velocity })`, and `isPitchCapableTrack(track)`.
- A note is `{ id: string, midi: integer 0..127, start: integer 0..stepCount-1, duration: integer 1..stepCount, velocity: number 0..1 }`.
- Track fields: `pianoRollEnabled: boolean`, `pianoRollNotes: Note[]`, and `pitch.theorySource: 'global'|'individual'`.

- [ ] Write tests for valid notes, malformed notes, MIDI bounds, loop-start bounds, duration bounds, duplicate IDs, empty/legacy data, and source pitch capability.
- [ ] Run `npm test -- --test-name-pattern="piano roll|piano-roll"` and verify the new tests fail for missing exports.
- [ ] Implement the pure model in `src/piano-roll.js`.
- [ ] Extend `normalizeTrack()` and session normalization to persist defaults and events without changing legacy arrays.
- [ ] Add regression tests proving legacy tracks remain disabled and unchanged.
- [ ] Run focused tests and `npm test`; expect all tests to pass.

### Task 2: Per-track theory source and pitch isolation

**Files:**
- Modify: `src/core.js`
- Modify: `src/music-theory.js` only if a reusable helper is required
- Test: `tests/core.test.mjs` and/or `tests/piano-roll.test.mjs`

**Interfaces:**
- `pitch.theorySource === 'global'` resolves to session theory.
- `pitch.theorySource === 'individual'` resolves to the track's own normalized `pitch` settings.
- Existing tonal, atonal, collection, and serial settings remain represented by the current pitch model.

- [ ] Write tests that individual track settings survive session normalization even when they disagree with global root/scale.
- [ ] Verify tests fail before implementation.
- [ ] Update normalization and any sequence-generation helper that currently applies global theory unconditionally; keep legacy defaults on the global path.
- [ ] Add tests proving global tracks continue following later global theory changes and individual tracks do not.
- [ ] Run focused tests and `npm test`; expect all tests to pass.

### Task 3: Shared polyphonic scheduler for pitched tracks

**Files:**
- Modify: `src/audio.js`
- Test: create or extend the existing audio scheduler test file under `tests/`

**Interfaces:**
- Scheduler consumes normalized `pianoRollNotes` only when `pianoRollEnabled === true`.
- It schedules note-on and note-off using absolute AudioContext times derived from the existing step clock and swing.
- Legacy `#scheduleStep()` behavior remains unchanged for disabled tracks.

- [ ] Write tests for chord onset, overlapping notes, independent durations, velocity, swing-adjusted start/end, loop wrap, and transport stop cleanup.
- [ ] Run tests and verify failure is caused by missing scheduler behavior.
- [ ] Add a separate piano-roll scheduling path; do not route disabled tracks through it.
- [ ] Track scheduled voice handles per track and cancel/stop them on transport stop, mute, or track removal using existing cleanup conventions.
- [ ] Run focused scheduler tests and `npm test`; expect all tests to pass.

### Task 4: DJERIDUNG scheduled polyphony

**Files:**
- Modify: `src/djeridung.js`
- Modify: `src/audio.js`
- Test: create or extend `tests/djeridung.test.mjs`

**Interfaces:**
- Add a scheduled-note API that accepts MIDI note, absolute start time, absolute end time, and velocity.
- Scheduled voices are independent of the existing sustained pedal graph.
- The manual pedal API and its current settings remain unchanged.

- [ ] Write tests for two simultaneous DJERIDUNG notes, overlapping durations, scheduled note-off, cleanup, and pedal independence.
- [ ] Verify tests fail before implementation.
- [ ] Implement isolated scheduled voice graphs or a safely shared voice abstraction using the existing timbre parameters.
- [ ] Ensure stop/transport cleanup releases every scheduled voice without stopping the manually sustained pedal unless explicitly requested.
- [ ] Run focused DJERIDUNG tests and `npm test`; expect all tests to pass.

### Task 5: Piano-roll editor UI and integration

**Files:**
- Create: `src/piano-roll-ui.js`
- Modify: `src/app.js`
- Modify: existing HTML entry point containing sequencer and DJERIDUNG panels
- Modify: relevant CSS file(s)
- Test: create or extend DOM/UI tests if the project has a suitable harness

**Interfaces:**
- UI receives selected track, normalized session, note-change callback, and theory-source callback.
- UI displays the existing loop length and step subdivision; it does not own transport timing.
- Touch and mouse support create, move, resize, select, and delete notes.
- The same editor component serves DJERIDUNG and eligible pitched tracks.

- [ ] Inspect the existing DOM layout and event-binding patterns before editing.
- [ ] Add UI tests for note creation/editing and global/individual selector state where the existing test harness permits.
- [ ] Implement compact keyboard/grid rendering with touch-safe pointer events and no new dependency.
- [ ] Add explicit enable/disable controls and prevent legacy step triggers from firing while the piano roll is enabled.
- [ ] Add theory-source controls and expose existing per-track pitch settings for individual mode without duplicating or deleting existing theory UI.
- [ ] Add the DJERIDUNG piano roll while preserving the manual pedal controls.
- [ ] Run `npm test` and `npm run check`; expect exit code 0.

### Task 6: Integration verification and branch review

**Files:**
- Modify only files required by findings.
- Test: full existing test suite and any new focused tests.

- [ ] Verify session save/load and preset round-trips preserve note events and theory source.
- [ ] Verify old sessions load with piano roll disabled and legacy sound unchanged.
- [ ] Verify no piano roll appears for unpitched sources.
- [ ] Review all diffs for accidental changes to audio unlock, recording, effects, PWA, localization, quick help, serialism, atonalism, and drum controls.
- [ ] Run `npm test` and `npm run check` with fresh output.
- [ ] Perform manual desktop and iPhone Safari checks for touch editing, transport sync, chords, overlapping notes, and pedal independence before claiming release readiness.
- [ ] Do not merge, open a PR, or publish to GitHub Pages in this task.
