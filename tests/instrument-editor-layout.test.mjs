import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

function position(text, marker) {
  const index = text.indexOf(marker);
  assert.notEqual(index, -1, `missing ${marker}`);
  return index;
}

test('selected-track controls, composition theory and kit-piece synthesis sit directly after both sequencers', () => {
  const matrix = position(html, 'id="matrixPanel"');
  const trackEditor = position(html, 'id="trackInspector"');
  const theory = position(html, 'id="compositionTheoryPanel"');
  const kitPiece = position(html, 'id="kitPieceEditor"');
  const rhythm = position(html, 'id="rhythmStudyTitle"');
  assert.ok(matrix < trackEditor && trackEditor < theory && theory < kitPiece && kitPiece < rhythm);
  assert.ok(html.indexOf('id="drumKitPanel"') < matrix);
});

test('composition theory is always present and is not hidden for DRUM or BIOACOUSTIC sources', () => {
  const start = position(html, 'id="compositionTheoryPanel"');
  const end = html.indexOf('</section>', start);
  const panel = html.slice(start, end);
  assert.doesNotMatch(panel, /data-synth-only|tab-panel hidden/);
  for (const id of ['pitchMode','pitchRoot','scaleSelect','atonalMethod','atonalCollection','serialForm','serialTransposition','serialRowDisplay','normalFormDisplay','primeFormDisplay','intervalVectorDisplay']) {
    assert.match(panel, new RegExp(`id="${id}"`));
  }
  assert.match(panel, /data-randomize="scaleSelect"/);
  assert.match(panel, /id="compositionTheoryLiveBtn"/);
});

test('selected source editor renders independent DRUM and BIOACOUSTIC DSP parameter grids', () => {
  assert.match(html, /id="sourceParameterPanel"/);
  assert.match(html, /id="sourceParameterGrid"/);
  assert.match(app, /function renderSelectedSourceParameters\(/);
  assert.match(app, /DRUM_PARAMETER_RANGES\[source\.voice\]/);
  assert.match(app, /BIOACOUSTIC_PARAMETER_RANGES\[source\.objectId\]/);
  assert.match(app, /function updateSelectedSourceParameter\(/);
});

test('the kit sequencer has a dedicated selected-piece synthesis editor below the two sequencers', () => {
  assert.match(html, /id="kitPieceEditor"/);
  assert.match(html, /id="kitPieceEditorGrid"/);
  assert.match(app, /function renderKitPieceEditor\(/);
  assert.match(app, /function updateKitPieceParameter\(/);
});

test('per-control LIVE randomization is available for dynamic source and kit-piece controls', () => {
  assert.match(app, /data-live-randomize/);
  assert.match(app, /data-live-scope/);
  assert.match(app, /function randomizeSourceParameter\(/);
  assert.match(app, /function randomizeKitPieceParameter\(/);
  assert.match(app, /function randomizeWholeTrackValues\(/);
});

test('the loop transport exposes an exact beat-count control alongside bar shortcuts', () => {
  assert.match(html, /id="loopBeats"[^>]*type="number"/);
  assert.match(html, /id="loopBars"/);
  assert.match(app, /#loopBeats/);
  assert.match(app, /loopBeats:/);
});

test('styles keep the unified source editors readable on narrow iPhone screens', () => {
  assert.match(css, /\.source-parameter-grid/);
  assert.match(css, /\.kit-piece-editor/);
  assert.match(css, /@media\s*\(max-width:\s*480px\)/);
});
