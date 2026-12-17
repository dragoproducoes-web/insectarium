# INSECTARIUM Drum DSP Implementation Plan

> **For agentic workers:** Implement task-by-task with Superpowers TDD. Keep this plan and the roadmap updated in the same branch.

**Goal:** Build ten deterministic offline drum/percussion voices and a factory preset catalogue using the existing versioned preset schema.

**Architecture:** src/drums.js is pure DSP and returns bounded mono Float32Array buffers. It does not alter the sequencer, audio scheduler, session model or storage. Existing createPreset is the schema boundary; tests use Node's built-in test runner and objective signal metrics.

**Tech Stack:** JavaScript ES modules, Node node:test, Float32 DSP; no runtime dependencies.

**Spec:** PROMPT_INSECTARIUM_ETAPA2_TAREFA2_BATERIA.md.

## Global Constraints

- Preserve preset schema v1, IndexedDB v2 and the 44 existing tests.
- Do not change src/audio.js, src/core.js scheduler behavior, swing or transport.
- Do not introduce dependencies or require Suno/Sounds.
- Generated voices are original synthesis, never represented as authentic field recordings.
- Maximum buffer duration: 4 seconds; output peak ceiling: 0.88.
- Finite numeric parameters outside each range are clamped; wrong types/non-finite values, invalid sample rates, invalid velocity and invalid seed are rejected.

## Review Focus

- Extreme sample rates and non-finite input fail before allocation.
- Maximum decay never allocates above four seconds.
- Zero velocity returns silence without changing timing.
- Seed controls every stochastic component.
- Closed/open hats share a choke group and have different tail energy.

---

### Task 2A: Deterministic DSP voices

**Files:** create src/drums.js and tests/drums.test.mjs.

**Interface:** DRUM_VOICES, DRUM_PARAMETER_RANGES, normalizeDrumParameters(voice, parameters), renderDrumVoice(voice, options). Return mono Float32Array; no AudioContext, DOM, timer or scheduler.

- [x] Write failing tests for ten voices, invalid names, sample-rate bounds, strict velocity/seed, duration cap and finite output.
- [x] Observe RED: ERR_MODULE_NOT_FOUND because src/drums.js was absent.
- [x] Implement deterministic PRNG, voice ranges/defaults and DSP.
- [x] Test seeds, parameter-to-waveform changes, kick/tom pitch envelope, snare noise/modal mass, hat tails, bursts and sample-rate consistency.
- [x] Targeted tests and full suite: 67/67; npm run check passes.

### Task 2B: Factory presets and existing schema

**Files:** modify src/drums.js and tests/drums.test.mjs; update README, AUDITORIA and CHANGELOG.

**Interface:** DRUM_FACTORY_PRESETS and createDrumPiecePreset({ id, name, voice, parameters, description }). Payload is { voice, parameters, modelVersion } and passes existing preset schema v1.

- [x] Add 3 kicks, 3 snares, 6 hi-hats and 6 auxiliary presets (18 total).
- [x] Test preset ranges, schema compatibility, objective signal differences and every numeric voice parameter.
- [x] Run npm test (67/67), npm run check and generate offline WAV audition files.
- [x] Package code/tests/status; do not deploy Pages because UI/scheduler integration remains deferred.

## Follow-on roadmap

1. Task 3 — voice editor, preset browser and preview-only audition.
2. Task 4 — kit composition, runtime choke and scheduler integration via existing audio clock.
3. Task 5 — ten bioacoustic objects designed from perceptual morphology, without fabricated biological provenance.
4. Task 6 — BioPunkPrei and Dragon Fly banks/macros.
5. Task 7 — per-track/master EQ, compressor, reverb, delay, master limiter and peak meter.
6. Task 8 — microphone-to-granular recording and take management.
7. Task 9 — documented world-rhythm studies with provenance and context.
8. Task 10 — integrate tested modules into Pages/Windows archives, browser/device tests and release.
