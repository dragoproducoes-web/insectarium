# INSECTARIUM — Continuous granular layer and expanded channel-strip effects

## Intent
Add a continuously running, randomized granular texture that can sit underneath the sequencer as an independent sound layer, plus practical distortion and chorus processing on every existing channel strip. Preserve the working synthesizer and mixer.

## Current-state audit
- GRANULAR currently schedules a finite cloud only when a sequencer step fires; the voice ends after its configured decay.
- The granular tab already imports/records field audio and exposes grain size, density, pitch jitter and position spread, but has no persistent continuous playback control.
- Channel strips already exist for each track, DRUM BUS and MASTER with EQ, compressor, reverb and delay. Reverb/delay are parallel wet returns; EQ/compressor are insert stages.
- FX schema, UI module order and audio graph are centralized in src/mixer-fx.js, src/mixer-fx-ui.js and src/mixer-fx-audio.js.
- The app intentionally stops transport when document.hidden. iOS Safari may suspend audio when the tab/app is backgrounded or the device is locked; this feature means an independent background layer in the mix while the app is active, not guaranteed OS-level background playback.

## Goals
- Add START/STOP controls for a continuous granular layer using the selected track's imported or recorded source.
- Keep it running independently of sequencer PLAY/STOP and mix it through the selected track's existing channel strip, pan, level and FX.
- Schedule overlapping grains with a bounded look-ahead, randomized sample positions and pitch, and no unbounded source/node accumulation.
- Expose grain density, duration, randomization depth, harmonic coloration and layer level as live controls; changes update the running layer without restarting it.
- Add a per-channel waveshaper distortion insert with drive, tone and wet/dry mix.
- Add a per-channel stereo chorus insert with rate, depth, mix and feedback controls.
- Preserve the existing EQ, compressor, reverb, delay, master limiter, meter and reorderable FX signal chain. All new FX default bypassed / zero wet.
- Ensure every track, DRUM BUS and MASTER receives the new effect modules; retain master-only limiter.
- Persist new FX settings through existing session normalization and presets without invalidating old sessions.
- Keep the interface usable on iPhone portrait/landscape, retain all seven locales, update PWA cache and syntax checks.

## Non-goals / constraints
- Do not redesign or replace the synthesizer, sequencer, track model, sound banks, drum systems, Djeridung, recorder or audio unlock path.
- No new npm dependency.
- Do not promise playback while iOS Safari is backgrounded or the device is locked; browser/OS suspension remains authoritative.
- Keep existing reverb and delay controls; do not create duplicate FX panels.
- Default new processing must be transparent to old sessions.

## Approaches considered
1. Main-thread look-ahead grain scheduler: schedule grains 100–150 ms ahead from a short timer, using Web Audio nodes for each grain and explicit cleanup. Chosen: reuses current Web Audio graph, works without requiring another AudioWorklet processor, and fits existing source-buffer ownership. Risk: heavy UI-thread stalls can create gaps; bounded scheduling and moderate maximum density mitigate it.
2. Dedicated AudioWorklet granular processor: most deterministic continuous scheduling and lower JS churn, but requires worklet buffer transfer, processor lifecycle, Safari fallback, and more complex automated mocks. Not chosen for this incremental release.
3. Loop the source buffer with modulation: low overhead but not true granular synthesis; it cannot independently randomize overlapping grain windows. Rejected.

## Engineering decisions
- Continuous grain layer is explicitly started/stopped by the user, independent of sequencer transport; it is not automatically enabled on load.
- Scheduler uses a 25 ms timer and a 120 ms look-ahead; density is clamped to a safe 1–80 grains/second and each grain has an attack/release window.
- The layer uses the selected track's channel bus; its own level control is multiplied by track level, while track mute disables it. Changing selected track does not silently move an already-running layer.
- New granular controls: density, grain duration, randomization, pitch jitter, spectral/harmonic drive and layer level.
- Distortion uses WaveShaperNode with 2x/4x oversampling and smoothed dry/wet/drive controls.
- Chorus uses two modulated delay lines with opposing LFO phase and stereo panning; feedback is clamped below unity.
- FX chain order defaults to EQ → distortion → compressor → chorus → reverb → delay. Existing custom order is normalized by adding missing stages without discarding known stages.
- New FX settings are disabled with zero wet mix by default.

## Verification
- Add tests for granular scheduler lifecycle, parameter updates, randomization bounds, cleanup and independence from transport.
- Add FX schema, graph-routing, bypass transparency, live-update and reorder tests for distortion and chorus.
- Add UI, seven-language translation, PWA cache and syntax-check coverage.
- Run the full Node test suite and syntax check via GitHub Actions; inspect PR checks and Pages deployment before reporting completion.
