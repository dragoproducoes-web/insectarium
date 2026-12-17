# INSECTARIUM Etapa 2.4 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add editable ten-piece drum kits and schedule synthesized drum voices with the existing audio clock, including real-time choke groups.

**Architecture:** A pure kit model owns ten fixed voice slots and step patterns. The existing Web Audio scheduler schedules cached DSP-rendered buffers at its current `when` time; a choke registry shortens earlier sources in the same group. UI exposes a separate ten-row drum matrix and connects the existing Drum Piece Lab to the selected kit slot.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, IndexedDB/preset schema v1, Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-17-insectarium-kit-scheduler-design.md`

## Global Constraints

- Preserve `stepDurationSeconds`, BPM, meter, swing, scheduler lookahead and the 20 ms scheduler poll.
- Never use UI timers to trigger musical events.
- Preserve the LIVE randomizer and existing generative tracks.
- Keep old sessions without a drum kit loadable.
- Drum sounds remain deterministic DSP synthesis, never mislabeled acoustic recordings.
- No GitHub Pages release until browser/device validation and consolidation stage 2.10.

## Review Focus

- Legacy session has no `drumKit`: migration creates silent default kit without changing existing tracks.
- Kit slot voice mismatches its fixed slot: reject before persistence or scheduling.
- Pattern length changes with meter: normalize/truncate/pad to current `stepsPerBar`.
- Choke event arrives while prior source is scheduled but not yet started: cancel/ramp/stop safely in absolute audio time.
- Stop occurs with active/future sources: all battery sources stop and registry clears without stopping tonal tracks unexpectedly.

---

### Task 1: Pure drum-kit model and versioned kit validation

**Files:**
- Create: `src/drum-kit.js`
- Modify: `src/core.js`, `src/presets.js`, `package.json`
- Test: `tests/drum-kit.test.mjs`, `tests/presets.test.mjs`, `tests/core.test.mjs`

**Interfaces:**
- `src/drum-kit.js` produces `DRUM_KIT_SLOTS`, `createDefaultDrumKit(stepCount)`, `normalizeDrumKit(input, stepCount)`, `kitFromPreset(preset, stepCount)`, `assignDrumPieceToKitSlot(...)` and `DRUM_FACTORY_KITS`. `src/presets.js` owns `createDrumKitPreset(...)` and schema validation.
- Each fixed slot: `{ id, voice, presetId, parameters, steps:boolean[], level:0..1, pan:-1..1, chokeGroup:string|null }`.

- [x] Write failing tests for ten fixed slots, valid default patterns, normalization, wrong slot voice, step-count migration, kit preset round-trip, malformed kit rejection.
- [x] Run focused tests and verify expected RED failures.
- [x] Implement pure kit model and wire optional `session.drumKit` through `normalizeSession`.
- [x] Add `kit` payload validation via `normalizeDrumKit` while preserving current schema envelope.
- [x] Run focused tests and full suite.
- [x] Commit `feat: add validated ten-piece drum kit model`.

### Task 2: Audio-clock drum buffer cache and choke registry

**Files:**
- Create: `src/drum-audio.js`
- Modify: `src/audio.js`, `package.json`
- Test: `tests/drum-audio.test.mjs`, `tests/audio-drum-scheduler.test.mjs`

**Interfaces:**
- `DrumAudioEngine({context, masterGain, renderVoice})` with `schedule(slot, when)`, `stopAll(when?)`, `destroy()`, `cacheStats()`.
- `InsectariumAudio` owns one drum engine after init and exposes drum-kit scheduling without changing its existing scheduler clock.

- [x] Write failing tests for cache key stability, source start at supplied `when`, level/pan, choke-group ramp and stop, independent groups, no choke when group null, and no render repeated for same signature.
- [x] Run focused tests and verify RED.
- [x] Implement pre-rendered AudioBuffers and scheduled BufferSource/Gain/Panner nodes.
- [x] Integrate drum-kit hits in `#scheduleStep(step, when)` using the exact same `when`; preserve existing `#scheduleAhead` and `stepDurationSeconds` implementation.
- [x] Ensure STOP cleans battery sources only and registry entries; test pending/future events.
- [x] Run audio tests and full suite; commit `feat: schedule drum kit on the existing audio clock`.

### Task 3: Drum kit matrix and Drum Piece Lab assignment

**Files:**
- Modify: `index.html`, `styles.css`, `src/app.js`
- Test: `tests/drum-kit-ui.test.mjs`, `tests/app-shell.test.mjs`

**Interfaces:**
- `session.drumKit` is the only UI source of truth for ten drum patterns.
- Drum Piece Lab Apply assigns current editor voice/parameters to the matching selected slot; it does not modify tonal tracks.
- The matrix has ten fixed rows and `session.stepsPerBar` step cells. The browser includes factory templates BioPulse 4/4, Ritual 7/8 and Industrial Pulse 4/4.

- [x] Write failing tests for panel/IDs, ten rows, meter-aware cells, selected-slot assignment, toggle step persistence, kit save/apply/import/export.
- [x] Run focused tests and verify RED.
- [x] Implement matrix and selected-slot selector, link preset selection and kit save/apply/duplicate/import/export to the existing store.
- [x] Update PWA cache version and include new module.
- [x] Run focused tests and full suite.
- [x] Commit `feat: add drum kit programming and preset workflow`.

### Task 4: Full verification, docs, package and review

**Files:**
- Modify: `README.md`, `AUDITORIA.md`, `CHANGELOG.md`, `docs/INSECTARIUM_ETAPA2_ROADMAP.md`, `sw.js`
- Create: Windows ZIP package.

- [x] Update the master roadmap: mark 2.1, 2.2A, 2.2B, 2.3 complete locally; mark 2.4 complete only if every acceptance criterion passes; enumerate 2.5–2.10 as pending.
- [x] Run `npm test`, `npm run check`, `git diff --check` and inspect all changed files.
- [x] Start static server and verify HTTP 200 for all app modules/assets.
- [x] Build ZIP, extract to clean directory, rerun full suite and syntax check.
- [x] Review branch diff against baseline; document browser/device test limitation if Chromium cannot render.
- [x] Commit docs/package metadata and record SHA-256.

## Completion / release gate

Do not publish Pages or merge shared branches in this task. Finish with a local verified ZIP and a clean local feature branch. This package workspace has no Git remote configured and the GitHub connector does not expose a source-tree push operation; therefore the executable source is not yet synchronized to GitHub. Track that sync in GitHub Issue #4 and do not open a PR or claim the remote branch contains the code until a real source upload is verified. Browser/device release validation and Pages publication remain Stage 2.10.
