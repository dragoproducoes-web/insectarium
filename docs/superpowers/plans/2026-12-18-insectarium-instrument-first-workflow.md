# Instrument-First Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Make the INSECTARIUM loop editable, mobile manual accessible, sequencers adjacent, FX stages reorderable, and performance faders effective on active sound.

**Architecture:** Preserve the current Web Audio engine and scheduler. Add loopBars as a session-level loop length, create serial FX stage subgraphs with live reconnection, and route tracks through persistent gain/pan buses. Add active-voice/kit-voice updates for controls that should be continuous.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, HTML dialog, CSS Grid, Node.js native test runner, GitHub Actions / Pages.

**Spec:** docs/superpowers/specs/2026-12-18-insectarium-instrument-first-workflow-design.md

## Global Constraints
- Keep the 128-step maximum and all existing meter options.
- Preserve legacy sessions and default patterns.
- Keep limiter after the Master FX chain as the final safety stage.
- Preserve recording/capture routing, scheduler, drum/bioacoustic sources, presets, LIVE randomizer, sound banks and i18n.
- Reorder modules without rebuilding DSP nodes or stopping transport.
- Controls must update active voices where the control has a live AudioParam equivalent.

## Review Focus
- Meter combinations whose bar length makes 2/4/8 loop bars exceed 128 steps.
- Imported sessions whose existing arrays are shorter/longer than the new loop.
- iPhone narrow portrait where masthead tools could wrap or overlap.
- Rapid FX reordering while transport is playing.
- Removing/duplicating tracks while track buses or active voices exist.

---

### Task 1: Loop length and sequencer layout

**Files:** Modify src/core.js, src/app.js, index.html, styles.css. Test tests/core.test.mjs, tests/app-shell.test.mjs and new tests/sequencer-layout.test.mjs.

**Interfaces:** Session field loopBars: 1, 2, 4 or 8. Derived stepsPerBar is total loop steps, capped at 128. Helper maxLoopBarsForMeter(beatsPerBar, beatUnit).

- [ ] Add tests for 1/2/4/8-bar loops, cap at 128, and preservation/truncation when normalizing step arrays.
- [ ] Run focused tests and confirm they fail for missing loopBars behavior.
- [ ] Add selector #loopBars, update changeMeter / loop handler / syncSessionControls, and expose total steps + bars in the grid metadata.
- [ ] Make matrix CSS columns use --step-count at every breakpoint (remove hard-coded 16-column rules).
- [ ] Move Pattern Matrix directly next to Drum Kit Sequencer in the DOM; keep unique IDs and handlers.
- [ ] Add structural tests for matrix/kit adjacency and mobile manual button visibility.

### Task 2: Mobile manual access

**Files:** Modify index.html, styles.css, optionally src/i18n.js. Test tests/sequencer-layout.test.mjs.

- [ ] Keep the Manual trigger visible below 480 px as a compact M control.
- [ ] Keep the existing dialog and iframe behavior unchanged.
- [ ] Check 320, 360, 390 and 430 px portrait widths in responsive CSS assertions.

### Task 3: Reorderable FX processing stages

**Files:** Modify src/mixer-fx.js, src/mixer-fx-audio.js, src/mixer-fx-ui.js, src/app.js, index.html, styles.css. Test tests/mixer-fx.test.mjs, tests/mixer-fx-audio.test.mjs, tests/mixer-fx-routing.test.mjs and tests/mixer-fx-ui.test.mjs.

**Interfaces:** Persist order: ['eq','compressor','reverb','delay'] in every normalized FX strip. strip.setOrder(order) reconnects stage outputs to the next stage input; getConfig() returns normalized order.

- [ ] Add tests for default order, invalid/duplicate entries normalization, and actual graph reconnection on reorder.
- [ ] Refactor each module into a fixed DSP subgraph with explicit input/output, dry/wet paths and bypass.
- [ ] Reconnect only inter-stage edges when order changes; do not recreate DSP nodes or reset parameter values.
- [ ] Add an accessible signal map showing source, ordered modules and destination; use up/down actions that work on touch and keyboard.
- [ ] Show Master limiter as a fixed final safety stage after the editable chain.
- [ ] Add tests that each channel type (track, drum, master) uses its own order.

### Task 4: Live performance controls

**Files:** Modify src/audio.js, src/drum-audio.js, src/app.js. Test tests/mixer-fx-routing.test.mjs, tests/drum-audio.test.mjs and new tests/live-performance-controls.test.mjs.

**Interfaces:** Track bus per track: gain + stereo panner feeding that track's FX input. audio.updateDrumKitSlotMix(slot) updates active drum voices belonging to the slot.

- [ ] Add tests for existing track bus gain/pan AudioParams changing after setSession.
- [ ] Add tests for active drum slot gain/pan changing after fader movement.
- [ ] Move track volume/velocity/pan out of per-note baked values and into persistent track bus where possible.
- [ ] Maintain active synth voice controls for frequency and filter parameters with safe scheduling at current AudioContext time.
- [ ] Ensure removed tracks disconnect buses and dispose active voice references.
- [ ] Keep note generation and future note values aligned with the same session model.

### Task 5: Integration, documentation and release

**Files:** Modify sw.js, README.md and CHANGELOG.md. Create docs/PROMPT_MESTRE_REVISAO_FLUXO_INSTRUMENTAL.md. Test full project suite.

- [ ] Run npm test and npm run check in GitHub Actions; resolve all regressions.
- [ ] Bump service-worker cache to v19 and align its tests.
- [ ] Document the real signal path and the fixed Master limiter stage.
- [ ] Build Pages artifact, merge only after green checks, verify deployment run and main branch SHA.
- [ ] Report that physical iPhone sound test remains manual; do not claim it was performed.
