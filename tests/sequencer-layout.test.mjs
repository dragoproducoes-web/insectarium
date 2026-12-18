import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('Pattern Matrix sits immediately beside Drum Kit Sequencer in page order', () => {
  const kit = html.indexOf('id="drumKitPanel"');
  const matrix = html.indexOf('id="matrixPanel"');
  assert.ok(kit >= 0 && matrix >= 0, 'both sequencer panels have stable IDs');
  const between = html.slice(kit, matrix);
  assert.doesNotMatch(between.slice(between.indexOf('</section>') + 10), /<section[^>]+class="(?:rhythm-study|bioacoustic|drum-editor)/);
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
