import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('Pattern Matrix sits immediately beside Drum Kit Sequencer in page order', () => {
  const kit = html.indexOf('id="drumKitPanel"');
  const matrix = html.indexOf('id="matrixPanel"');
  const nextSection = html.indexOf('<section ', kit + 1);
  const matrixSection = html.lastIndexOf('<section ', matrix);
  assert.ok(kit >= 0 && matrix >= 0, 'both sequencer panels have stable IDs');
  assert.equal(matrixSection, nextSection, 'Pattern Matrix must be the very next section after Drum Kit Sequencer');
});

test('manual control remains visible on narrow portrait screens', () => {
  assert.match(html, /id="manualLink"/);
  assert.match(html, /manual-link-short/);
  assert.match(css, /@media\s*\(max-width:\s*480px\)[\s\S]*?\.manual-link[\s\S]*?display:\s*inline-flex/);
  assert.doesNotMatch(css, /\.manual-link\s*\{[^}]*display:\s*none/);
});

test('transport exposes an independent loop bars selector', () => {
  assert.match(html, /id="loopBars"/);
  assert.match(html, /LOOP/);
  assert.match(css, /\.loop-wrap/);
});

test('file actions occupy a dedicated full-width row, separate from transport controls', () => {
  assert.match(css, /\.file-buttons\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(css, /\.transport-buttons\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
  const dedicatedRows = css.slice(css.lastIndexOf('/* Dedicated transport'));
  assert.match(dedicatedRows, /\\.transport \\.file-buttons\\s*\\{[^}]*grid-column:\\s*1\\s*\\/\\s*-1/s);
  assert.match(dedicatedRows, /\\.transport \\.transport-buttons\\s*\\{[^}]*grid-column:\\s*1\\s*\\/\\s*-1/s);
  const actions = html.match(/<div class="file-buttons">([\s\S]*?)<\/div>/)?.[1] || '';
  for (const id of ['saveBtn','clearSequencerBtn','loadBtn','libraryBtn']) assert.match(actions, new RegExp('id="' + id + '"'));
});
