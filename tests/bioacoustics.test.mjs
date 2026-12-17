import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIOACOUSTIC_OBJECTS,
  BIOACOUSTIC_PARAMETER_RANGES,
  createBioacousticParameters,
  normalizeBioacousticParameters,
  renderBioacousticObject,
} from '../src/bioacoustics.js';

function fingerprint(samples) {
  let hash = 2166136261;
  for (let index = 0; index < samples.length; index += Math.max(1, Math.floor(samples.length / 2048))) {
    hash ^= Math.round((samples[index] + 1) * 100000);
    hash = Math.imul(hash, 16777619);
  }
  return `${samples.length}:${hash >>> 0}`;
}

test('catalog exposes ten distinct, documented bioacoustic mechanisms', () => {
  assert.equal(BIOACOUSTIC_OBJECTS.length, 10);
  assert.equal(new Set(BIOACOUSTIC_OBJECTS.map(item => item.id)).size, 10);
  for (const item of BIOACOUSTIC_OBJECTS) {
    assert.ok(item.name.length >= 3);
    assert.ok(item.mechanism.length >= 20);
    assert.ok(Object.keys(BIOACOUSTIC_PARAMETER_RANGES[item.id]).length >= 4);
  }
});

test('every object renders deterministic finite samples within the output ceiling', () => {
  for (const item of BIOACOUSTIC_OBJECTS) {
    const options = { sampleRate: 44100, duration: 0.42, seed: 90210 };
    const first = renderBioacousticObject(item.id, options);
    const second = renderBioacousticObject(item.id, options);
    assert.ok(first instanceof Float32Array, item.id);
    assert.equal(first.length, second.length, item.id);
    assert.equal(fingerprint(first), fingerprint(second), item.id);
    let peak = 0;
    for (const sample of first) {
      assert.ok(Number.isFinite(sample), item.id);
      peak = Math.max(peak, Math.abs(sample));
    }
    assert.ok(peak > 0.01, `${item.id} must not render silence`);
    assert.ok(peak <= 0.88001, `${item.id} exceeded the ceiling: ${peak}`);
  }
});

test('factory objects have distinct signal fingerprints', () => {
  const fingerprints = BIOACOUSTIC_OBJECTS.map(item => fingerprint(renderBioacousticObject(item.id, { sampleRate: 22050, duration: 0.5, seed: 1234 })));
  assert.equal(new Set(fingerprints).size, BIOACOUSTIC_OBJECTS.length);
});

test('each exposed parameter changes its object signal', () => {
  for (const item of BIOACOUSTIC_OBJECTS) {
    const defaults = createBioacousticParameters(item.id);
    const baseline = fingerprint(renderBioacousticObject(item.id, { sampleRate: 22050, duration: 0.5, seed: 77, parameters: defaults }));
    for (const [key, [minimum, maximum]] of Object.entries(BIOACOUSTIC_PARAMETER_RANGES[item.id])) {
      const changed = { ...defaults, [key]: defaults[key] === maximum ? minimum : maximum };
      const result = fingerprint(renderBioacousticObject(item.id, { sampleRate: 22050, duration: 0.5, seed: 77, parameters: changed }));
      assert.notEqual(result, baseline, `${item.id}.${key} must affect the rendered signal`);
    }
  }
});

test('parameter normalization rejects unknown, non-finite and wrong-type inputs and clamps finite values', () => {
  const id = BIOACOUSTIC_OBJECTS[0].id;
  assert.throws(() => normalizeBioacousticParameters(id, { invented: 1 }), /Unknown parameter/);
  assert.throws(() => normalizeBioacousticParameters(id, { ...createBioacousticParameters(id), frequency: Infinity }), /finite/);
  assert.throws(() => normalizeBioacousticParameters(id, { ...createBioacousticParameters(id), frequency: '100' }), /finite/);
  const [minimum, maximum] = BIOACOUSTIC_PARAMETER_RANGES[id].frequency;
  assert.equal(normalizeBioacousticParameters(id, { ...createBioacousticParameters(id), frequency: maximum * 10 }).frequency, maximum);
  assert.equal(normalizeBioacousticParameters(id, { ...createBioacousticParameters(id), frequency: minimum / 10 }).frequency, minimum);
});

test('renderer validates IDs, seed, sample rate and duration limits', () => {
  assert.throws(() => renderBioacousticObject('unknown', {}), /Unsupported/);
  assert.throws(() => renderBioacousticObject(BIOACOUSTIC_OBJECTS[0].id, { seed: 1.5 }), /seed/);
  assert.throws(() => renderBioacousticObject(BIOACOUSTIC_OBJECTS[0].id, { sampleRate: 7999 }), /sampleRate/);
  assert.throws(() => renderBioacousticObject(BIOACOUSTIC_OBJECTS[0].id, { sampleRate: 192001 }), /sampleRate/);
  assert.throws(() => renderBioacousticObject(BIOACOUSTIC_OBJECTS[0].id, { duration: 0.01 }), /duration/);
  assert.throws(() => renderBioacousticObject(BIOACOUSTIC_OBJECTS[0].id, { duration: 4.01 }), /duration/);
});

test('renderer honors sample rate and duration and does not share mutable defaults', () => {
  const id = BIOACOUSTIC_OBJECTS[0].id;
  const a = renderBioacousticObject(id, { sampleRate: 16000, duration: 0.25 });
  const b = renderBioacousticObject(id, { sampleRate: 48000, duration: 0.5 });
  assert.equal(a.length, 4000);
  assert.equal(b.length, 24000);
  const first = createBioacousticParameters(id);
  first.frequency = 123;
  assert.notEqual(createBioacousticParameters(id).frequency, 123);
});

