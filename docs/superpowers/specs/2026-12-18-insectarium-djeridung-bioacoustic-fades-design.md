# INSECTARIUM — Djeridung bioacoustic expansion, fades and transport layout

## Intent
Improve the Djeridung as an expressive, continuously evolving pedal instrument; make its start and stop musically controllable; and remove the transport/file-action overlap on narrow and wide layouts.

## Goals
- Keep the existing INSECTARIUM engine, sequencer, sound banks, drum systems, recording, storage, theory, languages and palettes intact.
- Give SAVE, CLEAR, LOAD and RECORDINGS a dedicated full-width row below the transport/play controls at every breakpoint.
- Expand the existing Djeridung without replacing its oscillator engine or breaking its current settings.
- Add independently adjustable fade-in and fade-out durations from 0 to 10 seconds.
- Make fade-in ramp from silence to the configured master level and fade-out ramp from the instantaneous current output level to silence before oscillator cleanup.
- Add richer harmonic and bioacoustic controls, with live parameter updates while the pedal plays.
- Keep the audio unlock call synchronous in the original iOS/Safari user gesture.

## Djeridung design
Retain note, waveform, master level, sub-octave, fifth, octave, low-pass cutoff, resonance, vibrato rate/depth and pan. Add:
- Harmonic partials 3, 4 and 5 with independent level controls.
- Breath/noise layer with independent level and spectral filtering.
- Two resonant body/formant bands, each with frequency and resonance/Q controls, mixed through a body-level control.
- Fade-in and fade-out duration controls, each 0–10 seconds, defaulting to 1.5 s and 2.0 s.
- Existing controls and all new controls update the active graph without rebuilding or stacking oscillators.
- The default settings remain conservative and avoid sudden loudness jumps. New layer defaults are zero or low enough not to change the established default timbre unexpectedly.

## Fade behavior
- START creates/starts the graph at silence and ramps output gain to the configured master level over fadeIn.
- STOP cancels any pending output automation, determines/holds the current envelope level, ramps to silence over fadeOut, and schedules oscillator cleanup only after the fade completes.
- If STOP occurs during fade-in, the output must transition smoothly from its current level to silence without a jump.
- A zero-duration fade is supported as an intentional immediate transition.
- Repeated START while active updates settings in place; it must not create a second graph.
- Repeated STOP is idempotent and does not schedule duplicate cleanup.
- Changing fade settings while playing affects the next start/stop envelope, not an envelope already in progress.

## Transport layout
- Move the file actions to their own full-width grid row.
- Transport PLAY/STOP/REC controls occupy a separate row from file actions.
- On narrow screens, both rows wrap without horizontal overflow or overlapping neighboring controls.
- Keep the existing control order, labels, IDs, handlers and accessibility semantics.

## Internationalization and accessibility
- Add translated labels/readouts for new Djeridung controls to all currently supported locales (pt, en, es, zh, ja, fr, it).
- Preserve existing IDs and event behavior; range controls remain keyboard/touch accessible and have associated labels and outputs.

## Non-goals / anti-goals
- No redesign of the app or any other panel.
- No changes to the sequencer, sound banks, drum engine, bioacoustic object engine, recording route, presets outside what is strictly required for Djeridung settings, or global audio routing.
- No new dependency.
- Do not alter existing defaults or remove existing controls.
- Do not publish an unverified build or merge unrelated changes.

## Approaches considered
1. CSS-only transport spacing plus a simple master fade: rejected because it would not provide a genuinely separate file-action row or the requested richer Djeridung.
2. Replace the Djeridung engine with a new instrument architecture: rejected because it risks breaking the currently working pedal and its live updates.
3. Incrementally extend the current Djeridung graph and its controls, while independently restructuring the transport grid: selected because it preserves the working engine and confines changes to the relevant module, panel, styles, translations and tests.

## Constraints and implementation calls
- Existing project stack: vanilla JavaScript ES modules, Web Audio API, HTML/CSS, Node built-in test runner.
- Use the existing AudioContext and master FX input; do not create a separate audio route.
- Preserve the synchronous iOS audio-unlock gesture path in `src/djeridung-ui.js`.
- Add regression tests before production changes.
- Keep changes on a dedicated feature branch until verified.
- Do not claim browser/iPhone audio behavior has been physically tested unless it actually has been.
