import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('Drum Piece Lab sits after Drum Kit Sequencer and Pattern Matrix follows the piece controls', () => {
  const kit = html.indexOf('id="drumKitPanel"');
  const kitPiece = html.indexOf('id="kitPieceEditor"');
  const matrix = html.indexOf('id="matrixPanel"');
  const nextSectionAfterKit = html.indexOf('<section ', kit + 1);
  const nextSectionAfterPiece = html.indexOf('<section ', kitPiece + 1);
  assert.ok(kit >= 0 && kitPiece > kit && matrix > kitPiece, 'kit and piece editor have stable ordered IDs');
  assert.equal(html.lastIndexOf('<section ', kitPiece), nextSectionAfterKit, 'Drum Piece Lab must directly follow Drum Kit Sequencer');
  assert.equal(html.lastIndexOf('<section ', matrix), nextSectionAfterPiece, 'Pattern Matrix must directly follow the kit-piece editor');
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
  assert.ok(dedicatedRows.includes('.transport .file-buttons'));
  assert.ok(dedicatedRows.includes('.transport .transport-buttons'));
  assert.ok(dedicatedRows.includes('grid-column: 1 / -1'));
  const actions = html.match(/<div class="file-buttons">([\s\S]*?)<\/div>/)?.[1] || '';
  for (const id of ['saveBtn','clearSequencerBtn','loadBtn','libraryBtn']) assert.match(actions, new RegExp('id="' + id + '"'));
});
