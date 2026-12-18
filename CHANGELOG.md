# Changelog

## 3.1.1 — correção de áudio iOS e cabeçalho mobile

- Solicita `AudioContext.resume()` imediatamente após criar o contexto, antes de qualquer espera assíncrona por AudioWorklet, respeitando a janela de ativação do Safari no iPhone.
- Mantém o cabeçalho mobile compacto: botão `?` e seletor de idioma ficam acessíveis sem exibir texto explicativo na tela principal.
- Painel de ajuda permanece oculto até o usuário ativá-lo.
- Cache offline atualizado para `insectarium-iphone-v12`, evitando reutilização dos módulos anteriores.

# Stage 3.0 — Unified Sound Sources & Sequencer (2026-12-17)

- Added normalized per-track sources: synth, drum voice or procedural bioacoustic object. Legacy sessions remain synth by default and retain granular source references.
- Routed drum and bioacoustic events through the existing audio-clock scheduler and each track's FX input. Kept the dedicated ten-slot Drum Kit Sequencer and its choke groups.
- Added Assign to Track actions in Drum Piece Lab and Bioacoustic Object Lab; loaded bank track patches now preserve pattern, mute, gain, pitch, granular reference and FX.
- Replaced the bank dropdown with prominent, keyboard-accessible BioPunkPrei (purple/green) and Dragon Fly (blue/pink) tabs. Both banks can coexist in one arrangement.
- Fixed first-audition FX-strip initialization for sessions restored before the first AudioContext gesture; validated AudioNode destinations and cleanup.
- Bumped PWA cache to v10; added `src/bioacoustic-audio.js`.
- Academic review narrowed bioacoustic claims and cultural labels. Suno's two existing drum references were not accepted as verified 7/8 material; the connected Free plan does not expose Sounds.
- Local verification: 210/210 Node tests, syntax check, 5/5 Pages-preparation tests. Offline audition renders: 18 drum voices, 10 bioacoustic objects, 17 bank patches.
- Release: PR #13 merged as `2642f44c72e2e54c3e41eed98f7e04660c386283`; push build run `50183809107` passed and Pages deployment run `50183807163` succeeded. Human listening and physical Windows/iPhone/Safari tests remain open.

# Release integration — 2026-12-17

- Sincronizado o source tree completo das etapas 2.4, 2.5, 2.6 e 2.7 no repositório GitHub.
- Commit integrado/publicado: `5abfda333966b42d83371e7a740d9a2f709b7a04`.
- GitHub Actions `Publish INSECTARIUM`, execução 67: jobs `build` e `deploy` concluídos com sucesso.
- O job de build executou a preparação do Pages, extração/patch do aplicativo, suíte de testes e verificações de sintaxe.
- URL: https://dragoproducoes-web.github.io/insectarium/.
- Ainda pendentes: teste auditivo humano e teste físico/visual em Windows, iPhone e Safari iOS.

## 2026-12-17 — Local package: Drum DSP core v1

- Added ten deterministic offline drum/percussion voices: kick, snare, closed/open hat, low/high tom, clap, rim, shaker and inharmonic metal percussion.
- Added per-voice parameter ranges, strict finite input validation, deterministic seeded noise/bursts, pitch sweeps, resonant/noise layers, burst controls and a fixed output headroom ceiling.
- Added 18 factory descriptors: 3 kicks, 3 snares, 3 closed hats, 3 open hats and 6 auxiliary percussion presets.
- Added `createDrumPiecePreset` adapter to existing preset schema v1. The sequencer, Web Audio scheduler, swing and runtime choke integration remain untouched.
- Added `npm run render:drums` for 18 individual audition WAVs, a sequential audition WAV and a reproducibility manifest.
- Automated verification: 67/67 tests pass; `npm run check` passes.
- Browser automation and physical Windows/iPhone audio testing not performed. GitHub Pages not deployed by this local DSP package.

# Changelog — INSECTARIUM

## 2026-12-17 — Local package: Versioned Preset Library

- Added preset schema v1 for instrument, drum-piece, kit, track and session.
- Added validation for engines, parameter ranges, payload safety, schema versions and duplicate IDs.
- Added migration from schema v0 and legacy raw session JSON.
- Added JSON import/export, duplicate, explicit overwrite and apply behavior.
- Added IndexedDB v2 `presets` object store and memory fallback with copy isolation.
- Added responsive Preset Library UI independent of existing pattern SAVE/LOAD.
- Automated verification: 44/44 tests pass; `npm run check` passes.
- Browser automation / physical Windows / iPhone audio testing not completed in this environment.

