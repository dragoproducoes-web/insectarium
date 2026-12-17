import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeWav24 } from '../src/core.js';
import { SOUND_BANKS, getPatchMacroDefaults } from '../src/sound-banks.js';
import { renderSoundBankPatchOffline } from '../src/sound-bank-renderer.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sampleRate = 44100;
const outputDirectory = resolve(projectRoot, process.argv[2] || 'dist/sound-banks');
const spacer = { left: new Float32Array(Math.round(sampleRate * 0.3)), right: new Float32Array(Math.round(sampleRate * 0.3)) };
const segments = [];
const manifest = [];

function seedFromId(id) {
  let seed = 2166136261;
  for (const character of id) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  return seed >>> 0;
}

function measure(left, right) {
  let peak = 0; let squareSum = 0; let crossings = 0; let previous = 0;
  for (let index = 0; index < left.length; index += 1) {
    const mono = (left[index] + right[index]) * 0.5;
    peak = Math.max(peak, Math.abs(left[index]), Math.abs(right[index]));
    squareSum += (left[index] ** 2 + right[index] ** 2) * 0.5;
    if (index > 0 && ((previous < 0 && mono >= 0) || (previous >= 0 && mono < 0))) crossings += 1;
    previous = mono;
  }
  const durationSeconds = left.length / sampleRate;
  return {
    durationSeconds: Number(durationSeconds.toFixed(4)),
    peak: Number(peak.toFixed(6)),
    rms: Number(Math.sqrt(squareSum / Math.max(1, left.length)).toFixed(6)),
    zeroCrossingsPerSecond: Number((crossings / durationSeconds).toFixed(2)),
  };
}

async function writeWav(path, left, right) {
  const blob = encodeWav24(left, right, sampleRate);
  await writeFile(path, Buffer.from(await blob.arrayBuffer()));
}

await mkdir(outputDirectory, { recursive: true });
let index = 0;
for (const bank of SOUND_BANKS) {
  const bankSegments = [];
  for (const patch of bank.patches) {
    index += 1;
    const rendered = renderSoundBankPatchOffline(patch, { sampleRate, seed: seedFromId(patch.id) });
    const filename = `${String(index).padStart(2, '0')}-${bank.id}-${patch.id.replace(`${bank.id}-`, '')}.wav`;
    await writeWav(resolve(outputDirectory, filename), rendered.left, rendered.right);
    const metrics = measure(rendered.left, rendered.right);
    manifest.push({
      bankId: bank.id, bankName: bank.name, bankSubtitle: bank.subtitle,
      patchId: patch.id, patchName: patch.preset.name, kind: patch.kind, meter: patch.meter || null,
      description: patch.description, tags: patch.tags,
      presetId: patch.preset.id, schemaVersion: patch.preset.schemaVersion,
      macroDefaults: getPatchMacroDefaults(patch),
      macroDefinitions: patch.macros,
      payload: patch.preset.payload,
      sampleRate, bitDepth: 24, channels: 2, renderMethod: 'deterministic offline audition renderer; separate from live Web Audio playback',
      ...metrics, filename,
    });
    bankSegments.push(rendered);
    segments.push(rendered, spacer);
  }
  const bankLength = bankSegments.reduce((sum, item) => sum + item.left.length, 0) + spacer.left.length * Math.max(0, bankSegments.length - 1);
  const bankLeft = new Float32Array(bankLength); const bankRight = new Float32Array(bankLength);
  let offset = 0;
  for (let item = 0; item < bankSegments.length; item += 1) {
    bankLeft.set(bankSegments[item].left, offset); bankRight.set(bankSegments[item].right, offset);
    offset += bankSegments[item].left.length;
    if (item < bankSegments.length - 1) offset += spacer.left.length;
  }
  await writeWav(resolve(outputDirectory, `${bank.id}-audition.wav`), bankLeft, bankRight);
}

const combinedLength = segments.reduce((sum, item) => sum + item.left.length, 0);
const combinedLeft = new Float32Array(combinedLength); const combinedRight = new Float32Array(combinedLength);
let offset = 0;
for (const segment of segments) {
  combinedLeft.set(segment.left, offset); combinedRight.set(segment.right, offset);
  offset += segment.left.length;
}
await writeWav(resolve(outputDirectory, '00-insectarium-stage-2-6-complete-audition.wav'), combinedLeft, combinedRight);
await writeFile(resolve(outputDirectory, 'manifest.json'), `${JSON.stringify({
  stage: '2.6', title: 'BioPunkPrei / Dragon Fly', sampleRate, bitDepth: 24, channels: 2,
  patchCount: manifest.length, banks: SOUND_BANKS.map(bank => ({ id: bank.id, name: bank.name, subtitle: bank.subtitle, description: bank.description, culturalNote: bank.culturalNote, patchCount: bank.patches.length })),
  patches: manifest,
}, null, 2)}\n`);
console.log(`Rendered ${manifest.length} patches across ${SOUND_BANKS.length} banks to ${outputDirectory}`);
console.log(`Combined audition: ${resolve(outputDirectory, '00-insectarium-stage-2-6-complete-audition.wav')}`);
