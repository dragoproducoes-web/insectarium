# INSECTARIUM — Bioacoustic Object Lab / Etapa 2.5

## Scope and scientific boundary

This instrument synthesizes original sound objects inspired by mechanisms reported in insect bioacoustics. It does **not** reproduce authenticated field recordings, identify species, or claim taxonomic fidelity. Mechanism names describe the physical/acoustic idea being abstracted; they are not claims that a given species produces this exact waveform. Low, Naranjo & Yack (2021) specifically review defensive sounds, not all insect sound production; Baker & Chesmore (2020) is used for terminology, while Virant-Doberlet et al. (2023) supports discussion of substrate-borne vibrational communication. Wingbeat Drone is an artistic abstraction of periodic motion and airflow, not a dragonfly call. Dragon Fly is an authorial bank name, not a biological taxon label.

This instrument synthesizes original sound objects inspired by mechanisms reported in insect bioacoustics. It does **not** reproduce authenticated field recordings, identify species, or claim taxonomic fidelity. Mechanism names describe the physical/acoustic idea being abstracted; they are not a claim that a given species produces this exact waveform.

The biological categories are grounded in Low, Naranjo & Yack (2021) and Baker & Chesmore (2020): stridulation, percussion, tymbalation, tremulation, forced air, flight noise and related click/crepitation mechanisms. Riede & Balakrishnan (2025) support the inclusion of wingbeat/flight tones and emphasize the diversity of insect acoustic signatures. The synthesis review by Kyalo et al. (2025) is relevant to the wider research landscape, but this implementation deliberately uses hand-designed procedural DSP rather than a machine-learning model or species dataset.

## Ten objects

| Object | Mechanism basis | Audible construction |
|---|---|---|
| Cricket Rail | Stridulation: file/scraper friction | Friction-noise strokes, pulse gate and resonant carrier |
| Katydid Lattice | Stridulation: dense chirp packets | Nested pulse trains, pitched carrier and micro-timing variation |
| Cicada Tymbal | Tymbalation: buckling membrane | Repeated broadband clicks with resonant decay |
| Wingbeat Drone | Flight tone / wingbeat | Periodic amplitude modulation, harmonic body tone and turbulence |
| Swarm Chorus | Overlapping flight tones | Three detuned oscillators, phase drift and collective density |
| Substrate Drummer | Percussion through a surface | Repeated impacts exciting damped resonant modes |
| Click-Snap | Snap-through / click mechanism | Broadband impulse and short inharmonic body modes |
| Tremor Piping | Tremulation / body vibration | Low-rate modulation coupled to a resonant carrier |
| Air-Jet Whistle | Forced air through an orifice/cavity | Turbulent noise, narrow resonant whistle and flutter |
| Wing Crepitation | Wing snapping / crepitation | Irregular clusters of broadband snaps and short resonant tails |

Cricket Rail and Katydid Lattice are two compositional interpretations of stridulation, not claims of two taxonomically specific calls. Wingbeat Drone and Swarm Chorus are complementary single-source and collective abstractions.

## Controls

All objects expose eight normalized controls, but the same control has a different musical consequence depending on the selected mechanism:

- **Frequency:** resonant/carrier center.
- **Rate:** pulse, wingbeat, click or modulation rate.
- **Density:** event density, pulse width or modal population.
- **Decay:** global tail and resonant persistence.
- **Resonance:** strength of body, substrate or cavity response.
- **Roughness:** friction, turbulence or timing irregularity.
- **Modulation:** movement depth or temporal instability.
- **Brightness:** spectral tilt and upper partial energy.

Duration is independently adjustable from 80 ms to 4 s. Render output is deterministic by seed, mono Float32Array, sample rates 8–192 kHz and peak-limited to 0.88. The UI preview uses a dedicated AudioContext and never enters the sequencer scheduler or recording transport. Export is WAV 24-bit stereo (dual-mono) at 44.1 kHz.

## Reproducible audition

Run:

```bash
npm run render:bioacoustics
```

The script writes ten individual WAVs, one sequential audition WAV and a JSON manifest with parameter values, duration, peak, RMS and zero-crossing rate. It is an offline development tool and is not loaded by the application at runtime.

## References

1. Low, M. L., Naranjo, M., & Yack, J. E. (2021). “Survival Sounds in Insects: Diversity, Function, and Evolution.” *Frontiers in Ecology and Evolution*, 9. https://doi.org/10.3389/fevo.2021.641740
2. Baker, E., & Chesmore, D. (2020). “Standardisation of bioacoustic terminology for insects.” *Biodiversity Data Journal*, 8, e54222. https://doi.org/10.3897/BDJ.8.e54222
3. Riede, K., & Balakrishnan, R. (2025). “Acoustic monitoring for tropical insect conservation.” *Philosophical Transactions of the Royal Society B*, 380(1928), 20240046. https://doi.org/10.1098/rstb.2024.0046
4. Kyalo, H., Tonnang, H., Egonyu, J., Olukuru, J., Tanga, C., et al. (2025). “Automatic synthesis of insects bioacoustics using machine learning: a systematic review.” *International Journal of Tropical Insect Science*, 45, 101–120. https://doi.org/10.1007/s42690-024-01406-2

## Limits and next work

The renderer is a creative synthesis model, not a biomechanical simulation. It omits species-specific anatomy, measured resonator geometries, temperature-dependent call variation, propagation, directional radiation, ultrasound beyond the configured sample-rate band, and substrate coupling as a spatial medium. Those are possible research directions, not properties claimed by this release.
