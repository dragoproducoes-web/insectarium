# Continuous Granular Layer and Channel-Strip FX Implementation Plan

> For agentic workers: REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add an independently running randomized granular bed and usable distortion/chorus controls to every existing channel strip.

**Architecture:** Add a bounded look-ahead granular scheduler owned by the audio engine and route it through the selected track's existing bus. Extend the existing normalized FX schema and graph with waveshaper distortion and stereo modulated chorus, then expose the controls through the existing dynamic mixer renderer.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, HTML/CSS, Node built-in test runner, GitHub Actions and Pages.

**Spec:** docs/superpowers/specs/2026-12-19-insectarium-continuous-granular-and-fx-design.md

## Global Constraints
- Preserve the current engine, sequencer, presets, samples, recordings, theory, Djeridung, sound banks, drums, locales and iOS audio-unlock path.
- Continuous granular playback is independent of sequencer PLAY/STOP but requires an explicit user start.
- Do not claim iOS OS-level background playback; Safari may suspend hidden/locked pages.
- New effects default disabled and wet mix zero.
- No new dependencies; keep old session and preset migrations valid.

## Review Focus
- Missing granular sample source must produce a clear error and no running timer.
- STOP, track removal and destroy must clear the scheduler and stop/clean every active grain.
- High density and long grain sizes must remain bounded and avoid unbounded timers/nodes.
- Old FX configs and custom order arrays must normalize with distortion/chorus inserted without changing existing FX values.
- iOS audio initialization must still begin synchronously in the original user gesture.
- New FX bypass must be transparent; master limiter must remain master-only.

---

### Task 1: Add granular layer scheduler and tests

**Files:**
- Create: src/granular-layer.js
- Modify: src/audio.js
- Test: tests/granular-layer.test.mjs

**Interfaces:**
- Export ContinuousGranularLayer with start({context, buffer, destination, settings, random?, timer?}), update(settings), stop(fadeSeconds?), destroy(), and isRunning.
- Add InsectariumAudio.startGranularLayer(track), updateGranularLayer(track), stopGranularLayer().
- Use existing track source buffer and channel bus. Layer must not depend on sequencer playing.

- [ ] Write failing tests for explicit start, look-ahead scheduling, randomized bounded offsets/pitch, live updates, stop idempotence and cleanup.
- [ ] Run node --test tests/granular-layer.test.mjs; expected RED on missing module/class.
- [ ] Implement scheduler with 25 ms tick, 120 ms look-ahead, density 1–80/s, per-grain gain envelope and source cleanup.
- [ ] Wire into src/audio.js; ensure track removal and destroy stop the layer; do not couple to sequencer transport stop.
- [ ] Re-run focused test; expected PASS.

### Task 2: Add distortion and chorus to FX schema and DSP graph

**Files:**
- Modify: src/mixer-fx.js
- Modify: src/mixer-fx-audio.js
- Test: tests/mixer-fx.test.mjs
- Test: tests/mixer-fx-audio.test.mjs
- Test: tests/mixer-fx-routing.test.mjs

**Interfaces:**
- FX keys: distortion and chorus; both included in default order and normalization.
- Distortion: enabled, mix, drive, toneHz, oversample.
- Chorus: enabled, mix, rateHz, depthMs, feedback.
- Add both as reorderable stages before reverb/delay. Keep limiter separate and master-only.

- [ ] Add failing tests for defaults, clamping, legacy config migration and normalized custom order.
- [ ] Run focused schema tests; expected RED.
- [ ] Add distortion WaveShaperNode with generated curve, tone filter and parallel dry/wet merge; smooth drive/mix changes without recreating graph.
- [ ] Add stereo chorus with two modulated delay lines, opposing LFO phase, feedback clamped below 0.5 and parallel dry/wet merge.
- [ ] Verify graph routing, bypass transparency, live updates and stage reordering; expected PASS.

### Task 3: Expose granular and FX controls

**Files:**
- Modify: index.html
- Modify: src/app.js
- Modify: src/mixer-fx-ui.js
- Modify: src/i18n.js
- Modify: styles.css
- Test: tests/mixer-fx-ui.test.mjs
- Test: tests/i18n.test.mjs
- Test: tests/app-shell.test.mjs

**Interfaces:**
- Granular tab gets explicit START CONTINUOUS LAYER and STOP LAYER controls plus live controls for level, harmonic coloration and randomness depth.
- Controls operate on selected track's source; no sample yields a clear toast.
- Mixer dynamic renderer exposes distortion and chorus for tracks, DRUM BUS and MASTER.
- All seven supported locales receive translated keys.

- [ ] Add failing UI, locale and service-worker cache assertions.
- [ ] Run focused UI tests; expected RED.
- [ ] Implement UI handlers, state readouts, responsive layout, translations and cache version bump.
- [ ] Verify the granular button handler primes audio synchronously before awaits and does not interfere with the existing granular audition/render controls.
- [ ] Re-run focused tests; expected PASS.

### Task 4: Full validation, review and release

**Files:** review only; docs updated if needed.

- [ ] Run npm test on the feature branch through GitHub Actions; expected all tests pass.
- [ ] Run npm run check; expected exit 0.
- [ ] Review changed paths and PR diff; no unrelated app systems may be changed.
- [ ] Merge the PR only after all required checks pass.
- [ ] Verify Pages build and deployment for the merge commit and confirm the deployed URL before reporting it.
