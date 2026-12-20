# Mixer Track Selection — Design

## Intent

Make the mixer channel selector genuinely select the track being edited. The selector already exists, but selecting a track from it is currently overwritten by the sequencer's active-track value during the next mixer render.

## Goals

- Choosing a track in `#mixerChannelSelect` updates the shared active track used by the matrix, inspector, sound-bank browser, and piano roll.
- Choosing a track from the matrix keeps the mixer selector on that same track.
- Choosing `DRUM BUS` or `MASTER` changes only the mixer FX target and does not change the active sequencer track.
- Existing channel FX, signal routing, persistence, and PWA behavior remain intact.

## Non-goals

- No new duplicate selector; repair the existing channel selector.
- No mixer redesign or audio-engine changes.
- No piano-roll drag editing in this change; that is the next independent iteration.

## Constraints

- Preserve the existing vanilla JavaScript, Web Audio, and PWA architecture.
- Keep `track:<track.id>`, `drum`, and `master` as the channel values.
- Do not alter FX settings or routing semantics.
- Bump the service-worker cache version when app code changes.
- Work on a dedicated feature branch; merge and deploy only after checks pass.

## Approaches

1. Add a second track dropdown. Rejected because it duplicates `#mixerChannelSelect` and creates competing selection state.
2. Make the existing selector update the shared active track when a track channel is chosen, while keeping Drum Bus and Master mixer-only. **Chosen** because it fixes the actual reset bug and keeps one source of truth.
3. Remove the sequencer's active-track synchronization and keep mixer selection entirely separate. Rejected because the user's current editing context would become ambiguous between matrix/piano roll and mixer.

## Behavior

- A track channel value resolves to its index by exact track ID.
- When that index exists, the change handler calls the existing `selectTrack(index)` flow.
- `selectTrack(index)` updates `selectedMixerChannel` to the same track ID before rendering the matrix and inspector.
- Drum Bus and Master remain independent mixer selections.
- If a removed/unknown track ID is encountered, the existing render fallback selects the currently active track.

## Acceptance

Selecting Track B in the mixer must mark Track B active in the sequencer and update the inspector/piano roll context. Selecting Drum Bus or Master must leave the active sequencer track unchanged. Selecting another sequencer row must move the mixer selector back to that track. Existing mixer FX tests and the full project test/syntax workflows must pass.
