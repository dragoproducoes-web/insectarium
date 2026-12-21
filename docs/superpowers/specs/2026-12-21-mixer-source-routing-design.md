# Mixer Source Routing Completion — Design

## Intent
Complete Bloco 1 of INSECTARIUM so every playable source can be mixed independently and routed deliberately, while preserving existing sessions and the current instrument, sequencer, piano-roll, and audio-engine behavior. The user selected Option A: retain a dedicated Drum Bus, but allow any source to route to it.

## Approaches
- **A — Dedicated Drum Bus with universal source routing (selected):** keep Drum Bus as a named, dedicated bus; allow tracks, each drum piece, and DJERIDUNG to choose Master, Drum Bus, or a subgroup as their main output. Keep subgroup sends parallel and independent. This preserves the recognizable drum workflow while removing the current routing restriction.
- **B — Generic user-created buses:** replace the dedicated Drum Bus and subgroups with one generic bus system. This is more flexible but expands scope, changes the established Drum Kit model, and adds unnecessary migration risk for this release.

## Approved direction
Use A. Keep the existing per-source channel strips and subgroup model. Add DJERIDUNG as a first-class source with its own FX, level, pan, Mute, Solo, main output and subgroup sends. Add a functional Drum Bus fader/pan and allow all source kinds to route to it. Routing to a main destination is exclusive; sends remain parallel and must never duplicate the main path.

## Behavior and compatibility
- Existing sessions that only contain `outputGroupId` continue to load with the same audible routing.
- New routing can explicitly select Master, Drum Bus, or a subgroup.
- Drum pieces default to Drum Bus; ordinary tracks and DJERIDUNG default to Master unless the session already specifies a route.
- Drum Bus owns its own FX, mute/solo, level and pan, downstream of its inputs and upstream of Master.
- DJERIDUNG's audio generator must feed its own channel strip, not bypass the Mixer into Master.
- Removing a subgroup or source must clean up its routing graph without disconnecting unrelated sources.
- No changes to sound generation, sequencer timing, piano-roll editing, patterns, presets, or export format are in scope.

## Acceptance
Automated tests prove registry membership, legacy-session compatibility, exclusive main routing, parallel sends, DJERIDUNG strip isolation, Drum Bus controls, and mute/solo propagation. The full project test suite and `npm run check` must be run and their actual outcomes reported. Manual browser/audio verification remains a user-side checklist; automated graph tests do not prove subjective audio quality.
