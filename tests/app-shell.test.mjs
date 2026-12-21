import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

test('versions the offline cache when adding the drum editor modules', () => {
  assert.match(serviceWorker, /insectarium-iphone-v36/);
});

test('pre-caches the DSP and editor modules required by the application shell', () => {
  assert.match(serviceWorker, /\.\/src\/drums\.js/);
  assert.match(serviceWorker, /\.\/src\/drum-editor\.js/);
});

test('pre-caches the drum kit model and audio engine modules', () => {
  assert.match(serviceWorker, /\.\/src\/drum-kit\.js/);
  assert.match(serviceWorker, /\.\/src\/drum-audio\.js/);
});

test('pre-caches the bioacoustic object renderer required by the new lab', () => {
  assert.match(serviceWorker, /\.\/src\/bioacoustics\.js/);
});

test('includes the bioacoustic module and audition renderer in the syntax verification command', async () => {
  const packageJson = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(packageJson.scripts.check, /src\/bioacoustics\.js/);
  assert.match(packageJson.scripts.check, /scripts\/render-bioacoustics\.mjs/);
  assert.match(packageJson.scripts['render:bioacoustics'], /render-bioacoustics\.mjs/);
});

test('pre-caches the documented rhythm studies module required by the 2.9 library', () => {
  assert.match(serviceWorker, /\.\/src\/rhythm-studies\.js/);
});

test('pre-caches the seven-language help modules and root-level app icons', () => {
  assert.match(serviceWorker, /\.\/src\/i18n\.js/);
  assert.match(serviceWorker, /\.\/src\/quick-help\.js/);
  assert.match(serviceWorker, /\.\/icon-180\.png/);
  assert.match(serviceWorker, /\.\/icon-192\.png/);
  assert.match(serviceWorker, /\.\/icon-512\.png/);
  assert.match(serviceWorker, /\.\/icon-maskable-512\.png/);
});


test('includes one-click sequencer clear and an in-app manual dialog', async () => {
  const html = await (await import('node:fs/promises')).readFile(new URL('../index.html', import.meta.url), 'utf8');
  const app = await (await import('node:fs/promises')).readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(html, /id="clearSequencerBtn"/);
  assert.match(html, /id="manualDialog"/);
  assert.match(html, /<iframe[^>]+src="\.\/manual\.html"/);
  assert.match(app, /function clearSequencer\(\)/);
  assert.match(app, /clearSequencerBtn.*clearSequencer/s);
});

test('pre-caches the independent Djeridung and palette modules', () => {
  assert.match(serviceWorker, /\.\/src\/granular-layer\.js/);
  assert.match(serviceWorker, /\.\/src\/djeridung\.js/);
  assert.match(serviceWorker, /\.\/src\/djeridung-ui\.js/);
  assert.match(serviceWorker, /\.\/src\/palette\.js/);
});

test('includes Djeridung and palette modules in syntax verification', async () => {
  const packageJson = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(packageJson.scripts.check, /src\/djeridung\.js/);
  assert.match(packageJson.scripts.check, /src\/djeridung-ui\.js/);
  assert.match(packageJson.scripts.check, /src\/palette\.js/);
});


test('pre-caches the continuous granular scheduler in a fresh PWA cache version', () => {
  assert.match(serviceWorker,/insectarium-iphone-v36/);
  assert.match(serviceWorker,/\.\/src\/granular-layer\.js/);
});


test('pre-caches the dynamic mixer source registry and subgroup graph module', () => {
  assert.match(serviceWorker, /mixer-source-registry\.js/);
  assert.match(serviceWorker, /styles\.css\?v=33/);
});
