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
