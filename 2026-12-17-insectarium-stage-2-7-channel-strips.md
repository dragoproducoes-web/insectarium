# Insectarium Stage 2.7 Channel Strips Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Add independently configurable DAW-style FX strips for synth tracks, drum bus and master, including EQ, compressor, reverb, delay, master limiter and peak meter.

**Architecture:** Pure normalization/model module plus reusable Web Audio strip graph, connected to existing synth and drum output buses. A separate AudioWorklet provides linked-stereo look-ahead limiting; existing sequencer and synthesis algorithms remain untouched.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API 1.1, AudioWorklet, Node test runner, HTML/CSS.

**Spec:** `docs/superpowers/specs/2026-12-17-insectarium-stage-2-7-channel-strips-design.md`

## Global Constraints
- Keep the existing scheduler clock, lookahead, step duration, swing and choke behavior unchanged.
- No runtime dependencies.
- Legacy sessions v1–v3 migrate to v4 without data loss.
- Track strips, drum bus and master strip remain independent.
- Wet effects are parallel; wet mix 0 preserves dry signal.
- Do not call the meter true-peak or claim brickwall limiting on fallback.
- PWA cache version increments.

## Review Focus
- Rapidly deleting/duplicating tracks while playing must not leave stale FX graphs.
- Imported malformed FX values must not create NaN AudioParams or unbounded feedback.
- AudioWorklet load failure must not mute or disconnect the mix.
- Repeated setSession/play/stop/init must not duplicate connections or retain stale nodes.
- Reverb/delay tails and recording path must remain correctly routed through the master.

---

### Task 1: FX state model and session migration

**Files:** Create `src/mixer-fx.js`, `tests/mixer-fx.test.mjs`; modify `src/core.js`, `tests/core.test.mjs`.

**Interfaces:** `createDefaultFxStrip()`, `normalizeFxStrip(input)`, `normalizeSession()`; normalized strip shape is fixed by the design spec.

- [x] Write tests for defaults, bounded values, non-finite rejection, deep isolation, and v1–v3→v4 migration.
- [x] Run `node --test tests/mixer-fx.test.mjs tests/core.test.mjs`; expected RED because module/fields are missing.
- [x] Implement the pure FX model and additive session migration.
- [x] Re-run focused tests then `npm test`; expected all pass.
- [x] Commit `feat: add versioned mixer fx state`.

### Task 2: Reusable audio graph

**Files:** Create `src/mixer-fx-audio.js`, `tests/mixer-fx-audio.test.mjs`; modify `src/audio.js`, `src/drum-audio.js` only for routing.

**Interfaces:** `createFxStrip(context, config, destination, options)` returns `{ input, output, update(config), dispose(), getReduction() }`.

- [x] Test flat pass-through routing, EQ topology, compressor settings, parallel wet paths, zero-wet neutrality, bounded delay feedback, deterministic reverb impulse, update smoothing and disposal with a behaviorally complete fake Web Audio context.
- [x] Run focused test and observe expected RED.
- [x] Implement reusable strip graph and route synth tracks, drum bus and master into it without changing scheduler logic.
- [x] Test repeated setSession, track deletion/duplication and destroy for graph cleanup.
- [x] Run focused tests and full `npm test`; expected all pass.
- [x] Commit `feat: add per-channel and master fx graphs`.

### Task 3: Linked stereo limiter and peak meter

**Files:** Create `src/limiter-worklet.js`, `src/peak-meter.js`, `tests/limiter-worklet.test.mjs`, `tests/peak-meter.test.mjs`; modify `src/audio.js`, `sw.js`, `package.json`.

**Interfaces:** `insectarium-lookahead-limiter` processor; pure peak/RMS conversion and hold helpers.

- [x] Test look-ahead delay, stereo-linked gain, ceiling, release, reset and non-finite protection; test peak/RMS and peak hold semantics.
- [x] Observe RED before implementation.
- [x] Implement the AudioWorklet limiter and safe DynamicsCompressor fallback; connect analyser after master gain and before output/recording tap as designed.
- [x] Test worklet load failure fallback and cleanup.
- [x] Run focused and full suites; expected all pass.
- [x] Commit `feat: add master limiter and peak metering`.

### Task 4: Mixer interface and persistence

**Files:** Modify `index.html`, `src/app.js`, `styles.css`, `sw.js`, `package.json`; create `tests/mixer-fx-ui.test.mjs`.

**Interfaces:** Channel selector covers each track, DRUM BUS and MASTER; generated controls update session FX state and audio graph; meter updates at animation cadence and stops when app is idle.

- [x] Test selector, module toggles, numeric ranges, master meter, accessible labels, responsive layout and persistence hooks.
- [x] Observe RED.
- [x] Implement the compact MIXER / CHANNEL STRIP panel and controls.
- [x] Verify all UI IDs unique, static selectors valid, meter lifecycle and mobile layout rules.
- [x] Run focused and full suites; expected all pass.
- [x] Commit `feat: add mixer channel strip interface`.

### Task 5: Documentation, regression and release audit

**Files:** Modify README, CHANGELOG, AUDITORIA, roadmap and `package.json`; create `docs/INSECTARIUM_MIXER_FX_2_7.md`.

- [x] Add DSP/UX docs, source bibliography, known limitations and stage status.
- [x] Run `npm test` (final result 183/183), `npm run check`, `npm run render:drums`, `npm run render:bioacoustics`, `npm run render:sound-banks`, `git diff --check`.
- [x] Run local HTTP checks and a browser smoke attempt; Chromium timed out after 30 s without DOM output, recorded as NOT PASSED; no physical Windows/iPhone test.
- [x] Compare protected synthesis/scheduler modules to baseline and verify no unintended modifications.
- [x] Commit `docs: complete stage 2.7 mixer fx audit`.

## Completion gate
No push, merge or Pages deploy until source trees for stages 2.4 and 2.5 are synchronized and verified on GitHub. Deliver a Windows ZIP and audition/test artifacts only after clean extraction and full verification.
