# INSECTARIUM Responsive Interface Refinement Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a calm, light-feeling, collision-free INSECTARIUM interface across portrait, landscape, and desktop without changing any instrument behavior.

**Architecture:** Keep the current HTML structure, workspace navigation, Quick Help, and theme palette. Add a final authoritative responsive CSS composition layer, narrow tests to guard the layout contract, and bump the PWA cache so installed clients fetch the stylesheet.

**Tech Stack:** HTML, CSS, Node.js built-in test runner, GitHub Actions, GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-19-insectarium-interface-refinement-design.md`

## Global Constraints
- Preserve every existing feature, control, command, workspace, and module.
- Do not modify audio, synthesis, DSP, sequencer, theory, recording, preset, session, or storage logic.
- Preserve the seven languages, Quick Help, current palette choices, and PWA shell.
- Global horizontal overflow is prohibited; only the two rhythmic matrices may scroll locally.
- No persistent explanatory prose outside Quick Help.
- Do not introduce manipulative retention patterns.

## Review Focus
- 320px portrait: nested loop label and beat-count input remain readable and non-overlapping.
- 360–390px portrait: transport action groups wrap without shrinking touch targets below 40px.
- 844×390 landscape: no clipping from fixed heights; parameter and action groups remain separate.
- Long translated labels and outputs: wrap without covering sliders or adjacent controls.
- Matrix scrolling: local horizontal scrolling remains available, while the page itself does not gain horizontal overflow.

---

### Task 1: Prompt and design records

**Files:**
- Create: `docs/superpowers/specs/2026-12-19-insectarium-interface-refinement-prompt.md`
- Create: `docs/superpowers/specs/2026-12-19-insectarium-interface-refinement-design.md`

- [ ] Save the refined prompt first, then the design record.
- [ ] Verify each file is readable from the feature branch.

### Task 2: Responsive contract tests (TDD RED)

**Files:**
- Create: `tests/interface-refinement.test.mjs`
- Modify: `tests/app-shell.test.mjs`
- Modify: `tests/mixer-fx-ui.test.mjs`
- Modify: `tests/sound-banks-ui.test.mjs`

**Interfaces:**
- Tests assert presentation contracts only; no runtime app APIs change.

- [ ] Add assertions for the v27 stylesheet composition marker and the portrait/tablet transport grid.
- [ ] Assert the loop is a two-column control grid, selector occupies the first row, and beats label/value form the second.
- [ ] Assert landscape short-height rules, touch target minimum, wrapping labels/outputs, reduced-motion support, and local-only matrix scroll.
- [ ] Update service-worker cache expectations to v27.
- [ ] Push test-only changes and inspect the branch validation run; expected outcome is RED because the new composition marker and cache version are not implemented yet.

### Task 3: Apply the final responsive composition (TDD GREEN)

**Files:**
- Modify: `styles.css`

- [ ] Append a final, clearly marked `Responsive composition v27` layer.
- [ ] Use a 12-column desktop transport and balanced parameter columns.
- [ ] Use explicit six-column transport layout for tablet/portrait, with tempo+meter, full-width loop, swing+master, transport actions, and file actions on separate rows.
- [ ] Rebuild loop internals as a two-column grid: selector spans the row; beat label and count occupy the next row.
- [ ] Give short landscape a 12-column arrangement with explicit group spans and no fixed panel heights.
- [ ] Add predictable wrapping for toolbars, parameter rows, meter metadata, and headings.
- [ ] Keep page overflow clipped and matrix scrollers independently scrollable.
- [ ] Run focused interface tests and inspect any failures.

### Task 4: Cache migration

**Files:**
- Modify: `sw.js`
- Modify: `tests/app-shell.test.mjs`
- Modify: `tests/mixer-fx-ui.test.mjs`
- Modify: `tests/sound-banks-ui.test.mjs`

- [ ] Move the cache name to `insectarium-iphone-v27`.
- [ ] Confirm all cache-version contracts refer to v27.

### Task 5: Full verification and release

**Files:**
- No audio or synthesis files may change.

- [ ] Run complete Node test suite and syntax checks via GitHub Actions.
- [ ] Confirm Pages build and deploy for the merged main commit.
- [ ] Review the entire PR diff; reject any audio/DSP or music-logic changes.
- [ ] Inspect the live site and verify that `styles.css` and `sw.js` expose the new composition/cache marker.
