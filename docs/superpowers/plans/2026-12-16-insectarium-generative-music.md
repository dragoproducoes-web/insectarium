# INSECTARIUM Generative Music Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Add per-track randomization, dynamic tracks, configurable meter, and independent tonal / atonal pitch generation while preserving the current instrument.

**Architecture:** Put pure scale, set-theory and pitch-sequence functions in `src/music-theory.js`; extend the versioned session model in `src/core.js`; make the audio scheduler meter-aware and pass generated pitch offsets per step; extend the existing inspector and matrix in `index.html`, `app.js` and `styles.css`. Keep the existing Web Audio engines and persistence format backward compatible.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, IndexedDB, Node built-in test runner.

**Spec:** `docs/INSECTARIUM_PROMPT_MESTRE_MOTOR_MUSICAL.md`

## Global Constraints

- Preserve the current visual identity and all existing synthesis, granular, recording, library and export features.
- Start with eight existing tracks; support 1–32 tracks.
- Use sixteenth-note grid resolution; `stepsPerBar = beatsPerBar * 16 / beatUnit`.
- BPM remains quarter-note BPM; beat unit is 2, 4, 8 or 16.
- Keep tonal/atonal settings independent per track.
- Use 12-TET pitch-class sets and explicit 24-EDO intervals for quarter-tone material.
- Migrate version 1/2 patterns without losing existing track data.

## Review Focus

- Legacy patterns with only eight tracks and 16 steps must still load exactly.
- Odd meters (5/4, 7/8) must not truncate or desynchronize the playhead.
- A serial row must never repeat a pitch class before all 12 have occurred.
- A 24-EDO scale must retain fractional semitone offsets through the audio scheduler.
- Randomizing one control must not mutate unrelated track parameters or active steps.

---

### Task 1: Music theory primitives

**Files:** Create `src/music-theory.js`; create `tests/music-theory.test.mjs`.

**Interfaces:** Export `SCALE_CATALOG`, `PITCH_CLASS_NAMES`, `generatePitchOffsets(pitch, stepCount, rng)`, `createSerialRow(rng)`, `transformSerialRow(row, form, transposition)`, `normalForm(pcs)`, `primeForm(pcs)`, `intervalVector(pcs)`, `transposePitchClasses(pcs, n)`, and `invertPitchClasses(pcs, n)`.

- [ ] Write tests for scale membership, 24-EDO fractional values, serial uniqueness, P/I/R/RI, Tn/TnI, prime form and interval vector.
- [ ] Run tests and confirm expected missing-export failures.
- [ ] Implement the pure module and rerun the focused tests.
- [ ] Run the full suite.

### Task 2: Session model, meter and dynamic tracks

**Files:** Modify `src/core.js`; modify `tests/core.test.mjs`.

**Interfaces:** `normalizeSession(input)` returns `beatsPerBar`, `beatUnit`, `stepsPerBar`, and 1–32 tracks; `normalizeTrack(track,index,stepCount,options)` validates `pitch`, `stepPitches` and `steps`.

- [ ] Test 4/4, 3/4, 5/4, 6/8 and 7/8 lengths.
- [ ] Test 1, 8, 16 and 32 tracks, plus safe handling of 33.
- [ ] Test version 1/2 migration and per-track pitch defaults.
- [ ] Implement version 3 normalization and dynamic steps.
- [ ] Run all tests.

### Task 3: Meter-aware audio scheduling and per-step pitch

**Files:** Modify `src/audio.js`; modify/add audio scheduler tests where possible.

**Interfaces:** `stepDurationSeconds(step,bpm,swing)` remains the duration of a sixteenth note; scheduler loops to `session.stepsPerBar`; `#triggerTrack(track,when,velocityMultiplier,pitchOffset)` applies semitone/fractional-semitone offsets to the track reference frequency.

- [ ] Test the meter-aware loop count and step wrap using a pure helper if scheduler integration is not directly instantiable.
- [ ] Verify fractional semitone offsets produce finite positive frequencies.
- [ ] Implement dynamic wrap and pitch override.
- [ ] Run full tests and syntax checks.

### Task 4: Randomizers and dynamic-track interface

**Files:** Modify `index.html`, `src/app.js`, `styles.css`.

**Interfaces:** `randomizeParameter(track,key,rng)`, `randomizeTrack(track,rng)`, `addTrack()`, `duplicateSelectedTrack()`, `removeSelectedTrack()`; dynamic matrix header and rows use `session.stepsPerBar`.

- [ ] Add tests for pure randomization range and isolation before implementation.
- [ ] Add per-control dice controls, add/duplicate/remove actions and meter selectors.
- [ ] Ensure all changes save and imported/exported patterns preserve them.
- [ ] Verify mobile layout remains usable.

### Task 5: Tonal and atonal pitch editor

**Files:** Modify `index.html`, `src/app.js`, `styles.css`; use `src/music-theory.js`.

- [ ] Add tests that tonal sequences use only selected scale intervals and modal atonal sequences use only the selected collection.
- [ ] Add tonal root/scale/register UI and independent atonal serial/modal UI.
- [ ] Display and randomize serial row; implement P/I/R/RI and transposition controls.
- [ ] Wire pitch sequence randomization and automatic persistence.
- [ ] Run all tests and browser checks.

### Task 6: Documentation, audit and release

**Files:** Update `README.md`; retain this prompt master and plan.

- [ ] Verify migration, feature coverage and regression requirements line by line.
- [ ] Run `npm test`, `npm run check`, and Pages build/deploy.
- [ ] Review changed code against the spec and fix critical/important issues with tests.
- [ ] Publish and verify the live Pages build.
