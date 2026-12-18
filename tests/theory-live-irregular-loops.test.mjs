import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeSession } from '../src/core.js';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

function sectionBounds(source, marker) {
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, `missing ${marker}`);
  const open = source.lastIndexOf('<section', start);
  const close = source.indexOf('</section>', start);
  return { open, close };
}

test('theory panel is structurally inside the track inspector', () => {
  const inspector = sectionBounds(html, 'class="inspector panel"');
  const pitch = html.indexOf('id="pitchPanel"');
  assert.ok(pitch > inspector.open && pitch < inspector.close, 'PITCH / THEORY must be inside the inspector section');
});

test('the track inspector follows the two sequencers before other laboratories', () => {
  const kit = html.indexOf('id="drumKitPanel"');
  const matrix = html.indexOf('id="matrixPanel"');
  const inspector = html.indexOf('class="inspector panel"');
  assert.ok(kit >= 0 && matrix >= 0 && inspector >= 0);
  assert.ok(kit < matrix && matrix < inspector, 'kit → matrix → contextual inspector');
  assert.ok(inspector < html.indexOf('id="rhythmStudyTitle"'), 'rhythm study must not split sequencers from their inspector');
});

test('exact beat count is independently editable in the transport', () => {
  assert.match(html, /id="beatsInLoop"/);
  assert.match(html, /BEATS IN LOOP|BEATS\/LOOP/i);
});

test('custom loops use exact beats independently of meter', () => {
  const fiveBeats = normalizeSession({ beatsPerBar: 4, beatUnit: 4, beatsInLoop: 5 });
  assert.equal(fiveBeats.beatsInLoop, 5);
  assert.equal(fiveBeats.stepsPerLoop, 20);
  const sevenBeatsOfEighths = normalizeSession({ beatsPerBar: 7, beatUnit: 8, beatsInLoop: 7 });
  assert.equal(sevenBeatsOfEighths.stepsPerLoop, 14);
  const elevenBeats = normalizeSession({ beatsPerBar: 3, beatUnit: 4, beatsInLoop: 11 });
  assert.equal(elevenBeats.stepsPerLoop, 44);
  const thirteenBeats = normalizeSession({ beatsPerBar: 4, beatUnit: 4, beatsInLoop: 13 });
  assert.equal(thirteenBeats.stepsPerLoop, 52);
  const seventeenBeats = normalizeSession({ beatsPerBar: 5, beatUnit: 8, beatsInLoop: 17 });
  assert.equal(seventeenBeats.stepsPerLoop, 34);
  assert.ok(fiveBeats.tracks.every(track => track.steps.length === 20));
  assert.ok(fiveBeats.drumKit.slots.every(slot => slot.steps.length === 20));
});

test('legacy loopBars migrate to exact beat count without losing the loop', () => {
  const legacy = normalizeSession({ beatsPerBar: 4, beatUnit: 4, loopBars: 2 });
  assert.equal(legacy.beatsInLoop, 8);
  assert.equal(legacy.stepsPerLoop, 32);
});

test('global pitch settings are persisted independently of per-track legacy pitch settings', () => {
  const session = normalizeSession({
    beatsPerBar: 4,
    beatUnit: 4,
    globalPitch: { mode: 'tonal', root: 7, scaleId: 'dorian', octaveLow: 2, octaveHigh: 6 },
    tracks: [{ id: 'a', pitch: { mode: 'atonal', collectionId: 'chromatic' }, steps: [true] }]
  });
  assert.equal(session.globalPitch.mode, 'tonal');
  assert.equal(session.globalPitch.root, 7);
  assert.equal(session.globalPitch.scaleId, 'dorian');
  assert.equal(session.tracks[0].pitch.mode, 'atonal', 'legacy per-track metadata remains intact but is not the global rule');
});

test('pitch controls and sequence generation are composition-wide, not selected-track-only', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /const pitch = session\.globalPitch/);
  assert.match(app, /for \(const lane of session\.tracks\)/);
  assert.match(app, /generatePitchOffsets\(pitch, session\.stepsPerLoop/);
});

test('the theory editor exposes a pitch-class map tied to the global selection', async () => {
  assert.match(html, /id="pitchClassMap"/);
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function renderPitchClassMap/);
  assert.match(app, /renderPitchClassMap\(\)/);
});

test('drum piece parameter edits propagate to the selected kit slot and matching drum track', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function applyDrumEditorLiveChanges/);
  assert.match(app, /assignDrumPieceToKitSlot\(session\.drumKit/);
  assert.match(app, /track\.source = normalizeTrackSource\(\{ \.\.\.track\.source, parameters: drumEditorState\.parameters \}\)/);
  assert.match(app, /applyDrumEditorLiveChanges\(\)/);
});

test('bioacoustic lab controls update assigned tracks and expose individual and all-parameter LIVE randomizers', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function applyBioacousticLiveChanges/);
  assert.match(app, /function toggleBioacousticLive/);
  assert.match(app, /data-bio-live-randomize/);
  assert.match(app, /bioacousticLiveAllBtn/);
  assert.match(app, /item\.target === 'bioacoustic'/);
});

test('drum piece lab exposes one-shot and stable-target LIVE randomizers for each parameter', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  const htmlSource = html;
  assert.match(app, /function randomizeDrumEditorParameter/);
  assert.match(app, /function toggleDrumEditorLive/);
  assert.match(app, /function applyDrumEditorLiveTarget/);
  assert.match(app, /item\.target === 'drum-editor'/);
  assert.match(app, /data-drum-live-randomize/);
  assert.match(htmlSource, /id="drumEditorLiveAllBtn"/);
});

test('BioPunkPrei and Dragon Fly macros expose one-shot and per-macro LIVE plus LIVE ALL', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /function randomizeSoundBankMacro/);
  assert.match(app, /function toggleSoundBankMacroLive/);
  assert.match(app, /item\.target === 'soundbank'/);
  assert.match(app, /data-sound-bank-live-randomize/);
  assert.match(html, /id="soundBankLiveAllBtn"/);
});
