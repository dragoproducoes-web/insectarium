import test from 'node:test';
import assert from 'node:assert/strict';
import { FX_MODULES, frequencyToSlider, sliderToFrequency, formatFxValue, resolveMixerChannelSelection, bindMixerChannelSelector } from '../src/mixer-fx-ui.js';
import { readFile } from 'node:fs/promises';

const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const styles = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');

test('mixer exposes EQ, compressor, reverb, delay, master limiter and stereo meter regions', () => {
  assert.deepEqual(FX_MODULES.map(module => module.key), ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay', 'limiter']);
  const delay = FX_MODULES.find(module => module.key === 'delay');
  assert.ok(delay.fields.some(field => field[0] === 'sync'));
  assert.ok(delay.fields.some(field => field[0] === 'division'));
  assert.ok(delay.fields.some(field => field[0] === 'timeMs'));
  assert.match(html, /id="mixerChannelSelect"/);
  assert.match(html, /id="fxModuleGrid"/);
  assert.match(html, /id="mixerLeftMeter"/);
  assert.match(html, /id="mixerRightMeter"/);
  assert.match(html, /id="mixerPeakHold"/);
  assert.match(html, /id="mixerLimiterMode"/);
  for (const id of ["mixerMuteBtn","mixerSoloBtn","mixerOutputGroupSelect","mixerSendControls","mixerGroupName","mixerGroupVolume","mixerGroupPan","addSubgroupBtn","mixerSubgroupList"]) assert.ok(html.includes(`id="${id}"`));
  assert.match(styles, /mixer-subgroup-manager/);
});

test('mixer channel selection resolves track IDs and keeps buses separate from the active track', () => {
  const tracks = [{ id: 'alpha' }, { id: 'beta' }, { id: 'gamma' }];
  assert.deepEqual(resolveMixerChannelSelection('track:beta', tracks), {
    kind: 'track', channel: 'track:beta', trackIndex: 1
  });
  assert.deepEqual(resolveMixerChannelSelection('drum', tracks), {
    kind: 'bus', channel: 'drum'
  });
  assert.deepEqual(resolveMixerChannelSelection('master', tracks), {
    kind: 'bus', channel: 'master'
  });
  assert.deepEqual(resolveMixerChannelSelection('track:missing', tracks), {
    kind: 'invalid', channel: 'track:missing'
  });
});


test('mixer selector change activates tracks but keeps the active track when choosing a bus', () => {
  const tracks = [{ id: 'alpha' }, { id: 'beta' }, { id: 'gamma' }];
  const selector = new EventTarget();
  const state = { activeTrackIndex: 0, mixerChannel: 'track:alpha' };
  const busChoices = [];
  let invalidChanges = 0;

  bindMixerChannelSelector(selector, () => tracks, {
    onTrackSelect: index => {
      state.activeTrackIndex = index;
      state.mixerChannel = `track:${tracks[index].id}`;
    },
    onBusSelect: channel => {
      state.mixerChannel = channel;
      busChoices.push(channel);
    },
    onInvalid: () => {
      invalidChanges += 1;
      state.mixerChannel = `track:${tracks[state.activeTrackIndex].id}`;
    }
  });

  selector.value = 'track:beta';
  selector.dispatchEvent(new Event('change'));
  assert.equal(state.activeTrackIndex, 1);
  assert.equal(state.mixerChannel, 'track:beta');

  selector.value = 'drum';
  selector.dispatchEvent(new Event('change'));
  assert.equal(state.activeTrackIndex, 1);
  assert.equal(state.mixerChannel, 'drum');

  selector.value = 'master';
  selector.dispatchEvent(new Event('change'));
  assert.equal(state.activeTrackIndex, 1);
  assert.equal(state.mixerChannel, 'master');
  assert.deepEqual(busChoices, ['drum', 'master']);

  selector.value = 'track:missing';
  selector.dispatchEvent(new Event('change'));
  assert.equal(state.activeTrackIndex, 1);
  assert.equal(state.mixerChannel, 'track:beta');
  assert.equal(invalidChanges, 1);
});

test('frequency slider mapping is logarithmic and round-trips the audible range', () => {
  for (const [frequency, minimum, maximum] of [[20,20,20000],[1000,20,20000],[18000,100,18000]]) {
    const slider = frequencyToSlider(frequency, minimum, maximum);
    assert.ok(Math.abs(sliderToFrequency(slider, minimum, maximum) - frequency) / frequency < 0.01);
  }
  assert.ok(frequencyToSlider(200, 20, 20000) < frequencyToSlider(2000, 20, 20000));
});

test('FX controls display musical units instead of raw normalized values', () => {
  assert.equal(formatFxValue(0.5, 'percent'), '50%');
  assert.equal(formatFxValue(3.5, 'ratio'), '3.5:1');
  assert.equal(formatFxValue(440, 'log'), '440 Hz');
  assert.equal(formatFxValue(true, 'toggle'), 'SYNC');
});

test('mixer keeps a concise limiter status and moves sample-peak details to Quick Help', () => {
  assert.match(styles, /\.fx-module-grid/);
  assert.match(styles, /@media\(max-width:480px\)/);
  assert.match(html, /class="mixer-limiter-state">LIMITER <span id="mixerLimiterMode">/);
  assert.match(html, /data-help-id="mixerMeter"/);
  assert.doesNotMatch(html, /Sample peak \/ RMS/);
  assert.doesNotMatch(html, /Não é medidor true-peak ITU/);
});

test('PWA shell caches every new mixer and limiter module under a fresh cache version', () => {
  assert.match(serviceWorker, /insectarium-iphone-v37/);
  assert.ok(serviceWorker.includes('./src/mixer-source-registry.js'));
  assert.match(serviceWorker, /styles\.css\?v=34/);
  for (const asset of ['granular-layer.js','mixer-fx.js','mixer-fx-audio.js','mixer-fx-ui.js','limiter-core.js','limiter-worklet.js','peak-meter.js']) assert.ok(serviceWorker.includes(`./src/${asset}`), `${asset} must be precached`);
});


test('mixer exposes drive/tone distortion and rate/depth chorus controls', () => {
  const distortion=FX_MODULES.find(module=>module.key==='distortion');
  const chorus=FX_MODULES.find(module=>module.key==='chorus');
  assert.ok(distortion.fields.some(field=>field[0]==='drive'));
  assert.ok(distortion.fields.some(field=>field[0]==='mix'));
  assert.ok(chorus.fields.some(field=>field[0]==='rateHz'));
  assert.ok(chorus.fields.some(field=>field[0]==='depthMs'));
});


test('granular lab exposes independent continuous-layer transport and live depth controls', () => {
  for (const id of ['startGranularLayerBtn','stopGranularLayerBtn','granularLayerStatus','grainLayerLevel','grainRandomness','grainHarmonics']) {
    assert.match(html,new RegExp('id="' + id + '"'));
  }
  assert.match(styles,/\.granular-layer-panel/);
  assert.match(html,/data-i18n="granular\.layerTitle"/);
});


test('mixer selector resolves each drum piece and subgroup without selecting a sequencer track', () => {
  const tracks = [{ id: 'alpha' }, { id: 'beta' }];
  assert.deepEqual(resolveMixerChannelSelection('drum-piece:kick', tracks), { kind: 'source', channel: 'drum-piece:kick' });
  assert.deepEqual(resolveMixerChannelSelection('group:textures', tracks), { kind: 'source', channel: 'group:textures' });
  const selector = new EventTarget();
  const state = { activeTrackIndex: 1, channel: 'track:beta' };
  const picked = [];
  bindMixerChannelSelector(selector, () => tracks, { onSourceSelect: channel => { state.channel = channel; picked.push(channel); } });
  selector.value = 'drum-piece:kick'; selector.dispatchEvent(new Event('change'));
  selector.value = 'group:textures'; selector.dispatchEvent(new Event('change'));
  assert.equal(state.activeTrackIndex, 1);
  assert.equal(state.channel, 'group:textures');
  assert.deepEqual(picked, ['drum-piece:kick', 'group:textures']);
});

test('mixer selector resolves DJERIDUNG as an independent source without selecting a track', () => {
  const tracks = [{ id: 'alpha' }, { id: 'beta' }];
  assert.deepEqual(resolveMixerChannelSelection('djeridung', tracks), {
    kind: 'source', channel: 'djeridung'
  });
  const selector = new EventTarget();
  const picked = [];
  bindMixerChannelSelector(selector, () => tracks, {
    onSourceSelect: channel => picked.push(channel),
  });
  selector.value = 'djeridung';
  selector.dispatchEvent(new Event('change'));
  assert.deepEqual(picked, ['djeridung']);
});

test('mixer exposes explicit Master and Drum Bus destinations for every source', async () => {
  assert.match(html, /id="mixerOutputGroupSelect"/);
  assert.match(html, /id="mixerSourceVolume"/);
  assert.match(html, /id="mixerSourcePan"/);
  const app = await readFile(new URL('../src/app.js', import.meta.url), 'utf8');
  assert.match(app, /new Option\('MASTER', 'master'\)/);
  assert.match(app, /new Option\('DRUM BUS', 'drum'\)/);
  assert.match(app, /djeridungMixer/);
  assert.match(app, /selectedMixerChannel === 'drum'/);
});
