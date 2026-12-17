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
  assert.deepEqual(Array.from(result.left, value => Number(value.toFixed(3))), [0.1, 0.2, 0.3]);
  assert.deepEqual(Array.from(result.right, value => Number(value.toFixed(3))), [-0.1, -0.2, -0.3]);
});

test('mono microphone chunks are duplicated to the right channel', () => {
  const result = mergeMicrophoneChunks([new Float32Array([0.25, -0.25])], []);
  assert.deepEqual(Array.from(result.right, value => Number(value.toFixed(2))), [0.25, -0.25]);
});


test('microphone capture records through the isolated input and stops its media tracks', async () => {
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  let constraintsSeen = null;
  let trackStopped = false;
  const stream = { getTracks: () => [{ stop: () => { trackStopped = true; } }] };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: { mediaDevices: { getUserMedia: async constraints => { constraintsSeen = constraints; return stream; } } },
  });
  const nodes = [];
  const context = {
    sampleRate: 48000,
    destination: {},
    createMediaStreamSource: () => ({ connect() {}, disconnect() {} }),
    createGain: () => ({ gain: { value: 1 }, connect() {}, disconnect() {} }),
    createScriptProcessor: () => {
      const node = { connect() {}, disconnect() {}, onaudioprocess: null };
      nodes.push(node);
      return node;
    },
    createBuffer: (channels, frames, sampleRate) => {
      const data = Array.from({ length: channels }, () => new Float32Array(frames));
      return {
        numberOfChannels: channels, length: frames, sampleRate, duration: frames / sampleRate,
        copyToChannel: (source, channel) => data[channel].set(source),
        getChannelData: channel => data[channel],
      };
    },
  };
  try {
    const { MicrophoneCapture } = await import('../src/mic-capture.js');
    const capture = new MicrophoneCapture(context);
    await capture.start();
    const input = new Float32Array(10240).fill(0.125);
    const outputLeft = new Float32Array(10240).fill(1);
    const outputRight = new Float32Array(1024).fill(1);
    nodes[0].onaudioprocess({
      inputBuffer: { numberOfChannels: 1, getChannelData: () => input },
      outputBuffer: { numberOfChannels: 2, getChannelData: channel => channel === 0 ? outputLeft : outputRight },
    });
    const result = await capture.stop();
    assert.equal(result.channels, 2);
    assert.equal(result.sampleRate, 48000);
    assert.equal(result.duration, 10240 / 48000);
    assert.equal(result.audioBuffer.numberOfChannels, 2);
    assert.equal(result.blob.type, 'audio/wav');
    assert.equal(trackStopped, true);
    assert.equal(constraintsSeen.audio.echoCancellation, false);
    assert.ok(outputLeft.every(value => value === 0));
    assert.ok(outputRight.every(value => value === 0));
  } finally {
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
    else delete globalThis.navigator;
  }
});