function fakeAudioContext() {
  const calls = [];
  const context = {
    sampleRate: 48000, currentTime: 6, state: 'running', destination: {},
    async resume() { calls.push('resume'); },
    createBuffer(channels, length, sampleRate) {
      calls.push(['buffer', channels, length, sampleRate]);
      const data = new Float32Array(length);
      return { getChannelData: () => data };
    },
    createBufferSource() {
      const source = {
        connect(target) { calls.push(['source-connect', target]); },
        start(at) { calls.push(['start', at]); },
        stop() { calls.push('stop'); source.onended?.(); },
        disconnect() { calls.push('source-disconnect'); },
      };
      return source;
    },
    createGain() {
      return { gain: { value: 1 }, connect(target) { calls.push(['gain-connect', target]); }, disconnect() { calls.push('gain-disconnect'); } };
    },
    async close() { calls.push('close'); this.state = 'closed'; },
  };
  return { context, calls };
}

test('isolated preview uses a dedicated context, the context clock and explicit cleanup', async () => {
  const { context, calls } = fakeAudioContext();
  const { BioacousticPreview } = await import('../src/bioacoustics.js');
  const preview = new BioacousticPreview({ contextFactory: () => context });
  await preview.play('cricket-rail', { seed: 44, duration: 0.1 });
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'start' && call[1] === 6));
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'buffer' && call[3] === 48000));
  assert.equal(preview.isPlaying, true);
  preview.stop();
  assert.equal(preview.isPlaying, false);
  assert.ok(calls.includes('stop'));
  await preview.destroy();
  assert.ok(calls.includes('close'));
});

test('stop cancels a bioacoustic preview waiting for context resume', async () => {
  const { context, calls } = fakeAudioContext();
  context.state = 'suspended';
  let releaseResume;
  const resumePromise = new Promise(resolve => { releaseResume = () => { context.state = 'running'; resolve(); }; });
  context.resume = () => resumePromise;
  const { BioacousticPreview } = await import('../src/bioacoustics.js');
  const preview = new BioacousticPreview({ contextFactory: () => context });
  const pending = preview.play('air-jet-whistle');
  preview.stop();
  releaseResume();
  await pending;
  assert.equal(calls.filter(call => Array.isArray(call) && call[0] === 'start').length, 0);
  assert.equal(preview.isPlaying, false);
  await preview.destroy();
});

test('a failed source start disconnects the partially created preview graph', async () => {
  const { context, calls } = fakeAudioContext();
  context.createBufferSource = () => ({
    connect(target) { calls.push(['source-connect', target]); },
    start() { throw new Error('source start failed'); },
    stop() { calls.push('stop'); },
    disconnect() { calls.push('source-disconnect'); },
  });
  const { BioacousticPreview } = await import('../src/bioacoustics.js');
  const preview = new BioacousticPreview({ contextFactory: () => context });
  await assert.rejects(preview.play('cricket-rail'), /source start failed/);
  assert.ok(calls.includes('source-disconnect'));
  assert.ok(calls.includes('gain-disconnect'));
  assert.equal(preview.isPlaying, false);
  await preview.destroy();
});

test('a newer bioacoustic preview supersedes an older one waiting for context resume', async () => {
  const { context, calls } = fakeAudioContext();
  context.state = 'suspended';
  let releaseResume;
  const resumePromise = new Promise(resolve => { releaseResume = () => { context.state = 'running'; resolve(); }; });
  context.resume = () => resumePromise;
  const { BioacousticPreview } = await import('../src/bioacoustics.js');
  const preview = new BioacousticPreview({ contextFactory: () => context });
  const first = preview.play('cricket-rail');
  const second = preview.play('air-jet-whistle');
  releaseResume();
  await Promise.all([first, second]);
  assert.equal(calls.filter(call => Array.isArray(call) && call[0] === 'start').length, 1);
  preview.stop();
  await preview.destroy();
});

test('velocity zero is silent and invalid velocity values are rejected', () => {
  const id = BIOACOUSTIC_OBJECTS[0].id;
  const silent = renderBioacousticObject(id, { sampleRate: 8000, duration: 0.08, velocity: 0 });
  assert.ok(silent.every(sample => sample === 0));
  assert.throws(() => renderBioacousticObject(id, { velocity: -0.1 }), /velocity/);
  assert.throws(() => renderBioacousticObject(id, { velocity: 1.1 }), /velocity/);
});

test('different seeds produce different stochastic object realizations', () => {
  const id = 'wing-crepitation';
  const a = renderBioacousticObject(id, { sampleRate: 22050, duration: 0.6, seed: 111 });
  const b = renderBioacousticObject(id, { sampleRate: 22050, duration: 0.6, seed: 222 });
  assert.notEqual(fingerprint(a), fingerprint(b));
});

test('preview level is constrained to a safe normalized range', async () => {
  const { context, calls } = fakeAudioContext();
  const { BioacousticPreview } = await import('../src/bioacoustics.js');
  const preview = new BioacousticPreview({ contextFactory: () => context });
  await assert.rejects(preview.play('cricket-rail', { level: 1.1 }), /level/);
  assert.equal(calls.some(call => Array.isArray(call) && call[0] === 'start'), false);
  await preview.destroy();
});
