import test from 'node:test';
import assert from 'node:assert/strict';
import { SOUND_BANKS, getSoundBank, getBankPatch, getPatchMacroDefaults, applyPatchMacros } from '../src/sound-banks.js';
import { validatePreset } from '../src/presets.js';

const allPatches = SOUND_BANKS.flatMap(bank => bank.patches);

test('defines the two authorial banks with at least eight unique factory patches each', () => {
  assert.deepEqual(SOUND_BANKS.map(bank => bank.id), ['biopunkprei', 'dragon-fly']);
  for (const bank of SOUND_BANKS) {
    assert.ok(bank.patches.length >= 8);
    assert.equal(new Set(bank.patches.map(patch => patch.id)).size, bank.patches.length);
    assert.ok(bank.description.length > 30);
  }
  assert.equal(new Set(allPatches.map(patch => patch.id)).size, allPatches.length);
});

test('every factory patch validates through the existing versioned preset schema', () => {
  for (const patch of allPatches) {
    assert.equal(patch.preset.kind, patch.kind, patch.id);
    assert.equal(validatePreset(patch.preset).valid, true, `${patch.id}: ${validatePreset(patch.preset).errors.join('; ')}`);
    assert.equal(patch.macros.length, 4, patch.id);
    for (const macro of patch.macros) {
      assert.ok(macro.targets.length > 0, `${patch.id}/${macro.id} must do something`);
      assert.equal(macro.default, 0.5);
    }
  }
});

test('neutral macro values reproduce the exact factory payload', () => {
  for (const patch of allPatches) {
    const result = applyPatchMacros(patch, getPatchMacroDefaults(patch));
    assert.deepEqual(result.payload, patch.preset.payload, patch.id);
  }
});

test('macro changes are bounded, deterministic and derived from the immutable factory payload', () => {
  const patch = allPatches.find(item => item.macros.some(macro => macro.targets.length));
  const macro = patch.macros[0];
  const values = getPatchMacroDefaults(patch);
  values[macro.id] = 1;
  const first = applyPatchMacros(patch, values);
  const second = applyPatchMacros(patch, values);
  assert.deepEqual(first, second);
  assert.notDeepEqual(first.payload, patch.preset.payload);
  assert.deepEqual(applyPatchMacros(patch, getPatchMacroDefaults(patch)).payload, patch.preset.payload);
});

test('rejects invalid macro values, unknown macro IDs and unsafe target paths', () => {
  const patch = allPatches[0];
  assert.throws(() => applyPatchMacros(patch, { [patch.macros[0].id]: NaN }), /finite|range|macro/i);
  assert.throws(() => applyPatchMacros(patch, JSON.parse('{"__proto__":1}')), /macro|unknown/i);
  const unsafe = { ...patch, macros: [{ ...patch.macros[0], targets: [{ path: '__proto__.polluted', min: 0, center: 1, max: 2 }] }] };
  assert.throws(() => applyPatchMacros(unsafe, { [unsafe.macros[0].id]: 1 }), /path|unsafe|target/i);
});

test('bank and patch lookup reject unknown identifiers and return detached data', () => {
  assert.throws(() => getSoundBank('missing'), /bank/i);
  assert.throws(() => getBankPatch('biopunkprei', 'missing'), /patch/i);
  const patch = getBankPatch('biopunkprei', 'biopunkprei-chitin-pulse');
  patch.preset.payload.params.frequency = 9999;
  assert.notEqual(getBankPatch('biopunkprei', 'biopunkprei-chitin-pulse').preset.payload.params.frequency, 9999);
});


test('every macro on every patch changes its mapped payload and keeps the preset valid at both extremes', () => {
  for (const patch of allPatches) {
    for (const macro of patch.macros) {
      for (const value of [0, 1]) {
        const values = getPatchMacroDefaults(patch);
        values[macro.id] = value;
        const changed = applyPatchMacros(patch, values);
        assert.notDeepEqual(changed.payload, patch.preset.payload, `${patch.id}/${macro.id}/${value}`);
        assert.equal(validatePreset(changed).valid, true, `${patch.id}/${macro.id}/${value}`);
      }
    }
  }
});


test('Seven Cell carries its 7/8 meter as patch metadata for an intentional metric load', () => {
  const patch = getBankPatch('biopunkprei', 'biopunkprei-seven-cell');
  assert.deepEqual(patch.meter, { beatsPerBar: 7, beatUnit: 8 });
  assert.equal(patch.preset.payload.slots[0].steps.length, 14);
});
