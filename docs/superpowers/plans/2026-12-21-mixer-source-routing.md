# Mixer Source Routing Completion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish Bloco 1 by adding DJERIDUNG as an independent Mixer source and making the dedicated Drum Bus a selectable main destination for every source type.

**Architecture:** Extend the current dynamic source registry and Web Audio routing graph rather than replacing the mixer. Keep source strips independent, route their main output exclusively to Master, Drum Bus, or a subgroup, and retain subgroup sends as parallel paths.

**Tech Stack:** JavaScript ES modules, Web Audio API, Node.js built-in test runner, existing HTML/CSS mixer UI.

**Spec:** `docs/superpowers/specs/2026-12-21-mixer-source-routing-design.md`

## Global Constraints
- Preserve existing session playback and migrate legacy `outputGroupId` routing without audible changes.
- Drum pieces default to Drum Bus; ordinary tracks and DJERIDUNG default to Master.
- Main output routing is exclusive; sends are parallel and cannot replace or duplicate the main output.
- Keep each source's FX, Mute, Solo, volume, and pan independent.
- Keep Drum Bus dedicated; do not convert the mixer to a generic bus architecture.
- Do not alter sound generation, sequencer timing, piano-roll editing, patterns, presets, or export format.

## Review Focus
- Legacy sessions with missing or stale route fields retain their previous destinations.
- A source routed to Drum Bus while also sending to a subgroup reaches each destination exactly once.
- Soloing a source routed through Drum Bus remains audible; soloing Drum Bus includes all routed sources but excludes unrelated sources.
- Muting Drum Bus silences all inputs routed to it without muting sources routed elsewhere.
- Removing a subgroup or DJERIDUNG strip does not leave stale Web Audio connections or affect other channels.

---

### Task 1: Registry and route model

**Files:**
- Modify: `src/mixer-source-registry.js`
- Modify: `src/core.js` (session normalization/defaults, if needed)
- Modify: `src/drum-kit.js` (slot route defaults, if needed)
- Test: `tests/mixer-source-registry.test.mjs`

**Interfaces:**
- Registry continues to expose stable keys `track:<id>`, `drum-piece:<id>`, `group:<id>`, `drum`, and `master`; add stable key `djeridung`.
- Source main destination must be represented unambiguously as Master, Drum Bus, or subgroup while reading legacy `outputGroupId`.

- [ ] Add failing tests for DJERIDUNG registry membership, route normalization/migration, and audibility through Drum Bus.
- [ ] Run the targeted registry tests and confirm they fail for the missing behavior.
- [x] Implement the compatible route normalization and registry changes.
- [ ] Run targeted tests and confirm they pass.

### Task 2: Audio graph and Drum Bus strip

**Files:**
- Modify: `src/audio.js`
- Modify: `src/djeridung.js` only if its destination contract requires it
- Test: `tests/mixer-source-routing.test.mjs`

**Interfaces:**
- Add an independent DJERIDUNG strip and route using the same FX-strip and route lifecycle patterns as tracks and drum pieces.
- Route the DJERIDUNG generator into its strip input.
- Drum Bus remains the destination of the ten default drum-piece routes, with its own FX, gain, pan, mute and solo controls.
- Every source route has one exclusive main output destination plus zero or more subgroup sends.

- [ ] Add failing graph tests for DJERIDUNG strip isolation, DJERIDUNG main routing/sends, all-source Drum Bus routing, Drum Bus level/pan, and cleanup.
- [ ] Run the targeted routing tests and confirm they fail for the missing behavior.
- [x] Implement source routing and Drum Bus controls using existing audio graph lifecycle patterns.
- [ ] Run targeted routing tests and confirm they pass.

### Task 3: Mixer selector and controls

**Files:**
- Modify: `src/app.js`
- Modify: `src/mixer-fx-ui.js` if selector resolution needs extension
- Modify: `index.html` only if the existing Mixer controls cannot express the new route.
- Test: `tests/mixer-fx-ui.test.mjs` and relevant app/UI tests.

**Interfaces:**
- DJERIDUNG appears exactly once in the Mixer source selector.
- Every source selector exposes Master, Drum Bus, and existing subgroups as main outputs.
- Drum Bus exposes its own level/pan and existing FX/Mute/Solo controls.
- Existing source selection and FX editing behavior remains intact.

- [ ] Add failing UI tests for DJERIDUNG selection, universal Drum Bus output selection, and Drum Bus level/pan controls.
- [ ] Run targeted UI tests and confirm they fail for the missing behavior.
- [x] Implement the selector and control bindings.
- [ ] Run targeted UI tests and confirm they pass.

### Task 4: Full verification and release handoff

**Files:**
- Update relevant tests and documentation only where required.

- [ ] Run `npm test` and read the complete summary.
- [ ] Run `npm run check`.
- [ ] Review the complete branch diff for scope, compatibility, cleanup, and accidental UI regressions.
- [x] Create a draft pull request against `main`; do not merge or publish until the user has tested the Bloco 1 checklist and approved it.
- [ ] Report automated test results separately from the manual browser/audio checklist.


## Execution record — 2026-12-21

- Implemented registry/session support for explicit Master vs Drum Bus routing, including backward-compatible Master defaults for tracks.
- Implemented the DJERIDUNG channel path: generator → source gain/pan → dedicated FX strip → exclusive main route, plus subgroup sends, mute/solo and FX reduction reporting.
- Implemented Drum Bus gain/pan after its FX strip and before Master, preserving the dedicated Drum Bus architecture.
- Implemented Mixer UI support for DJERIDUNG, universal Master/Drum Bus/subgroup selection, and Drum Bus gain/pan controls. Signal-flow display now reflects the selected source's main destination.
- Bumped the PWA cache to v38 and updated all known v37 cache assertions found by the test run.
- Verification attempt: GitHub Actions reached test 181, reported four stale v37 cache assertions, then the runner received a shutdown signal (exit 143). The four assertions were updated. A conclusive full npm test summary and npm run check result are still pending; do not mark them passed.
- Draft PR: https://github.com/dragoproducoes-web/insectarium/pull/38. No merge or publication performed.
- Manual browser/audio verification, session save/reopen, and regression checklist remain pending.
