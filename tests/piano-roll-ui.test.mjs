import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('both track and DJERIDUNG piano roll instances have independent controls', async () => {
  const html = await read('../index.html');
  for (const prefix of ['pianoRoll', 'djeridungPianoRoll']) {
    for (const suffix of ['Panel', 'Enabled', 'SnapToScale', 'TheorySource', 'Root', 'Scale', 'Editor']) {
      assert.match(html, new RegExp(`id="${prefix}${suffix}"`));
    }
  }
});

test('shared editor scopes every control lookup to its instance prefix', async () => {
  const source = await read('../src/piano-roll-ui.js');
  assert.match(source, /root\.querySelector\(`#\$\{prefix\}Editor`\)/);
  assert.match(source, /panel\.querySelector\(`#\$\{prefix\}Enabled`\)/);
  assert.match(source, /panel\.querySelector\(`#\$\{prefix\}SnapToScale`\)/);
  assert.doesNotMatch(source, /querySelector\('#pianoRoll(?:Enabled|TheorySource|Scale|Root)'\)/);
});

test('offline app shell precaches the new piano roll modules and uses a fresh cache version', async () => {
  const sw = await read('../sw.js');
  assert.match(sw, /insectarium-iphone-v34/);
  for (const path of ['piano-roll.js', 'piano-roll-ui.js', 'piano-roll-scheduler.js']) assert.ok(sw.includes(path));
  assert.match(sw, /styles\.css\?v=31/);
});


test('Piano Roll scale dropdown reads and writes the active tonal or atonal collection field', async () => {
  const source = await read('../src/piano-roll-ui.js');
  assert.match(source, /getPianoRollScaleField/);
  assert.match(source, /pianoRollScalePatch/);
  assert.match(source, /resolvePianoRollPitch/);
});
