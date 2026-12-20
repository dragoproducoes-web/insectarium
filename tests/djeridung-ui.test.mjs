import test from 'node:test';
import assert from 'node:assert/strict';
import { createDjeridungControls } from '../src/djeridung-ui.js';
import { DJERIDUNG_DEFAULTS } from '../src/djeridung.js';

const CONTROL_IDS = {
  djeridungLevel: 'level',
  djeridungSubLevel: 'subLevel',
  djeridungFifthLevel: 'fifthLevel',
  djeridungOctaveLevel: 'octaveLevel',
  djeridungCutoff: 'cutoff',
  djeridungResonance: 'resonance',
  djeridungVibratoRate: 'vibratoRate',
  djeridungVibratoDepth: 'vibratoDepth',
  djeridungPan: 'pan',
  djeridungFadeIn: 'fadeIn',
  djeridungFadeOut: 'fadeOut',
  djeridungPartial3Level: 'partial3Level',
  djeridungPartial4Level: 'partial4Level',
  djeridungPartial5Level: 'partial5Level',
  djeridungBreathLevel: 'breathLevel',
  djeridungBreathCutoff: 'breathCutoff',
  djeridungBodyLevel: 'bodyLevel',
  djeridungFormant1Frequency: 'formant1Frequency',
  djeridungFormant1Q: 'formant1Q',
  djeridungFormant2Frequency: 'formant2Frequency',
  djeridungFormant2Q: 'formant2Q',
};

function makeElement(value = '') {
  return {
    value: String(value),
    checked: false,
    disabled: false,
    textContent: '',
    options: [],
    selectedOptions: [],
    classList: { toggle() {} },
  };
}

function makeController() {
  const elements = new Map();
  for (const [id, key] of Object.entries(CONTROL_IDS)) elements.set(id, makeElement(DJERIDUNG_DEFAULTS[key]));
  elements.set('djeridungNote', makeElement(DJERIDUNG_DEFAULTS.note));
  elements.get('djeridungNote').options = [{ value: String(DJERIDUNG_DEFAULTS.note) }];
  elements.set('djeridungWaveform', makeElement(DJERIDUNG_DEFAULTS.waveform));
  elements.get('djeridungWaveform').options = [{ value: DJERIDUNG_DEFAULTS.waveform }];
  elements.set('djeridungFollowTheory', makeElement());
  elements.set('djeridungPanel', makeElement());
  elements.set('djeridungStatus', makeElement());
  elements.set('djeridungStartBtn', makeElement());
  elements.set('djeridungStopBtn', makeElement());
  for (const id of Object.keys(CONTROL_IDS)) elements.set(id + 'Value', makeElement());

  const updates = [];
  const root = { getElementById: id => elements.get(id) || null };
  const audio = {
    updateDjeridung(settings) { updates.push({ ...settings }); },
    djeridungEngine: { isPlaying: false },
  };
  const controller = createDjeridungControls({ root, audio });
  return { controller, elements, updates };
}

test('RESET ALL restores every DJERIDUNG control and applies factory settings to the audio controller', () => {
  const { controller, elements, updates } = makeController();
  for (const [id, key] of Object.entries(CONTROL_IDS)) elements.get(id).value = '0';
  elements.get('djeridungNote').value = '80';
  elements.get('djeridungWaveform').value = 'square';
  elements.get('djeridungFollowTheory').checked = true;

  const result = controller.reset();

  assert.deepEqual(result, DJERIDUNG_DEFAULTS);
  assert.deepEqual(controller.settings, DJERIDUNG_DEFAULTS);
  assert.deepEqual(updates.at(-1), DJERIDUNG_DEFAULTS);
  assert.equal(elements.get('djeridungFollowTheory').checked, false);
  for (const [id, key] of Object.entries(CONTROL_IDS)) {
    assert.equal(Number(elements.get(id).value), DJERIDUNG_DEFAULTS[key], id);
  }
  assert.equal(elements.get('djeridungNote').value, String(DJERIDUNG_DEFAULTS.note));
  assert.equal(elements.get('djeridungWaveform').value, DJERIDUNG_DEFAULTS.waveform);
  assert.equal(elements.get('djeridungStopBtn').disabled, true);
});
