import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('iOS audio initialization is primed synchronously from the PLAY gesture', async () => {
  const audio = await readFile(new URL('../src/audio.js', import.meta.url), 'utf8');
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');

  assert.match(audio, /primeFromGesture\(\)/);
  assert.match(audio, /this\.initPromise = this\.#initialize\(\)\.then/);
  assert.match(audio, /async #initialize\(\)/);
  assert.match(app, /async function startPlayback\(\)\s*\{\s*try\s*\{\s*\/\/ Unlock Web Audio immediately in the PLAY gesture[\s\S]*?await audio\.primeFromGesture\(\);\s*await ensureSourcesDecoded\(\);\s*await audio\.play\(session\);/);
});

test('audio initialization is shared instead of building duplicate output graphs', async () => {
  const audio = await readFile(new URL('../src/audio.js', import.meta.url), 'utf8');
  assert.match(audio, /if \(!this\.initPromise\)\s*\{\s*this\.initPromise = this\.#initialize\(\)/);
  assert.match(audio, /if \(this\.initialized\)\s*\{\s*if \(this\.ctx && this\.ctx\.state !== 'running'\) await this\.ctx\.resume\(\);/);
});


test('master output uses the iOS media stream while recorder remains isolated', async () => {
  const audio = await readFile(new URL('../src/audio.js', import.meta.url), 'utf8');
  assert.match(audio, /this\.outputBus\.connect\(this\.mediaStreamDestination \|\| this\.ctx\.destination\)/);
  assert.match(audio, /this\.mediaStreamDestination = this\.ctx\.createMediaStreamDestination\(\)/);
  assert.match(audio, /this\.mediaOutputElement\.srcObject = this\.mediaStreamDestination\.stream/);
  assert.match(audio, /this\.mediaOutputElement\.play\(\)/);
  assert.match(audio, /getOutputDestination\(\)/);
  assert.match(audio, /this\.captureMonitorGain\.gain\.value = 0/);
  assert.match(audio, /this\.workletNode\.connect\(this\.captureMonitorGain\)/);
  assert.match(audio, /this\.captureNode\.connect\(this\.captureMonitorGain\)/);
});

test('portrait transport actions have dedicated rows without changing landscape rules', async () => {
  const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
  assert.match(css, /@media \(max-width: 820px\) and \(orientation: portrait\)[\s\S]*?\.transport-buttons\s*\{[\s\S]*?grid-row:\s*2/);
  assert.match(css, /\.file-buttons\s*\{[\s\S]*?grid-row:\s*3/);
});

test('speaker diagnostic emits a short tone through the active output destination from a tap', async () => {
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /id="speakerTestBtn"/);
  assert.match(app, /speakerTestBtn.*testSpeakerOutput/);
  assert.match(app, /function testSpeakerOutput\(\)/);
  assert.match(app, /oscillator\.frequency\.value = 440/);
  assert.match(app, /gain\.connect\(audio\.getOutputDestination\(\) \|\| context\.destination\)/);
  assert.match(app, /audio\.activateOutputFromGesture\(\)/);
  assert.match(app, /context\.state === 'running' \? Promise\.resolve\(\) : context\.resume\(\)/);
});
