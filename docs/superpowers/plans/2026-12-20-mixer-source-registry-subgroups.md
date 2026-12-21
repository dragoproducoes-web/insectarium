# Mixer Source Registry, Solo/Mute and Subgroups Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans or superpowers:subagent-driven-development to implement this plan task-by-task.

**Goal:** Make every sequencer track and each of the ten Drum Kit pieces independently selectable, muteable, soloable and processable in the Mixer, with configurable subgroup routing and post-strip sends.

**Architecture:** Derive a pure source registry from normalized session data. Persist source/group mix state in the existing session schema. Materialize stable per-source FX strips and post-strip route nodes; route drum-piece strips into Drum Bus by default, track strips into Master by default, and route assigned outputs/sends through subgroup buses.

**Tech Stack:** Vanilla JavaScript ES modules, Web Audio API, Node built-in test runner, GitHub Actions and GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-20-mixer-source-registry-subgroups-design.md`

## Global Constraints
- Preserve all existing track and kit-slot IDs, patterns, sound generators, the audio clock, scheduler, choke behavior and current FX semantics.
- Legacy sessions must normalize without audible change: no new mute/solo, no new sends/groups, and new FX in bypass.
- Keep Drum Bus and Master as separate buses with their current processing and master-only limiter.
- No duplicated AudioNodes or graph recreation for ordinary parameter/route changes.
- Main remains unchanged; work only on `feat/mixer-source-registry-subgroups-20261220`.
- Do not merge or publish; open a reviewable PR after automated checks and report manual tests still required.

## Review Focus
- Slot omitted from an older/partial kit: it must receive neutral mix state and a default FX strip.
- A slot with a choke group: per-piece routing must not break open/closed-hat choking.
- A source removed while sounding: its route, send gains and FX nodes must be disposed without affecting remaining sources.
- Two active solo targets: audible sources must be the union, with explicit mutes still taking precedence.
- A source routed to a muted group: the downstream group mute must silence it even if the source itself is soloed.

---

### Task 1: Persisted mix model and source registry

**Files:**
- Modify: `src/core.js`
- Modify: `src/drum-kit.js`
- Create: `src/mixer-source-registry.js`
- Test: `tests/core.test.mjs`
- Test: `tests/drum-kit.test.mjs`
- Test: `tests/mixer-source-registry.test.mjs`

**Interfaces:**
- `normalizeMixerSends(sends, subgroupIds) -> Array<{ groupId: string, level: number }>`
- `createMixerSourceRegistry(session) -> Array<SourceDescriptor>`, keys are the stable IDs defined in the spec.
- Normalized tracks expose `solo`, `outputGroupId`, `sends`.
- Normalized kit slots expose `muted`, `solo`, `fx`, `outputGroupId`, `sends`.
- Normalized sessions expose `drumBusState` and `subgroups`.

- [ ] Write tests for neutral defaults on legacy tracks, legacy kit slots and sessions.
- [ ] Run the focused tests and confirm RED for missing fields/helpers.
- [ ] Implement idempotent normalization and migration without changing IDs, patterns, level, pan or choke.
- [ ] Test registry membership, stable IDs, no duplicates and immediate appearance of added/removed tracks, slots and groups.
- [ ] Run `node --test tests/core.test.mjs tests/drum-kit.test.mjs tests/mixer-source-registry.test.mjs`; expect all focused tests to pass.

### Task 2: Per-piece FX strips and persistent routing nodes

**Files:**
- Modify: `src/audio.js`
- Modify: `src/drum-audio.js` only if destination/voice cleanup needs an explicit extension
- Test: `tests/mixer-source-routing.test.mjs`
- Test: `tests/audio-drum-scheduler.test.mjs`

**Interfaces:**
- Audio engine owns `drumPieceStrips: Map<slotId, FxStrip>`, `drumPieceRoutes: Map<slotId, RouteState>`, `groupStrips: Map<groupId, FxStrip>`, `groupBuses: Map<groupId, BusState>`, and source route state keyed by registry ID.
- Drum scheduler passes each slot's dedicated input to `DrumAudioEngine.schedule(slot, when, destination)`.
- Every piece FX output routes to its source router; default source destination is Drum Bus input.
- Existing track FX output routes to its source router; default destination remains Master FX input.
- Route updates reconnect only router gains/connections; they must not recreate any FX DSP nodes.

- [ ] Add failing tests for ten independent piece strips and default piece -> Drum Bus -> Master path.
- [ ] Add failing tests proving track routing remains unchanged and source deletion disposes only that source graph.
- [ ] Materialize one FX strip/router per kit slot and stable subgroup buses; dispose removed objects.
- [ ] Test independent piece FX settings, default destination and live route updates without node recreation.
- [ ] Run focused routing and scheduler tests; expect all to pass.

### Task 3: Configurable subgroups, sends and solo/mute propagation

**Files:**
- Modify: `src/audio.js`
- Create: `src/mixer-source-registry.js` additions only if pure solo resolution belongs with the registry
- Test: `tests/mixer-source-routing.test.mjs`

**Interfaces:**
- `resolveMixerAudibility(registry, session) -> Map<sourceKey, boolean>` or an equally small pure helper with tests.
- `outputGroupId` routes the full post-strip channel output to one subgroup.
- `sends[]` creates independent post-strip, post-fader sends to subgroup inputs. A source may feed multiple groups.
- Group bus receives main output and/or sends, applies mute/solo, volume/pan and its own FX, then feeds Master.
- Drum Bus retains its own FX and mute/solo state.
- Explicit source or downstream bus mute takes precedence over solo; multiple solos produce union behavior.

- [ ] Add failing tests for source mute and solo while voices are active; add group and Drum Bus solo coverage.
- [ ] Add failing tests for output group assignment, multiple send levels and removal of groups with send cleanup.
- [ ] Implement subgroup and Drum Bus audibility gates without changing event scheduling or choke behavior.
- [ ] Verify sends are parallel, never create a feedback loop, and group routes do not duplicate the main output.
- [ ] Run `node --test tests/mixer-source-routing.test.mjs tests/audio-drum-scheduler.test.mjs tests/drum-audio.test.mjs`; expect all to pass.

### Task 4: Dynamic Mixer interface

**Files:**
- Modify: `index.html`
- Modify: `src/app.js`
- Modify: `src/mixer-fx-ui.js`
- Modify: `styles.css`
- Test: `tests/mixer-fx-ui.test.mjs`
- Test: `tests/interface-layout.test.mjs`

**Interfaces:**
- Mixer selector options are created exclusively from `createMixerSourceRegistry(session)`.
- Channel MUTE/SOLO controls update persisted channel state and immediately call the audio engine's audibility synchronizer.
- Source routes provide an output-group selector and one send-level control per existing subgroup.
- Subgroup controls provide add, rename, delete, mute, solo, level, pan and FX selection.
- Channel selection does not mutate sequencer active-track selection for drum pieces, groups or buses.

- [ ] Add failing UI tests for dynamic source selector membership and MUTE/SOLO state wiring.
- [ ] Add failing tests for subgroup creation/deletion, output routing and send controls.
- [ ] Implement source/channel controls and subgroup manager in the current Mixer workspace.
- [ ] Ensure the ten kit pieces select their own FX configuration, while Drum Bus and Master preserve existing FX behavior.
- [ ] Run focused UI tests and syntax checks; expect all to pass.

### Task 5: Cache, full verification and PR

**Files:**
- Modify: `sw.js`
- Modify: test cache assertions and implementation plan checkboxes.

- [ ] Increment the service-worker cache to v36 and include any newly added source-registry module in the app shell.
- [ ] Run `npm test`; expect all tests to pass with zero failures.
- [ ] Run `npm run check`; expect exit 0.
- [ ] Inspect the complete diff for accidental changes to synth generators, Djeridung, granular playback, recording, sample capture, presets and scheduler timing.
- [ ] Review the branch against every goal in the spec and record remaining manual tests.
- [ ] Open a draft PR to main; do not merge or publish. Provide the PR and branch URLs for user testing.
