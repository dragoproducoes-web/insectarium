# INSECTARIUM 3.1 — Manual, Quick Help and Interface Languages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax for tracking.

**Goal:** Add a visual beginner manual, Logic-style contextual Quick Help and six selectable interface languages without changing audio or composition behavior.

**Architecture:** Add a local dictionary/controller and a separate Quick Help controller. Mark user-facing DOM strings with translation/help keys, preserve the existing handlers when help mode is off and intercept input only while help is enabled. Ship a standalone SVG-rich HTML manual and bump the offline cache.

**Tech Stack:** Vanilla JavaScript ES modules, HTML/CSS/SVG, Node native test runner, GitHub Actions / Pages, printable HTML/PDF.

**Spec:** docs/superpowers/specs/2026-12-17-insectarium-3-1-manual-quick-help-i18n-design.md

## Global Constraints

- Do not change audio engine, scheduler, swing, mixer routing, presets, sessions, recordings or instrument models.
- Locale preference is local-only; no network translator or account is introduced.
- Supported locales are pt, en, es, zh, ja, fr, it.
- Incomplete translations fall back to Portuguese.
- Quick Help disabled must leave every existing control fully operational.
- Quick Help enabled must inspect a control without activating it.
- Preserve responsive desktop, iPhone landscape, keyboard focus and screen-reader labels.
- Increment the PWA cache and precache new runtime assets and manual.

## Review Focus

- A browser language such as pt-BR, zh-Hans-CN, ja-JP, or unsupported de-DE resolves deterministically.
- A corrupted/unavailable localStorage value must not stop application startup.
- A child icon/span within a button must remain present after translating its label.
- A slider, select, matrix step or destructive button must not change while Quick Help is on.
- Controls created dynamically by the editors/mixer still receive useful generic help when no specific catalogue key exists.

---

### Task 1: Translation controller
**Files:** create src/i18n.js; test tests/i18n.test.mjs.

- [ ] Test the seven supported languages, browser locale normalization, fallback and stored preference priority.
- [ ] Test translated text/attributes, document language tag and persistence with injected storage/root.
- [ ] Implement the dictionary controller with safe storage access and Portuguese fallback.
- [ ] Add a test that incomplete keys use Portuguese.
- [ ] Run i18n tests and full suite.

### Task 2: Quick Help controller
**Files:** create src/quick-help.js; test tests/quick-help.test.mjs.

- [ ] Test lookup for known IDs, label fallback for dynamically generated controls and generic tag-specific fallback.
- [ ] Test hover/focus update help content without interception.
- [ ] Test pointer/touch and Enter/Space are prevented only when Quick Help is active.
- [ ] Test data-help-ignore, Escape and toggle state.
- [ ] Implement help catalogue in all seven languages and safe capture-phase event handling.
- [ ] Run help tests and full suite.

### Task 3: Interface integration
**Files:** modify index.html, src/app.js, styles.css; add UI regression tests.

- [ ] Test masthead question-mark, language selector, manual link and ARIA relationships.
- [ ] Mark major controls, labels, headings, actions and native form fields with translation/help keys.
- [ ] Initialize language before normal render/binding; wire selector without touching stored sessions.
- [ ] Install Quick Help in capture phase; preserve all existing handlers while mode is off.
- [ ] Add help panel, responsive positioning, keyboard focus and touch instructions.
- [ ] Ensure generated FX/parameter controls receive descriptive fallback help.
- [ ] Test Quick Help does not activate controls while selected; test active state can be exited on touch and keyboard.
- [ ] Run full tests and syntax checks.

### Task 4: Illustrated beginner manual
**Files:** create manual.html; update README; create companion PDF artifact outside the repository.

- [ ] Create a self-contained manual with inline SVG: signal path, sequencer grid, envelope, filter and mixer.
- [ ] Explain terms without assuming prior synthesis knowledge and provide a first-session exercise.
- [ ] Include safety/quality notes: monitor volume, headphones/speakers, audio permission and saving WAV.
- [ ] Test all internal anchors and referenced controls against current HTML IDs.
- [ ] Produce printable PDF and render every page to inspect clipping, glyphs and diagram legibility.
- [ ] Link to manual from the masthead and README.

### Task 5: PWA and release verification
**Files:** modify sw.js, package.json, tests and release docs.

- [ ] Increment cache to v11 and precache i18n.js, quick-help.js, and manual.html.
- [ ] Add new syntax checks and PWA assertions.
- [ ] Run full Node suite, syntax check, Python Pages preparation suite and render manual/PDF.
- [ ] Review changed files and verify no session/audio source changes.
- [ ] Open PR against main and inspect final Pages artifact/build before merge.
- [ ] Verify post-merge Pages deployment and record the commit/run URLs.

