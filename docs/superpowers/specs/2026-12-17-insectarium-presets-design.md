# INSECTARIUM — design: versioned preset library

**Date:** 2026-12-17  
**Status:** Implemented locally; automated verification passed.  
**Scope:** Etapa 2, task 1 from `PROMPT_INSECTARIUM_ETAPA2.md`.

## Intent

Give INSECTARIUM a durable library of reusable sound configurations without mixing preset identity with the currently edited sequence. A musician can save a timbral instrument, an entire track, or a complete session; browse, apply, duplicate, import and export it; and explicitly confirm overwrites.

## Goals

- A versioned JSON envelope for `instrument`, `drum-piece`, `kit`, `track` and `session`.
- Validation of identifiers, names, parameter ranges, engines, JSON safety and schema versions.
- Migration of schema version 0 and legacy raw session JSON into the current preset schema.
- Independent persistence in IndexedDB, with an in-memory fallback consistent with the existing library.
- Working UI actions: save, apply, duplicate, import, export and confirm overwrite.
- Preserve existing SAVE/LOAD pattern JSON behavior and session schema v3.

## Non-goals

- No drum synthesis, bioacoustic voice engine, audio effects, master limiter or granular microphone recording in this task.
- No changes to the scheduler, existing synthesis engines, track count, meter, swing, pitch generation or recording workflow.
- No claim that `drum-piece` or `kit` can already be auditioned: the schema can store and transfer those records, while their authoring/application UI belongs to the drum-engine task.

## Approaches considered

1. **Put named presets inside the current session JSON.** Rejected: this couples reusable instruments to one composition, makes sharing awkward and increases the risk of overwriting the current session.
2. **Store independent preset JSON files in the browser filesystem.** Rejected as the primary store: browser filesystem permission support varies, particularly on iOS Safari, and would make basic recall depend on a permission prompt.
3. **Dedicated preset module plus a new IndexedDB object store, with JSON import/export.** Chosen: it follows the existing `InsectariumStore` architecture, keeps presets independent of sessions, works offline and leaves file access as an explicit export/import action.

## Data model

```json
{
  "id": "stable-unique-id",
  "kind": "instrument | drum-piece | kit | track | session",
  "name": "Human-readable name",
  "schemaVersion": 1,
  "createdAt": "ISO-8601",
  "updatedAt": "ISO-8601",
  "description": "Optional description",
  "payload": {}
}
```

- `instrument.payload`: engine, normalized synth parameters and pitch configuration; it deliberately excludes pattern steps, mute and track level.
- `track.payload`: a normalized track including steps, per-step pitches, mute and level.
- `session.payload`: a normalized session schema v3.
- `drum-piece` and `kit`: JSON-safe typed payloads reserved for the next task. Their detailed shape is owned by the drum-synthesis design.
- Duplicate IDs are forbidden in a collection. A case-insensitive name collision within the same kind requires explicit overwrite; overwrite preserves the existing record ID and creation date.
- Newer schema versions are never silently downgraded. Older envelopes must pass through `migratePreset`.

## Schaeffer: compositional basis

Pierre Schaeffer's *Traité des objets musicaux* (Seuil, 1966) is not being reduced to a collection of presets. Its useful methodological consequence here is to separate the heard object's characteristics from a premature assumption about its source. The design therefore stores controllable sonic parameters and later sound-object descriptors, rather than claiming a synthesized voice is a field recording of an insect or percussion instrument.

The Treatise moves from listening and the physical signal toward reduction to the object, then morphology and typology. The English translation (UC Press, 2017) exposes this structure in its contents: four listening modes, correlations between signal and musical object, time/duration, morphology and typology. Brian Kane's account describes acousmatic reduction as bracketing source and cause, with reduced listening directed toward the sound object. The next drum task should therefore evaluate audible form—mass/spectral content, attack and duration, internal variation, transient profile and modulation—not only the label “kick” or “snare”. These descriptors are a practical interface vocabulary, not a claim to have implemented Schaeffer's full typomorphology.

## Compatibility and decisions

- JavaScript ES modules; no new runtime dependency.
- Existing session schema v3 remains unchanged.
- IndexedDB database version increases from 1 to 2 and creates the `presets` store. Existing stores are not recreated or cleared.
- SAVE/LOAD continues to mean full pattern/session JSON. Preset actions have their own panel and files.
- Applying an instrument changes only engine, parameters and pitch settings of the selected track.
- Applying a track requires confirmation and replaces the selected track while preserving its runtime ID.
- Applying a session requires confirmation and replaces the current session.
- Presets are device-local until exported. Browser storage can still be removed by the user or browser; export remains the portable backup.

## Acceptance criteria

- All five preset kinds validate and round-trip as JSON.
- Engine, range, schema version, payload shape and duplicate-ID errors are tested.
- Raw legacy sessions and version-zero envelopes migrate.
- Preset clone is independent of its source, and overwrite requires explicit confirmation in the UI.
- Storage CRUD and copy isolation pass in memory fallback; IndexedDB upgrade is non-destructive by construction.
- The full project test suite and syntax check pass.
