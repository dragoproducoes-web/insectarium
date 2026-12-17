import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

test('DRUM PIECE LAB provides every action target bound by the application', () => {
  const ids = [
    'drumEditorStatus', 'drumFamilySelect', 'drumVoiceSelect', 'drumPresetSelect',
    'drumLoadPresetBtn', 'drumVoiceTitle', 'drumParameterGrid', 'drumPresetName',
    'drumPreviewBtn', 'drumPreviewStopBtn', 'drumSlotAStatus', 'drumSlotBStatus',
    'drumCaptureABtn', 'drumCaptureBBtn', 'drumPlayABtn', 'drumPlayBBtn',
    'drumResetBtn', 'drumSaveBtn', 'drumApplyBtn', 'drumDuplicateBtn',
    'drumExportBtn', 'drumImportBtn', 'drumPresetFile',
  ];
  for (const id of ids) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `missing #${id}`);
    const dynamicSlotTarget = id === 'drumSlotAStatus' || id === 'drumSlotBStatus';
    assert.ok(dynamicSlotTarget ? app.includes('#drumSlot${slot}Status') : app.includes(`#${id}`), `application does not bind #${id}`);
  }
});

test('parameter controls are generated from the DSP range table rather than hard-coded subsets', () => {
  assert.match(app, /Object\.entries\(DRUM_PARAMETER_RANGES\[voice\]\)/);
  assert.match(app, /updateDrumParameter\(drumEditorState, key, Number\(input\.value\)\)/);
});
