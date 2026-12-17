# INSECTARIUM Drum DSP Implementation Plan

> **For agentic workers:** Implement task-by-task with Superpowers TDD. Keep this plan and `docs/INSECTARIUM_ETAPA2_ROADMAP.md` updated in the same branch.

**Goal:** Build ten deterministic, offline-rendered drum/percussion voices and a factory preset catalogue that uses the existing versioned preset schema.

**Architecture:** `src/drums.js` is a pure DSP module returning bounded mono `Float32Array` buffers. The sequencer, Web Audio scheduler, session model and preset storage remain untouched; the existing `createPreset` is used only at the boundary. Tests use Node's built-in test runner and objective signal metrics.

**Tech Stack:** JavaScript ES modules, Node `node:test`, Float32 DSP; no runtime dependencies.

**Spec:** `PROMPT_INSECTARIUM_ETAPA2_TAREFA2_BATERIA.md` (copied from the approved continuation prompt).

## Global Constraints
- Preserve the previous preset library (schema v1, IndexedDB v2) and all 44 existing tests.
- Do not change `src/audio.js`, `src/core.js`, the sequencer, scheduler, swing or transport in this task.
- Do not introduce dependencies or require Suno/Sounds; the available Suno account is Free and Sounds is a Pro-only feature.
- All generated voices are original synthesis, never represented as authentic field recordings or acoustic instrument recordings.
- Maximum rendered buffer duration: 4 seconds; output must be finite and safely below full scale.
- Invalid sample rates, velocity outside 0–1, invalid seed and non-finite parameter values are errors; finite parameter values outside the individual range are clamped.

## Review Focus
- Extremely low/high sample rates and non-finite input must fail before allocation.
- Maximum decay must not allocate more than the documented 4-second cap.
- A zero velocity must return silence without changing event duration or causing denormals.
- A seed must control all stochastic components (noise, bursts and micro-variation).
- Closed/open hats must share a choke group and remain recognizably different by tail energy.

---

### Task 2A: Deterministic DSP voices

**Files:**
- Create: `src/drums.js`
- Create: `tests/drums.test.mjs`

**Interfaces:**
- Produces `DRUM_VOICES`, `DRUM_PARAMETER_RANGES`, `normalizeDrumParameters(voice, parameters)`, `renderDrumVoice(voice, options)`.
- Returns a mono `Float32Array`; no AudioContext, DOM, timer, or scheduler dependency.

- [x] Write failing tests for ten supported voices, invalid names, sample-rate bounds, strict velocity/seed validation, duration cap and finite output.
- [x] Observe RED because `src/drums.js` did not exist (`ERR_MODULE_NOT_FOUND`).
- [x] Implement deterministic PRNG, per-voice ranges/defaults and renderer algorithms.
- [x] Add tests for deterministic seeds, parameter-to-waveform changes, kick/tom pitch envelopes, snare tonal/noise mixture, hat family/tail difference, clap/shaker burst structure, and sample-rate consistency.
- [x] Run targeted tests, full suite (67/67) and syntax check.

### Task 2B: Factory presets and existing preset schema

**Files:**
- Modify: `src/drums.js`
- Modify: `tests/drums.test.mjs`
- Modify: `README.md`, `AUDITORIA.md`, `CHANGELOG.md`

**Interfaces:**
- Consumes: `createPreset` from `src/presets.js`.
- Produces: `DRUM_FACTORY_PRESETS` and `createDrumPiecePreset({ id, name, voice, parameters, description })`.
- `drum-piece` payload is `{ voice, parameters, modelVersion }` and must pass `createPreset` schema v1.

- [x] Add three kicks, three snares, six hi-hats and factory presets for the auxiliary voices (18 total).
- [x] Test factory ranges/schema compatibility and measurable differences using RMS, spectral centroid and tail energy; test every numeric voice parameter individually.
- [x] Run `npm test` (67/67), `npm run check`, inspect the diff and generate 18 individual WAVs plus a sequential audition file.
- [x] Package source, tests and status for the feature branch; do not deploy Pages because scheduler/editor integration is intentionally deferred.

## Follow-on roadmap (not implemented in this plan)
1. Task 3 — voice-specific editor and factory browser; audition each piece through a safe preview-only path.
2. Task 4 — kit composition, scheduler integration and runtime choke groups using the existing audio clock; do not add timer-based musical triggering.
3. Task 5 — ten bioacoustic object voices, designed from perceptual morphology rather than fabricated biological claims.
4. Task 6 — BioPunkPrei and Dragon Fly sound-design banks/macros.
5. Task 7 — per-track/master EQ, compressor, reverb, delay and master limiter/peak meter.
6. Task 8 — microphone-to-granular recording, takes and take management.
7. Task 9 — documented world-rhythm studies with provenance and culturally situated descriptions.
8. Task 10 — integrate all tested modules into the Pages and Windows archives, browser/device tests, final release and deployment.


## Execution record (2026-12-17)

- RED: failing import because `src/drums.js` was absent.
- Additional RED: exposed controls `shaker.pitch` and `low-tom.tone` did not alter their signal; renderer was corrected and a test now iterates every numeric parameter.
- GREEN: targeted drum tests passed; full `npm test` passed 67/67; `npm run check` passed.
- Offline render produced 18 per-preset WAVs and one 11.845-second audition file.
- Self-review only (no subagent tool available). Scope remains pure DSP; no scheduler, UI or Pages deployment.
