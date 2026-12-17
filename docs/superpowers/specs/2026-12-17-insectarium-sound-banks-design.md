# INSECTARIUM 2.6 — BioPunkPrei / Dragon Fly Sound Banks

## Intent
Create two original, playable and editable factory sound banks that give the INSECTARIUM a recognizable authorial identity while reusing the engines already in the project. BioPunkPrei is the kinetic/organic/abrasive pole; Dragon Fly is the aerial/resonant/suspended pole. The banks should be instruments for composition, not a museum of literal animal imitations.

## Why
The existing project has seven synthesis engines, a deterministic drum DSP, ten procedural bioacoustic objects, a kit sequencer, and a versioned local preset library. The missing piece is a curated instrument language: related patches, useful variations, meaningful performance macros, and a reliable way to recall/apply them without damaging a session.

## Goals
- Two named factory banks: `biopunkprei` and `dragon-fly`.
- At least eight curated patches per bank, spanning track patches, drum kits, and bioacoustic-object patches.
- Each patch uses an existing versioned preset payload (`track`, `kit`, or additive `bioacoustic` kind); no new audio engine or scheduler path.
- Four performance macros per patch. Macro mappings are explicit, bounded, deterministic, and reversible from the patch's immutable base payload.
- Factory patch application is transactional: applying a track/kit/object patch changes only its intended target; existing local presets and session data remain untouched unless the user explicitly applies a patch. The 7/8 kit carries explicit meter metadata and changes the session meter only when that patch is loaded.
- The bank UI exposes bank identity, patch type, description, macro controls and an explicit LOAD action.
- Offline render scripts create a per-patch audition pack and machine-readable manifest with source parameters and audio metrics.
- Document historical/scientific grounding, artistic interpretation, limitations, attribution, and cultural context.

## Non-goals / anti-goals
- No claim that procedural patches are recordings or taxonomic models of species.
- No invented vocalization attributed to praying mantises or any animal without evidence.
- No new dependencies, ML, network access, or runtime sample downloads.
- No modification to the existing scheduler, swing, LIVE randomizer, transport, session timing, or existing drum/bioacoustic DSP algorithms.
- No global visual redesign; the new panel follows current dark green interface and adds only restrained bank-specific accents.
- No astrology presented as empirical causation. Astrological material, if referenced, is a modern symbolic/artistic association only.
- No universal theology of insects: scriptural and religious meanings are historically situated, sometimes contradictory.

## Approaches considered
1. **Two giant session presets:** fast to load, but destructive and opaque; mixes instrument identity with a full arrangement and risks replacing user work.
2. **Independent patch files with no bank layer:** safe but fails to create coherent, discoverable authorial banks or shared macro vocabulary.
3. **Chosen — curated bank catalog over existing versioned preset types:** each patch remains a normal editable `track`, `kit`, or `bioacoustic` preset, grouped by bank metadata and loaded only into its corresponding editor/target. This preserves existing architecture and avoids a new engine.

## Bank identities
### BioPunkPrei
- Palette/identity: deep violet + acid green; kinetic, dense, tactile, rough, rhythmic.
- Sound vocabulary: chitin-like resonances, stridulatory friction, impact, snap-through, swarm density, low substrate pulses, distorted/FM/NOISE/PULSE textures.
- Social reading: collective behavior, distributed coordination, swarm intelligence, cooperation and competition; not a claim that an insect colony is a human society in miniature.
- Symbolic frame: metamorphosis, decomposition/recomposition, the small as a complex world. These are authorial metaphors, not zoological descriptions.

### Dragon Fly
- Palette/identity: deep blue + restrained rose; aerial, clear, suspended, fluid, spatial.
- Sound vocabulary: long harmonic envelopes, inharmonic glass-like partials, slow beats, wingbeat modulation, narrow resonances, droplets, sparse pointillism and granular air.
- Historical frame: Japanese sources associate dragonflies with victory and agility, but modern popular claims about a single timeless Japanese meaning are too broad. Use the association as one documented thread, not universal symbolism.
- Symbolic frame: transition, orientation, reflection and the threshold between water and air. These are artistic metaphors.

