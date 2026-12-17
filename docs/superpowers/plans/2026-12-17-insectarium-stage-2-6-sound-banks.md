# INSECTARIUM 2.6 Sound Banks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver two curated, editable authorial sound banks with bounded performance macros, a compact browser, and reproducible audition renders.

**Architecture:** Add an additive `bioacoustic` preset kind and a pure sound-bank catalog module over existing `track`, `kit`, and `bioacoustic` preset payloads. The UI loads patches into their existing editors/targets; macros transform immutable patch copies, never the live session incrementally.

**Tech Stack:** Vanilla ES modules, Node test runner, existing Web Audio DSP, existing preset schema and IndexedDB store.

**Spec:** `docs/superpowers/specs/2026-12-17-insectarium-sound-banks-design.md`

## Global Constraints
- Preserve all existing seven engines, drum DSP, bioacoustic DSP, scheduler, lookahead, swing, LIVE randomizer, session format and PWA behavior.
- No new runtime dependencies, external samples, ML, or network calls.
- Factory patches are immutable; user changes are copies.
- No patch is applied without explicit LOAD.
- Macro inputs are finite numbers from 0 to 1; neutral value 0.5 reproduces base data.
- Bioacoustic objects remain procedural abstractions, not species recordings or classifier outputs.

## Review Focus
- Malformed macro paths / prototype pollution: reject unknown paths and never traverse inherited properties.
- Missing macro mappings: disable the UI control and do not silently change anything.
- Patch kind mismatch: never apply a kit to a track or a bioacoustic patch to a session. Seven Cell applies 7/8 only when explicitly loaded.
- Repeated macro movement: always derive from immutable base payload to prevent accumulated drift.
- Factory catalog mutation: return deep copies and freeze exported definitions.

---

### Task 1: Extend the versioned preset schema for bioacoustic patches

**Files:**
- Modify: `src/presets.js`
- Test: `tests/presets.test.mjs`

**Interfaces:**
- Produces: `createPreset({kind:'bioacoustic', payload:{objectId, parameters}})` normalized through `normalizeBioacousticParameters`.

- [x] Write tests for accepted valid bioacoustic payloads, rejected unknown object IDs/parameters, and stable JSON round-trip.
- [x] Run `node --test tests/presets.test.mjs`; observed RED because `bioacoustic` kind was unsupported.
- [x] Add `bioacoustic` to `PRESET_KINDS`; normalize payload using `normalizeBioacousticParameters`.
- [x] Run focused tests; GREEN.
- [x] Run full `npm test` (140/140 after isolating the not-yet-implemented Task 2 test file).
- [x] Commit `feat: support versioned bioacoustic presets` (`db3b226`).

### Task 2: Build immutable bank catalog and deterministic macro engine

**Files:**
- Create: `src/sound-banks.js`
- Test: `tests/sound-banks.test.mjs`

**Interfaces:**
- Exports: `SOUND_BANKS`, `getSoundBank(bankId)`, `getBankPatch(bankId, patchId)`, `getPatchMacroDefaults(patch)`, `applyPatchMacros(patch, macroValues)`.
- Patch shape: `{id, bankId, bankName, kind, preset, description, tags, macros:[{id,label,min:0,max:1,default:0.5,targets:[{path,min,center,max}]}]}`.
- Each bank has at least eight patches: track, kit and bioacoustic kinds.

- [x] Write tests for bank count/identity, at least eight patches per bank, unique IDs, valid preset envelopes, immutable returns, macro neutral identity, audible parameter movement, invalid macro rejection and type-safe path handling.
- [x] Run `node --test tests/sound-banks.test.mjs`; observed RED because module was absent.
- [x] Implement catalog using existing track, drum-kit and bioacoustic factories; no new live DSP algorithms.
- [x] Implement bounded path mappings including `slots.*.level`; reject `__proto__`, `constructor`, `prototype`, unknown paths and non-finite values.
- [x] Run focused tests; GREEN.
- [x] Run full `npm test` (146/146).
- [x] Commit `feat: add BioPunkPrei and Dragon Fly sound banks` (`18ed426`).

### Task 3: Add bank browser and safe patch loading

**Files:**
- Modify: `index.html`, `src/app.js`, `styles.css`, `sw.js`, `package.json`
- Test: `tests/sound-banks-ui.test.mjs`

**Interfaces:**
- UI: bank select, patch select, description, patch-kind indicator, four macro sliders, explicit LOAD button.
- Track patch → selected track; kit patch → drum kit; bioacoustic patch → isolated object editor.

- [x] Write static integration tests for panel controls, bank options, macro slots, load action, module import and PWA cache entry.
- [x] Run focused tests; observed RED because the bank browser was absent.
- [x] Add the compact panel without changing existing panels' layout or behavior.
- [x] On bank/patch change, rebuild macros from base; all four macros have explicit targets. On LOAD, apply only the matching target and refresh the corresponding editor/session state.
- [x] Add `src/sound-banks.js` to syntax checks and service-worker cache version v5.
- [x] Run focused tests; GREEN; full suite 151/151 and `npm run check` passed at Task 3.
- [x] Commit `feat: add sound bank browser and performance macros` (`3a85e7d`).

### Task 4: Render audition packs and document the banks

**Files:**
- Create: `scripts/render-sound-banks.mjs`
- Create: `docs/INSECTARIUM_SOUND_BANKS_2_6.md`
- Modify: `README.md`, `CHANGELOG.md`, `AUDITORIA.md`, `docs/INSECTARIUM_ETAPA2_ROADMAP.md`
- Test: `tests/sound-banks-render.test.mjs`

- [x] Write tests for renderer output coverage, deterministic render and WAV validity; observed RED because renderer module was absent.
- [x] Implement per-patch WAV audition for track/kit/bioacoustic content; a separate deterministic offline track reference renderer is used because the live engine requires Web Audio.
- [x] Render all 17 patches; inspect WAV headers, metrics, non-empty files and peak ceiling.
- [x] Write research/context notes with scientific facts separated from artistic symbolism; include DOI/links and clear limits on theology/astrology claims.
- [x] Update roadmap to mark 2.6 local only and preserve 2.4/2.5 GitHub sync blockers.
- [x] Run `npm test` (156/156), `npm run check`, all relevant render scripts and `git diff --check`.
- [x] Build clean Windows ZIP, extract into a clean directory, rerun 156/156 tests and `npm run check`; compute SHA-256 and record it in the release handoff.
- [x] Commit `docs: document and render stage 2.6 sound banks` (commit recorded after final verification).

## Final verification
- Review all requirements in the design spec.
- Verify 2.4/2.5 source modules remain unchanged against the imported Stage 2.5 baseline except explicit additive cache/UI wiring.
- Local HTTP server returned 200 for `index.html`, `src/sound-banks.js`, `src/sound-bank-renderer.js` and `sw.js`. Chromium headless dump-dom attempt timed out; no visual browser smoke or physical Windows/iPhone test is claimed.
- No push, PR, merge or Pages deployment; the current source tree came from a local ZIP, not a remote source branch. The 2.4/2.5 source synchronization gate remains open.
