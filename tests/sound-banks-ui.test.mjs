import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));

test('renders a dedicated sound-bank panel with bank, patch, description, macro and load controls', () => {
  for (const id of ['soundBankPanel', 'soundBankSelect', 'soundBankPatchSelect', 'soundBankDescription', 'soundBankKind', 'soundBankMacroGrid', 'soundBankLoadBtn']) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `${id} must exist in the app shell`);
  }
  assert.match(html, /BIOPUNKPREI/);
  assert.match(html, /DRAGON FLY/);
});

test('loads factory patches into their matching editor without changing scheduler code', () => {
  assert.match(app, /from '\.\/sound-banks\.js'/);
  assert.match(app, /function applySelectedSoundPatch/);
  assert.match(app, /applyPatchMacros\(/);
  assert.match(app, /preset\.kind === 'bioacoustic'/);
  assert.match(app, /soundBankLoadBtn/);
  assert.match(app, /kitFromPreset\(/);
  assert.match(app, /if \(patch\.meter\)/);
  assert.match(app, /beatsPerBar: patch\.meter\.beatsPerBar/);
  assert.match(app, /normalizeSession\(/);
  assert.match(app, /bioacousticState =/);
});

test('exposes bioacoustic presets in the existing local preset library', () => {
  assert.match(html, /<option value="bioacoustic">BIOACOUSTIC OBJECT<\/option>/);
  assert.match(app, /bioacoustic: 'Salva o objeto bioacústico/);
  assert.match(app, /kind === 'bioacoustic'/);
});

test('styles the banks as compact responsive additions with two distinct identities', () => {
  assert.match(styles, /\.sound-bank-panel/);
  assert.match(styles, /\.sound-bank-panel\.bank-biopunkprei/);
  assert.match(styles, /\.sound-bank-panel\.bank-dragon-fly/);
  assert.match(styles, /@media\s*\(max-width:\s*820px\)/);
});

test('pre-caches the sound-bank module and includes it in syntax checks', () => {
  assert.match(serviceWorker, /insectarium-iphone-v7/);
  assert.match(serviceWorker, /\.\/src\/sound-banks\.js/);
  assert.match(packageJson.scripts.check, /src\/sound-banks\.js/);
});