## Historical / theological / astrological / sociological framing
- Insects have long been interpreted through contradictory cultural lenses: labor and wisdom (the ant in Proverbs 6:6–9), plague and destruction (Exodus and other biblical passages), sacred renewal (the Egyptian scarab), and metamorphosis or deification in broader cultural entomology. The project must preserve those contradictions rather than flatten them into one spiritual meaning.
- A 2025 study of Dutch colonial Brazil's natural-history culture shows how classical and biblical texts shaped European descriptions of Brazilian organisms, while observations and local knowledge also entered the record. Its historical framing is relevant because scientific description and symbolic projection were often entangled; it is not permission to appropriate Indigenous meanings without attribution.
- Hoshina's 2022 review of Kojiki, Nihonshoki and Fudoki finds insects appear relatively rarely in the texts, with only two positive cases; the dragonfly's positive association with victory is one strand, not proof that all Japanese insect affinity derives from myth.
- There is no historically established zodiacal sign of the dragonfly in classical Western astrology. Any planetary/elemental mapping in these banks is explicitly contemporary compositional symbolism, not an inherited astrological doctrine.
- Sociologically, insect metaphors can illuminate cooperation, hierarchy, labor, ecological interdependence and fear, but they can also naturalize human social orders. The bank copy should avoid treating insect castes as moral templates for human society.

## Macro contract
Each patch exposes four normalized 0..1 macros with a neutral default of 0.5. Macro mappings specify one or more numeric target paths and min/center/max values. Applying a macro always starts from the immutable factory payload, so repeated movement cannot accumulate drift. Paths are allow-listed data paths; unknown paths, malformed mappings, NaN and Infinity are rejected. For a macro without a mapping on a given patch, the control is disabled rather than pretending to do something.

## Compatibility / architecture
- Add `bioacoustic` as an additive preset kind under the existing schema version; old preset envelopes remain valid and unchanged.
- Factory catalog is immutable source data; user edits are copies and are never written back to factory definitions.
- Track patches normalize through `createPreset` and existing `normalizeTrack`; kits through `createDrumKitPreset`/`normalizeDrumKit`; bioacoustic patches through the existing bioacoustic parameter schema.
- Bank browser applies to selected track, current kit, or isolated Bioacoustic Object Lab according to patch kind.
- Factory patches are not inserted into IndexedDB automatically; explicit SAVE/duplicate/export remain the existing user-library workflow.

## Research basis and boundaries
- Low, Naranjo & Yack (2021): five broad defensive sound-production mechanisms — stridulation, percussion, tymbalation, tremulation and forced air — and the diversity of insect sound production.
- Baker & Chesmore (2020): standardized bioacoustic terminology and controlled vocabularies.
- Virant-Doberlet et al. (2023): substrate-borne vibration as multimodal communication, with environmental substrate strongly affecting transmission.
- Riede & Balakrishnan (2025): acoustic monitoring and sound production diversity across tropical insects.
- Pijanowski et al. (2011): biophony, geophony and anthrophony as a soundscape ecology framework.
- Hoshina (2022): critical review of insects in Japanese mythology.
- Cherry & Kritsky (1985): sacred scarab symbolism in ancient Egypt.
- *The theater and economy of nature* (2025): religious and classical interpretations in seventeenth-century Dutch colonial Brazil.
- Schonberg et al. (2023/2024): insect soundscapes as prompts for ecological sound art.

## Acceptance criteria
- Both banks load and show their authored descriptions and patch distinctions.
- At least 8 unique patches per bank; all patch payloads validate against existing preset schemas.
- Each macro demonstrably changes at least one mapped parameter; 0.5 reproduces the base payload exactly; invalid inputs are rejected.
- Track, kit and bioacoustic patches apply only to their intended target and do not mutate factory catalog data.
- All factory bioacoustic patches render deterministic, finite, bounded audio; all track/kit patch parameters remain in engine ranges.
- Audition renderer outputs WAV files plus a manifest with bank, patch, type, macro definitions, parameter snapshots, peak, RMS and zero-crossing/centroid metrics where applicable.
- Existing suite passes; new tests show RED→GREEN; syntax check and render scripts pass.
- No browser/device smoke or Pages deployment claim without direct verification.
