import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('presents two prominent, accessible and color-distinct bank tabs', () => {
  assert.match(html, /id="soundBankTabs"[^>]*role="tablist"/);
  assert.match(html, /id="bankTabBioPunkPrei"[^>]*role="tab"/);
  assert.match(html, /id="bankTabDragonFly"[^>]*role="tab"/);
  assert.match(html, /aria-controls="soundBankPatchPanel"/);
  assert.match(html, /id="soundBankPatchPanel"[^>]*role="tabpanel"/);
  assert.match(app, /setAttribute\('aria-labelledby', activeTabId\)/);
  assert.match(html, /id="soundBankPatchSelect"/);
  assert.doesNotMatch(html, /id="soundBankSelect"/);
});

test('provides explicit track source selection for synthesized drums and bioacoustic objects', () => {
  assert.match(html, /id="trackSourceType"/);
  assert.match(html, /id="trackSourceVoice"/);
  assert.match(html, /id="engineSelect"/);
  assert.match(app, /source\.type === 'drum'/);
  assert.match(app, /source\.type === 'bioacoustic'/);
});

test('loads bioacoustic bank patches into the selected sequencer lane, not only the isolated preview lab', () => {
  assert.match(app, /type:\s*'bioacoustic'/);
  assert.match(app, /bioacousticState\s*=/);
  assert.match(app, /track\.source\?\.bankId/);
});

test('loads track patches without replacing the selected lane pattern, volume, mute, or effects', () => {
  assert.match(app, /const next = \{\s*\.\.\.current,/s, 'copying the current lane preserves its ID, pattern, gain, mute, pitch, granular source and FX configuration');
  assert.match(app, /source: \{ type: 'synth', bankId: patch\.bankId \}/);
  assert.match(app, /params: \{ \.\.\.preset\.payload\.params \}/);
});

test('applies persistent bank identity markers to tracks so both banks can coexist in one arrangement', () => {
  assert.match(app, /bank-biopunkprei/);
  assert.match(app, /bank-dragon-fly/);
  assert.match(styles, /\.track-row\.bank-biopunkprei/);
  assert.match(styles, /\.track-row\.bank-dragon-fly/);
  assert.match(app, /name\.setAttribute\('aria-label', `Editar pista \$\{track\.name\}, fonte \$\{sourceLabel\}/);
});

test('teaches the basic workflow near the bank controls', () => {
  assert.match(html, /ADD TRACK.*LOAD TO TRACK.*PLAY/i);
  assert.match(html, /same composition|same arrangement|mesma composição/i);
});

test('pre-caches the audio lane and bank interface modules and includes them in syntax checks', () => {
  assert.match(serviceWorker, /insectarium-iphone-v22/);
  assert.match(serviceWorker, /\.\/src\/bioacoustic-audio\.js/);
  assert.match(serviceWorker, /\.\/src\/granular-layer\.js/);
  assert.match(packageJson.scripts.check, /src\/bioacoustic-audio\.js/);
  assert.match(packageJson.scripts.check, /src\/granular-layer\.js/);
});
