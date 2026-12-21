# Unified Signal-Chain Workspace — Implementation Plan

> Work incrementally on `feat/unified-signal-chain-workspace`. Do not merge or publish until automated checks and the manual browser/audio checklist pass.

## Task 0 — Audit and isolation

- [x] Inspect current main branch, module boundaries, session schema, scheduler, mixer and UI navigation.
- [x] Create an isolated implementation branch from current main.
- [x] Preserve the current audio engine and use existing track IDs and FX strip contracts.
- [ ] Finish source-by-source dependency map for all instrument and drum routes before routing refactors.

## Task 1 — Immediate scale enforcement

- [x] Add pure `constrainPianoRollNotesToScale` helper.
- [x] Constrain existing notes on individual scale/root/theory-source changes.
- [x] Constrain project-following tracks and Djeridung notes on global theory changes.
- [x] Preserve note identity, onset, duration and velocity.
- [x] Add regression tests for C Lydian, E Phrygian, atonal collections and serial mode.
- [x] Increment PWA cache version to v33 and update cache-version assertions.
- [x] Verify GitHub Actions: full `npm test` and `npm run check` passed on the branch.
- [ ] Manual browser audition and note-editing verification.

## Task 2 — Separate work areas and shared ruler

- [x] Keep Sequencer, Sound Lab and Mixer as separate work areas; tabs hide inactive panels instead of presenting one continuous page.
- [x] Place Drum Piece Lab immediately after Drum Kit Sequencer.
- [x] Place selected Pattern Matrix source-processing controls immediately below Pattern Matrix.
- [x] Keep each track's Piano Roll and instrument editor adjacent in its own sequencer area; a shared timeline is not part of this increment.
- [ ] Render a shared bar/beat/step ruler derived only from session transport state.
- [ ] Synchronize ruler and playhead for Pattern Matrix, drum kit and every piano roll.
- [ ] Keep zoom/scroll local to each grid while preserving shared event coordinates.
- [ ] Clarify Pattern Matrix vs Piano Roll mode semantics and add explicit silent-state feedback.
- [ ] Add automated tests for panel visibility, anchor navigation, shared loop/meter/playhead and scheduler mode switching.

## Task 3 — Source registry and per-piece mixer architecture

- [ ] Define one dynamic source registry for all tracks, all kit pieces, Drum Bus and Master.
- [ ] Extend mixer selection to stable `drum-piece:<slotId>` keys.
- [ ] Make sequencer-row and drum-piece-row clicks select the same source shown in the mixer dropdown.
- [ ] Add per-piece FX configuration to kit slots with safe schema migration and flat bypassed defaults.
- [ ] Create one independent FX strip per kit piece; route piece -> piece FX -> Drum Bus FX -> Master FX.
- [ ] Preserve current track strip and master routing semantics.
- [ ] Test independent EQ state, graph isolation, no duplicate AudioNodes, disposal and dynamic source add/remove.

## Task 4 — Visual hierarchy and laboratory placement

- [x] Move selected track source/timbre controls directly below Pattern Matrix.
- [x] Move Drum Piece Lab directly beside Drum Kit Sequencer and bind its parameter editor to the selected kit piece.
- [ ] Unify Pattern Matrix colors/states with BioPunk Prei and Dragon Fly tokens.
- [ ] Standardize frequency, width, gain, Q, E2/E3 and other parameter controls across labs.
- [ ] Remove redundant explanations from the working surface; keep detailed instructions in Quick Help.
- [ ] Add responsive layout tests and review mobile overflow.

## Task 5 — Final validation and release

- [ ] Run full automated test suite and syntax checks on the final head commit.
- [ ] Run desktop/mobile manual workflow and audio-routing checks.
- [ ] Verify legacy session import, save/reload, preset operations, record/export and PWA offline cache.
- [ ] Review full diff for unintended changes and document all changed files.
- [ ] Open/update PR; merge only after all gates pass and user authorizes publication.
