import test from 'node:test';
import assert from 'node:assert/strict';
import { InsectariumAudio } from '../src/audio.js';

const quietKit = () => ({ slots: Array.from({ length: 10 }, (_, index) => ({
  id: ['kick','snare','closed-hat','open-hat','low-tom','high-tom','clap','rim','shaker','metal-percussion'][index],
  voice: ['kick','snare','closed-hat','open-hat','low-tom','high-tom','clap','rim','shaker','metal-percussion'][index],
  steps: Array.from({ length: 16 }, (_, step) => index === 0 && step === 0),
  parameters: {}, level: 0.8, pan: 0, chokeGroup: null,
})) });

test('scheduler sends the exact audio-clock event time to the drum engine', async () => {
  const audio = new InsectariumAudio();
  audio.ctx = { currentTime: 0.2, state: 'running' };
  audio.masterGain = { gain: { setTargetAtTime() {} } };
  const scheduled = [];
  audio.drumEngine = { schedule: (slot, when) => scheduled.push({ id: slot.id, when }), stopAll() {} };
  const session = { bpm: 120, swing: 0, master: 0.8, stepsPerBar: 16, tracks: [], drumKit: quietKit() };
  await audio.play(session);
  await new Promise(resolve => setTimeout(resolve, 35));
  audio.stop();
  assert.deepEqual(scheduled, [{ id: 'kick', when: 0.26 }]);
});

test('STOP asks the drum engine to stop at the current audio time', () => {
  const audio = new InsectariumAudio();
  audio.ctx = { currentTime: 4.125 };
  let stoppedAt = null;
  audio.drumEngine = { stopAll: when => { stoppedAt = when; } };
  audio.stop();
  assert.equal(stoppedAt, 4.125);
});

test('when open and closed hats share a step, closed hat is scheduled last and wins the choke', async () => {
  const audio = new InsectariumAudio();
  audio.ctx = { currentTime: 0.2, state: 'running' };
  audio.masterGain = { gain: { setTargetAtTime() {} } };
  const scheduled = [];
  audio.drumEngine = { schedule: (slot, when) => scheduled.push({ voice: slot.voice, when }), stopAll() {} };
  const drumKit = quietKit();
  drumKit.slots[0].steps[0] = false;
  drumKit.slots[2].steps[0] = true;
  drumKit.slots[3].steps[0] = true;
  await audio.play({ bpm: 120, swing: 0, master: 0.8, stepsPerBar: 16, tracks: [], drumKit });
  await new Promise(resolve => setTimeout(resolve, 35));
  audio.stop();
  assert.deepEqual(scheduled.map(item => item.voice), ['open-hat', 'closed-hat']);
  assert.ok(scheduled.every(item => item.when === 0.26));
});
