# INSECTARIUM 3.0 — Unified Sound Sources & Sequencer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Make synth tracks, synthesized drum-piece tracks and procedural bioacoustic tracks coexist in the existing INSECTARIUM main sequencer, with two visually distinct but composable sound banks.

**Architecture:** Add an optional source descriptor to each track and route new source types from the existing scheduler at its exact audio-clock time. Preserve the Drum Kit Sequencer and per-track FX buses. Make the bank browser accessible two-tab navigation and wire both Labs to assign edited sources to a selected track.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, Node.js native test runner, Python unittest, GitHub Actions / Pages.

**Spec:** `docs/INSECTARIUM_ETAPA3_0_UNIFIED_SEQUENCER.md`

## Global Constraints

- Preserve existing synth engines, session compatibility, granular references, recorder, FX, drum-kit mode, and audio scheduler.
- Do not introduce parallel transport, musical clock or runtime dependency.
- A track source is one of `synth`, `drum`, `bioacoustic`; legacy tracks remain synth.
- BioPunkPrei remains purple/green; Dragon Fly remains blue/pink.
- Both banks must be usable simultaneously in one session.
- Procedural bioacoustic sounds are not field recordings or verified species calls.
- Offline audition renders are not binary-identical to live engine output.
- Human audio and physical Windows/iPhone/Safari tests remain a separate gate.

## Review Focus

- Legacy sessions missing `source` but containing granular `sourceId`/`sourceName` remain loadable without losing samples.
- Loading a track patch preserves steps, mute, level, pan, pitch, granular source and FX.
- A session restored before the first AudioContext gesture builds track FX strips before first audition.
- Invalid object IDs, DSP parameters, AudioNodes and scheduling times fail safely.
- Individual drum lanes do not share choke behavior with the dedicated ten-slot Drum Kit Sequencer.

---

### Task 1: Backward-compatible track source descriptor
**Files:** modify `src/core.js`; add `tests/track-sources.test.mjs`.

- [x] Tests for legacy default, valid drum/bio descriptors, parameter constraints and invalid-source fallback.
- [x] Observe RED, then implement `normalizeTrackSource(source)`.
- [x] Normalize tracks additively while retaining granular keys.
- [x] Run source tests and full suite.

### Task 2: Schedule drum and bioacoustic tracks on the existing clock
**Files:** create `src/bioacoustic-audio.js`; modify `src/drum-audio.js`, `src/audio.js`; test bioacoustic audio, drum audio, scheduler and FX routing.

- [x] Test exact scheduling timestamp, FX destination, deterministic cache reuse, validation, stop and cleanup.
- [x] Test FX-strip creation when the session loads before the first audio gesture.
- [x] Implement scheduler dispatch and bounded LRU cache.
- [x] Isolate kit choke groups from individual drum lanes.
- [x] Validate destination `connect()`; observe RED then GREEN.
- [x] Re-run full Node suite and syntax checks.

### Task 3: Integrate patches and editors into sequencer lanes
**Files:** modify `src/app.js`, `index.html`; test `tests/sound-banks-ui.test.mjs`.

- [x] Test source selector, patch-to-lane application, state preservation, simultaneous bank identity and usage help.
- [x] Load bioacoustic patches into selected main lane.
- [x] Add TRACK SOURCE and voice/object selector.
- [x] Add ASSIGN TO TRACK in Drum Piece and Bioacoustic Labs.
- [x] Keep kit patches on dedicated Drum Kit Sequencer with confirmation.

### Task 4: Accessible, prominent bank tabs
**Files:** modify HTML, app JS, CSS, service worker and package check.

- [x] Test tabs, keyboard navigation, `aria-selected`, tabpanel, bank-colored track markers and source-aware accessible labels.
- [x] Add BioPunkPrei purple/green and Dragon Fly blue/pink tabs.
- [x] Hide synth-only controls when selected source is drum/bioacoustic.
- [x] Bump PWA cache to v10 and precache audio source engine.

### Task 5: Academic, cultural and Suno audit
**Files:** update bioacoustic, rhythm, sound-bank docs, rhythm study metadata, README and changelog.

- [x] Scope Low et al. (2021) to defensive sounds; distinguish terminology and substrate-borne communication sources.
- [x] Label Ewe standard pattern as Agbadza context, not Agbadza-exclusive.
- [x] Clarify party-alto reduction and technical 16/4 tīntāl grid.
- [x] Clarify Dragon Fly name and Wingbeat Drone abstraction.
- [x] Analyze two existing Suno study assets; reject them as verified 7/8 references.
- [x] Record that Sounds is unavailable on the connected Free plan; avoid spending credits on unsuitable song-length generations.

### Task 6: Final release documentation and audit package
**Files:** add Stage 3.0 unified sequencer doc and this plan; update README, changelog, roadmap and audit.

- [x] Document schema, workflows, constraints, Suno findings, academic limits and human checklist.
- [x] Reconcile historic roadmap state for 2.4–2.9.
- [x] Record exact fresh verification counts.
- [x] Generate and inspect offline WAV audition package/manifests.

### Task 7: Remote review, merge and publication
**Files:** GitHub branch `feat/insectarium-stage-3-0-unified-bank-sequencer`.

- [x] Create PR against main (`#13`).
- [x] Inspect complete remote diff, Pages artifact contents and final CI results.
- [x] Merge after all remote checks passed (squash commit `2642f44c72e2e54c3e41eed98f7e04660c386283`).
- [x] Confirm Pages production build/deploy and complete artifact source tree (deployment run `50183807163`).
- [x] Keep human audio and physical platform tests open until performed.
