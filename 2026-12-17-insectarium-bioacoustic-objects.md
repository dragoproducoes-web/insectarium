# Implementation plan — Etapa 2.5

1. Add failing DSP tests for ten object IDs, schema validation, deterministic seeds, sample-rate/duration limits, finite output, ceiling, unique fingerprints and per-parameter influence.
2. Implement `src/bioacoustics.js` with shared DSP primitives and ten distinct mechanism renderers.
3. Add failing tests for preview lifecycle (dedicated context, stop during pending resume, concurrent preview protection, cleanup).
4. Implement a small `BioacousticPreview` isolated from transport and drum preview.
5. Add offline WAV audition script and manifest with duration/peak/RMS/zero-crossing metrics.
6. Add BIOACOUSTIC OBJECT LAB UI with object-specific controls, mechanism note, preview/stop and export WAV.
7. Update PWA shell, package scripts, docs, roadmap, audit and changelog.
8. Run full test suite, syntax check, render script, static HTML integrity, HTTP checks and diff review. Record browser/device limitations honestly.
9. Package a clean Windows ZIP, extract it into a clean directory, rerun full tests and syntax check, calculate SHA-256.
10. Update GitHub issue #5 with exact verified status; do not claim Pages deployment or remote source sync without read-after-write verification.
