import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('piano-roll keyboard labels share exact row height and row spacing with the note grid', async () => {
  const css = await read('../styles.css');
  const ui = await read('../src/piano-roll-ui.js');

  assert.match(css, /\.piano-roll-layout\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /\.piano-roll-grid\s*,\s*\.piano-roll-keyboard\s*\{[^}]*row-gap:\s*var\(--piano-row-gap,\s*1px\)/s);
  assert.match(ui, /layout\.style\.setProperty\('--piano-rows',\s*String\(high\s*-\s*low\s*\+\s*1\)\)/);
});

test('both piano-roll instances support horizontal scrolling when the full beat grid does not fit', async () => {
  const css = await read('../styles.css');

  assert.match(css, /#pianoRollEditor\s*,\s*#djeridungPianoRollEditor\s*\{[^}]*overflow-x:\s*auto/s);
});

test('piano-roll layout change invalidates the installed PWA stylesheet cache', async () => {
  const html = await read('../index.html');
  const sw = await read('../sw.js');

  assert.match(html, /styles\.css\?v=32/);
  assert.match(sw, /insectarium-iphone-v35/);
  assert.match(sw, /styles\.css\?v=32/);
});
