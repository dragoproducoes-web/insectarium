# RESET ALL Workspace Factory Reset Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a confirmed RESET ALL command that restores the full active session and synthesis workbench while preserving the local library.

**Architecture:** Reuse `createDefaultSession()` as the canonical reset source. A UI command coordinates transport/audio stops, live-randomizer cancellation, non-session editor defaults, rerendering, and immediate persistence of only the session record. Add a reset method to the DJERIDUNG controller so its independent pedal state can return to `DJERIDUNG_DEFAULTS`.

**Tech Stack:** Vanilla JavaScript ES modules, Node.js built-in test runner, Web Audio API, IndexedDB, GitHub Actions, GitHub Pages PWA.

**Spec:** `docs/superpowers/specs/2026-12-20-reset-all-design.md`

## Global Constraints

- Do not delete or rewrite saved presets, user recordings, imported samples, or their IndexedDB entries.
- Do not remove decoded source buffers or clear the recording/library UI.
- Do not reset user preferences such as language, color palette, or browser orientation.
- Keep CLEAR semantics unchanged: it clears sequencer steps only.
- Keep synthesis algorithms, audio routing, playback scheduling, and piano-roll behavior unchanged.
- Bump the service-worker cache to v32 and update all v31 cache assertions.
- Do not reset while an active sequencer recording, microphone capture, or pending microphone take exists.

## Review Focus

- Canceling the confirmation must leave the session and audio untouched.
- Reset while REC or microphone capture is active must not stop, discard, or overwrite that capture.
- A delayed `queueSave()` from the pre-reset session must not run after the factory session is persisted.
- Resetting must stop the separately running granular layer and DJERIDUNG pedal, not only the sequencer scheduler.
- Existing local presets, recordings, and samples must survive a reset and still be listed/readable.
- CLEAR must remain narrower than RESET ALL and preserve track parameters, pitches, FX, and editor defaults.

---

### Task 1: Implement RESET ALL and regression coverage

**Files:**
- Modify: `index.html`
- Modify: `styles.css`
- Modify: `src/i18n.js`
- Modify: `src/app.js`
- Modify: `src/djeridung-ui.js`
- Modify: `sw.js`
- Test: `tests/reset-all.test.mjs`
- Test: `tests/djeridung-ui.test.mjs`
- Modify cache expectations in existing tests referencing v31.

**Interfaces:**
- Add `djeridungUI.reset() -> settings`: restore the pedal UI and internal settings from `DJERIDUNG_DEFAULTS`, with FOLLOW GLOBAL SCALE reset to its unchecked default, and apply those settings to the audio controller.
- Add `resetAll()` in `src/app.js`: confirmation-gated, asynchronous, guarded during capture, installs `createDefaultSession()`, restores editor selections, stops active sound processes, clears live randomizers, rerenders, and persists the session.
- Add `#resetAllBtn` with localized label `transport.resetAll`.

- [ ] **Step 1: Write failing UI and controller tests**
  - In `tests/reset-all.test.mjs`, assert the transport has `#resetAllBtn`, uses `transport.resetAll`, retains the CLEAR control, and explains that the local library is preserved.
  - Assert the reset command guards active capture before side effects, requires confirmation, stops playback/granular/DJERIDUNG/previews, clears live randomizers, creates a fresh default session, and persists through `store.saveSession(session)` without invoking library delete methods.
  - Assert `clearSequencer()` remains limited to clearing step patterns and does not replace the session or reset parameters.
  - In `tests/djeridung-ui.test.mjs`, exercise `djeridungUI.reset()` against real controller code with stubbed controls and assert all settings match `DJERIDUNG_DEFAULTS`, follow-theory is unchecked, and audio receives the defaults.
  - Assert the service worker uses v32.

- [ ] **Step 2: Run targeted tests and confirm expected failures**
  - Run: `node --test tests/reset-all.test.mjs tests/djeridung-ui.test.mjs`
  - Expected: FAIL because RESET ALL and the DJERIDUNG reset method do not exist.

- [ ] **Step 3: Implement the DJERIDUNG reset method**
  - In `src/djeridung-ui.js`, add `reset()` to the returned controller. Restore normalized `DJERIDUNG_DEFAULTS`, clear the follow-theory checkbox to its HTML default (unchecked), render controls/readouts, call `update()`, and return the resulting settings.

- [ ] **Step 4: Add the transport action and localized strings**
  - Add `#resetAllBtn` to the existing `.file-buttons` row after LOAD.
  - Use `transport.resetAll` for the label in Portuguese and English dictionaries.
  - Add a restrained danger-style `.btn-reset-all` rule consistent with existing transport buttons.

- [ ] **Step 5: Implement `resetAll()` in `src/app.js`**
  - Abort with a toast while `isRecording`, `isMicRecording`, or `pendingMicCapture` is active.
  - Ask for confirmation before changing state. The message must explicitly say the current session will be overwritten and local presets, samples, and recordings will be preserved.
  - On confirmation, clear `saveTimer`, stop `audio`, the continuous granular layer, and the DJERIDUNG pedal; stop drum and bioacoustic previews.
  - Clear `liveRandomizers` and restart/clear the timer.
  - Replace `session` with `createDefaultSession()`, select track 0, and restore default mixer/editor selections and macro state.
  - Reset DJERIDUNG/editor states, sync session controls, rerender matrix, drum kit, inspector, mixer, sound bank, bioacoustic editor, rhythm study, and editor controls.
  - Save only the new session with `store.saveSession(session)` immediately. Do not call any sample/recording/preset delete or clear methods.

- [ ] **Step 6: Bump PWA cache and run focused tests**
  - Change `insectarium-iphone-v31` to `insectarium-iphone-v32`.
  - Update all existing tests that assert v31.
  - Run: `node --test tests/reset-all.test.mjs tests/djeridung-ui.test.mjs`
  - Expected: all focused reset tests pass.

- [ ] **Step 7: Run complete verification**
  - Run: `npm test`
  - Expected: full suite passes with zero failures.
  - Run: `npm run check`
  - Expected: syntax checks pass.
  - Confirm GitHub Actions validation and Pages build for the PR pass.

- [ ] **Step 8: Review and publish**
  - Review the complete diff and verify that audio-engine and library storage code was not modified.
  - Open a PR from `feat/reset-all-workspace` to `main`.
  - After both CI and Pages build succeed, merge with squash.
  - Verify the main-branch deploy workflow succeeds and the public service worker reports cache v32.
