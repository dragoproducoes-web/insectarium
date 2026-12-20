# RESET ALL — Design

## Intent

Add a clearly labeled RESET ALL action to the main transport so a user can return the complete INSECTARIUM working session and synthesis workbench editors to their factory defaults without deleting their local library.

## Goals

- Add a visible RESET ALL button beside SAVE, CLEAR, and LOAD.
- Require confirmation before applying the reset.
- Restore a fresh `createDefaultSession()`: tracks and synth parameters, steps, pitch theory and serial settings, per-track and bus FX, master, meter/loop, drum kit, and both piano-roll configurations.
- Stop sequencer playback, the continuous granular layer, the DJERIDUNG pedal, drum preview, and bioacoustic preview.
- Stop all live randomization jobs and clear their active UI states.
- Restore the DJERIDUNG pedal, drum-piece editor, bioacoustic editor, sound-bank browser, rhythm-study selection, active track, and mixer selection to their initial defaults.
- Persist the new default session immediately so it remains reset after reload.
- Protect active recordings/captures: refuse reset while the sequencer recorder, microphone capture, or a pending microphone take is active.
- Keep existing CLEAR semantics unchanged: it clears sequencer steps only.

## Non-goals

- Do not delete or rewrite saved presets, user recordings, imported samples, or their IndexedDB entries.
- Do not remove decoded source buffers or clear the recording/library UI.
- Do not reset user preferences such as language, color palette, or browser orientation.
- Do not change synthesis algorithms, audio routing, playback scheduling, or piano-roll behavior.

## Constraints

- Keep the existing vanilla JavaScript, Web Audio API, IndexedDB, and PWA architecture.
- Keep RESET ALL in the main transport's file-action row so it remains available across workspaces and responsive layouts.
- Use the existing app confirmation and toast patterns.
- Bump the service-worker cache to v32 and update all v31 cache assertions.

## Approaches

1. Clear the current step arrays and selected track only. Rejected: this duplicates CLEAR and leaves pitches, effects, drum-kit settings, and editors altered.
2. Replace the session with `createDefaultSession()` and restore related editor/transport state while preserving the local library. **Chosen**: one coherent factory reset, using the repository's canonical defaults and existing save flow.
3. Delete IndexedDB and recreate the whole database. Rejected: this would destroy user presets, samples, and recordings unrelated to the active working session.

## Behavior

- User selects RESET ALL.
- If an audio or microphone capture is in progress, show a message and stop without changing anything.
- Otherwise request confirmation that the current working session will be overwritten, while explicitly stating presets, samples, and recordings will remain.
- On confirmation: stop active sound/preview processes, cancel the delayed save, clear live randomizers, install fresh defaults, restore editor selections/defaults, rerender controls, and write the default session to the existing `session` settings record.
- On storage failure, keep the in-memory reset state and display a clear persistence error.
- On cancel, make no state changes.

## Acceptance

- RESET ALL is present in the main transport and has accessible name/help text.
- Confirmation cancel leaves session state unchanged.
- Confirmed reset restores canonical factory values and default editor selections.
- An active recording prevents reset and is not interrupted.
- Presets, samples, and recordings remain in storage.
- CLEAR retains its previous limited behavior.
- PWA clients receive the new app version via cache v32.
