# INSECTARIUM Versioned Preset Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a versioned, local, portable preset library for instrument, drum-piece, kit, track and session data.

**Architecture:** A pure `src/presets.js` module owns normalization, validation, migration, duplication and JSON transfer. `InsectariumStore` persists records in a separate IndexedDB object store, and `src/app.js` supplies the user actions without changing the sequencer or SAVE/LOAD pattern flow.

**Tech Stack:** JavaScript ES modules, Node.js built-in test runner, IndexedDB, Web Audio application unchanged.

**Spec:** `docs/superpowers/specs/2026-12-17-insectarium-presets-design.md`

## Global Constraints

- Keep the existing JavaScript ES modules and Web Audio API.
- Do not replace the scheduler or alter existing engines, session schema v3, meter, pitch, swing or recorder behavior.
- Keep presets independent from the current session JSON.
- Use JSON-safe, versioned records and reject unsupported future schemas.
- Never claim `drum-piece` or `kit` audition support before the drum engine exists.

## Review Focus

- Imported JSON with future schema numbers must be rejected, not silently downgraded.
- Invalid or extreme parameter values must not leak into a synth voice.
- Duplicate IDs already present in local storage must be detected before adding another preset.
- Applying a track/session must not silently alter other track IDs or the user's current arrangement.
- The IndexedDB upgrade from v1 must preserve settings, samples and recordings.

---

### Task 1: Preset schema, storage and user actions

**Files:**
- Create: `src/presets.js`
- Create: `tests/presets.test.mjs`
- Modify: `src/storage.js`
- Modify: `tests/storage.test.mjs`
- Modify: `src/app.js`
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `package.json`

**Interfaces:**
- `createPreset(input)`, `validatePreset(input)`, `migratePreset(input)`, `importPreset(input)`, `serializePreset(preset)`, `clonePreset(preset, options)`, `findPresetConflict(collection, candidate)` and `upsertPreset(collection, candidate, options)` are exported from `src/presets.js`.
- `InsectariumStore` exposes `savePreset(preset)`, `getPreset(id)`, `listPresets()` and `deletePreset(id)`.
- UI applies `instrument` to the selected voice, `track` to the selected row with confirmation, and `session` to the full composition with confirmation.

- [x] **Step 1: Write failing tests** for the five kinds, normalized payloads, invalid engines/ranges, schema migration, legacy session import, JSON round-trip, duplicate/collision behavior, clone isolation, storage CRUD and copy isolation.
- [x] **Step 2: Run RED** with `node --test tests/presets.test.mjs tests/storage.test.mjs`; the initial failure reported missing `src/presets.js` and missing `savePreset`, as expected.
- [x] **Step 3: Implement the pure preset module and v2 IndexedDB store.** Keep `drum-piece` and `kit` schema-capable but do not invent a drum editor.
- [x] **Step 4: Implement the separate preset UI** for save/apply/duplicate/import/export and explicit overwrite confirmation.
- [x] **Step 5: Verify GREEN** with `npm test`, `npm run check` and `node --check src/presets.js`.

**Implementation evidence at handoff:** 44/44 Node tests pass; all seven JavaScript modules pass `node --check`. Browser physical-device testing is not included in this evidence.

## Execution notes

The implementation was edited in a clean extracted copy of the user's `INSECTARIUM_WINDOWS_RANDOMIZADOR_LIVE.zip`. A remote feature branch was created from the current repository head. This environment does not expose a local clone/worktree or a subagent dispatcher, so the remote feature branch is the isolation boundary and final code review is a documented self-review rather than an independent subagent review.
