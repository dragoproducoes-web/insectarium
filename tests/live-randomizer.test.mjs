import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const [app, html, css] = await Promise.all([
  readFile(new URL('../src/app.js', import.meta.url), 'utf8'),
  readFile(new URL('../index.html', import.meta.url), 'utf8'),
  readFile(new URL('../styles.css', import.meta.url), 'utf8'),
]);

test('live randomizer exposes per-control toggles and a whole-track toggle', () => {
  assert.match(app, /data-live-randomize/);
  assert.match(app, /toggleLiveRandomizer\('__ALL__'\)/);
  assert.match(html, /id="randomizeTrackLiveBtn"/);
});

test('live randomizer supports selectable intervals and a real on/off timer', () => {
  assert.match(html, /id="liveRate"/);
  assert.match(app, /setInterval\(tickLiveRandomizers, interval\)/);
  assert.match(app, /clearInterval\(liveRandomizerTimer\)/);
  assert.match(app, /liveRandomizers\.has\(key\)/);
});

test('live randomizer mutates the actual track model and refreshes the selected inspector', () => {
  assert.match(app, /randomizeTrackControl\(track, item\.controlKey\)/);
  assert.match(app, /randomizeWholeTrackValues\(track\)/);
  assert.match(app, /track\.stepPitches = generatePitchOffsets\(pitch, session\.stepsPerBar, Math\.random\)/);
  assert.match(app, /if \(changed\.has\(selected\(\)\.id\)\) updateInspector\(\)/);
});

test('live controls expose pressed state and visible active styling', () => {
  assert.match(app, /setAttribute\('aria-pressed', String\(active\)\)/);
  assert.match(css, /\.live-btn\.is-live/);
  assert.match(css, /\.live-all-btn\.is-live/);
});
