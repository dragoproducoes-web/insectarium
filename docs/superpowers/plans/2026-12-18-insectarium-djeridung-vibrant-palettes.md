# Djeridung and Vibrant Palette Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an independently sustained, real-time controlled Djeridung pedal-tone generator and vivid accessible palette choices without regressing existing INSECTARIUM features.

**Architecture:** Implement an isolated `DjeridungGenerator` in `src/djeridung.js`, expose its lifecycle through `InsectariumAudio`, and add an independent control panel in the existing app. Use a separate `src/palette.js` local preference controller plus CSS variable palette overrides; do not alter session data.

**Tech Stack:** Native ES modules, Web Audio API, CSS custom properties, localStorage, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-18-insectarium-djeridung-vibrant-palettes-design.md`

## Global Constraints
- Preserve the existing sequencer, theory/serialism, track sources, drum kit, bioacoustic engines, mixer/FX, recording and iPhone MediaStream output.
- Djeridung sustains independently of the pattern transport and stops on app backgrounding.
- Live changes update existing Web Audio nodes; do not create oscillator stacks on every slider movement.
- No new runtime dependencies and no session schema migration.
- Preserve Forest Classic as an option; Bioluminescent Canopy is the default and Neon Night is an additional alternative.
- Bump the service-worker cache and precache both new modules.

## Review Focus
- Repeated start/update calls do not accumulate oscillators; tested in Task 1.
- Stop fades and ends every Djeridung oscillator; tested in Task 1.
- Invalid note, waveform and DSP values are clamped to safe ranges; tested in Task 1.
- Palette restoration works with blocked/unavailable storage and invalid stored values; tested in Task 2.
- Djeridung can run without the sequencer and routes to the existing master FX bus; tested via integration contract and source-level CI checks in Task 3.

---

### Task 1: Djeridung synthesis engine

**Files:**
- Create: `src/djeridung.js`
- Test: `tests/djeridung.test.mjs`

**Interfaces:**
- Produces: `DJERIDUNG_DEFAULTS`, `normalizeDjeridungSettings(input)`, and `DjeridungGenerator({context, destination})`.
- The generator exposes `start(settings)`, `update(settings)`, `stop()`, `destroy()`, and `isPlaying`.

- [x] Write tests for normalization, sustained start, live parameter updates without duplicate voices, idempotent start, and stop/disconnect.
- [x] Run the focused test and verify it fails because the module is not implemented.
- [x] Implement the isolated oscillator bank: fundamental, sub-octave, fifth and octave partial; shared low-pass filter/panner/output gain; vibrato LFO.
- [x] Update active AudioParams with short target ramps. Start creates one graph; further starts/updates modify that graph.
- [x] Fade output on stop and stop/disconnect oscillators after the release.
- [x] Run the focused test again.

### Task 2: Palette preference controller

**Files:**
- Create: `src/palette.js`
- Test: `tests/palette.test.mjs`

**Interfaces:**
- Produces: `PALETTE_OPTIONS`, `DEFAULT_PALETTE`, `normalizePalette(value)`, and `createPaletteController({root, storage})`.
- Supported IDs: `bioluminescent`, `neon`, `forest`.

- [x] Test the vivid default, restored saved choice, live application, invalid values, and storage exceptions.
- [x] Run the focused test and verify it fails because the module is not implemented.
- [x] Implement a dependency-free controller that updates `data-palette`, the theme-color meta tag, the selector, and localStorage safely.
- [x] Run the focused test again.

### Task 3: Integrate both features without rewriting existing systems

**Files:**
- Modify: `src/audio.js`, `src/app.js`, `index.html`, `styles.css`, `src/i18n.js`, `sw.js`, `package.json`
- Modify tests: `tests/app-shell.test.mjs`, `tests/live-source-editor-contract.test.mjs`
- Create/modify docs: this plan and the design spec.

**Interfaces:**
- `InsectariumAudio.startDjeridung(settings)`, `updateDjeridung(settings)`, `stopDjeridung()`.
- The app reads UI values into a normalized settings object; input events call `updateDjeridung` immediately.
- The Start handler calls `primeFromGesture()` synchronously before awaiting, preserving Safari/iOS gesture activation.
- Palette selection is a local UI preference, separate from the composition/session.

- [x] Add a Djeridung panel with note, waveform, layer balances, filter, vibrato, level, pan, follow-theory, randomize, start and stop controls.
- [x] Add translations in all seven currently supported interface languages.
- [x] Attach Djeridung to `masterFxInput`, not the pattern scheduler; stop it on document visibility loss, not on ordinary sequencer stop.
- [x] Add Bioluminescent Canopy (default), Neon Night and Forest Classic palette choices, with legible contrast and reduced-motion support.
- [x] Bump the offline cache to `insectarium-iphone-v21` and precache both modules.
- [x] Add UI/service-worker/syntax integration assertions.
- [x] Run `npm test`, `npm run check`, and the Pages preparation tests in GitHub Actions. Fix any failure before merge.

### Task 4: Review, merge and publish

Review completed on the full 18-file PR diff. The current code passed the validation workflow (test suite and JavaScript syntax checks) and the Pages build workflow (preparation, complete tests/syntax, Pages artifact upload). The PR build deploy step is correctly skipped; production deployment is verified after merge.

- [x] Inspect the complete PR diff against current `main`; verify no unrelated existing functionality was removed or rewritten.
- [x] Confirm validation and Pages build pass on the PR.
- [ ] Merge the PR into `main`.
- [ ] Verify post-merge validation and GitHub Pages deployment succeed.
- [ ] Report the same production URL and clearly distinguish automated verification from physical iPhone listening verification.
