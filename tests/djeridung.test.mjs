import test from 'node:test';
import assert from 'node:assert/strict';
import { DjeridungGenerator, DJERIDUNG_DEFAULTS, normalizeDjeridungSettings } from '../src/djeridung.js';
import { SUPPORTED_LANGUAGES, translate } from '../src/i18n.js';

function audioParam(initial = 0) {
  return {
    value: initial,
    events: [],
    setValueAtTime(value, time) { this.value = value; this.events.push(['set', value, time]); },
    setTargetAtTime(value, time, constant) { this.value = value; this.events.push(['target', value, time, constant]); },
    linearRampToValueAtTime(value, time) { this.value = value; this.events.push(['ramp', value, time]); },
    exponentialRampToValueAtTime(value, time) { this.value = value; this.events.push(['exp', value, time]); },
    cancelScheduledValues(time) { this.events.push(['cancel', time]); },
  };
}
class FakeNode {
  constructor() { this.connections = []; this.disconnected = false; }
  connect(node) { this.connections.push(node); return node; }
  disconnect() { this.disconnected = true; }
}
class FakeOscillator extends FakeNode {
  constructor() { super(); this.frequency = audioParam(440); this.detune = audioParam(0); this.type = 'sine'; this.started = 0; this.stopped = []; }
  start(time) { this.started += 1; this.startTime = time; }
  stop(time) { this.stopped.push(time); }
}
class FakeBufferSource extends FakeNode {
  constructor() { super(); this.loop = false; this.started = 0; this.stopped = []; }
  start(time) { this.started += 1; this.startTime = time; }
  stop(time) { this.stopped.push(time); }
}
class FakeContext {
  constructor() { this.currentTime = 10; this.sampleRate = 48000; this.oscillators = []; this.gains = []; this.filters = []; this.panners = []; this.bufferSources = []; }
  createBuffer(channels, length, sampleRate) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return { getChannelData: channel => data[channel], length, sampleRate };
  }
  createBufferSource() { const node = new FakeBufferSource(); this.bufferSources.push(node); return node; }
  createOscillator() { const node = new FakeOscillator(); this.oscillators.push(node); return node; }
  createGain() { const node = new FakeNode(); node.gain = audioParam(1); this.gains.push(node); return node; }
  createBiquadFilter() { const node = new FakeNode(); node.type = 'lowpass'; node.frequency = audioParam(22000); node.Q = audioParam(0); this.filters.push(node); return node; }
  createStereoPanner() { const node = new FakeNode(); node.pan = audioParam(0); this.panners.push(node); return node; }
}

test('normalizes note and all Djeridung synthesis controls into safe ranges', () => {
  const settings = normalizeDjeridungSettings({
    note: 140, waveform: 'invalid', level: 5, subLevel: -1, fifthLevel: 0.8,
    octaveLevel: 0.6, cutoff: 99999, resonance: 99, vibratoRate: -2, vibratoDepth: 300, pan: -4,
  });
  assert.equal(settings.note, 95);
  assert.equal(settings.waveform, DJERIDUNG_DEFAULTS.waveform);
  assert.equal(settings.level, 0.6);
  assert.equal(settings.subLevel, 0);
  assert.equal(settings.fifthLevel, 0.45);
  assert.equal(settings.octaveLevel, 0.35);
  assert.equal(settings.cutoff, 12000);
  assert.equal(settings.resonance, 18);
  assert.equal(settings.vibratoRate, 0.05);
  assert.equal(settings.vibratoDepth, 25);
  assert.equal(settings.pan, -1);
});

test('starts one sustained seven-partial pedal plus vibrato and breath layer without depending on a sequencer', () => {
  const context = new FakeContext();
  const destination = new FakeNode();
  const generator = new DjeridungGenerator({ context, destination });
  const state = generator.start({ note: 36, waveform: 'triangle' });
  assert.equal(state, true);
  assert.equal(generator.isPlaying, true);
  assert.equal(context.oscillators.length, 8, 'seven tonal voices and one vibrato LFO');
  assert.ok(context.oscillators.every(node => node.started === 1));
  assert.equal(context.oscillators[0].type, 'triangle', 'selected waveform is active from the first sample');
  assert.ok(context.oscillators.slice(1, 7).every(node => node.type === 'sine'));
  assert.ok(context.oscillators.every(node => node.stopped.length === 0));
  assert.ok(context.gains.some(node => node.connections.includes(destination)));
  assert.equal(generator.settings.note, 36);
});

