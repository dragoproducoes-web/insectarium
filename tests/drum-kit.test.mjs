import test from 'node:test';
import assert from 'node:assert/strict';
import { createDrumKitPreset } from '../src/presets.js';
import {
  DRUM_KIT_SLOTS, createDefaultDrumKit, normalizeDrumKit, kitFromPreset,
} from '../src/drum-kit.js';

const VOICES = ['kick','snare','closed-hat','open-hat','low-tom','high-tom','clap','rim','shaker','metal-percussion'];

test('default kit exposes ten fixed silent slots with voice-specific DSP defaults', () => {
  const kit = createDefaultDrumKit(12);
  assert.deepEqual(DRUM_KIT_SLOTS.map(slot => slot.voice), VOICES);
  assert.equal(kit.slots.length, 10);
  assert.deepEqual(kit.slots.map(slot => slot.voice), VOICES);
  assert.ok(kit.slots.every(slot => slot.steps.length === 12 && slot.steps.every(step => step === false)));
  assert.equal(kit.slots[2].chokeGroup, 'hihat');
  assert.equal(kit.slots[3].chokeGroup, 'hihat');
  assert.equal(kit.slots[0].parameters.pitch, 48);
});

test('normalizes patterns to the current meter while preserving values and mix controls', () => {
  const kit = createDefaultDrumKit(16);
  kit.slots[0].steps[0] = true;
  kit.slots[0].steps[15] = true;
  kit.slots[0].level = 0.63;
  kit.slots[0].pan = -0.25;
  const normalized = normalizeDrumKit(kit, 12);
  assert.deepEqual(normalized.slots[0].steps, [true, ...Array(11).fill(false)]);
  assert.equal(normalized.slots[0].level, 0.63);
  assert.equal(normalized.slots[0].pan, -0.25);
});

test('rejects a slot whose voice does not match its fixed slot identity', () => {
  const kit = createDefaultDrumKit(16);
  kit.slots[0].voice = 'snare';
  assert.throws(() => normalizeDrumKit(kit, 16), /voice.*kick|kick.*voice/i);
});

test('rejects duplicate and unknown slot identities', () => {
  const kit = createDefaultDrumKit(16);
  kit.slots[1].id = kit.slots[0].id;
  assert.throws(() => normalizeDrumKit(kit, 16), /duplicate/i);
  const unknown = createDefaultDrumKit(16);
  unknown.slots[0].id = 'laser';
  assert.throws(() => normalizeDrumKit(unknown, 16), /unknown/i);
});

test('rejects malformed patterns and out-of-range mixer values', () => {
  const kit = createDefaultDrumKit(16);
  kit.slots[0].steps[2] = 1;
  assert.throws(() => normalizeDrumKit(kit, 16), /boolean/i);
  const second = createDefaultDrumKit(16);
  second.slots[0].level = 1.5;
  assert.throws(() => normalizeDrumKit(second, 16), /level/i);
});

test('versioned kit preset round-trips without losing slot patterns or DSP parameters', () => {
  const kit = createDefaultDrumKit(16);
  kit.slots[0].steps[0] = true;
  kit.slots[3].steps[7] = true;
  kit.slots[3].parameters.decay = 0.73;
  const preset = createDrumKitPreset({ name: 'BioPunk Prei — Kit 01', kit });
  assert.equal(preset.kind, 'kit');
  const restored = kitFromPreset(preset, 16);
  assert.deepEqual(restored, normalizeDrumKit(kit, 16));
});

test('rejects a non-kit preset in the kit adapter', () => {
  assert.throws(() => kitFromPreset({ kind: 'drum-piece', payload: {} }, 16), /kit/i);
});

test('matrix view model exposes ten ordered rows with meter-aware active cells', async () => {
  const { createDrumKitMatrixRows } = await import('../src/drum-kit.js');
  const kit = createDefaultDrumKit(16);
  kit.slots[0].steps[0] = true;
  kit.slots[0].steps[8] = true;
  const rows = createDrumKitMatrixRows(kit, 12);
  assert.equal(rows.length, 10);
  assert.equal(rows[0].id, 'kick');
  assert.equal(rows[0].cells.length, 12);
  assert.deepEqual(rows[0].cells.filter(cell => cell.active).map(cell => cell.index), [0, 8]);
  assert.equal(rows[2].id, 'closed-hat');
});

test('assigns an edited piece to its matching kit slot without changing pattern, mix or choke', async () => {
  const { assignDrumPieceToKitSlot } = await import('../src/drum-kit.js');
  const kit = createDefaultDrumKit(16);
  kit.slots[2].steps[3] = true;
  kit.slots[2].level = 0.41;
  kit.slots[2].pan = 0.25;
  kit.slots[2].chokeGroup = null;
  const updated = assignDrumPieceToKitSlot(kit, 'closed-hat', {
    id: 'hat-custom', voice: 'closed-hat', parameters: { pitch: 6100, decay: 0.19 },
  }, 16);
  assert.equal(updated.slots[2].presetId, 'hat-custom');
  assert.equal(updated.slots[2].parameters.pitch, 6100);
  assert.equal(updated.slots[2].steps[3], true);
  assert.equal(updated.slots[2].level, 0.41);
  assert.equal(updated.slots[2].pan, 0.25);
  assert.equal(updated.slots[2].chokeGroup, null);
});

test('refuses assigning a timbre to a different fixed kit voice', async () => {
  const { assignDrumPieceToKitSlot } = await import('../src/drum-kit.js');
  assert.throws(() => assignDrumPieceToKitSlot(createDefaultDrumKit(16), 'kick', {
    id: 'wrong', voice: 'snare', parameters: {},
  }, 16), /voice/i);
});

test('ships playable factory kits for straight, odd-meter and industrial patterns', async () => {
  const { DRUM_FACTORY_KITS } = await import('../src/drum-kit.js');
  assert.equal(DRUM_FACTORY_KITS.length, 3);
  const byId = Object.fromEntries(DRUM_FACTORY_KITS.map(preset => [preset.id, preset]));
  assert.equal(byId['biopulse-4-4'].payload.slots[0].steps.length, 16);
  assert.equal(byId['ritual-7-8'].payload.slots[0].steps.length, 14);
  assert.ok(byId['biopulse-4-4'].payload.slots.some(slot => slot.steps.some(Boolean)));
  assert.ok(byId['industrial-4-4'].payload.slots.find(slot => slot.voice === 'metal-percussion').steps.some(Boolean));
  for (const preset of DRUM_FACTORY_KITS) {
    const closed = preset.payload.slots.find(slot => slot.voice === 'closed-hat').steps;
    const open = preset.payload.slots.find(slot => slot.voice === 'open-hat').steps;
    assert.ok(closed.every((active, index) => !active || !open[index]), `${preset.name} does not program open and closed hats on the same step`);
  }
});

test('factory kit templates are deeply immutable and loading returns an editable copy', async () => {
  const { DRUM_FACTORY_KITS } = await import('../src/drum-kit.js');
  const source = DRUM_FACTORY_KITS[0];
  assert.ok(Object.isFrozen(source.payload));
  assert.ok(Object.isFrozen(source.payload.slots));
  assert.ok(Object.isFrozen(source.payload.slots[0].steps));
  const loaded = kitFromPreset(source, 16);
  assert.notEqual(loaded, source.payload);
  assert.notEqual(loaded.slots[0].steps, source.payload.slots[0].steps);
});
