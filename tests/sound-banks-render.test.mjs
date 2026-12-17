import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SOUND_BANKS } from '../src/sound-banks.js';
import { renderSoundBankPatchOffline } from '../src/sound-bank-renderer.js';

const patches = SOUND_BANKS.flatMap(bank => bank.patches);

test('offline audition renderer produces deterministic stereo audio for every factory patch', () => {
  for (const patch of patches) {
    const first = renderSoundBankPatchOffline(patch, { sampleRate: 8000, seed: 260617 });
    const second = renderSoundBankPatchOffline(patch, { sampleRate: 8000, seed: 260617 });
    assert.equal(first.sampleRate, 8000, patch.id);
    assert.ok(first.left.length > 0 && first.left.length === first.right.length, patch.id);
    assert.deepEqual(first.left, second.left, patch.id);
    assert.deepEqual(first.right, second.right, patch.id);
    let peak = 0;
    let energy = 0;
    for (let index = 0; index < first.left.length; index += 1) {
      assert.ok(Number.isFinite(first.left[index]) && Number.isFinite(first.right[index]), patch.id);
      peak = Math.max(peak, Math.abs(first.left[index]), Math.abs(first.right[index]));
      energy += first.left[index] ** 2 + first.right[index] ** 2;
    }
    assert.ok(peak > 0.001, `${patch.id} must be audible`);
    assert.ok(peak <= 0.88, `${patch.id} exceeds the output ceiling`);
    assert.ok(energy > 0, patch.id);
  }
});

test('offline renderer refuses unknown patch kinds and invalid render settings', () => {
  assert.throws(() => renderSoundBankPatchOffline({ kind: 'alien', preset: { payload: {} } }), /kind|patch/i);
  assert.throws(() => renderSoundBankPatchOffline(patches[0], { sampleRate: 1000 }), /sampleRate/i);
  assert.throws(() => renderSoundBankPatchOffline({ ...patches[0], preset: { ...patches[0].preset, payload: { ...patches[0].preset.payload, params: { frequency: NaN } } } }), /invalid|preset|finite/i);
});

test('audition script and syntax check are registered in package metadata', async () => {
  const packageJson = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(packageJson.scripts['render:sound-banks'], /render-sound-banks\.mjs/);
  assert.match(packageJson.scripts.check, /src\/sound-bank-renderer\.js/);
  assert.match(packageJson.scripts.check, /scripts\/render-sound-banks\.mjs/);
  await readFile(new URL('../scripts/render-sound-banks.mjs', import.meta.url), 'utf8');
});
