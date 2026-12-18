# Djeridung + Bioluminescent Interface Design

## Intent
Add Djeridung, an independent sustained pedal-tone generator, and make the INSECTARIUM interface more vivid and easier to distinguish visually. The existing sequencers, theory/serialism tools, track engines, drum and bioacoustic labs, mixer, recording path, and iPhone audio route must remain intact.

## User-visible behavior
- Djeridung has its own start and stop controls. It sustains independently of the pattern transport.
- The player can choose a MIDI note, waveform, fundamental/sub/fifth/octave balance, low-pass cutoff and resonance, vibrato rate/depth, pan, and output level.
- Changes to those parameters update running oscillators and filters in real time, with short parameter ramps to avoid clicks. Repeated start presses update the existing graph rather than stacking more oscillators.
- A “follow global theory” switch optionally snaps the pedal note to the currently active tonal/atonal collection. It is off by default, so a pedal can also be chromatic and independent.
- Djeridung routes through the existing master FX input and the existing iOS MediaStream output route. It is not added to a pattern track and does not rely on the transport scheduler.
- Opening the app in the background stops the pedal to avoid unattended playback.

## Interface palette
- Default: Bioluminescent Canopy — saturated, luminous cyan/teal, lime, violet and coral accents on deep blue-green surfaces, with high text contrast.
- Alternative: Neon Night — deeper violet surfaces and vivid cyan/magenta/yellow accents.
- Alternative: Forest Classic — preserves the previous green/lime/coral appearance.
- Palette preference is stored locally and restored on the next visit. This is a visual setting only; it must not mutate composition/session data.
- Avoid rapid flashing. Any decorative motion must respect prefers-reduced-motion.

## Approaches considered
1. Add the drone into the sequencer track model. Rejected: a pedal note would then depend on loop/transport state and would consume a track, contrary to its continuous independent role.
2. Put the drone directly into the large existing audio class. Rejected: it would couple a new synthesis graph to unrelated sequencer internals and increase regression risk.
3. Add a small dedicated Djeridung DSP module, exposed by InsectariumAudio and patched into the existing master FX bus. Chosen: the smallest isolated addition, reuses the established audio context/output and retains an independent lifecycle.
4. Replace the existing CSS palette outright. Rejected: removes user choice and makes contrast preference less flexible. The selected approach uses a small local palette controller and CSS variable overrides, keeping Forest Classic as an explicit option.

## Constraints and non-goals
- Do not refactor or rename existing sequencer, theory, serialism, track, drum, bioacoustic, mixer or recorder code.
- Do not change the current session schema to store Djeridung settings.
- No dependencies or remote audio assets.
- Do not claim physical iPhone playback is verified by automated tests; CI can verify routing integration and DSP parameter updates, but a real-device listening check remains necessary.
- Preserve the same GitHub Pages URL and bump the service-worker cache so installed iPhone web apps receive the new modules.
