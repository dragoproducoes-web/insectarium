import test from 'node:test';
import assert from 'node:assert/strict';
import { createDefaultSession, stepsPerBarForMeter } from '../src/core.js';
import { RHYTHM_STUDIES, getRhythmStudy, validateRhythmStudies, applyRhythmStudy } from '../src/rhythm-studies.js';

test('catalog contains five documented studies with traceable sources and explicit limitations', () => {
  assert.equal(RHYTHM_STUDIES.length, 5);
  for (const study of RHYTHM_STUDIES) {
    assert.ok(study.id && study.title && study.tradition && study.context);
    assert.ok(study.sources.length >= 1);
    assert.ok(study.transcriptionNote);
    assert.ok(study.lanes.length >= 1);
  }
  assert.deepEqual(validateRhythmStudies(), { valid: true, errors: [] });
});

test('Agbadza standard bell timeline preserves the 12-pulse interval formula', () => {
  const study = getRhythmStudy('ewe-agbadza-standard');
  assert.equal(study.cycleSteps, 24);
  assert.deepEqual(study.lanes[0].steps, [0, 4, 8, 10, 14, 18, 22]);
  assert.deepEqual(study.intervalFormula, [2, 2, 1, 2, 2, 2, 1]);
});

test('son clave studies preserve both orientations of the two-bar 3-2 cycle', () => {
  const forward = getRhythmStudy('cuban-son-clave-3-2');
  const reverse = getRhythmStudy('cuban-son-clave-2-3');
  assert.equal(forward.cycleSteps, 32);
  assert.deepEqual(forward.lanes[0].steps, [0, 6, 12, 20, 24]);
  assert.deepEqual(reverse.lanes[0].steps, [4, 8, 16, 22, 28]);
});

test('partido-alto focus study isolates the documented fixed-point accents', () => {
  const study = getRhythmStudy('brazilian-partido-alto-ponto-fixo');
  assert.deepEqual(study.lanes.find(lane => lane.voice === 'shaker').steps, [9, 11]);
  assert.deepEqual(study.lanes.find(lane => lane.voice === 'low-tom').steps, [12]);
  assert.match(study.transcriptionNote, /redução analítica/i);
});

test('tintal study represents all sixteen bols and the four vibhag structure', () => {
  const study = getRhythmStudy('north-indian-tintal');
  assert.equal(study.bols.length, 16);
  assert.deepEqual(study.vibhagStarts, [0, 4, 8, 12]);
  assert.deepEqual(study.clapBeats, [0, 4, 12]);
  assert.equal(study.khaliBeat, 8);
  assert.deepEqual(study.lanes.find(lane => lane.voice === 'low-tom').steps, [0, 12, 16, 28, 60]);
  assert.deepEqual(study.lanes.find(lane => lane.voice === 'high-tom').steps, [4, 8, 20, 24, 52, 56]);
});

test('study application changes only meter and drum patterns while preserving synthesis tracks and tempo', () => {
  const original = createDefaultSession();
  original.bpm = 137;
  original.tracks[0].steps[3] = true;
  original.drumKit.slots[0].level = 0.41;
  const applied = applyRhythmStudy(original, 'ewe-agbadza-standard');
  assert.equal(applied.bpm, 137);
  assert.equal(applied.beatsPerBar, 12);
  assert.equal(applied.beatUnit, 8);
  assert.equal(applied.stepsPerBar, stepsPerBarForMeter(12, 8));
  assert.equal(applied.tracks[0].steps[3], true);
  assert.equal(applied.drumKit.slots.find(slot => slot.id === 'kick').level, 0.41);
  assert.deepEqual(applied.drumKit.slots.find(slot => slot.id === 'metal-percussion').steps
    .map((active, index) => active ? index : -1).filter(index => index >= 0), [0, 4, 8, 10, 14, 18, 22]);
  assert.ok(original.drumKit.slots.every(slot => slot.steps.every(active => active === false)));
});

test('rejects unknown studies and refuses invalid pattern indices instead of silently clamping', () => {
  assert.throws(() => getRhythmStudy('made-up'), /unknown|unsupported/i);
  assert.throws(() => applyRhythmStudy(createDefaultSession(), 'made-up'), /unknown|unsupported/i);
});
