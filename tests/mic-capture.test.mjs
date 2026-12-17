import test from 'node:test';
import assert from 'node:assert/strict';
import { mergeMicrophoneChunks, normalizeMicrophoneConstraints } from '../src/mic-capture.js';

test('microphone constraints preserve field recording dynamics and disable browser processing', () => {
  const constraints = normalizeMicrophoneConstraints(48000);
  assert.equal(constraints.audio.echoCancellation, false);
  assert.equal(constraints.audio.noiseSuppression, false);
  assert.equal(constraints.audio.autoGainControl, false);
  assert.deepEqual(constraints.audio.sampleRate, { ideal: 48000 });
  assert.equal(constraints.video, false);
});

test('microphone chunk merge preserves stereo samples and frame count', () => {
  const result = mergeMicrophoneChunks([
    new Float32Array([0.1, 0.2]),
    new Float32Array([0.3]),
  ], [
    new Float32Array([-0.1, -0.2]),
    new Float32Array([-0.3]),
  ]);
  assert.equal(result.frames, 3);
  assert.deepEqual(Array.from(result.left), [0.1, 0.2, 0.3]);
  assert.deepEqual(Array.from(result.right), [-0.1, -0.2, -0.3]);
});

test('mono microphone chunks are duplicated to the right channel', () => {
  const result = mergeMicrophoneChunks([new Float32Array([0.25, -0.25])], []);
  assert.deepEqual(Array.from(result.right), [0.25, -0.25]);
});
