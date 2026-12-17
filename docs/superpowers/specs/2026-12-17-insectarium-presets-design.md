# INSECTARIUM — versioned preset library design

Date: 2026-12-17  
Status: implemented in the local Windows package; automated tests passed. This file records the design and is not a claim that GitHub Pages has been deployed.

## Intent

Add an independent, portable library of sound configurations. A musician can save, apply, duplicate, import and export instrument, track and session presets without coupling them to the current composition.

## Approaches

1. Embed presets into session JSON — rejected because reusable sounds become tied to one composition.
2. Make filesystem access the primary store — rejected because browser permission support varies, especially on iOS Safari.
3. Dedicated ES module + IndexedDB object store + JSON import/export — selected because it follows the existing local library and works offline.

## Schema

A preset has `id`, `kind`, `name`, `schemaVersion`, `createdAt`, `updatedAt`, optional `description`, and `payload`. Supported kinds are `instrument`, `drum-piece`, `kit`, `track`, and `session`.

- Instrument payload: engine, normalized sound parameters, pitch configuration.
- Track payload: normalized track, including steps, per-step pitches, mute and level.
- Session payload: normalized session v3.
- Drum-piece and kit are valid typed JSON payloads reserved for the drum-synthesis task. No drum editor or audition is claimed yet.

Schema v1 rejects future schema numbers, validates ranges and JSON safety, migrates v0 envelopes and legacy raw session JSON, and prevents duplicate IDs. A same-kind name collision requires explicit overwrite; replacement preserves the prior ID and creation timestamp.

## Schaeffer

Schaeffer's *Traité des objets musicaux* (Seuil, 1966) proceeds from listening and correlations with the physical signal to reduction to the object, then morphology and typology. The 2017 English translation lists chapters on the four listening modes, reduction to the object, time/duration, morphology and typology. Brian Kane describes acousmatic reduction as bracketing a sound's source and cause, with reduced listening directed at the sound object.

For INSECTARIUM this is a design principle, not a claim to implement Schaeffer's complete theory: presets describe audible and controllable properties, not presumed causes. Future sound voices must distinguish spectral mass, envelope, duration, internal variation, transients, grain and modulation. Synthesized insect-inspired voices must never be labelled as authentic animal recordings.

## Compatibility

- JavaScript ES modules; no runtime dependency added.
- Session schema v3 and scheduler remain unchanged.
- IndexedDB advances from v1 to v2 and adds a `presets` store without clearing existing stores.
- Existing pattern SAVE/LOAD remains separate.
- Applying instrument affects only engine/parameters/pitch of the selected track. Applying track or session requires confirmation.

## Sources

- Bibliothèque nationale de France, bibliographic record for the 1966 edition: https://catalogue.bnf.fr/ark:/12148/cb33167299b
- University of California Press, 2017 translation and table of contents: https://www.ucpress.edu/books/treatise-on-musical-objects/hardcover
- Brian Kane, *Sound Unseen*, Oxford Academic, 2014: https://academic.oup.com/book/4854/chapter-abstract/147190394