test('updates note, waveform, balances, filter and vibrato in place while the pedal plays', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start();
  const originalCount = context.oscillators.length;
  const updated = generator.update({
    ...DJERIDUNG_DEFAULTS, note: 76, waveform: 'sawtooth', level: 0.4,
    subLevel: 0.1, fifthLevel: 0.3, octaveLevel: 0.2, cutoff: 7200,
    resonance: 4, vibratoRate: 1.2, vibratoDepth: 12, pan: 0.65,
  });
  assert.equal(updated, true);
  assert.equal(context.oscillators.length, originalCount, 'live updates must not stack new oscillators');
  assert.equal(context.oscillators[0].type, 'sawtooth');
  assert.equal(context.filters[0].frequency.value, 7200);
  assert.equal(context.filters[0].Q.value, 4);
  assert.equal(context.panners[0].pan.value, 0.65);
  assert.ok(context.oscillators[0].frequency.events.some(event => event[1] > 500));
  assert.ok(context.gains.some(node => node.gain.events.some(event => event[1] === 0.4)));
  assert.equal(generator.settings.note, 76);
});

test('starting again updates the current pedal graph instead of creating another oscillator bank', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ note: 36 });
  generator.start({ note: 43 });
  assert.equal(context.oscillators.length, 8);
  assert.equal(generator.settings.note, 43);
});

test('stop fades the pedal and stops each oscillator; destroy disconnects the graph', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start();
  const oscillators = [...context.oscillators];
  assert.equal(generator.stop(), true);
  assert.equal(generator.isPlaying, false);
  assert.ok(oscillators.every(node => node.stopped.length === 1));
  assert.ok(context.gains.some(node => node.gain.events.some(event => event[0] === 'ramp' && event[1] === 0)));
  generator.destroy();
  assert.ok([...context.gains, ...context.filters, ...context.panners, ...oscillators].every(node => node.disconnected));
});


test('normalizes the extended bioacoustic layers and independent fade durations', () => {
  const settings = normalizeDjeridungSettings({
    partial3Level: 0.2, partial4Level: 9, partial5Level: -1,
    breathLevel: 0.3, breathCutoff: 99999, bodyLevel: 0.4,
    formant1Frequency: 120, formant1Q: 99,
    formant2Frequency: 5000, formant2Q: 0,
    fadeIn: 4.5, fadeOut: 12,
  });
  assert.equal(settings.partial3Level, 0.2);
  assert.equal(settings.partial4Level, 0.6);
  assert.equal(settings.partial5Level, 0);
  assert.equal(settings.breathLevel, 0.3);
  assert.equal(settings.breathCutoff, 12000);
  assert.equal(settings.bodyLevel, 0.4);
  assert.equal(settings.formant1Frequency, 120);
  assert.equal(settings.formant1Q, 18);
  assert.equal(settings.formant2Frequency, 5000);
  assert.equal(settings.formant2Q, 0.1);
  assert.equal(settings.fadeIn, 4.5);
  assert.equal(settings.fadeOut, 10);
});

test('starts and stops using the configured fade durations', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ fadeIn: 1.5, fadeOut: 2.25 });
  const output = context.gains.find(node => node.connections.some(target => target === generator.destination));
  assert.ok(output, 'the output gain remains connected to the existing destination');
  assert.ok(output.gain.events.some(event => event[0] === 'ramp' && event[1] === 0.18 && event[2] === 11.5));
  generator.stop();
  assert.ok(output.gain.events.some(event => event[0] === 'ramp' && event[1] === 0 && event[2] === 12.25));
  assert.ok(context.oscillators.every(node => node.stopped[0] === 12.25));
});

test('STOP during fade-in ramps down from the instantaneous envelope level', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ level: 0.4, fadeIn: 4, fadeOut: 2 });
  context.currentTime = 12;
  generator.stop();
  const output = context.gains.find(node => node.connections.some(target => target === generator.destination));
  assert.ok(output.gain.events.some(event => event[0] === 'set' && Math.abs(event[1] - 0.2) < 0.0001 && event[2] === 12));
  assert.ok(output.gain.events.some(event => event[0] === 'ramp' && event[1] === 0 && event[2] === 14));
});


