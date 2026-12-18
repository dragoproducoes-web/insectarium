# INSECTARIUM — Theory, Live Performance and Irregular Loops Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Restore the complete theory interface, enforce global pitch organization, support exact irregular beat loops, and make track/drum/bioacoustic/sound-bank controls truly live.

**Architecture:** Keep the current Web Audio scheduler and session model. Add session-level beatsInLoop and global pitch settings, move the inspector into the correct page hierarchy, and establish source-specific live parameter update contracts. Replace baked bioacoustic buffers with a live procedural or crossfaded block renderer.

**Tech Stack:** Vanilla ES modules, Web Audio API/AudioWorklet where supported, HTML/CSS, Node test runner, GitHub Actions/Pages.

**Spec:** docs/superpowers/specs/2026-12-18-insectarium-theory-live-irregular-loops-design.md

## Global Constraints
- Never exceed 128 sequencer steps.
- Meter and loop duration remain independent.
- Preserve existing sessions by migrating beatsInLoop from their meter and loopBars.
- Keep all existing synth engines, drum kit voices, BioPunkPrei, Dragon Fly, bioacoustic objects, FX, recording and i18n.
- Global pitch rules apply only to pitched sources; unpitched percussion retains its designed function.
- A parameter must update the real model and audio path; saving state is not an audio update.
- Every synthesis parameter has one-shot randomize and per-control LIVE; each module has LIVE ALL.
- Do not publish before full tests, syntax checks and Pages workflow succeed.

## Review Focus
- Odd beat counts with compound/simple meters and 128-step cap.
- Changing beat count while playing and while notes are scheduled ahead.
- Global pitch changes when tracks use mixed SYNTH/DRUM/BIOACOUSTIC sources.
- Serial rows across loop lengths not divisible by 12.
- AudioWorklet unsupported/blocked in Safari and fallback continuity.
- Removing/changing selected tracks while LIVE automation is active.

---

### Task 1: Restore theory panel structure and contextual inspector
**Files:** index.html, styles.css, src/app.js, tests/app-shell.test.mjs, tests/sequencer-layout.test.mjs.
- [ ] Add failing DOM test: #pitchPanel is a child of .inspector and the theory tab controls it.
- [ ] Move pitchPanel inside .inspector without duplicate IDs; verify all four tabs.
- [ ] Move .inspector directly after Pattern Matrix and Drum Kit Sequencer.
- [ ] Move drum piece editor to the contextual area below the sequencers; ensure selected slot state and event bindings survive.
- [ ] Test selection switching updates every control and source badge.

### Task 2: Exact beat count and irregular loops
**Files:** src/core.js, src/app.js, index.html, styles.css, src/storage.js, tests/core.test.mjs, tests/audio-drum-scheduler.test.mjs, tests/sequencer-layout.test.mjs.
- [ ] Add failing tests for beatsInLoop (including 5, 7, 11, 13, 17) under 3/4, 4/4, 5/8 and 7/8.
- [ ] Add normalizeSession migration from old loopBars and old step-array lengths.
- [ ] Compute stepsPerLoop from beatsInLoop and beatUnit; reject values beyond 128 with explicit validation.
- [ ] Add numeric exact-beat input; retain loopBars as shortcut that updates beatsInLoop.
- [ ] Preserve matrix/kit patterns, playhead and scheduler state on loop changes; apply while playing at safe cycle boundary.
- [ ] Verify save/load/export round-trip retains irregular loop length.

### Task 3: Global tonal, atonal and serial composition
**Files:** src/core.js, src/music-theory.js, src/app.js, src/audio.js, src/sound-banks.js, src/bioacoustics.js, tests/music-theory.test.mjs, tests/track-sources.test.mjs.
- [ ] Add failing tests proving global settings constrain every pitched track and preserve rhythm arrays.
- [ ] Add session-level globalPitch object and migration from selected/legacy per-track pitch.
- [ ] Centralize pitch resolution at event generation/scheduling; do not only create per-track overrides.
- [ ] Implement tonal scale/tónica, atonal collection and serial row/form/transposition across all pitched sources.
- [ ] Color pitch-class indicators from the actual active collection; ensure the displayed colors and played notes share the same model.
- [ ] Add mixed-source tests and non-pitched percussion exclusions.

### Task 4: Live drum piece synthesis and contextual drum editor
**Files:** src/app.js, src/drum-editor.js, src/drum-audio.js, src/drums.js, src/core.js, tests/drum-editor.test.mjs, tests/drum-audio.test.mjs.
- [ ] Add failing tests for parameter edits affecting the selected kit slot and individual DRUM track.
- [ ] Make selected drum piece ID the source of truth for the editor below the sequencers.
- [ ] Propagate parameter edits to model, active voices where possible, and future buffers/events.
- [ ] Add one-shot and per-control LIVE randomizers plus LIVE ALL for every drum synthesis parameter.
- [ ] Preserve choke groups and scheduler.

### Task 5: Live Bioacoustic, BioPunkPrei and Dragon Fly
**Files:** src/bioacoustic-audio.js, src/bioacoustics.js, src/sound-banks.js, src/app.js, tests/bioacoustic-audio.test.mjs, tests/sound-banks-ui.test.mjs.
- [ ] Add failing tests for each bioacoustic parameter changing active signal behavior, not only playbackRate.
- [ ] Implement procedural AudioWorklet voice with parameter messages, or bounded block rendering with crossfade fallback.
- [ ] Ensure every BioPunkPrei/Dragon Fly macro and synthesis parameter updates the currently assigned track and active voice.
- [ ] Add individual LIVE and module LIVE ALL; bind automation to stable track/parameter IDs.
- [ ] Keep pattern steps untouched during timbre edits.

### Task 6: Complete randomizer inventory and coverage
**Files:** src/app.js, src/drum-editor.js, src/bioacoustics.js, src/sound-banks.js, styles.css, tests/live-randomizer.test.mjs.
- [ ] Inventory every synthesis parameter and add individual one-shot + LIVE toggle.
- [ ] Add LIVE ALL to track, drum-piece, bioacoustic and sound-bank modules.
- [ ] Validate ranges/dependencies and keep one scheduler/timer; clean automation on disposal.
- [ ] Verify selected track switching does not redirect an existing automation.

### Task 7: Regression, review and publication
**Files:** sw.js, tests/*, docs/AUDITORIA_HISTORICO_INSECTARIUM.md, README.md, CHANGELOG.md.
- [ ] Run npm test and npm run check.
- [ ] Build and validate Pages artifact.
- [ ] Review complete diff for removed legacy features and duplicate IDs.
- [ ] Bump PWA cache version.
- [ ] Merge validated PR and verify main SHA and Pages deploy run.
- [ ] Report live app URL, PR, commit and any physical-device checks not performed.
