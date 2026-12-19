import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultFxStrip, normalizeFxStrip } from '../src/mixer-fx.js';
import { createDefaultSession, normalizeSession } from '../src/core.js';

test('default strip is flat and bypassed with independent module state', () => {
  const strip = createDefaultFxStrip();
  assert.equal(strip.eq.enabled, false);
  assert.equal(strip.eq.lowMidGainDb, 0);
  assert.equal(strip.compressor.enabled, false);
  assert.equal(strip.reverb.mix, 0);
  assert.equal(strip.delay.feedback, 0.25);
  assert.equal(strip.limiter.enabled, false);
  const other = createDefaultFxStrip();
  strip.eq.lowMidGainDb = 6;
  assert.equal(other.eq.lowMidGainDb, 0);
});

test('normalizer clamps bounded controls and replaces non-finite values with safe defaults', () => {
  const fx = normalizeFxStrip({
    eq: { enabled: true, lowMidFreq: 999999, lowMidGainDb: -99, lowMidQ: 0 },
    compressor: { ratio: 999, thresholdDb: Infinity, attackMs: -1 },
    delay: { feedback: 1.5, timeMs: NaN, mix: 200 },
    reverb: { decaySeconds: -8, mix: 0.5 },
  });
  assert.equal(fx.eq.lowMidFreq, 20000);
  assert.equal(fx.eq.lowMidGainDb, -24);
  assert.equal(fx.eq.lowMidQ, 0.1);
  assert.equal(fx.compressor.ratio, 20);
  assert.equal(fx.compressor.thresholdDb, -18);
  assert.equal(fx.compressor.attackMs, 0.1);
  assert.equal(fx.delay.feedback, 0.95);
  assert.equal(fx.delay.timeMs, 280);
  assert.equal(fx.delay.mix, 1);
  assert.equal(fx.reverb.decaySeconds, 0.1);
  assert.equal(normalizeFxStrip({ reverb: { decaySeconds: 12 } }).reverb.decaySeconds, 6);
});

test('session schema v5 round-trips track, drum bus and master strips', () => {
  const source = createDefaultSession();
  source.tracks[0].fx.eq.enabled = true;
  source.tracks[0].fx.eq.lowMidGainDb = 3.5;
  source.drumFx.delay.enabled = true;
  source.masterFx.limiter.enabled = true;
  const restored = normalizeSession(source);
  assert.equal(restored.version, 5);
  assert.equal(restored.tracks[0].fx.eq.lowMidGainDb, 3.5);
  assert.equal(restored.drumFx.delay.enabled, true);
  assert.equal(restored.masterFx.limiter.enabled, true);
  restored.tracks[0].fx.eq.lowMidGainDb = -4;
  assert.equal(source.tracks[0].fx.eq.lowMidGainDb, 3.5);
});

test('legacy v1-v3 sessions preserve tracks and kits while adding flat FX defaults', () => {
  for (const version of [1, 2, 3]) {
    const legacy = createDefaultSession();
    delete legacy.masterFx; delete legacy.drumFx;
    for (const track of legacy.tracks) delete track.fx;
    legacy.version = version;
    legacy.tracks[0].name = `LEGACY ${version}`;
    const restored = normalizeSession(legacy);
    assert.equal(restored.version, 5);
    assert.equal(restored.tracks[0].name, `LEGACY ${version}`);
    assert.equal(restored.tracks[0].fx.eq.enabled, false);
    assert.equal(restored.drumFx.eq.enabled, false);
    assert.equal(restored.masterFx.limiter.enabled, false);
    assert.equal(restored.drumKit.slots.length, 10);
  }
});


test('FX strip persists a normalized, duplicate-free module order', () => {
  const defaults = createDefaultFxStrip();
  assert.deepEqual(defaults.order, ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay']);
  const custom = normalizeFxStrip({ order: ['delay', 'eq', 'eq', 'unknown'] });
  assert.deepEqual(custom.order, ['delay', 'distortion', 'compressor', 'chorus', 'reverb', 'eq']);
  const restored = normalizeSession({ masterFx: { order: ['reverb', 'distortion', 'delay', 'chorus', 'compressor', 'eq'] } });
  assert.deepEqual(restored.masterFx.order, ['reverb', 'delay', 'compressor', 'eq', 'distortion', 'chorus']);
});


test('distortion and chorus are part of every default channel strip and normalize safely', () => {
  const strip=createDefaultFxStrip();
  assert.deepEqual(strip.order,['eq','distortion','compressor','chorus','reverb','delay']);
  assert.equal(strip.distortion.enabled,false);
  assert.equal(strip.distortion.mix,0);
  assert.equal(strip.chorus.enabled,false);
  assert.equal(strip.chorus.mix,0);
  const normalized=normalizeFxStrip({
    distortion:{enabled:true,mix:0.7,drive:99,toneHz:99999,oversample:'invalid'},
    chorus:{enabled:true,mix:2,rateHz:0,depthMs:999,feedback:2},
    order:['delay','chorus','eq','eq','unknown'],
  });
  assert.equal(normalized.distortion.drive,24);
  assert.equal(normalized.distortion.toneHz,18000);
  assert.equal(normalized.distortion.oversample,'4x');
  assert.equal(normalized.chorus.mix,1);
  assert.equal(normalized.chorus.rateHz,0.05);
  assert.equal(normalized.chorus.depthMs,12);
  assert.equal(normalized.chorus.feedback,0.45);
  assert.deepEqual(normalized.order,['delay','distortion','compressor','chorus','reverb','eq']);
});
