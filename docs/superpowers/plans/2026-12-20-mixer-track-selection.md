# Mixer Track Selection Synchronization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing mixer channel selector choose the shared active sequencer track without changing Drum Bus or Master behavior.

**Architecture:** Add a small pure helper to resolve a `track:<id>` mixer value to a track index. Route track selections through the existing `selectTrack(index)` function, and make that function synchronize the mixer value with the active track. Keep FX channel selection for Drum Bus and Master independent.

**Tech Stack:** Vanilla JavaScript ES modules, Node.js built-in test runner, GitHub Actions, PWA service worker.

**Spec:** `docs/superpowers/specs/2026-12-20-mixer-track-selection-design.md`

## Global Constraints

- Preserve the existing app architecture and all audio behavior.
- Preserve the mixer channel values `track:<track.id>`, `drum`, and `master`.
- Do not change FX settings, signal routing, track persistence, or piano-roll behavior.
- Update the service-worker cache version because `src/app.js` and a cached module change.
- Keep this change on `fix/mixer-track-selection-sync`; integrate only after CI succeeds. Publication is authorized for this requested change.

## Review Focus

- Unknown or removed track IDs must not select an invalid row; verify the helper returns `-1` and the existing render fallback remains.
- Drum Bus selection must not change the sequencer's active track; verify the event handler only invokes `selectTrack` for a valid track index.
- Master selection must not change the sequencer's active track; cover it alongside Drum Bus.
- Selecting a track through the mixer must use the same active-track path as selecting a row; assert the handler routes to `selectTrack(index)`.
- Selecting a row after Drum Bus/Master must restore the matching track in the mixer; assert `selectTrack` synchronizes `selectedMixerChannel`.

---

### Task 1: Synchronize mixer track selection

**Files:**
- Modify: `src/mixer-fx-ui.js`
- Modify: `src/app.js`
- Modify: `tests/mixer-fx-ui.test.mjs`
- Modify: `sw.js`

**Interfaces:**
- Produces: `mixerTrackIndex(channel, tracks) -> number`; returns the matching track index or `-1` for non-track channels and unknown track IDs.
- Consumes: existing `selectTrack(index)`, `selectedTrack`, and `selectedMixerChannel`.

- [ ] **Step 1: Add failing helper and integration tests**
  - Import `mixerTrackIndex` in `tests/mixer-fx-ui.test.mjs`.
  - Assert `mixerTrackIndex('track:b', [{id:'a'}, {id:'b'}]) === 1`.
  - Assert the helper returns `-1` for `drum`, `master`, and `track:missing`.
  - Read `src/app.js` in the test and assert the mixer change handler resolves the selected channel and calls `selectTrack(trackIndex)` only for a valid track.
  - Assert `selectTrack` writes the active track ID to `selectedMixerChannel`.

- [ ] **Step 2: Run the targeted test and confirm it fails**
  - Run: `node --test tests/mixer-fx-ui.test.mjs`
  - Expected: FAIL because `mixerTrackIndex` and the synchronization wiring are not implemented.

- [ ] **Step 3: Implement the selection helper and shared selection flow**
  - Add the pure `mixerTrackIndex(channel, tracks)` helper to `src/mixer-fx-ui.js`.
  - Import it in `src/app.js`.
  - In `bindMixerControls()`, call `selectTrack(index)` for valid track channels; assign `selectedMixerChannel` and call `renderMixerPanel()` for Drum Bus and Master.
  - In `selectTrack(index)`, synchronize `selectedMixerChannel = 'track:' + selected().id` before rerendering.
  - Leave `mixerTarget()`, FX target semantics, and fallback behavior unchanged.

- [ ] **Step 4: Bump the PWA cache and update regression expectations**
  - Change the service-worker cache name from `insectarium-iphone-v30` to `insectarium-iphone-v31`.
  - Update the cache-version assertion in `tests/mixer-fx-ui.test.mjs`.

- [ ] **Step 5: Run focused and full verification**
  - Run: `node --test tests/mixer-fx-ui.test.mjs`
  - Expected: all mixer UI tests pass.
  - Run: `npm test`
  - Expected: full suite passes with zero failures.
  - Run: `npm run check`
  - Expected: all syntax checks pass.
  - Confirm the GitHub Actions validation and Pages build both succeed before merging.

- [ ] **Step 6: Review the diff and commit**
  - Confirm only the four listed implementation/test files plus this spec/plan documentation changed.
  - Confirm no audio-engine or piano-roll files were modified.
  - Commit with message: `fix mixer track selection synchronization`.

- [ ] **Step 7: Open PR, verify checks, merge, and verify deploy**
  - Open a PR from `fix/mixer-track-selection-sync` to `main`.
  - Verify the validation workflow and Pages build pass.
  - Merge with squash, then verify the `main` deploy workflow succeeds and the deployed service worker reports cache v31.