## 2026-12-16 — Randomizer LIVE and Generative Music Engine

- Added per-control and whole-track live randomization with selectable intervals.
- Added independent tonal/atonal pitch organization and extended meter support.


## 2026-12-17 — Local package: Drum Piece Lab / Etapa 2.3

- Added a dedicated editor/browser for all ten synthesized drum voices, grouped into kick, snare, hats, toms and auxiliary families.
- Added parameter controls generated from the DSP's actual per-voice ranges; controls write to isolated editor state and do not mutate the sequencer session.
- Added a dedicated Web Audio preview context, audio-clock start, explicit stop/cancel and node cleanup.
- Added A/B snapshots, reset-to-DSP-defaults, and versioned drum-piece save/apply-to-editor/duplicate/import/export.
- Added responsive desktop/mobile-landscape layout and updated the PWA shell cache to v2 with both drum modules.
- TDD RED/GREEN: 10 editor tests and 2 app-shell cache tests; full suite 86/86; `npm run check` passes.
- Chromium headless timed out before DOM rendering; no physical Windows/iPhone test and no GitHub Pages deployment.


## 2026-12-17 — Local package: Drum Kit / Etapa 2.4

- Added a validated ten-piece kit model with per-piece DSP parameters, step patterns, level, pan and choke-group configuration.
- Added legacy-session migration and versioned `kit` preset import/export.
- Added a dedicated ten-row drum matrix that follows the active meter and connects the Drum Piece Lab to each fixed voice slot.
- Added pre-rendered AudioBuffer caching and exact audio-clock scheduling through the existing sequencer step time.
- Added real choke-group behavior: prior sources ramp down over 8 ms and stop after the transition; STOP clears drum sources.
- Preserved the existing scheduler lookahead, 20 ms poll, swing calculation, tonal tracks and LIVE randomizer.
- Updated PWA shell to v3 with the kit and drum-audio modules.
- Added factory kit templates BioPulse 4/4, Ritual 7/8 and Industrial Pulse 4/4.
- Automated verification: 120/120 tests pass; syntax check and diff check pass. Browser rendering and physical device tests remain pending.
- Suno v6-mini produced two hand-percussion references that did not match the hi-hat brief; neither was included in the product.


## 2026-12-17 — Local package: Bioacoustic Object Lab / Etapa 2.5

- Added ten original procedural objects inspired by documented insect sound-production mechanisms: stridulation, tymbalation, flight tones, percussion, snap-through clicks, tremulation, forced air and wing crepitation.
- Added mechanism-specific excitation paths over shared deterministic DSP primitives; eight controls per object, 8–192 kHz rendering, 80 ms–4 s duration, seeded output and 0.88 peak ceiling.
- Added a dedicated responsive BIOACOUSTIC OBJECT LAB with object selection, mechanism descriptions, parameter controls, isolated preview/stop and WAV export.
- Added `BioacousticPreview` with cancellation while AudioContext resume is pending, superseding-preview protection and graph cleanup on source-start failure.
- Added offline audition renderer and manifest with peak, RMS and zero-crossing metrics for all ten objects.
- Updated PWA cache to v4. Existing drum DSP, kit scheduler, LIVE randomizer, transport and session schema remain separate and unchanged.
- Scientific boundary: original synthesis abstractions, not authenticated insect recordings, species-call simulations or taxonomic classifiers.


## 2026-12-17 — Local package: BioPunkPrei / Dragon Fly Sound Banks / Etapa 2.6

- Added two immutable authorial banks with 17 curated patches: 9 BioPunkPrei and 8 Dragon Fly.
- Added track, drum-kit and bioacoustic-object patch payloads using existing engines and versioned preset schema; added the additive `bioacoustic` preset kind.
- Added four bounded performance macros per patch. Neutral value 0.5 exactly reproduces the factory payload; each change starts from the immutable base, validates the resulting preset and cannot accumulate drift.
- Added the SOUND BANKS browser, explicit LOAD PATCH action, patch-specific target routing and responsive bank identities. Seven Cell applies its 7/8 meter only when loaded.
- Added local bioacoustic preset save/apply/import/export support without changing existing schema version or old preset envelopes.
- Added deterministic offline audition rendering for all 17 patches, two bank auditions, one complete audition and a manifest with parameters, macros, peak, RMS and zero-crossing metrics. Offline track renders are references, not bit-identical Web Audio renders.
- Added research documentation spanning insect sound mechanisms, vibrational signaling, tropical bioacoustic monitoring, soundscape ecology, cultural entomology, colonial natural history, biblical and Egyptian symbolism, Japanese dragonfly mythology and explicitly modern astrological metaphors.
- Suno Sounds was unavailable on the connected Free account; no music credits were spent and no generated audio was misrepresented as a field recording.
- Automated verification: final suite 156/156; `npm run check` and `git diff --check` pass. Browser/device smoke and GitHub/Pages sync remain separate gates.

