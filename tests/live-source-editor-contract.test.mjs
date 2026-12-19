import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { normalizeSession } from '../src/core.js';
import { applyRhythmStudy } from '../src/rhythm-studies.js';

const read = async path => readFile(new URL(path, import.meta.url), 'utf8');
const html = await read('../index.html');
const app = await read('../src/app.js');
const audio = await read('../src/audio.js');
const drums = await read('../src/drum-audio.js');
const bio = await read('../src/bioacoustic-audio.js');
const djeridungUi = await read('../src/djeridung-ui.js');

test('the live source editor and selected kit-piece editor appear directly below both sequencers', () => {
  const kit = html.indexOf('id="drumKitPanel"');
  const matrix = html.indexOf('id="matrixPanel"');
  const inspector = html.indexOf('class="inspector panel"');
  const source = html.indexOf('id="sourceParameterPanel"');
  const piece = html.indexOf('id="kitPieceEditor"');
  const lab = html.indexOf('id="drumEditorPanel"');
  assert.ok(kit < matrix && matrix < inspector && inspector < source && source < piece && piece < lab);
  assert.equal((html.match(/id="soundBankLiveAllBtn"/g) || []).length, 1, 'sound-bank LIVE ALL must have one unique ID');
  assert.match(html, /id="sourceParameterGrid"/);
  assert.match(html, /id="kitPieceEditorGrid"/);
});

test('selected DRUM and BIOACOUSTIC tracks bind their parameters to the selected track id', () => {
  assert.match(app, /function renderSelectedSourceParameters\(/);
  assert.match(app, /function updateSelectedSourceParameter\(/);
  assert.match(app, /function renderKitPieceEditor\(/);
  assert.match(app, /function updateKitPieceParameter\(/);
  assert.match(app, /audio\.setSession\(session\)/);
  assert.match(app, /DRUM_PARAMETER_RANGES\[source\.voice\]/);
  assert.match(app, /BIOACOUSTIC_PARAMETER_RANGES\[source\.objectId\]/);
});

test('dynamic source and kit-piece parameters expose one-shot and pinned LIVE controls', () => {
  assert.match(app, /data-live-scope/);
  assert.match(app, /data-live-owner/);
  assert.match(app, /function randomizeSourceParameter\(/);
  assert.match(app, /function randomizeKitPieceParameter\(/);
  assert.match(app, /function toggleLiveRandomizer\(controlKey, scope/);
  assert.match(app, /item\.scope === 'source'/);
  assert.match(app, /item\.scope === 'kit'/);
});

test('active source engines can update the running drum and bioacoustic voices', () => {
  assert.match(drums, /updateSlotParameters\(slotId, voiceName, nextParameters\)/);
  assert.match(bio, /updateVoiceParameters\(voiceId, nextParameters\)/);
  assert.match(audio, /updateSlotParameters\(id, track\.source\.voice/);
  assert.match(audio, /updateVoiceParameters\(id, track\.source\.parameters/);
  assert.match(audio, /trackId: track\.id, stepIndex/);
  assert.match(audio, /stepIndex, objectId: source\.objectId/);
});

test('sound-bank macros have individual LIVE randomization and retain their assigned track target', () => {
  assert.match(app, /setAttribute\('data-live-scope', 'bankMacro'\)/);
  assert.match(app, /function randomizeSoundBankMacro\(/);
  assert.match(app, /activeSoundBankTarget\.trackId/);
  assert.match(app, /function randomizeWholeSoundBankPatch\(/);
  assert.match(app, /soundBankRandomizeAllBtn/);
  assert.match(html, /id="compositionTheoryLiveAllBtn"/);
  assert.match(app, /function randomizeWholePitchTheory\(/);
});


test('LIVE ALL for theory randomizes the composition pitch authority, not only the selected track', () => {
  assert.match(app, /function randomizeWholePitchTheory\(/);
  assert.match(app, /item\.scope === 'theory'/);
  assert.match(app, /toggleLiveRandomizer\('__ALL__', 'theory', 'composition'\)/);
  assert.match(html, /id="compositionTheoryLiveAllBtn"/);
});

test('an explicit loop beat count survives meter changes when the custom shortcut is active', () => {
  const custom = normalizeSession({ beatsPerBar: 4, beatUnit: 4, loopBars: 'custom', beatsInLoop: 7 });
  const changed = normalizeSession({ ...custom, beatsPerBar: 5, beatUnit: 8, loopBars: 'custom' });
  assert.equal(changed.beatsInLoop, 7);
  assert.equal(changed.stepsPerLoop, 14);
});

test('loading a rhythm study establishes its own exact one-bar beat count instead of inheriting the previous custom loop', () => {
  const applied = applyRhythmStudy(normalizeSession({ loopBars: 'custom', beatsInLoop: 7 }), 'ewe-agbadza-standard');
  assert.equal(applied.beatsPerBar, 12);
  assert.equal(applied.beatUnit, 8);
  assert.equal(applied.beatsInLoop, 12);
  assert.equal(applied.stepsPerLoop, 24);
});

test('Djeridung is a dedicated sustained instrument routed through the existing master FX path', () => {
  const pedal = html.indexOf('id="djeridungPanel"');
  const pieceEditor = html.indexOf('id="kitPieceEditor"');
  const drumLab = html.indexOf('id="drumEditorPanel"');
  assert.ok(pieceEditor < pedal && pedal < drumLab);
  assert.match(audio, /new DjeridungGenerator\(\{ context: this\.ctx, destination: this\.masterFxInput \}\)/);
  assert.match(audio, /startDjeridung\(settings\)/);
  assert.match(audio, /updateDjeridung\(settings\)/);
  assert.match(audio, /stopDjeridung\(\)/);
});

test('Djeridung controls update active sound and request iOS audio unlock in the tap handler', () => {
  const ui = app.includes("from './djeridung-ui.js'");
  assert.equal(ui, true);
  assert.match(app, /djeridungUI\.bind\(\)/);
  assert.match(djeridungUi, /const activation = audio\.primeFromGesture\(\)/);
  assert.match(djeridungUi, /activation\.then\(\(\) => audio\.startDjeridung\(next\)\)/);
  assert.match(djeridungUi, /audio\?\.updateDjeridung\?\.\(settings\)/);
  assert.match(app, /audio\.stopDjeridung\(\)/);
});

test('Djeridung can optionally follow global theory while preserving an independent chromatic default', () => {
  assert.match(html, /id="djeridungFollowTheory"/);
  assert.match(html, /id="djeridungNote"/);
  assert.match(app, /djeridungUI\.syncTheory\(\)/);
  assert.match(djeridungUi, /if \(element\('djeridungFollowTheory'\)\?\.checked\)/);
});

test('Bioluminescent Canopy is the default, with Neon Night and Forest Classic alternatives', () => {
  assert.match(html, /data-palette="bioluminescent"/);
  assert.match(html, /id="paletteSelect"/);
  assert.match(html, /value="neon"/);
  assert.match(html, /value="forest"/);
  assert.match(app, /paletteController\.init\(\)/);
  assert.match(app, /paletteController\.setPalette\(paletteSelect\.value\)/);
});

test('backgrounding stops Djeridung but ordinary sequencer stop remains independent', () => {
  assert.match(app, /audio\.stop\(\); stopContinuousGranularLayer\(\); audio\.stopDjeridung\(\);/);
  assert.match(audio, /djeridungEngine\?\.destroy\(\)/);
});
