# INSECTARIUM 3.1 — Manual, Quick Help and Interface Languages

**Status:** design prepared for the requested implementation. The work is additive over INSECTARIUM 3.0.

## Intent

Make the instrument usable by someone who has never worked with synthesis or virtual instruments. Provide a clear, illustrated beginner manual and make every important control explain itself on demand. Let the user switch the application interface among Portuguese, English, Spanish, Simplified Chinese, Japanese, French and Italian.

## Goals

- Publish a visual, printable manual with an intuitive first-session workflow, diagrams and a glossary.
- Add a single Quick Help control in the masthead. When enabled, hovering, focusing or tapping a control shows its purpose in a persistent help panel, in the selected interface language.
- In Quick Help mode, tapping a control must describe it without activating it. The user can exit Quick Help with the same button or Escape.
- Provide a visible language selector in the masthead, preserve the selection locally and use the browser language only on first launch when it is supported; otherwise default to Portuguese.
- Translate the main static interface, generated control labels where practical, help descriptions, accessibility labels and the manual navigation affordance.
- Keep the app usable on desktop, touch screens, keyboard and screen readers.

## Non-goals

- No changes to synthesis algorithms, audio scheduler, timing, swing, mixer routing, presets, sessions, recordings, drum kit, bioacoustic models or bank data.
- No cloud account, translation API, network dependency or collection of user preferences.
- No forced tutorial, blocking onboarding or persistent modal.
- No renaming of BioPunkPrei, Dragon Fly, instrument/object identifiers, musical note names or technical measurements.

## Approaches considered

1. Tooltip on hover only: simple, but unusable on touch screens and poor for keyboard users. Rejected.
2. Inline question-mark icons beside every control: explicit, but adds visual clutter to a dense instrument interface and is costly to maintain. Rejected.
3. One global Quick Help mode with a contextual panel: selected. It mirrors Logic Pro's Quick Help mental model, works with hover/focus/tap, avoids clutter and can intercept activation only while help mode is on.

For localization, use a small first-party dictionary module and data-i18n keys rather than a runtime provider. This avoids network dependence, allows an exact offline/PWA cache and makes unsupported browser locales fall back predictably.

## Proposed interaction

- Masthead: Quick Help toggle, native language select, Manual link.
- When Quick Help is off, controls work exactly as before.
- When Quick Help is on, a compact panel appears. Hover/focus updates it; tapping a control opens its description and suppresses the control's normal click/activation. Escape or the question-mark button exits.
- On touch-only devices, the panel explains: enable help, tap any control, read its explanation, tap the question mark to return to editing.
- Language changes immediately update marked labels and help text, set the correct HTML language tag and persist as insectarium-language in local storage.
- New language selection does not modify the saved composition or presets.

## Beginner manual

A self-contained manual.html is shipped with the app and opens from the masthead. It is written in plain Portuguese and designed for both screen and print. It explains: what synthesis is, the signal path, the main screen, tempo/meter/steps, synthesis controls, BioPunkPrei and Dragon Fly, drum and bioacoustic labs, granular recording, pitch organisation, mixer/effects, save/export and a short first exercise. Inline SVG diagrams explain the sequencer grid, envelope, sound path and rhythm.

A companion PDF is created for direct download outside the application. The HTML manual remains the version served by GitHub Pages so it always matches the deployed software.

## Architecture

- src/i18n.js: supported locales, translation dictionaries, locale negotiation, DOM application and local persistence.
- src/quick-help.js: control description catalog, target-name resolver, touch/keyboard interception and panel state.
- index.html: masthead controls, Quick Help panel, language select and data-i18n markers.
- src/app.js: initialize localization before UI setup; wire Quick Help; translate dynamic status/labels without changing audio code.
- styles.css: responsive masthead and help panel, clear keyboard focus, mobile layout.
- manual.html: standalone visual guide with SVG diagrams and print stylesheet.
- sw.js: increment PWA cache version and precache new modules/manual.
- package.json and tests/: syntax check, i18n/help tests and UI regression tests.

## Quality and compatibility constraints

- Persist only the locale preference; do not change the session schema.
- All existing controls must remain wired to their current event handlers when Quick Help is disabled.
- While Quick Help is enabled, pointer/touch activation must be intercepted in capture phase before control state changes. Keyboard Enter/Space must also be intercepted for inspected controls. Hover and focus only update explanatory content.
- The help toggle, language selector and manual link are excluded from help interception so the user can always leave the mode or change language.
- Translation lookups fall back to Portuguese for an incomplete key. Invalid stored locale values are ignored.
- Use the same app fonts, colour system and spacing; don't redesign the approved interface.
- PWA cache version must be incremented, and all new runtime files must be precached.