## 2026-12-17 — Local package: Channel Strips / Master FX / Etapa 2.7

- Added independent FX state to every synth track, a dedicated drum bus and a master strip; session schema v4 migrates v1–v3 to flat/bypassed defaults.
- Added seven-stage EQ (HPF, shelves, three parametric bands, LPF), compressor, procedural convolution reverb and tempo/free delay with bounded feedback.
- Added linked-stereo look-ahead limiter in AudioWorklet, explicit DynamicsCompressor safety fallback, stereo sample-peak/RMS meter, peak hold and overload indicator.
- Added responsive CHANNEL STRIPS panel with per-channel selection, bypass controls, log-frequency sliders, unit readouts, gain-reduction display, tempo-synced delay divisions and limiter-mode disclosure.
- Routed synth tracks and all ten drum voices through independent strips to master; recording captures the post-master output path.
- Added lifecycle cleanup and regression tests for malformed values, graph disposal, duplicate/delete track behavior, limiter worklet fallback, and dry/wet routing.
- Updated PWA cache to v7 and syntax verification for all new modules.
- Research and limitations documented in `docs/INSECTARIUM_MIXER_FX_2_7.md`.
- Browser headless smoke timed out in this environment; no physical Windows/iPhone test and no Pages deployment.


## 2026-12-17 — Stage 2.8: Microphone Capture → Granular (branch)

- Added direct microphone input capture through getUserMedia, independent of the master recorder and sequencer transport.
- Added AudioWorklet PCM chunk capture with ScriptProcessor fallback, explicit stop/flush, stream-track cleanup, stereo buffer reconstruction and WAV PCM 24-bit output.
- Disabled browser echo cancellation, noise suppression and automatic gain control for field recording fidelity.
- Added review/confirmation UI: save take only, save and load as granular source, or discard.
- Added local library action to load saved recordings into the selected granular track.
- Added tests for capture constraints and mono/stereo chunk assembly. CI, browser/device validation and production deployment pending.


## 2026-12-17 — Stage 2.9: Documented Rhythm Studies (branch)

- Added five documented study entries: Ewe Agbadza bell timeline, Cuban son clave 3–2 and 2–3, Brazilian partido-alto fixed-point analytical reduction, and North Indian tīntāl.
- Added contextual notes, listening guides, explicit transcription/adaptation limits and academic/primary source links.
- Added visual step-grid study browser and confirmed load into the drum kit, preserving BPM, synthesis tracks, drum timbres, levels and pan while replacing drum patterns and adapting the technical cycle grid.
- Added immutable catalog validation, rhythm adapter, unit tests and PWA cache v9.
- GitHub Actions run 92 passed: 195/195 Node tests, 5/5 Pages preparation tests, syntax check and Pages artifact upload; deploy was skipped for pull_request. PR #12 was then merged, and main Pages deployment run 50173093714 succeeded. Synthetic drum voices are explicitly not represented as authentic traditional instruments. Human auditory and physical device tests remain pending.

# Stage 3.1 — Manual, Quick Help and Interface Languages (2026-12-17)

- Added a visual beginner manual in `manual.html`, with SVG diagrams, first-session exercise and glossary; printable companion PDF is distributed separately.
- Added a global Logic-style Quick Help mode (`?`): hover/focus/tap shows contextual explanation; while active, pointer, click and editing keys are intercepted so the inspected control does not run. Tab navigation and Escape remain available.
- Added Portuguese, English, Spanish, Simplified Chinese, Japanese, French and Italian interface options; stored locally and initialized from the browser language when supported.
- Added translations for primary interface labels, help descriptions, accessibility labels and dynamic-control fallback descriptions. Nested icons and counters are retained when labels update.
- No audio engine, scheduler, session schema, synthesis algorithms, presets or mixer routing were changed.
- PWA cache bumped to v11 and new help/manual assets precached.
- Local verification: 234/234 Node tests, syntax check and 5/5 Python Pages tests passed. Manual PDF rendered to 7 A4 pages and visually inspected.
- Browser visual smoke in the build container was unavailable (Chromium headless could not initialize its renderer/DBus); real Windows and iPhone/Safari testing remains required.
