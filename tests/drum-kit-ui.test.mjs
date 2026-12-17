import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

test('exposes the ten-piece drum kit matrix and selected-slot mixer controls', () => {
  for (const id of ['drumKitSlotSelect','drumKitMatrix','drumKitLevel','drumKitPan','drumKitChokeGroup','drumKitPresetSelect']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(html, /DRUM KIT SEQUENCER/);
  assert.match(app, /dataset\.kitStep/);
});

test('connects the drum piece lab to kit assignment and versioned kit actions', () => {
  for (const id of ['drumKitAssignBtn','drumKitSaveBtn','drumKitLoadBtn','drumKitDuplicateBtn','drumKitExportBtn','drumKitImportBtn']) {
    assert.match(html, new RegExp(`id="${id}"`));
  }
  assert.match(app, /applyDrumEditorToKitSlot/);
  assert.match(app, /createDrumKitPreset/);
  assert.match(app, /kitFromPreset/);
  assert.match(app, /DRUM_FACTORY_KITS/);
  assert.match(app, /importDrumKitPresetFile/);
});
