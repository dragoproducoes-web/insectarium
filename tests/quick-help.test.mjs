import test from 'node:test';
import assert from 'node:assert/strict';
import { describeControl, QuickHelpController } from '../src/quick-help.js';

class FakeRoot {
  constructor() { this.listeners = new Map(); }
  addEventListener(type, callback, capture) { this.listeners.set(type, { callback, capture }); }
  removeEventListener(type) { this.listeners.delete(type); }
  emit(type, event) { this.listeners.get(type)?.callback(event); }
}

function event(target, overrides = {}) {
  return {
    target,
    type: overrides.type || 'pointerdown',
    key: overrides.key,
    prevented: false,
    stopped: false,
    preventDefault() { this.prevented = true; },
    stopImmediatePropagation() { this.stopped = true; },
    stopPropagation() { this.stopped = true; },
  };
}

const control = (id, label = id, tagName = 'BUTTON') => ({ id, dataset: {}, textContent: label, tagName, closest() { return this; } });

test('provides a specific explanation for core transport controls in every supported language', () => {
  for (const language of ['pt', 'en', 'es', 'zh', 'ja', 'fr', 'it']) {
    const help = describeControl({ id: 'playBtn', label: 'PLAY', tagName: 'BUTTON' }, language);
    assert.ok(help.title.length > 0, `${language} title`);
    assert.ok(help.description.length > 12, `${language} description`);
  }
});

test('dynamic controls receive a useful label-based explanation when no specific entry exists', () => {
  const help = describeControl({ id: 'fx-delay-feedback', label: 'FEEDBACK', tagName: 'INPUT' }, 'pt');
  assert.match(help.title, /FEEDBACK/i);
  assert.match(help.description, /ajust|controle|valor/i);
});

test('pointer hover and keyboard focus display help without intercepting normal control activation', () => {
  const root = new FakeRoot();
  const shown = [];
  const controller = new QuickHelpController({ root, getLanguage: () => 'pt', onHelp: item => shown.push(item) });
  controller.setEnabled(true);
  const target = control('playBtn', 'PLAY');
  root.emit('pointerover', event(target, { type: 'pointerover' }));
  root.emit('focusin', event(target, { type: 'focusin' }));
  assert.equal(shown.length, 2);
  assert.equal(shown[0].title, 'Reproduzir');
  assert.equal(root.listeners.get('pointerover').capture, true);
});

test('tap and keyboard activation are intercepted only while help mode is enabled', () => {
  const root = new FakeRoot();
  const shown = [];
  const controller = new QuickHelpController({ root, getLanguage: () => 'pt', onHelp: item => shown.push(item) });
  const target = control('stopBtn', 'STOP');
  let tap = event(target);
  root.emit('pointerdown', tap);
  assert.equal(tap.prevented, false);
  controller.setEnabled(true);
  tap = event(target);
  root.emit('pointerdown', tap);
  assert.equal(tap.prevented, true);
  assert.equal(tap.stopped, true);
  const keyboard = event(target, { type: 'keydown', key: 'Enter' });
  root.emit('keydown', keyboard);
  assert.equal(keyboard.prevented, true);
  assert.ok(shown.length >= 2);
});

test('ignored controls remain usable and Escape exits Quick Help', () => {
  const root = new FakeRoot();
  const changes = [];
  const controller = new QuickHelpController({ root, onModeChange: state => changes.push(state) });
  controller.setEnabled(true);
  const ignored = control('languageSelect', 'LANGUAGE', 'SELECT');
  ignored.dataset.helpIgnore = 'true';
  const ignoredEvent = event(ignored);
  root.emit('pointerdown', ignoredEvent);
  assert.equal(ignoredEvent.prevented, false);
  const escape = event(control('playBtn'), { type: 'keydown', key: 'Escape' });
  root.emit('keydown', escape);
  assert.equal(escape.prevented, true);
  assert.equal(controller.enabled, false);
  assert.deepEqual(changes, [true, false]);
});

test('all editing keys are blocked while Quick Help is active but Tab navigation remains available', () => {
  const root = new FakeRoot();
  const controller = new QuickHelpController({ root });
  controller.setEnabled(true);
  const target = control('bpm', 'TEMPO', 'RANGE');
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown', 'a', 'Backspace', 'Delete']) {
    const keyboard = event(target, { type: 'keydown', key });
    root.emit('keydown', keyboard);
    assert.equal(keyboard.prevented, true, key);
  }
  const tab = event(target, { type: 'keydown', key: 'Tab' });
  root.emit('keydown', tab);
  assert.equal(tab.prevented, false);
  const textInput = control('presetNameInput', 'PRESET NAME', 'INPUT');
  const paste = event(textInput, { type: 'keydown', key: 'v', ctrlKey: true });
  root.emit('keydown', paste);
  assert.equal(paste.prevented, true, 'paste must not edit a field during Quick Help');
  controller.setEnabled(false);
});
