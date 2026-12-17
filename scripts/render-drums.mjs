import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeWav24 } from '../src/core.js';
import { DRUM_FACTORY_PRESETS, renderDrumVoice } from '../src/drums.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sampleRate = 44100;
const outputDirectory = resolve(projectRoot, process.argv[2] || 'dist/drum-factory');
const spacerFrames = Math.round(sampleRate * 0.18);
const monoSegments = [];
const manifest = [];

function seedFromId(id) {
  let seed = 2166136261;
  for (const character of id) seed = Math.imul(seed ^ character.charCodeAt(0), 16777619);
  return seed >>> 0;
}

async function writeMonoWav(path, mono) {
  const wav = encodeWav24(mono, mono, sampleRate);
  await writeFile(path, Buffer.from(await wav.arrayBuffer()));
}

await mkdir(outputDirectory, { recursive: true });
for (let index = 0; index < DRUM_FACTORY_PRESETS.length; index += 1) {
  const preset = DRUM_FACTORY_PRESETS[index];
  const mono = renderDrumVoice(preset.voice, {
    sampleRate,
    velocity: 0.92,
    seed: seedFromId(preset.id),
    parameters: preset.parameters,
  });
  const fileName = `${String(index + 1).padStart(2, '0')}-${preset.id}.wav`;
  await writeMonoWav(resolve(outputDirectory, fileName), mono);
  monoSegments.push(mono, new Float32Array(spacerFrames));
  let peak = 0;
  let squareSum = 0;
  let zeroCrossings = 0;
  for (let sample = 0; sample < mono.length; sample += 1) {
    const value = mono[sample];
    peak = Math.max(peak, Math.abs(value));
    squareSum += value * value;
    if (sample > 0 && ((mono[sample - 1] < 0 && value >= 0) || (mono[sample - 1] >= 0 && value < 0))) zeroCrossings += 1;
  }
  manifest.push({
    id: preset.id,
    name: preset.name,
    voice: preset.voice,
    description: preset.description,
    durationSeconds: Number((mono.length / sampleRate).toFixed(4)),
    peak: Number(peak.toFixed(5)),
    rms: Number(Math.sqrt(squareSum / mono.length).toFixed(5)),
    zeroCrossingsPerSecond: Number((zeroCrossings / (mono.length / sampleRate)).toFixed(1)),
    file: fileName,
  });
}

const combinedLength = monoSegments.reduce((sum, segment) => sum + segment.length, 0);
const combined = new Float32Array(combinedLength);
let offset = 0;
for (const segment of monoSegments) {
  combined.set(segment, offset);
  offset += segment.length;
}
await writeMonoWav(resolve(outputDirectory, '00-factory-audition-all-voices.wav'), combined);
await writeFile(resolve(outputDirectory, 'manifest.json'), `${JSON.stringify({ sampleRate, bitDepth: 24, channels: 2, presets: manifest }, null, 2)}\n`);
console.log(`Rendered ${DRUM_FACTORY_PRESETS.length} deterministic presets to ${outputDirectory}`);
