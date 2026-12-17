# INSECTARIUM 2.5 — Bioacoustic Object Lab

## Intent
Add ten original, playable sound objects inspired by documented insect sound-production mechanisms. The goal is a compositional instrument, not a species-call simulator or biodiversity classifier.

## Goals
- Ten perceptually and algorithmically distinct objects, each with its own parameter schema and DSP path.
- Pure deterministic offline renderer; no AudioContext, DOM, timer, network or external sample dependency in the DSP module.
- Dedicated BIOACOUSTIC OBJECT LAB with object selection, parameter editing, isolated preview and WAV audition export.
- Document the biological mechanism, the audible abstraction, and the boundary between evidence and artistic invention.
- Keep all existing drum, LIVE randomizer, track, transport, scheduler, swing and session behavior intact.

## Non-goals / anti-goals
- Do not claim species-level or field-recording authenticity.
- Do not use Suno song-generation output as a sample or claim it is bioacoustic source material.
- Do not add external samples, ML inference, new runtime dependencies, or scheduler integration.
- Do not redesign the app or replace the existing Drum Piece Lab.

## Approaches considered
1. Ten unrelated bespoke renderers: maximum variation, but duplicated envelopes/noise/validation and harder maintenance.
2. One generic oscillator/noise engine with ten preset curves: simple, but risks ten superficial variations of the same sound.
3. **Chosen: shared deterministic DSP primitives plus ten mechanism-specific excitation/render paths.** This preserves code reuse while ensuring each object has distinct excitation physics (friction pulses, buckling clicks, wingbeat modulation, chorus, substrate impacts, snap-through, tremulation, air jet, mandibular friction and wing crepitation).

## UX
A compact dedicated panel below DRUM KIT SEQUENCER. One object selector, a short mechanism description, a small set of object-specific controls, Preview/Stop and Export WAV. Avoid exposing a wall of generic controls. Show the object name and a concise mechanism note; parameter labels are authored for musical use.

## DSP contract
- `renderBioacousticObject(id, options)` returns mono `Float32Array`.
- Deterministic integer seed; finite validated inputs; sample rate 8–192 kHz; duration 0.08–4 seconds; output ceiling 0.88.
- Shared helpers for PRNG, envelopes, resonant modes, filtering and safe clipping; distinct renderer per mechanism.
- Every exposed parameter must measurably affect the signal. Distinct factory defaults must yield distinct fingerprints.
- No species identity claims. The names identify mechanisms or sound-object metaphors.

## Objects
1. Cricket Rail — file/scraper stridulation: friction-noise excitation in pulse trains, resonant body.
2. Katydid Lattice — stridulation with dense pulse packets and resonant carrier.
3. Cicada Tymbal — membrane buckling clicks and resonant decay.
4. Wingbeat Drone — periodic aerodynamic wingbeat modulation with harmonic body tone.
5. Swarm Chorus — detuned independent wingbeat oscillators with slow density variation.
6. Substrate Drummer — discrete impacts exciting damped substrate modes.
7. Click-Snap — snap-through impulse and inharmonic body resonances.
8. Tremor Piping — low-frequency body vibration with tremulation envelope.
9. Air-Jet Whistle — turbulent airflow/noise exciting a narrow resonant cavity.
10. Wing Crepitation — irregular clustered broadband wing snaps with short resonant tails.

## Research basis and limits
Mechanism categories follow Low et al. (2021), the 2020 standardisation of insect bioacoustic terminology, and the 2025 tropical insect acoustic-monitoring review. Kyalo et al. (2025) is used as a review of machine-learning synthesis literature, not as a justification for ML in this implementation. The DSP is an original, hand-designed procedural abstraction; it is not trained on species datasets and cannot be used for taxonomic identification.

## Compatibility
No schema/session migration is required: objects are a separate audition instrument, not yet sequencer voices. Add the module to the PWA shell and syntax checks. Keep the previous 2.4 source tree intact except for additive UI/import/cache/docs changes.
