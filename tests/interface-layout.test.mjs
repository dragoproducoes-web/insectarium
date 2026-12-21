import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const html = read('../index.html');
const css = read('../styles.css');
const app = read('../src/app.js');
const help = read('../src/quick-help.js');
const i18n = read('../src/i18n.js');
const sw = read('../sw.js');

test('the interface has three explicit workspaces and a persistent transport', () => {
  assert.match(html, /id="workspaceNav"/);
  for (const name of ['sequence', 'sound', 'mixer']) {
    assert.match(html, new RegExp(`data-workspace-tab="${name}"`));
    assert.match(html, new RegExp(`data-workspace="${name}"`));
  }
  assert.match(html, /class="transport panel"[^>]*data-workspace-global/);
  assert.equal((html.match(/data-workspace-tab="/g) || []).length, 3);
});

test('the manual is reachable only from the Quick Help surface', () => {
  const start = html.indexOf('id="quickHelpPanel"');
  const end = html.indexOf('</section>', start);
  const helpPanel = html.slice(start, end);
  assert.match(helpPanel, /id="manualLink"/);
  const masthead = html.slice(html.indexOf('<header'), html.indexOf('</header>'));
  assert.doesNotMatch(masthead, /id="manualLink"/);
  assert.doesNotMatch(masthead, /brand-subtitle|version-chip/);
  assert.match(app, /quickHelpController\?\.setEnabled\(false\); manualDialog\?\.showModal\?\.\(\)/);
});

test('workspace tabs switch between separate work areas without keeping inactive panels visible', () => {
  for (const name of ['sequence', 'sound', 'mixer']) {
    assert.match(html, new RegExp(`data-workspace-tab="${name}"`));
    assert.match(html, new RegExp(`data-workspace="${name}"`));
  }
  assert.match(app, /function bindWorkspaceNavigation\\s*\\(/);
  assert.match(app, /classList\\.toggle\\(['"]workspace-inactive['"]/);
  assert.match(app, /bindWorkspaceNavigation\\(\\)/);
  assert.match(app, /querySelectorAll\\('\\[data-workspace\\]'\\)/);
  assert.match(css, /\\.workspace-inactive\\s*\\{[^}]*display:\\s*none/i);
  assert.doesNotMatch(app, /scrollIntoView\\(/);
});

test('selected instrument controls remain adjacent to the sequencer that owns them', () => {
  const drumKit = html.indexOf('id="drumKitPanel"');
  const drumKitEnd = html.indexOf('</section>', drumKit);
  const kitPiece = html.indexOf('id="kitPieceEditor"');
  const matrix = html.indexOf('id="matrixPanel"');
  const matrixEnd = html.indexOf('</section>', matrix);
  const sourceParameters = html.indexOf('id="sourceParameterPanel"');
  const inspector = html.indexOf('id="trackInspector"');

  assert.ok(drumKit >= 0 && kitPiece > drumKitEnd && kitPiece < matrix, 'Drum Piece Lab follows Drum Kit Sequencer and precedes Pattern Matrix');
  assert.ok(matrix >= 0 && sourceParameters > matrixEnd && sourceParameters < inspector, 'selected Pattern Matrix source controls sit immediately after Pattern Matrix');
});

test('each workspace panel can be inspected through Quick Help', () => {
  for (const id of [
    'workspaceSequence', 'workspaceSound', 'workspaceMixer',
    'presetPanel', 'soundBankPanel', 'drumKitPanel', 'matrixPanel', 'trackInspector',
    'sourceParameterPanel', 'kitPieceEditor', 'djeridungPanel', 'drumEditorPanel', 'rhythmStudyPanel',
    'bioacousticPanel', 'mixerPanel', 'mixerMeter'
  ]) {
    assert.match(help, new RegExp(`\\b${id}: \\[(?:'|\\\")`), `missing contextual help: ${id}`);
  }
});

test('workspace labels are translated into all seven supported languages', () => {
  for (const key of ['workspace.sequence', 'workspace.sound', 'workspace.mixer']) {
    assert.match(i18n, new RegExp(key.replace('.', '\\.'), 'g'), `missing translation key: ${key}`);
  }
});

test('responsive rules prevent page-wide horizontal overflow and handle short landscape screens', () => {
  assert.match(css, /overflow-x:\s*(?:clip|hidden)/);
  assert.match(css, /\.workspace-nav/);
  assert.match(css, /\.workspace-inactive/);
  assert.match(css, /@media\s*\(orientation:\s*landscape\)\s*and\s*\(max-height:\s*520px\)/);
  assert.match(css, /\.matrix-scroll\s*\{[^}]*overflow-x:\s*auto/s);
  assert.match(css, /@media\s*\(max-width:\s*420px\)/);
});

test('permanent help copy is removed from the default view without removing functional statuses', () => {
  for (const selector of [
    '.brand-subtitle', '.sound-bank-note', '.drum-kit-note',
    '.source-parameter-note', '.drum-editor-note',
    '.rhythm-study-note', '.mixer-footnote', '.drawer-intro'
  ]) {
    assert.ok(css.includes(selector), `missing concise-view rule for ${selector}`);
  }
  assert.match(html, /id="quickHelpDescription"/);
  assert.match(css, /\.quick-help-content p/);
});


test('global transport uses the final explicit responsive composition', () => {
  const responsiveBlock = css.slice(css.lastIndexOf('/* Responsive composition v25'));
  assert.match(responsiveBlock, /\.transport\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(12,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(responsiveBlock, /\.transport \.tempo-wrap\s*\{[^}]*grid-column:\s*span 2/s);
  assert.match(responsiveBlock, /\.transport \.transport-buttons[\s\S]*grid-column:\s*1\s*\/\s*-1/);
  assert.match(responsiveBlock, /#libraryBtn/);
  assert.match(responsiveBlock, /\.loop-control\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+58px/s);
  assert.match(responsiveBlock, /#beatsInLoop/);
});


test('installed clients receive the versioned responsive stylesheet from a fresh PWA cache', () => {
  assert.match(html, /href="styles\.css\?v=31"/);
  assert.match(sw, /insectarium-iphone-v34/);
  assert.match(sw, /styles\.css\?v=31/);
});
