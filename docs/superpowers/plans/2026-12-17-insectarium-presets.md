# INSECTARIUM Versioned Preset Library Implementation Plan

> **For agentic workers:** Use the Superpowers TDD workflow. Implement task-by-task and verify each acceptance criterion.

**Goal:** Add a versioned local preset library for instrument, drum-piece, kit, track and session data.  
**Architecture:** A pure module owns validation, migration and JSON transfer; IndexedDB persists presets separately; the app exposes save/apply/duplicate/import/export.  
**Tech Stack:** JavaScript ES modules, Node built-in test runner, IndexedDB.  
**Spec:** `docs/superpowers/specs/2026-12-17-insectarium-presets-design.md`

## Global constraints
- Preserve existing engines, scheduler, session v3, meter, pitch and swing behavior.
- Keep presets independent from the active session.
- Reject unsupported future schema numbers.
- Do not claim drum-piece or kit audition support until the drum engine exists.

## Review focus
- Future-schema imports must be rejected.
- Invalid numeric parameters must not leak into synthesis.
- Duplicate IDs already in storage must be detected.
- Track/session application must confirm destructive replacement.
- IndexedDB v1 data must survive upgrade to v2.

## Task 1 — schema, storage and UI

Files created/modified in the local package:
- Create: `src/presets.js`, `tests/presets.test.mjs`
- Modify: `src/storage.js`, `tests/storage.test.mjs`, `src/app.js`, `index.html`, `styles.css`, `package.json`

Public API:
`createPreset`, `validatePreset`, `migratePreset`, `importPreset`, `serializePreset`, `clonePreset`, `findPresetConflict`, `upsertPreset`.

Store API:
`savePreset`, `getPreset`, `listPresets`, `deletePreset`.

- [x] Write tests first for schema kinds, ranges, migration, round-trip, conflicts, cloning and storage.
- [x] Observe RED: missing preset module and missing storage method.
- [x] Implement schema v1 and IndexedDB v2.
- [x] Implement save/apply/duplicate/import/export UI with overwrite confirmation.
- [x] Verify: `npm test` = 44/44; `npm run check` passes.

**Handoff caveat:** implementation is in the downloadable Windows source package created in this session. This docs commit does not update the Pages source ZIP or publish a new web version. No physical Windows/iPhone test was performed.