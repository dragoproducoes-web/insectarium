# Djeridung Bioacoustic Expansion, Fades and Transport Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the transport overlap and expand Djeridung into a controllable bioacoustic pedal instrument with adjustable fades, without disturbing the existing INSECTARIUM engine.

**Architecture:** Extend the current DjeridungGenerator graph with extra partials, a filtered breath-noise layer, two resonant body bands and an explicit output envelope. Extend its existing UI controller and HTML controls; keep all audio routed through the existing master FX input. Give transport file actions their own full-width grid row.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, HTML/CSS, Node.js built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-18-insectarium-djeridung-bioacoustic-fades-design.md`

## Global Constraints
- Preserve the current INSECTARIUM engine, sequencer, sound banks, drum systems, recording, storage, theory, locales and palettes.
- Preserve every existing Djeridung control and default.
- Fade-in and fade-out durations are independently adjustable from 0 to 10 seconds.
- Keep iOS audio-context activation synchronous in the original START button gesture.
- Add no dependencies and do not change global audio routing.
- Keep changes on `feat/djeridung-bioacoustic-fades-transport-layout` until verified.

## Review Focus
- STOP during an unfinished fade-in must ramp from the instantaneous level, not jump.
- Zero-second fades must work without invalid AudioParam scheduling.
- Repeated START/STOP must not stack oscillators or schedule duplicate cleanup.
- Noise/formant layers at zero level must not alter the existing default sound.
- Narrow portrait and intermediate widths must not cause horizontal overflow or overlapping transport/file buttons.

---

### Task 1: Lock transport row layout with regression tests

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Test: `tests/sequencer-layout.test.mjs`

**Interfaces:**
- Preserve all existing transport and file-action IDs and DOM event handlers.
- File actions remain in `.file-buttons`; transport controls remain in `.transport-buttons`.

- [ ] **Step 1: Add failing layout assertions**
  - Assert `.file-buttons` is a full-width grid row (`grid-column: 1 / -1`) in base CSS.
  - Assert `.transport-buttons` has its own grid row and the mobile media rule no longer assigns `.file-buttons` to grid column 3 / row 2.
  - Assert SAVE, CLEAR, LOAD and RECORDINGS remain inside the file-action container.
- [ ] **Step 2: Run the focused test**
  - Run: `npm test -- --test-name-pattern="transport|file actions"`
  - Expected: FAIL on the new row-layout assertions.
- [ ] **Step 3: Implement dedicated rows**
  - In `index.html`, preserve the existing DOM order and IDs.
  - In `styles.css`, place `.file-buttons` on a separate full-width row; make `.transport-buttons` a separate full-width row at narrow widths; allow file buttons to wrap and align left. Remove the old narrow-screen third-column placement.
- [ ] **Step 4: Verify layout tests**
  - Run: `node --test tests/sequencer-layout.test.mjs`
  - Expected: PASS.

### Task 2: Expand Djeridung synthesis graph

**Files:**
- Modify: `src/djeridung.js`
- Test: `tests/djeridung.test.mjs`

**Interfaces:**
- Preserve exports `DJERIDUNG_DEFAULTS`, `normalizeDjeridungSettings`, and `DjeridungGenerator`.
- Add normalized settings for partials 3–5, breath level/filter, body level, and two formant frequency/Q pairs.
- Keep the existing fundamental, sub, fifth, octave, filter, panner and vibrato graph.

- [ ] **Step 1: Add failing normalization and graph tests**
  - Assert all new settings clamp to their documented ranges.
  - Assert partial oscillators and breath/formant nodes are created and connected to the existing filter/output route.
  - Assert default-zero breath/body layers do not contribute audible gain.
  - Assert live updates modify existing nodes without increasing node counts.
- [ ] **Step 2: Run the focused tests and confirm RED**
  - Run: `node --test tests/djeridung.test.mjs`
  - Expected: FAIL because the new settings and graph layers are absent.
- [ ] **Step 3: Implement the graph additions**
  - Add partial oscillators at 3x, 4x and 5x the pedal fundamental with independent gain controls.
  - Add a deterministic looping noise source for breath texture, routed through a dedicated high-pass/low-pass spectral path and level gain.
  - Add two parallel band-pass resonant body filters with independent frequency/Q controls, summed through body level.
  - Keep all graph nodes owned and cleaned up by the generator.
- [ ] **Step 4: Verify focused synthesis tests**
  - Run: `node --test tests/djeridung.test.mjs`
  - Expected: PASS.

### Task 3: Implement reliable configurable fade envelopes

**Files:**
- Modify: `src/djeridung.js`
- Test: `tests/djeridung.test.mjs`

**Interfaces:**
- Add `fadeIn` and `fadeOut` settings, each normalized to 0–10 seconds.
- Keep `start(input)`, `update(input)`, `stop()` and `destroy()` public behavior.

- [ ] **Step 1: Add failing envelope tests**
  - Assert START schedules output from silence to the configured level at exactly `currentTime + fadeIn`.
  - Assert STOP schedules a ramp to zero at exactly `currentTime + fadeOut` and oscillator stop occurs only after that time.
  - Assert STOP during fade-in holds the interpolated current output before ramping down.
  - Assert zero-duration fade, repeated STOP and repeated START do not throw or duplicate graphs.
- [ ] **Step 2: Run focused tests and confirm RED**
  - Run: `node --test tests/djeridung.test.mjs`
  - Expected: FAIL on the envelope timing assertions.
- [ ] **Step 3: Implement envelope scheduling**
  - Schedule START from zero with the configured fade-in duration.
  - On STOP, cancel future output automation, compute/hold the current envelope value (including an in-progress fade-in), ramp to zero over fadeOut, and stop oscillators after the fade.
  - Keep STOP idempotent and cleanup after oscillator end events.
- [ ] **Step 4: Verify focused fade tests**
  - Run: `node --test tests/djeridung.test.mjs`
  - Expected: PASS.

### Task 4: Expose controls, translations and responsive layout

**Files:**
- Modify: `index.html`
- Modify: `src/djeridung-ui.js`
- Modify: `src/i18n.js`
- Modify: `styles.css`
- Test: `tests/djeridung.test.mjs`
- Test: `tests/i18n.test.mjs`
- Test: `tests/sequencer-layout.test.mjs`

**Interfaces:**
- Existing `createDjeridungControls()` remains the UI entry point.
- New control IDs are stable and each new range input has a matching output.
- The START click handler must continue calling `audio.primeFromGesture()` synchronously before awaiting audio startup.

- [ ] **Step 1: Add failing UI/i18n contract tests**
  - Assert every new setting has a range input, label, output and translation key.
  - Assert all seven locales provide each new key.
  - Assert START still primes audio synchronously in its click handler.
- [ ] **Step 2: Run focused tests and confirm RED**
  - Run: `node --test tests/djeridung.test.mjs tests/i18n.test.mjs`
  - Expected: FAIL because the new controls and translations are absent.
- [ ] **Step 3: Implement UI and locale strings**
  - Add sliders for new partial levels, breath texture, formant/body controls and fade durations.
  - Extend `readControls()`, readout formatting, rendering and randomization without changing existing controls.
  - Add concise translations for pt, en, es, zh, ja, fr and it.
  - Add responsive styling to keep the expanded controls readable on phones.
- [ ] **Step 4: Verify UI and locale tests**
  - Run: `node --test tests/djeridung.test.mjs tests/i18n.test.mjs tests/sequencer-layout.test.mjs`
  - Expected: PASS.

### Task 5: Full regression and release verification

**Files:**
- Review all changes on the feature branch; no additional files expected.

- [ ] **Step 1: Run the complete test suite**
  - Run: `npm test`
  - Expected: all tests pass, 0 failures.
- [ ] **Step 2: Run syntax checks**
  - Run: `npm run check`
  - Expected: exit code 0.
- [ ] **Step 3: Review the diff and constraints**
  - Confirm only the scoped files and the two Superpowers documents changed.
  - Confirm all existing IDs/defaults and the iOS gesture-unlock path remain intact.
- [ ] **Step 4: Commit and publish**
  - Commit the verified feature branch.
  - Open a pull request to `main`; merge and publish only after successful CI checks.
  - Confirm the deployed Pages URL and deployment status before reporting publication.
