import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('BIOACOUSTIC OBJECT LAB exposes its selector, mechanism description, audition and export controls', () => {
  for (const id of ['bioacousticObjectSelect','bioacousticObjectName','bioacousticObjectNote','bioacousticMechanism','bioacousticStatus','bioacousticPreviewBtn','bioacousticStopBtn','bioacousticExportBtn','bioacousticParameterGrid','bioacousticDuration','bioacousticDurationValue']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing #${id}`);
    assert.ok(app.includes(`#${id}`) || app.includes(`'${id}'`), `application does not use #${id}`);
  }
  assert.match(html, /BIOACOUSTIC OBJECT LAB/);
  assert.match(app, /bindBioacousticControls\(\)/);
  assert.match(app, /renderBioacousticLab\(\)/);
  assert.match(app, /renderBioacousticObject\(/);
});

test('object parameter controls are generated from the DSP schema and the panel has responsive layouts', () => {
  assert.match(app, /Object\.entries\(BIOACOUSTIC_PARAMETER_RANGES\[bioacousticState\.id\]\)/);
  assert.match(app, /bioacousticState\.parameters\[key\] = Number\(input\.value\)/);
  assert.match(css, /\.bioacoustic-controls\s*\{[^}]*grid-template-columns:repeat\(4/);
  assert.match(css, /@media\(max-width:480px\)[\s\S]*\.bioacoustic-controls/);
});
