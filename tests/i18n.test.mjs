import test from 'node:test';
import assert from 'node:assert/strict';
import { createI18nController, normalizeLanguage, translate, SUPPORTED_LANGUAGES } from '../src/i18n.js';

test('supports all seven requested interface languages', () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ['pt', 'en', 'es', 'zh', 'ja', 'fr', 'it']);
});

test('normalizes locale variants and safely falls back to Portuguese', () => {
  assert.equal(normalizeLanguage('pt-BR'), 'pt');
  assert.equal(normalizeLanguage('zh-CN'), 'zh');
  assert.equal(normalizeLanguage('ja-JP'), 'ja');
  assert.equal(normalizeLanguage('xx-XX'), null);
});

test('translates core help labels for every supported language', () => {
  for (const language of SUPPORTED_LANGUAGES) {
    assert.ok(translate('help.title', language));
    assert.ok(translate('help.active', language));
    assert.ok(translate('help.inactive', language));
  }
});

test('controller applies selected language and persists it when storage is available', () => {
  const attributes = new Map();
  const selector = { value: '' };
  const root = {
    documentElement: { lang: '' },
    getElementById(id) { return id === 'languageSelect' ? selector : null; },
    querySelectorAll() { return []; },
    dispatchEvent() {},
  };
  const values = new Map();
  const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
  const controller = createI18nController({ root, storage, browserLanguage: 'pt-BR' });
  assert.equal(controller.language, 'pt');
  assert.equal(controller.setLanguage('fr'), 'fr');
  assert.equal(root.documentElement.lang, 'fr-FR');
  assert.equal(selector.value, 'fr');
  assert.equal(values.get('insectarium-language'), 'fr');
});


test('translates the new clear and manual dialog controls in all seven locales', () => {
  for (const language of SUPPORTED_LANGUAGES) {
    assert.ok(translate('transport.clear', language));
    assert.ok(translate('transport.cleared', language));
    assert.ok(translate('manual.close', language));
  }
});


test('translates continuous granular transport and depth controls in all seven locales', () => {
  for (const language of SUPPORTED_LANGUAGES) {
    for (const key of ['granular.layerStart','granular.layerStop','granular.layerTitle','granular.layerRunning','granular.layerStopped','param.grainLayerLevel','param.grainRandomness','param.grainHarmonics']) {
      const value=translate(key,language);
      assert.ok(value && value!==key, language + ' must translate ' + key);
    }
  }
});
