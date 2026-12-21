import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../styles.css', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');
const serviceWorker = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
const responsive = css.slice(css.lastIndexOf('/* Responsive composition v25'));

test('the authoritative v25 responsive layer is present and owns the transport grid', () => {
  assert.ok(responsive.length > 1000, 'final composition layer must exist');
  assert.match(responsive, /\.transport\s*\{[^}]*display:\s*grid;[^}]*grid-template-columns:\s*repeat\(12,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(responsive, /\.transport \.tempo-wrap\s*\{[^}]*grid-column:\s*span 2/s);
  assert.match(responsive, /\.transport \.meter-wrap\s*\{[^}]*grid-column:\s*span 2/s);
  assert.match(responsive, /\.transport \.loop-wrap\s*\{[^}]*grid-column:\s*span 3/s);
  assert.match(responsive, /\.transport \.swing-wrap\s*\{[^}]*grid-column:\s*span 2/s);
  assert.match(responsive, /\.transport \.master-wrap\s*\{[^}]*grid-column:\s*span 3/s);
});

test('the loop uses a full-width selector and a separate two-column beat count row', () => {
  assert.match(responsive, /\.loop-control\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+58px/s);
  assert.match(responsive, /\.loop-control select\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(responsive, /\.loop-control \.beats-in-loop-label\s*\{[^}]*grid-column:\s*1/s);
  assert.match(responsive, /\.loop-control #beatsInLoop\s*\{[^}]*grid-column:\s*2/s);
});

test('tablet and portrait use six clear columns with independent transport action rows', () => {
  const tablet = responsive.slice(responsive.indexOf('@media (max-width: 900px)'));
  assert.match(tablet, /grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(tablet, /\.transport \.tempo-wrap[^}]*grid-column:\s*span 3/s);
  assert.match(tablet, /\.transport \.meter-wrap[^}]*grid-column:\s*span 3/s);
  assert.match(tablet, /\.transport \.loop-wrap[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(tablet, /\.transport \.transport-buttons[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(tablet, /\.transport \.file-buttons[^}]*grid-column:\s*1\s*\/\s*-1/s);
});

test('short mobile landscape gets its own twelve-column transport with explicit action groups', () => {
  const landscape = responsive.slice(responsive.lastIndexOf('@media (orientation: landscape) and (max-height: 520px)'));
  assert.match(landscape, /grid-template-columns:\s*repeat\(12,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(landscape, /\.transport \.transport-buttons[^}]*grid-column:\s*span 6/s);
  assert.match(landscape, /\.transport \.file-buttons[^}]*grid-column:\s*span 6/s);
  assert.doesNotMatch(landscape, /(?:^|[;{])\s*height:\s*\d+px/s, 'short landscape must not clip controls with fixed heights');
});

test('controls and metadata wrap rather than overlapping at narrow widths', () => {
  assert.match(responsive, /\.control-label,[\s\S]*flex-wrap:\s*wrap/);
  assert.match(responsive, /\.parameter-top,[\s\S]*flex-wrap:\s*wrap/);
  assert.match(responsive, /\.mixer-meter-meta,[\s\S]*flex-wrap:\s*wrap/);
  assert.match(responsive, /\.preset-controls[\s\S]*flex-wrap:\s*wrap/);
  assert.match(responsive, /min-width:\s*0/);
  assert.match(responsive, /min-height:\s*42px/);
  assert.match(responsive, /:focus-visible/);
  assert.match(responsive, /prefers-reduced-motion:\s*reduce/);
});

test('only two-dimensional matrices retain local horizontal scrolling', () => {
  assert.match(responsive, /\.matrix-scroll[\s\S]*overflow-x:\s*auto/);
  assert.match(responsive, /\.drum-kit-matrix-scroll[\s\S]*overflow-x:\s*auto/);
  assert.match(responsive, /html,\s*body\s*\{[^}]*overflow-x:\s*clip/s);
  assert.match(responsive, /\.app-shell\s*\{[^}]*overflow-x:\s*clip/s);
});

test('the v37 shell cache forces installed clients to fetch the updated interface', () => {
  assert.match(serviceWorker, /insectarium-iphone-v38/);
  assert.match(serviceWorker, /\.\/styles\.css\?v=34/);
});

test('Quick Help remains the dedicated surface while all major modules remain present', () => {
  assert.match(html, /id="quickHelpToggle"/);
  assert.match(html, /id="quickHelpPanel"/);
  for (const id of ['presetPanel','soundBankPanel','drumKitPanel','matrixPanel','trackInspector','djeridungPanel','drumEditorPanel','rhythmStudyPanel','bioacousticPanel','mixerPanel']) {
    assert.match(html, new RegExp('id="'+id+'"'));
  }
  for (const selector of ['.sound-bank-note','.drum-kit-note','.source-parameter-note','.drum-editor-note','.rhythm-study-note','.mixer-footnote','.footnote','.drawer-intro','.sound-bank-tab small','.bioacoustic-footer p','.status-right']) {
    assert.ok(responsive.includes(selector), 'explanatory copy remains suppressed: '+selector);
  }
});
