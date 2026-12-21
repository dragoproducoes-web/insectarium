# Unified Signal-Chain Workspace — Design Specification

**Status:** scale enforcement and the first continuous-workspace increment are implemented on the draft branch; shared timeline, mixer routing and remaining integration work are pending.

## Product objective

Make the interface reflect the actual signal path. Sequencers, pitched note editors, instruments, per-source processing, buses and master must be visible in one continuous workspace and remain synchronized by one musical clock. Preserve the existing Web Audio engine, generators, session format compatibility and sound identity.

## Findings from the current implementation

- `PATTERN MATRIX` is the step/gate editor for each track.
- The piano roll is a pitched MIDI-event editor attached to a pitch-capable track. In `src/audio.js`, enabling it intentionally switches that track's scheduler branch to piano-roll events and skips its step-trigger branch. The UI must explain this mode switch and show a clear empty/disabled state; it must not appear to be a second silent instrument.
- The drum-kit matrix is a separate multi-piece step sequencer driven by the same session step count and audio clock.
- Track FX strips already exist independently and route into the master FX input. Drum-kit voices currently route through one shared drum strip, so they do not yet have independent per-piece FX strips.
- Mixer selection already uses stable track IDs (`track:<id>`) plus `drum` and `master`. Selecting a track in the sequencer updates the selected mixer channel.
- Workspace navigation currently hides all panels outside the selected `data-workspace` category. This is the main cause of the user's fragmented mental model.
- Scale snapping currently happens when adding a note. Existing notes must also be constrained when the active scale changes; this is the first implementation slice in this branch.

## Target interaction model

### One musical timeline

The session transport is the sole authority for BPM, meter, loop length, step count, swing, playhead and transport state. Pattern Matrix, drum-kit matrix and every piano roll render the same bar/beat/step ruler from that session state. No editor may create a private clock or independent loop length. Zoom changes viewport density only; it must not change event positions or audio timing.

### Clear editor semantics

- Pattern Matrix: trigger/gate programming for each track.
- Piano roll: note pitch, onset, duration and velocity for the same selected pitched track.
- When piano roll mode is enabled, the lane is driven by piano-roll events; when disabled, it is driven by Pattern Matrix steps. Show this explicitly beside the mode toggle and show why a lane is silent (disabled, no notes, muted, or source not pitch-capable).
- Drum Kit Sequencer: per-piece trigger pattern; Drum Piece Lab edits the sound assigned to the selected piece. Clicking a kit-piece row selects that piece for editing and mixer processing.

### One continuous workspace

All core panels remain in one scrollable page. Existing navigation controls become section/anchor navigation and must not hide functional modules. Group panels by signal relationship:

1. Global transport and timeline.
2. Pattern Matrix, selected-track piano roll, drum-kit sequencer.
3. Selected source/instrument controls adjacent to the source they edit.
4. Sound-bank and timbre controls immediately adjacent to the Pattern/source controls they affect.
5. Drum Piece Lab immediately adjacent to Drum Kit Sequencer.
6. Mixer and signal-flow map, with the selected source clearly identified.

The design must remain usable on narrow screens: horizontal scrolling is local to dense grids, not the whole page; sticky controls must not cover content.

### Mixer source registry and signal graph

The mixer selector is generated from the live session/source registry, not a hand-maintained list. It must include each sequencer track, each individual drum-kit piece, Drum Bus and Master exactly once. Newly added tracks/pieces appear without reload.

Stable channel keys:
- `track:<trackId>`
- `drum-piece:<slotId>`
- `drum`
- `master`

Selection by dropdown or by clicking the matching track/piece row resolves to the same stable key. Selection changes only the editor target; it must not silently alter audio routing.

Each track has its own insert chain and routes once to Master. Each drum piece has its own insert chain and routes to Drum Bus; Drum Bus has its own chain and routes to Master; Master has its own chain and output limiter. The expected path is:

`source -> source insert FX/EQ -> subgroup/bus (when applicable) -> master FX -> safety limiter -> output`

The per-piece drum strip is distinct from Drum Bus processing. No per-track EQ may mutate another source's settings or graph. Sends, if introduced, are explicit parallel routes with independent levels and destinations; they must not be confused with inserts.

### Persistence and migration

Persist per-piece FX with the corresponding kit slot, using the existing normalized session/kit migration strategy. Old sessions receive flat, bypassed defaults. Do not discard unknown compatible user data or alter existing track IDs. Keep current track, drum bus and master keys stable.

### Scale-constrained pitch behavior

When scale snap is enabled, changing a track's individual scale/root or the project scale immediately constrains all existing notes governed by that scale. Preserve event ID, onset, duration and velocity; only MIDI pitch changes. Track-level theory set to individual is never rewritten by project-level changes. Atonal modal collections constrain to their selected collection; serial mode remains chromatic. Disabling snap permits chromatic notes and must not rewrite stored events.

Required musical assertions:
- C Lydian = C D E F# G A B; F natural is not allowed.
- E Phrygian = E F G A B C D; F# is not allowed.

### Visual language and control consistency

Use the existing BioPunk Prei / Dragon Fly palette tokens and source identity accents as the visual system for Pattern Matrix and associated panels. Parameter controls must share consistent units, dimensions, labels, value formatting, and horizontal/vertical layout rules. Controls for a module belong beside or immediately below that module, never under an unrelated lab.

## Engineering invariants

- Preserve the current audio clock, look-ahead scheduling, note scheduler, drum choke behavior, source generators and output chain.
- No rewrite of the audio engine solely for UI convenience.
- Never share mutable FX configuration or AudioNodes between independent sources.
- Avoid duplicate strips after repeated session updates; dispose removed source graphs.
- Session normalization is idempotent and legacy sessions remain loadable.
- All visible controls must be wired to real state and audio behavior; no decorative or inert controls.
- Every new cacheable module/style change increments the PWA cache version and updates relevant tests.

## Verification gates

Automated:
- `npm test`
- `npm run check`
- audio graph tests using fake AudioNodes for independent source strips, bus routing, deletion/disposal and no duplicate graphs
- session migration/round-trip tests for per-piece FX
- UI selection tests for dropdown and row-click selection parity
- timeline synchronization tests for meter, loop changes and playhead
- scale tests for C Lydian, E Phrygian, global vs individual theory and serial mode

Manual:
- desktop and mobile browser: all editors visible in one page; grids scroll locally; shared ruler aligns; playhead agrees across all editors
- enable piano roll, enter notes, hear them, disable it and hear Pattern Matrix triggers again
- select every track and drum piece by both dropdown and row click; verify the correct exclusive EQ/FX settings are shown and only that source changes
- add and remove tracks; mixer registry updates without duplicates or stale selections
- play drum kit and confirm each piece FX is independent before and after Drum Bus and Master processing
- reload an existing saved session and confirm no loss or unexpected retuning