test('builds the extended harmonic, breath-noise and two-formant synthesis graph', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({
    partial3Level: 0.2, partial4Level: 0.15, partial5Level: 0.1,
    breathLevel: 0.25, breathCutoff: 6400, bodyLevel: 0.3,
    formant1Frequency: 350, formant1Q: 4, formant2Frequency: 2100, formant2Q: 6,
  });
  assert.equal(context.oscillators.length, 8, 'seven tonal voices plus vibrato');
  assert.equal(context.bufferSources.length, 1, 'one deterministic looping breath-noise source');
  assert.equal(context.bufferSources[0].loop, true);
  assert.ok(context.filters.some(node => node.type === 'highpass'));
  assert.ok(context.filters.some(node => node.type === 'bandpass' && node.frequency.value === 350));
  assert.ok(context.filters.some(node => node.type === 'bandpass' && node.frequency.value === 2100));
  assert.equal(generator.graph.voices.length, 7);
  generator.update({ partial3Level: 0.4, breathLevel: 0.1, bodyLevel: 0.45, formant1Frequency: 500 });
  assert.equal(context.oscillators.length, 8, 'live updates reuse the same graph');
  assert.ok(context.gains.some(node => node.gain.events.some(event => event[1] === 0.4)));
  assert.ok(context.gains.some(node => node.gain.events.some(event => event[1] === 0.225)), 'both formant gains follow half the body level');
});


test('translates every extended Djeridung control in all seven languages', () => {
  const keys = [
    'djeridung.fadeIn','djeridung.fadeOut','djeridung.partial3','djeridung.partial4','djeridung.partial5',
    'djeridung.breath','djeridung.breathCutoff','djeridung.body','djeridung.formant1Frequency',
    'djeridung.formant1Q','djeridung.formant2Frequency','djeridung.formant2Q',
  ];
  for (const key of keys) {
    const portuguese = translate(key, 'pt');
    assert.notEqual(portuguese, key);
    for (const language of SUPPORTED_LANGUAGES.filter(code => code !== 'pt')) {
      assert.notEqual(translate(key, language), portuguese, key + ' must have a ' + language + ' translation');
    }
  }
});


test('changing fade settings while playing affects the next start, not the active fade-out', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ fadeIn: 0, fadeOut: 1 });
  generator.update({ fadeOut: 5 });
  generator.stop();
  const output = context.gains.find(node => node.connections.some(target => target === generator.destination));
  assert.ok(output.gain.events.some(event => event[0] === 'ramp' && event[1] === 0 && event[2] === 11));
});


test('supports zero-duration fades and idempotent STOP', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ fadeIn: 0, fadeOut: 0 });
  const output = context.gains.find(node => node.connections.some(target => target === generator.destination));
  assert.ok(output.gain.events.some(event => event[0] === 'set' && event[1] === 0.18 && event[2] === 10));
  assert.equal(generator.stop(), true);
  assert.equal(generator.stop(), false);
  assert.ok(output.gain.events.some(event => event[0] === 'set' && event[1] === 0 && event[2] === 10));
});


test('schedules independent polyphonic Djeridung notes without replacing the sustained pedal', () => {
  const context = new FakeContext();
  const destination = new FakeNode();
  const generator = new DjeridungGenerator({ context, destination });
  generator.start({ note: 36 });
  const pedalGraph = generator.graph;
  const first = generator.scheduleNote(48, 10.1, 10.8, 0.6);
  const second = generator.scheduleNote(55, 10.3, 11.2, 0.9);
  assert.equal(generator.graph, pedalGraph, 'scheduled notes must not replace the manual pedal graph');
  assert.equal(generator.isPlaying, true);
  assert.equal(generator.scheduledVoices.size, 2);
  assert.equal(first.oscillators.length, 7);
  assert.equal(second.oscillators.length, 7);
  assert.ok(first.oscillators.every(item => item.oscillator.started === 1));
  assert.ok(first.oscillators.every(item => Math.abs(item.oscillator.stopped[0] - 10.815) < 1e-9));
  assert.ok(second.oscillators.every(item => Math.abs(item.oscillator.stopped[0] - 11.215) < 1e-9));
});

test('stops scheduled Djeridung notes independently from the manual pedal', () => {
  const context = new FakeContext();
  const generator = new DjeridungGenerator({ context, destination: new FakeNode() });
  generator.start({ note: 36 });
  const pedalGraph = generator.graph;
  const scheduled = generator.scheduleNote(60, 10.2, 11, 0.8);
  generator.stopScheduledNotes(10.4);
  assert.equal(generator.graph, pedalGraph);
  assert.equal(generator.isPlaying, true);
  assert.ok(scheduled.oscillators.every(item => item.oscillator.stopped.at(-1) === 10.425));
  assert.ok(scheduled.envelope.gain.events.some(event => event[0] === 'ramp' && event[1] === 0.0001));
});
