import test from 'node:test';
import assert from 'node:assert/strict';
import { createPaletteController, DEFAULT_PALETTE, PALETTE_OPTIONS, normalizePalette } from '../src/palette.js';

function makeRoot() {
  const attributes = new Map();
  const selector = { value: '' };
  const meta = { content: '' };
  return {
    attributes, selector, meta,
    documentElement: { setAttribute(key, value) { attributes.set(key, value); } },
    getElementById(id) { return id === 'paletteSelect' ? selector : null; },
    querySelector(selectorName) { return selectorName === 'meta[name="theme-color"]' ? meta : null; },
  };
}

test('uses Bioluminescent Canopy as the bright default and exposes three preserved choices', () => {
  assert.equal(DEFAULT_PALETTE, 'bioluminescent');
  assert.deepEqual(PALETTE_OPTIONS.map(item => item.id), ['bioluminescent', 'neon', 'forest']);
  assert.equal(normalizePalette('forest'), 'forest');
  assert.equal(normalizePalette('unknown'), DEFAULT_PALETTE);
});

test('applies the selected palette to document, theme-color and selector', () => {
  const root = makeRoot();
  const storage = { getItem: () => null, setItem() {} };
  const controller = createPaletteController({ root, storage });
  assert.equal(controller.init(), 'bioluminescent');
  assert.equal(root.attributes.get('data-palette'), 'bioluminescent');
  assert.equal(root.selector.value, 'bioluminescent');
  assert.notEqual(root.meta.content, '');
  controller.setPalette('neon');
  assert.equal(root.attributes.get('data-palette'), 'neon');
  assert.equal(root.selector.value, 'neon');
  assert.equal(controller.palette, 'neon');
});

test('restores the saved palette and persists subsequent user choices', () => {
  const root = makeRoot();
  const writes = [];
  const storage = { getItem: () => 'forest', setItem: (key, value) => writes.push([key, value]) };
  const controller = createPaletteController({ root, storage });
  assert.equal(controller.init(), 'forest');
  controller.setPalette('bioluminescent');
  assert.deepEqual(writes.at(-1), ['insectarium-palette', 'bioluminescent']);
});

test('invalid saved choices and blocked storage fall back safely without breaking startup', () => {
  const root = makeRoot();
  const storage = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
  const controller = createPaletteController({ root, storage });
  assert.doesNotThrow(() => controller.init());
  assert.equal(controller.palette, DEFAULT_PALETTE);
  assert.doesNotThrow(() => controller.setPalette('invalid'));
  assert.equal(controller.palette, DEFAULT_PALETTE);
});
