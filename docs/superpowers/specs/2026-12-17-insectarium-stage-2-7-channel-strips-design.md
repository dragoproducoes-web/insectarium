# Insectarium 2.7 — Channel Strips and Master Bus Design

## Intent
Build an intuitive DAW-style mixer layer for the Insectarium synthesizer: EQ, compressor, reverb, delay, limiter and peak metering. Processing must work on each synth track, the drum bus, and the master bus, with independent saved settings. Preserve the existing sequencer clock, synthesis engines, drum scheduler, bioacoustic renderers and sound-bank behavior.

## Goals
- Add a six-module channel strip with bypass per module and bounded, normalized parameters.
- Expose independent strips for every synth track, the combined drum bus, and the master bus.
- Provide a clear selected-channel UI, master selection, per-module controls, meters, and safe defaults.
- Persist and migrate FX state without losing legacy sessions or presets.
- Provide a linked-stereo look-ahead master limiter using AudioWorklet where supported, with a clearly documented DynamicsCompressor fallback where AudioWorklet is unavailable.
- Provide stereo peak/RMS display with peak hold and clipping indication; do not label sample peak as standards-compliant true peak.
- Keep dry signal intact when wet effects are bypassed or at 0% mix.

## Non-goals
- Rewriting oscillator, granular, bioacoustic, drum synthesis or sequencer algorithms.
- Claiming native Logic Pro AU compatibility; this is a Web Audio implementation inspired by native channel-strip workflows.
- Claiming a standards-certified true-peak meter or loudness meter in this stage.
- External samples, paid libraries, or Suno-generated audio. Suno Sounds is not available in the connected Free account; no credits will be spent.
- Sidechain routing, automation lanes, plugin hosting, IR browser, or third-party plugin formats.

## Approaches considered
1. **Directly insert nodes into the existing master output.** Lowest implementation cost, but cannot isolate tracks, drum bus, and master processing independently. Rejected.
2. **Create one reusable strip graph per channel, with parallel wet sends and a separate master graph.** Preserves the existing synthesis and scheduler while allowing independent controls and predictable signal flow. Selected.
3. **Move all synthesis into a new custom AudioWorklet mixer.** Offers maximum DSP control, but is a high-risk engine rewrite that would endanger working synthesis and scheduler behavior. Rejected for 2.7.

## Signal flow
- Synth voice → track strip input → EQ → compressor → dry path + parallel reverb/delay sends → track output → master strip input.
- Drum voice → drum bus strip input → same strip architecture → master strip input.
- Master input → EQ → compressor → parallel reverb/delay sends → linked-stereo look-ahead limiter (optional) → master gain → peak analyser → recording/output.
- Reverb and delay are parallel wet returns, not forced serial inserts. Dry signal remains present; wet return level is independently adjustable.

## Plugin behavior and defaults
- EQ: high-pass, low shelf, three parametric bell bands, high shelf and low-pass. Frequency controls are logarithmic; gain and Q have bounded ranges. Flat and bypassed by default.
- Compressor: threshold, ratio, attack, release, knee and makeup gain; bypassed by default. Use Web Audio DynamicsCompressorNode and expose its actual reduction value.
- Reverb: generated deterministic stereo impulse response, decay (0.1–6 s), pre-delay, tone/damping and wet return level; bypassed with wet return level 0 by default. No remote assets.
- Delay: tempo-synced or free-time stereo delay, feedback, tone and wet return level; feedback bounded below unity; bypassed with wet return level 0 by default.
- Limiter: master only by default, optional on strips only if implemented safely; linked stereo peak detector, look-ahead buffer, ceiling and release. Default bypassed, ceiling -1 dBFS. Fallback compressor is explicitly identified as a safety compressor, not a brickwall limiter.
- Peak meter: stereo sample peak and RMS, peak hold, overload indicator and reset. Label dBFS and disclose sample-peak semantics.

## UX
- A compact MIXER / CHANNEL STRIP panel with a channel selector for each synth track, DRUM BUS and MASTER.
- Six clear module cards, each with enable/bypass and only the controls relevant to that processor.
- EQ curve display with draggable band points is optional only if it does not jeopardize core operation; numeric controls remain available.
- Master meter remains visible and readable at desktop and narrow/mobile widths.
- No automatic loudness gain, hidden normalization, or surprising changes to sound when opening the panel.

## Persistence and compatibility
- Bump session schema to version 4 with additive `fx` on tracks plus `drumFx` and `masterFx` on sessions.
- Legacy sessions and existing preset payloads migrate to flat, bypassed strips without losing patterns, kits, source references or instrument parameters.
- FX presets are normalized and deep-cloned; invalid types, non-finite values and unsafe values are rejected or clamped according to field semantics.
- Keep old presets valid and ensure track duplication copies FX settings independently.

## Engineering constraints
- No new runtime dependencies.
- All AudioParam changes use safe, smoothed automation; validate before touching the graph.
- Rebuild strip graphs only when necessary; dispose disconnected nodes and stale channel strips.
- Handle context suspension, unsupported AudioWorklet, failed module load, track deletion/duplication, imported sessions, and repeated play/stop without leaking nodes.
- Preserve `#scheduleAhead`, `#scheduleStep`, timing constants and drum choke scheduling.
- Cache version must be incremented for PWA assets.

## Research basis
- Robert Bristow-Johnson, *Audio EQ Cookbook*: stable biquad filter design and logarithmic frequency behavior.
- W3C Web Audio API 1.1: BiquadFilterNode, DynamicsCompressorNode, DelayNode, ConvolverNode and AudioParam processing contracts.
- ITU-R BS.1770-5 (2023): true-peak measurement requires oversampling/interpolation; this stage's ordinary peak meter and sample-peak limiter must not be mislabeled true peak.
- AES Loudness Project and AES-R7-2018: inter-sample peaks can exceed sample peaks; peak metering and loudness are distinct.
- Giannoulis, Massberg & Reiss (2012), JAES: compressor topologies, attack/release, knee and gain computer; this implementation uses the browser's specified DynamicsCompressorNode rather than claiming the paper's custom feed-forward algorithm.
- Coggin & Pirkle (2016), AES 141; Moffat & Sandler (2019), AES 147: convolution/FDN and reverberation parameterization research informing the procedural IR choice.
- MDN AudioWorklet: custom real-time processing belongs off the main UI thread.
- MDN ConvolverNode/DelayNode: convolution reverb and delay-line behavior.

## Acceptance criteria
- All six modules are represented in the mixer architecture; EQ/compressor/reverb/delay available independently on each synth track, drum bus and master; master limiter and peak meter functional.
- Flat/bypassed settings are audibly neutral within floating-point tolerance.
- Reverb/delay at 0 wet do not alter the dry path.
- No feedback instability, NaN/Infinity parameters, gain explosion or node leaks across repeated lifecycle changes.
- Session v1–v3 migrations preserve all existing data and add safe FX defaults; v4 round-trip is lossless.
- Existing 156 tests remain green; new DSP/model/audio-graph/UI tests pass.
- `npm run check`, renderer regressions, and `git diff --check` pass.
- Browser/device smoke is reported honestly; no unsupported claim of physical iPhone/Windows validation.
