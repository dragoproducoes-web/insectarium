import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { encodeWav24 } from '../src/core.js';
import { BIOACOUSTIC_OBJECTS, createBioacousticParameters, renderBioacousticObject } from '../src/bioacoustics.js';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sampleRate = 44100;
const duration = 1.25;
const outputDirectory = resolve(projectRoot, process.argv[2] || 'dist/bioacoustic-objects');
const spacer = new Float32Array(Math.round(sampleRate * 0.22));
const segments = [];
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
for (let index = 0; index < BIOACOUSTIC_OBJECTS.length; index += 1) {
  const item = BIOACOUSTIC_OBJECTS[index];
  const parameters = createBioacousticParameters(item.id);
  const samples = renderBioacousticObject(item.id, { sampleRate, duration, seed: seedFromId(item.id), velocity: 0.92, parameters });
  const file = `${String(index + 1).padStart(2, '0')}-${item.id}.wav`;
  await writeMonoWav(resolve(outputDirectory, file), samples);
  let peak = 0; let squareSum = 0; let zeroCrossings = 0;
  for (let sample = 0; sample < samples.length; sample += 1) {
    const value = samples[sample]; peak = Math.max(peak, Math.abs(value)); squareSum += value * value;
    if (sample > 0 && ((samples[sample - 1] < 0 && value >= 0) || (samples[sample - 1] >= 0 && value < 0))) zeroCrossings += 1;
  }
  manifest.push({ id: item.id, name: item.name, family: item.family, mechanism: item.mechanism, note: item.note,
    parameters, durationSeconds: Number((samples.length / sampleRate).toFixed(4)), peak: Number(peak.toFixed(5)),
    rms: Number(Math.sqrt(squareSum / samples.length).toFixed(5)),
    zeroCrossingsPerSecond: Number((zeroCrossings / duration).toFixed(1)), file });
  segments.push(samples, spacer);
}

const combined = new Float32Array(segments.reduce((sum, segment) => sum + segment.length, 0));
let offset = 0;
for (const segment of segments) { combined.set(segment, offset); offset += segment.length; }
await writeMonoWav(resolve(outputDirectory, '00-bioacoustic-object-audition.wav'), combined);
await writeFile(resolve(outputDirectory, 'manifest.json'), `${JSON.stringify({ sampleRate, bitDepth: 24, channels: 2, objects: manifest }, null, 2)}\n`);
console.log(`Rendered ${manifest.length} bioacoustic objects to ${outputDirectory}`);
