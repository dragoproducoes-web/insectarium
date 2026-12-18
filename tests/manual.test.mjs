import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const manual = await readFile(new URL('../manual.html', import.meta.url), 'utf8');
const app = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('beginner manual includes the core illustrated concepts and first-session exercise', () => {
  for (const item of ['synthesis-basics','signal-flow','sequencer-grid','envelope-diagram','mixer-flow','primeiro-exercicio']) assert.match(manual, new RegExp(`id="${item}"|aria-labelledby="${item}"`));
  assert.match(manual, /<svg[\s\S]*<\/svg>/);
  assert.match(manual, /frequência|frequencia/i);
  assert.match(manual, /filtro/i);
  assert.match(manual, /envelope/i);
});

test('manual links to controls that actually exist in the application', () => {
  const ids = [...app.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  const links = [...manual.matchAll(/href="(?:\.\/index\.html)?#([^"]+)"/g)].map(match => match[1]);
  const appControlLinks = links.filter(id => ['bpm','playBtn','soundBankTabs','addTrackBtn','trackSourceType','micRecordBtn','mixerPanel','saveBtn'].includes(id));
  assert.ok(appControlLinks.length >= 6);
  for (const id of appControlLinks) assert.ok(ids.includes(id), `manual link #${id} should point to a real app control`);
});

test('manual contains a print stylesheet and visible table of contents', () => {
  assert.match(manual, /@media\s+print/);
  assert.match(manual, /SUMÁRIO|CONTENTS/i);
  assert.match(app, /id="manualDialog"/);
  assert.match(app, /<iframe[^>]+src="\.\/manual\.html"/);
});
