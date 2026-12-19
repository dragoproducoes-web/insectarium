import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');

test('PWA declares landscape as its preferred orientation', () => {
  assert.equal(manifest.orientation, 'landscape');
});

test('viewport prevents user-initiated zoom', () => {
  assert.match(html, /<meta name="viewport" content="[^"]*maximum-scale=1[^"]*user-scalable=no[^"]*">/);
});

test('portrait touch devices receive an accessible landscape-only notice', () => {
  assert.match(html, /id="orientationLockNotice"[^>]*role="status"/);
  assert.match(styles, /@media[^{}]*orientation:\s*portrait[^{}]*pointer:\s*coarse/);
  assert.match(styles, /body\s*>\s*:not\(#orientationLockNotice\)/);
});

test('touch layout blocks pinch zoom while allowing normal one-finger scrolling', () => {
  assert.match(styles, /touch-action:\s*pan-x\s+pan-y/);
  assert.match(html, /gesturestart/);
  assert.match(html, /gesturechange/);
  assert.match(html, /gestureend/);
  assert.match(html, /event\.touches\.length\s*>\s*1/);
});
