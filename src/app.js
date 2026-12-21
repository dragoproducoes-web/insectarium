import { createDefaultSession, normalizeSession, normalizeTrackSource, renderGranularBuffer, encodeWav24, createNewTrack, randomizeParameterValue, maxLoopBarsForMeter, maxBeatsInLoopForMeter, MAX_TRACKS } from './core.js';
import { SCALE_CATALOG, PITCH_CLASS_NAMES, generatePitchOffsets, midiNoteToFrequency, createSerialRow, normalForm, primeForm, intervalVector } from './music-theory.js';
import { InsectariumAudio } from './audio.js';
import { createDjeridungControls } from './djeridung-ui.js';
import { createPaletteController } from './palette.js';
import { InsectariumStore } from './storage.js';
import { clonePreset, createDrumKitPreset, createPreset, findPresetConflict, importPreset, serializePreset, upsertPreset } from './presets.js';
import { DRUM_FAMILIES, createDrumEditorState, selectDrumVoice, selectDrumPreset, selectImportedDrumPreset, updateDrumParameter, resetDrumEditor, captureDrumSnapshot, createEditedDrumPreset, suggestDrumDuplicateName, DrumPreview } from './drum-editor.js';
import { DRUM_FACTORY_PRESETS, DRUM_PARAMETER_RANGES, DRUM_VOICES } from './drums.js';
import { assignDrumPieceToKitSlot, createDrumKitMatrixRows, DRUM_FACTORY_KITS, kitFromPreset } from './drum-kit.js';
import { BIOACOUSTIC_OBJECTS, BIOACOUSTIC_PARAMETER_RANGES, createBioacousticParameters, renderBioacousticObject, BioacousticPreview } from './bioacoustics.js';
import { SOUND_BANKS, getSoundBank, getBankPatch, getPatchMacroDefaults, applyPatchMacros } from './sound-banks.js';
import { FX_MODULES, frequencyToSlider, sliderToFrequency, formatFxValue, bindMixerChannelSelector } from './mixer-fx-ui.js';
import { createDefaultFxStrip } from './mixer-fx.js';
import { createMixerSourceRegistry } from './mixer-source-registry.js';
import { MicrophoneCapture } from './mic-capture.js';
import { RHYTHM_STUDIES, getRhythmStudy, applyRhythmStudy } from './rhythm-studies.js';
import { createI18nController } from './i18n.js';
import { QuickHelpController } from './quick-help.js';
import { createPianoRollEditor } from './piano-roll-ui.js';
import { constrainSessionPianoRollNotesToGlobalPitch } from './piano-roll.js';

const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const i18n = createI18nController({ root: document, browserLanguage: navigator.language });
const paletteController = createPaletteController({ root: document });
let quickHelpController = null;
const store = new InsectariumStore();
let session = createDefaultSession();
let selectedTrack = 0;
let sourceBuffers = new Map();
let sampleRecords = new Map();
let isRecording = false;
let microphoneCapture = null;
let isMicRecording = false;
let pendingMicCapture = null;
let lastPlayerUrl = null;
let toastTimer = null;
let saveTimer = null;
let playingStep = -1;
const liveRandomizers = new Map();
let liveRandomizerTimer = null;
let presetItems = [];
let drumEditorState = createDrumEditorState();
let selectedDrumKitSlotId = 'kick';
let bioacousticState = { id: 'cricket-rail', parameters: createBioacousticParameters('cricket-rail') };
let selectedSoundBankId = 'biopunkprei';
let selectedSoundPatchId = 'biopunkprei-chitin-pulse';
let soundBankMacroValues = {};
let activeSoundBankTarget = null;
let selectedMixerChannel = null;
let selectedRhythmStudyId = RHYTHM_STUDIES[0].id;
let mixerMeterFrame = null;
const bioacousticPreview = new BioacousticPreview({ onState: state => {
  const status = $('#bioacousticStatus');
  if (status) status.textContent = state === 'playing' ? 'PREVIEW PLAYING' : state === 'error' ? 'PREVIEW ERROR' : 'OBJECT READY';
  const stop = $('#bioacousticStopBtn');
  if (stop) stop.disabled = state !== 'playing';
} });
const drumPreview = new DrumPreview({ onState: state => {
  const status = $('#drumEditorStatus');
  if (status) status.textContent = state === 'playing' ? 'PREVIEW PLAYING' : state === 'error' ? 'PREVIEW ERROR' : 'EDITOR READY';
  const stop = $('#drumPreviewStopBtn');
  if (stop) stop.disabled = state !== 'playing';
} });

const audio = new InsectariumAudio({
  onStep: step => { playingStep = step; paintPlayhead(); },
  onState: state => {
    setStatus(state);
    const running = Boolean(audio.granularLayer?.isRunning);
    const start = $('#startGranularLayerBtn');
    const stop = $('#stopGranularLayerBtn');
    const status = $('#granularLayerStatus');
    if (start) start.disabled = running;
    if (stop) stop.disabled = !running;
    if (status) status.textContent = running ? i18n.t('granular.layerRunning') : i18n.t('granular.layerStopped');
  },
  onWarning: message => {
    showToast(message);
    if (!audio.recording && audio.recordedFrames > 0) finishRecording().catch(error => showToast(error.message));
  },
});

document.addEventListener('insectarium:languagechange', () => {
  const running = Boolean(audio.granularLayer?.isRunning);
  const status = $('#granularLayerStatus');
  if (status) status.textContent = i18n.t(running ? 'granular.layerRunning' : 'granular.layerStopped');
});

const djeridungUI = createDjeridungControls({
  root: document,
  audio,
  getSession: () => session,
  pitchClassNames: PITCH_CLASS_NAMES,
  midiNoteToFrequency,
  constrainFrequencyToGlobalPitch,
  showToast,
});

const pianoRollUI = createPianoRollEditor({
  root: document,
  getTrack: () => session.tracks[selectedTrack],
  getStepCount: () => session.stepsPerLoop,
  getGlobalPitch: () => session.globalPitch,
  onChange: (notes, pitchPatch = null, enabled = undefined, snapToScale = undefined) => {
    const track = session.tracks[selectedTrack];
    if (typeof enabled === 'boolean') track.pianoRollEnabled = enabled;
    if (typeof snapToScale === 'boolean') track.pianoRollSnapToScale = snapToScale;
    if (pitchPatch) track.pitch = { ...track.pitch, ...pitchPatch, theorySource: pitchPatch.theorySource ?? track.pitch?.theorySource ?? 'individual' };
    if (Array.isArray(notes)) track.pianoRollNotes = notes;
    audio.setSession(session);
    queueSave();
    pianoRollUI.render();
  },
});

const djeridungPianoRollUI = createPianoRollEditor({
  root: document,
  prefix: 'djeridungPianoRoll',
  getTrack: () => ({
    id: 'djeridung-piano-roll', engine: 'TONE', source: { type: 'synth' },
    pitch: session.djeridungPitch,
    pianoRollEnabled: session.djeridungPianoRollEnabled,
    pianoRollNotes: session.djeridungPianoRollNotes,
    pianoRollSnapToScale: session.djeridungPianoRollSnapToScale,
  }),
  getStepCount: () => session.stepsPerLoop,
  getGlobalPitch: () => session.globalPitch,
  onChange: (notes, pitchPatch = null, enabled = undefined, snapToScale = undefined) => {
    if (pitchPatch) session.djeridungPitch = { ...session.djeridungPitch, ...pitchPatch, theorySource: pitchPatch.theorySource ?? session.djeridungPitch?.theorySource ?? 'individual' };
    if (Array.isArray(notes)) session.djeridungPianoRollNotes = notes;
    if (typeof enabled === 'boolean') session.djeridungPianoRollEnabled = enabled;
    if (typeof snapToScale === 'boolean') session.djeridungPianoRollSnapToScale = snapToScale;
    audio.setSession(session);
    queueSave();
    djeridungPianoRollUI.render();
  },
});

const PARAMETERS = {
  frequency: { format: v => `${Math.round(v)} Hz` },
  decay: { format: v => `${Number(v).toFixed(2)} s` },
  attackMs: { format: v => `${Number(v).toFixed(1)} ms` },
  velocity: { format: v => Number(v).toFixed(2) },
  pan: { format: v => Number(v).toFixed(2) },
  harmonics: { format: v => `${Math.round(v)}` },
  harmonicTilt: { format: v => Number(v).toFixed(2) },
  fmRatio: { format: v => `${Number(v).toFixed(2)}×` },
  fmIndex: { format: v => Number(v).toFixed(2) },
  filterCutoff: { format: v => `${Math.round(v)} Hz` },
  filterResonance: { format: v => Number(v).toFixed(2) },
  noiseColor: { format: v => Number(v).toFixed(2) },
  grainMs: { format: v => `${Math.round(v)} ms` },
  grainDensity: { format: v => `${Math.round(v)} /s` },
  pitchJitter: { format: v => `${Number(v).toFixed(1)} st` },
  positionSpread: { format: v => Number(v).toFixed(2) },
  grainLayerLevel: { format: v => `${Math.round(v * 100)}%` },
  grainRandomness: { format: v => `${Math.round(v * 100)}%` },
  grainHarmonics: { format: v => `${Math.round(v * 100)}%` },
};

function selected() { return session.tracks[selectedTrack]; }
const randomChoice = values => values[Math.floor(Math.random() * values.length)];

function populatePitchOptions() {
  $('#pitchRoot').replaceChildren(...PITCH_CLASS_NAMES.map((name, index) => new Option(name, String(index))));
  const populate = (select, items) => {
    select.replaceChildren();
    const groups = new Map();
    for (const item of items) {
      if (!groups.has(item.group)) {
        const group = document.createElement('optgroup'); group.label = item.group;
        groups.set(item.group, group); select.append(group);
      }
      groups.get(item.group).append(new Option(item.name, item.id));
    }
  };
  populate($('#scaleSelect'), SCALE_CATALOG);
  populate($('#atonalCollection'), SCALE_CATALOG);
  $('#serialTransposition').replaceChildren(...Array.from({length:12},(_,i)=>new Option(String(i),String(i))));
}

function globalPitchClasses() {
  const pitch = session.globalPitch || selected().pitch;
  if (pitch.mode === 'atonal' && pitch.method === 'serial') return new Set(Array.from({ length: 12 }, (_, index) => index));
  const scaleId = pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId;
  const scale = SCALE_CATALOG.find(item => item.id === scaleId);
  const root = pitch.mode === 'tonal' ? pitch.root : 0;
  return new Set((scale?.intervals || Array.from({ length: 12 }, (_, index) => index))
    .map(interval => ((Math.round(interval) + root) % 12 + 12) % 12));
}

function constrainFrequencyToGlobalPitch(frequency) {
  const pitch = session.globalPitch || selected().pitch;
  const allowed = globalPitchClasses();
  const low = Math.max(0, Math.round(pitch.octaveLow * 12));
  const high = Math.min(127, Math.round(pitch.octaveHigh * 12 + 11));
  const requested = Math.max(low, Math.min(high, Math.round(69 + 12 * Math.log2(Math.max(1, Number(frequency)) / 440))));
  let nearest = requested;
  let distance = Infinity;
  for (let note = low; note <= high; note += 1) {
    if (!allowed.has((note % 12 + 12) % 12)) continue;
    const delta = Math.abs(note - requested);
    if (delta < distance) { nearest = note; distance = delta; }
  }
  return midiNoteToFrequency(nearest);
}

function constrainPitchedDrumKitSlots() {
  for (const slot of session.drumKit.slots) {
    if (!Object.hasOwn(slot.parameters || {}, 'pitch')) continue;
    const nextPitch = constrainFrequencyToGlobalPitch(slot.parameters.pitch);
    if (Math.abs(nextPitch - slot.parameters.pitch) < 0.01) continue;
    slot.parameters.pitch = nextPitch;
    audio.drumEngine?.updateSlotParameters(slot.id, slot.voice, slot.parameters);
  }
}

function renderPitchClassMap() {
  const host = $('#pitchClassMap');
  if (!host) return;
  const pitch = session.globalPitch || selected().pitch;
  const item = SCALE_CATALOG.find(scale => scale.id === (pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId));
  const intervals = item?.intervals || Array.from({ length: 12 }, (_, index) => index);
  const allowed = new Set(intervals.map(value => ((Math.round(value) + (pitch.mode === 'tonal' ? pitch.root : 0)) % 12 + 12) % 12));
  if (pitch.mode === 'atonal' && pitch.method === 'serial') for (let note = 0; note < 12; note += 1) allowed.add(note);
  host.replaceChildren();
  PITCH_CLASS_NAMES.forEach((name, pc) => {
    const chip = document.createElement('span');
    chip.className = 'pitch-class-chip';
    if (allowed.has(pc)) chip.classList.add('in-scale');
    if (pitch.mode === 'tonal' && pc === pitch.root) chip.classList.add('tonic');
    chip.textContent = name;
    chip.setAttribute('aria-label', `${name}: ${pitch.mode === 'tonal' && pc === pitch.root ? 'tonic' : allowed.has(pc) ? 'in selected collection' : 'outside selected collection'}`);
    host.append(chip);
  });
}

function updatePitchVisibility() {
  const pitch = session.globalPitch || selected().pitch;
  const tonal = pitch.mode === 'tonal';
  const serial = pitch.method === 'serial';
  $$('.pitch-tonal-only').forEach(node => node.classList.toggle('hidden', !tonal));
  $$('.pitch-atonal-only').forEach(node => node.classList.toggle('hidden', tonal));
  $$('.atonal-modal-only').forEach(node => node.classList.toggle('hidden', tonal || serial));
  $$('.atonal-serial-only').forEach(node => node.classList.toggle('hidden', tonal || !serial));
  $('#pitchDescription').textContent = tonal
    ? 'A sequência aleatória usa somente as alturas da escala selecionada, dentro do registro definido.'
    : serial
      ? 'A série usa as 12 classes de altura sem repetição antes de completar cada ciclo. P, I, R e RI transformam a ordem.'
      : 'Coleção atonal sem tônica ou hierarquia funcional: as alturas são escolhidas somente entre as classes selecionadas.';
}

function updateSerialDisplay() {
  const row = (session.globalPitch || selected().pitch).serialRow;
  $('#serialRowDisplay').textContent = row?.length === 12 ? row.map(value => String(value).padStart(2,'0')).join(' · ') : 'NO ROW — GENERATE A NEW ROW';
  $('#serialPrimeForm').textContent = row?.length === 12 ? `PC SET PRIME FORM · [${primeForm(row).join(',')}]` : '';
}

function updateSetAnalysis() {
  const pitch = session.globalPitch || selected().pitch;
  const item = SCALE_CATALOG.find(scale => scale.id === (pitch.mode === 'tonal' ? pitch.scaleId : pitch.collectionId));
  const pcs = item?.intervals || [];
  const microtonal = pcs.some(value => Math.abs(value - Math.round(value)) > 0.001);
  if (microtonal) {
    $('#normalFormDisplay').textContent = '24-EDO / NOT MOD 12';
    $('#primeFormDisplay').textContent = 'USE 24-EDO SET ANALYSIS';
    $('#intervalVectorDisplay').textContent = '24-EDO VECTOR REQUIRED';
    return;
  }
  $('#normalFormDisplay').textContent = `[${normalForm(pcs).join(',')}]`;
  $('#primeFormDisplay').textContent = `[${primeForm(pcs).join(',')}]`;
  $('#intervalVectorDisplay').textContent = `<${intervalVector(pcs).join(',')}>`;
}

function syncPitchEditor() {
  const pitch = session.globalPitch || selected().pitch;
  $('#pitchMode').value = pitch.mode;
  $('#pitchRoot').value = String(pitch.root);
  $('#scaleSelect').value = pitch.scaleId;
  $('#octaveLow').value = String(pitch.octaveLow);
  $('#octaveHigh').value = String(pitch.octaveHigh);
  $('#atonalMethod').value = pitch.method;
  $('#atonalCollection').value = pitch.collectionId;
  $('#serialForm').value = pitch.serialForm;
  $('#serialTransposition').value = String(pitch.transposition);
  updatePitchVisibility(); updateSerialDisplay(); updateSetAnalysis(); renderPitchClassMap();
}

function syncPitchSettingsFromUI() {
  const pitch = session.globalPitch || (session.globalPitch = { ...selected().pitch });
  pitch.mode = $('#pitchMode').value;
  pitch.root = Number($('#pitchRoot').value);
  pitch.scaleId = $('#scaleSelect').value;
  pitch.octaveLow = Number($('#octaveLow').value);
  pitch.octaveHigh = Math.max(pitch.octaveLow, Number($('#octaveHigh').value));
  $('#octaveHigh').value = String(pitch.octaveHigh);
  pitch.method = $('#atonalMethod').value;
  pitch.collectionId = $('#atonalCollection').value;
  pitch.serialForm = $('#serialForm').value;
  pitch.transposition = Number($('#serialTransposition').value);
  if (pitch.method === 'serial' && pitch.serialRow.length !== 12) pitch.serialRow = createSerialRow();
  updatePitchVisibility(); updateSerialDisplay(); updateSetAnalysis(); renderPitchClassMap();
  constrainSessionPianoRollNotesToGlobalPitch(session, pitch);
  audio.setSession(session);
  pianoRollUI.render(); djeridungPianoRollUI.render();
}

function generateSelectedPitchSequence() {
  const track = selected();
  syncPitchSettingsFromUI();
  const pitch = session.globalPitch || track.pitch;
  if (pitch.mode === 'atonal' && pitch.method === 'serial' && pitch.serialRow.length !== 12) {
    pitch.serialRow = createSerialRow(); updateSerialDisplay();
  }
  for (const lane of session.tracks) {
    const hasPitchControl = lane.source?.type !== 'drum' || Object.hasOwn(lane.source?.parameters || {}, 'pitch');
    if (hasPitchControl) lane.stepPitches = generatePitchOffsets(pitch, session.stepsPerLoop, Math.random);
  }
  constrainPitchedDrumKitSlots();
  audio.setSession(session);
  djeridungUI.syncTheory();
  queueSave();
  showToast('GLOBAL · ' + (pitch.mode === 'tonal' ? 'TONAL' : pitch.method.toUpperCase()) + ' PITCH APPLIED TO THE COMPOSITION');
}

const PITCH_RANDOM_KEYS = new Set(['pitchMode','pitchRoot','scaleSelect','octaveLow','octaveHigh','atonalMethod','atonalCollection','serialForm','serialTransposition']);

function randomizePitchControl(track, key) {
  const pitch = session.globalPitch || (session.globalPitch = { ...track.pitch });
  if (key === 'pitchMode') pitch.mode = Math.random() < 0.5 ? 'tonal' : 'atonal';
  else if (key === 'pitchRoot') pitch.root = Math.floor(Math.random() * 12);
  else if (key === 'scaleSelect') pitch.scaleId = randomChoice(SCALE_CATALOG).id;
  else if (key === 'octaveLow') pitch.octaveLow = 1 + Math.floor(Math.random() * 6);
  else if (key === 'octaveHigh') pitch.octaveHigh = Math.max(pitch.octaveLow, pitch.octaveLow + Math.floor(Math.random() * (8 - pitch.octaveLow)));
  else if (key === 'atonalMethod') pitch.method = Math.random() < 0.5 ? 'serial' : 'modal';
  else if (key === 'atonalCollection') pitch.collectionId = randomChoice(SCALE_CATALOG).id;
  else if (key === 'serialForm') pitch.serialForm = randomChoice(['P','I','R','RI']);
  else if (key === 'serialTransposition') pitch.transposition = Math.floor(Math.random() * 12);
  if (pitch.method === 'serial' && pitch.serialRow?.length !== 12) pitch.serialRow = createSerialRow();
  for (const lane of session.tracks) {
    if (lane.source?.type !== 'drum' || Object.hasOwn(lane.source?.parameters || {}, 'pitch')) {
      lane.stepPitches = generatePitchOffsets(pitch, session.stepsPerLoop, Math.random);
    }
  }
  constrainPitchedDrumKitSlots();
  audio.setSession(session);
}

function randomizeTrackControl(track, key) {
  if (PITCH_RANDOM_KEYS.has(key)) randomizePitchControl(track, key);
  else if (key === 'engine') track.engine = randomChoice(['PULSE','TONE','NOISE','FM','ADD','SUB','GRANULAR']);
  else if (key === 'harmonicProfile') track.params.harmonicProfile = randomChoice(['Natural','Odd','Even','Bell','Formant','Inharmonic']);
  else if (key === 'trackVolume') track.volume = 0.2 + Math.random() * 0.8;
  else if (Object.hasOwn(track.params, key)) track.params[key] = randomizeParameterValue(key);
  else return;
  if (track.id === selected().id) updateInspector();
  queueSave();
}

function randomizeSelectedControl(key) {
  randomizeTrackControl(selected(), key);
}

function randomizeWholeTrackValues(track) {
  if (track.source?.type === 'drum' || track.source?.type === 'bioacoustic') {
    randomizeSourceParameters(Object.keys(sourceParameterRanges(track.source)), track.id);
    track.volume = 0.2 + Math.random() * 0.8;
    track.params.velocity = 0.2 + Math.random() * 0.8;
    track.params.pan = -1 + Math.random() * 2;
    return;
  }
  for (const key of Object.keys(PARAMETERS)) track.params[key] = randomizeParameterValue(key);
  track.params.harmonicProfile = randomChoice(['Natural','Odd','Even','Bell','Formant','Inharmonic']);
  track.engine = randomChoice(['PULSE','TONE','NOISE','FM','ADD','SUB','GRANULAR']);
  track.volume = 0.2 + Math.random() * 0.8;
  track.stepPitches = generatePitchOffsets(session.globalPitch || track.pitch, session.stepsPerLoop, Math.random);
}

function randomizeWholeTrack() {
  const track = selected();
  randomizeWholeTrackValues(track);
  audio.setSession(session);
  updateInspector(); queueSave();
  showToast(`${track.name} · ALL PARAMETERS RANDOMIZED`);
}

function liveKey(trackId, controlKey) { return `${trackId}::${controlKey}`; }

function updateLiveButtonStates() {
  const trackId = selected().id;
  $$('[data-live-scope="source"]').forEach(button => {
    const active = liveRandomizers.has(liveKey(button.dataset.liveOwner, `source:${button.dataset.liveControl}`));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  $$('[data-live-scope="kit"]').forEach(button => {
    const active = liveRandomizers.has(liveKey(button.dataset.liveOwner, `kit:${button.dataset.liveControl}`));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  const sourceAll = $('#sourceParameterLiveAllBtn');
  const sourceAllActive = liveRandomizers.has(liveKey(trackId, 'source:__ALL__'));
  if (sourceAll) { sourceAll.classList.toggle('is-live', sourceAllActive); sourceAll.setAttribute('aria-pressed', String(sourceAllActive)); sourceAll.textContent = sourceAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  const kitAll = $('#kitPieceLiveAllBtn');
  const kitAllActive = liveRandomizers.has(liveKey(selectedDrumKitSlotId, 'kit:__ALL__'));
  if (kitAll) { kitAll.classList.toggle('is-live', kitAllActive); kitAll.setAttribute('aria-pressed', String(kitAllActive)); kitAll.textContent = kitAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  const theoryAll = $('#compositionTheoryLiveAllBtn');
  const theoryAllActive = liveRandomizers.has(liveKey('composition', 'theory:__ALL__'));
  if (theoryAll) { theoryAll.classList.toggle('is-live', theoryAllActive); theoryAll.setAttribute('aria-pressed', String(theoryAllActive)); theoryAll.textContent = theoryAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  $$('[data-live-randomize]').forEach(button => {
    const active = liveRandomizers.has(liveKey(trackId, button.dataset.liveRandomize));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  $$('[data-bio-live-randomize]').forEach(button => {
    const active = liveRandomizers.has(liveKey(trackId, `bio:${button.dataset.bioLiveRandomize}`));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  const bioAll = $('#bioacousticLiveAllBtn');
  const bioAllActive = liveRandomizers.has(liveKey(trackId, '__BIO_ALL__'));
  if (bioAll) { bioAll.classList.toggle('is-live', bioAllActive); bioAll.setAttribute('aria-pressed', String(bioAllActive)); bioAll.textContent = bioAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  $$('[data-drum-live-randomize]').forEach(button => {
    const active = liveRandomizers.has(liveKey(`drum-editor:${drumEditorState.voice}`, button.dataset.drumLiveRandomize));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  const drumAll = $('#drumEditorLiveAllBtn');
  const drumAllActive = liveRandomizers.has(liveKey(`drum-editor:${drumEditorState.voice}`, '__ALL__'));
  if (drumAll) { drumAll.classList.toggle('is-live', drumAllActive); drumAll.setAttribute('aria-pressed', String(drumAllActive)); drumAll.textContent = drumAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  $$('[data-sound-bank-live-randomize]').forEach(button => {
    const active = liveRandomizers.has(liveKey(`soundbank:${selectedSoundPatchId}`, button.dataset.soundBankLiveRandomize));
    button.classList.toggle('is-live', active);
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '●' : '↻';
  });
  const soundBankAll = $('#soundBankLiveAllBtn');
  const soundBankAllActive = liveRandomizers.has(liveKey(`soundbank:${selectedSoundPatchId}`, '__ALL__'));
  if (soundBankAll) { soundBankAll.classList.toggle('is-live', soundBankAllActive); soundBankAll.setAttribute('aria-pressed', String(soundBankAllActive)); soundBankAll.textContent = soundBankAllActive ? '● LIVE ALL' : '↻ LIVE ALL'; }
  const allActive = liveRandomizers.has(liveKey(trackId, '__ALL__'));
  const allButton = $('#randomizeTrackLiveBtn');
  allButton.classList.toggle('is-live', allActive);
  allButton.setAttribute('aria-pressed', String(allActive));
  allButton.textContent = allActive ? '● LIVE ALL' : '↻ LIVE ALL';
}

function tickLiveRandomizers() {
  const changed = new Set();
  let bioChanged = false;
  for (const [key, item] of liveRandomizers) {
    if (item.scope === 'source') {
      const track = session.tracks.find(candidate => candidate.id === item.trackId);
      if (!track || !['drum','bioacoustic'].includes(track.source?.type)) { liveRandomizers.delete(key); continue; }
      const ranges = sourceParameterRanges(track.source);
      const keys = item.controlKey === '__ALL__' ? Object.keys(ranges) : [item.controlKey];
      randomizeSourceParameters(keys, track.id);
      changed.add(track.id);
      continue;
    }
    if (item.scope === 'kit') {
      const slot = session.drumKit.slots.find(candidate => candidate.id === item.slotId);
      if (!slot) { liveRandomizers.delete(key); continue; }
      const ranges = DRUM_PARAMETER_RANGES[slot.voice] || {};
      const keys = item.controlKey === '__ALL__' ? Object.keys(ranges) : [item.controlKey];
      randomizeKitPieceParameters(keys, slot.id);
      changed.add('drum-kit');
      continue;
    }
    if (item.scope === 'theory') {
      randomizeWholePitchTheory();
      changed.add('composition');
      continue;
    }
    if (item.target === 'soundbank') {
      const patch = SOUND_BANKS.flatMap(bank => bank.patches).find(candidate => candidate.id === item.patchId);
      if (!patch || activeSoundBankTarget?.patchId !== item.patchId || activeSoundBankTarget.kind !== patch.kind
        || (item.trackId && !session.tracks.some(track => track.id === item.trackId))) {
        liveRandomizers.delete(key); continue;
      }
      const macros = item.macroId === '__ALL__' ? patch.macros : patch.macros.filter(macro => macro.id === item.macroId);
      for (const macro of macros) soundBankMacroValues[macro.id] = Number((macro.min + Math.random() * (macro.max - macro.min)).toFixed(3));
      applyLiveSoundBankMacros(patch);
      if (selectedSoundPatchId === patch.id) {
        for (const macro of macros) {
          const input = document.querySelector(`#soundMacro-${macro.id}`);
          const output = document.querySelector(`#soundMacro-${macro.id}-value`);
          if (input) input.value = String(soundBankMacroValues[macro.id]);
          if (output) output.textContent = soundBankMacroValues[macro.id].toFixed(2);
        }
      }
      changed.add(item.trackId || 'soundbank');
      continue;
    }
    if (item.target === 'drum-editor') {
      const parameterKeys = item.parameterKey === '__ALL__'
        ? Object.keys(DRUM_PARAMETER_RANGES[item.voice] || {})
        : [item.parameterKey];
      for (const parameterKey of parameterKeys) {
        const value = randomizeDrumEditorValue(item.voice, parameterKey);
        if (value !== null) item.parameters[parameterKey] = value;
      }
      if (!applyDrumEditorLiveTarget(item)) { liveRandomizers.delete(key); continue; }
      if ((item.slotId && selectedDrumKitSlotId === item.slotId) || (item.trackId && selected().id === item.trackId)) {
        if (drumEditorState.voice === item.voice) {
          drumEditorState = { ...drumEditorState, parameters: { ...item.parameters } };
          renderDrumEditor();
        }
      }
      changed.add(item.trackId || 'drum-kit');
      continue;
    }
    const track = session.tracks.find(candidate => candidate.id === item.trackId);
    if (!track) { liveRandomizers.delete(key); continue; }
    if (item.target === 'bioacoustic') {
      if (track.source?.type !== 'bioacoustic' || track.source.objectId !== item.objectId) { liveRandomizers.delete(key); continue; }
      const parameterKeys = item.parameterKey === '__ALL__'
        ? Object.keys(BIOACOUSTIC_PARAMETER_RANGES[item.objectId] || {})
        : [item.parameterKey];
      const parameters = { ...(track.source.parameters || {}) };
      for (const parameterKey of parameterKeys) {
        const value = bioacousticRandomValue(item.objectId, parameterKey);
        if (value !== null) parameters[parameterKey] = value;
      }
      track.source = normalizeTrackSource({ ...track.source, parameters });
      if (selected().id === track.id && bioacousticState.id === item.objectId) {
        bioacousticState.parameters = { ...parameters };
        bioChanged = true;
      }
      changed.add(track.id);
      continue;
    }
    if (item.controlKey === '__ALL__') randomizeWholeTrackValues(track);
    else randomizeTrackControl(track, item.controlKey);
    changed.add(track.id);
  }
  if (changed.has(selected().id)) updateInspector();
  if (bioChanged) renderBioacousticLab();
  if (changed.size) { audio.setSession(session); queueSave(); }
  updateLiveButtonStates();
}

function restartLiveRandomizerTimer() {
  if (liveRandomizerTimer !== null) clearInterval(liveRandomizerTimer);
  liveRandomizerTimer = null;
  if (liveRandomizers.size) {
    const interval = Math.max(100, Number($('#liveRate').value) || 500);
    liveRandomizerTimer = setInterval(tickLiveRandomizers, interval);
  }
}

function randomizeWholePitchTheory() {
  const pitch = session.globalPitch || (session.globalPitch = { ...selected().pitch });
  pitch.mode = Math.random() < 0.5 ? 'tonal' : 'atonal';
  pitch.root = Math.floor(Math.random() * 12);
  pitch.scaleId = randomChoice(SCALE_CATALOG).id;
  pitch.collectionId = randomChoice(SCALE_CATALOG).id;
  pitch.method = Math.random() < 0.5 ? 'serial' : 'modal';
  pitch.serialForm = randomChoice(['P','I','R','RI']);
  pitch.transposition = Math.floor(Math.random() * 12);
  pitch.octaveLow = 1 + Math.floor(Math.random() * 5);
  pitch.octaveHigh = Math.max(pitch.octaveLow, Math.min(8, pitch.octaveLow + 1 + Math.floor(Math.random() * 3)));
  if (pitch.method === 'serial') pitch.serialRow = createSerialRow();
  for (const lane of session.tracks) {
    if (lane.source?.type !== 'drum' || Object.hasOwn(lane.source?.parameters || {}, 'pitch')) {
      lane.stepPitches = generatePitchOffsets(pitch, session.stepsPerLoop, Math.random);
    }
  }
  syncPitchEditor();
  audio.setSession(session);
  djeridungUI.syncTheory();
  queueSave();
}

function toggleLiveRandomizer(controlKey, scope = 'track', ownerId = null) {
  if (scope === 'source' || scope === 'kit' || scope === 'theory') {
    const owner = scope === 'theory' ? 'composition' : ownerId || (scope === 'source' ? selected().id : selectedDrumKitSlotId);
    const key = liveKey(owner, `${scope}:${controlKey}`);
    const allKey = liveKey(owner, `${scope}:__ALL__`);
    if (liveRandomizers.has(key)) liveRandomizers.delete(key);
    else {
      if (controlKey === '__ALL__') {
        for (const [existingKey, item] of liveRandomizers) {
          const sameOwner = scope === 'source' ? item.scope === 'source' && item.trackId === owner
            : scope === 'kit' ? item.scope === 'kit' && item.slotId === owner
              : item.scope === 'theory';
          if (sameOwner) liveRandomizers.delete(existingKey);
        }
        liveRandomizers.set(allKey, scope === 'source'
          ? { scope, trackId: owner, controlKey: '__ALL__' }
          : scope === 'kit'
            ? { scope, slotId: owner, controlKey: '__ALL__' }
            : { scope, ownerId: owner, controlKey: '__ALL__' });
      } else {
        liveRandomizers.delete(allKey);
        liveRandomizers.set(key, scope === 'source'
          ? { scope, trackId: owner, controlKey }
          : scope === 'kit'
            ? { scope, slotId: owner, controlKey }
            : { scope, ownerId: owner, controlKey });
      }
      if (scope === 'theory') randomizeWholePitchTheory();
      else {
        const keys = controlKey === '__ALL__'
          ? Object.keys(scope === 'source' ? sourceParameterRanges(session.tracks.find(track => track.id === owner)?.source) : DRUM_PARAMETER_RANGES[session.drumKit.slots.find(slot => slot.id === owner)?.voice] || {})
          : [controlKey];
        if (scope === 'source') randomizeSourceParameters(keys, owner);
        else randomizeKitPieceParameters(keys, owner);
      }
    }
    updateLiveButtonStates();
    restartLiveRandomizerTimer();
    queueSave();
    return;
  }
  const track = selected();
  const key = liveKey(track.id, controlKey);
  if (liveRandomizers.has(key)) liveRandomizers.delete(key);
  else {
    if (controlKey === '__ALL__') {
      for (const [existingKey, item] of liveRandomizers) if (item.trackId === track.id && !item.scope) liveRandomizers.delete(existingKey);
    } else liveRandomizers.delete(liveKey(track.id, '__ALL__'));
    liveRandomizers.set(key, { trackId: track.id, controlKey });
    if (controlKey === '__ALL__') randomizeWholeTrackValues(track);
    else randomizeTrackControl(track, controlKey);
  }
  audio.setSession(session);
  updateInspector();
  updateLiveButtonStates();
  restartLiveRandomizerTimer();
  queueSave();
  showToast(liveRandomizers.has(key) ? `${track.name} · LIVE RANDOMIZATION ON` : `${track.name} · LIVE RANDOMIZATION OFF`);
}

function addTrack() {
  if (session.tracks.length >= MAX_TRACKS) { showToast(`Limite atual: ${MAX_TRACKS} pistas.`); return; }
  const track = createNewTrack(session.tracks.length, session.stepsPerLoop);
  track.stepPitches = generatePitchOffsets(session.globalPitch || track.pitch, session.stepsPerLoop, Math.random);
  session.tracks.push(track); selectedTrack = session.tracks.length - 1;
  audio.setSession(session);
  renderMatrix(); updateInspector(); queueSave(); showToast(`${track.name} ADDED`);
}

function duplicateSelectedTrack() {
  if (session.tracks.length >= MAX_TRACKS) { showToast(`Limite atual: ${MAX_TRACKS} pistas.`); return; }
  const source = selected();
  const copy = structuredClone(source);
  copy.id = `track-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${session.tracks.length}`}`;
  copy.name = `${source.name.slice(0, 18)} COPY`;
  session.tracks.splice(selectedTrack + 1, 0, copy); selectedTrack += 1;
  audio.setSession(session);
  renderMatrix(); updateInspector(); queueSave(); showToast(`${copy.name} DUPLICATED`);
}

function removeSelectedTrack() {
  if (session.tracks.length <= 1) { showToast('O instrumento precisa manter ao menos uma pista.'); return; }
  const track = selected();
  if (!confirm(`Remover a pista ${track.name}?`)) return;
  session.tracks.splice(selectedTrack, 1);
  audio.setSession(session);
  selectedTrack = Math.max(0, selectedTrack - 1);
  renderMatrix(); updateInspector(); queueSave(); showToast(`${track.name} REMOVED`);
}

function clearSequencer() {
  for (const track of session.tracks) {
    track.steps = Array(session.stepsPerBar).fill(false);
    track.stepPitches = Array(session.stepsPerBar).fill(null);
  }
  for (const slot of session.drumKit?.slots || []) slot.steps = Array(session.stepsPerBar).fill(false);
  audio.setSession(session);
  renderMatrix();
  renderDrumKitMatrix();
  updateInspector();
  queueSave();
  showToast(i18n.t('transport.cleared'));
}

async function resetAll() {
  if (isRecording || audio.recording || audio.recordedFrames > 0 || isMicRecording || pendingMicCapture) {
    showToast(i18n.t('transport.resetAllBusy'));
    return false;
  }
  if (!confirm(i18n.t('transport.resetAllConfirm'))) return false;

  clearTimeout(saveTimer);
  saveTimer = null;
  stopMixerMeter();
  audio.stop();
  stopContinuousGranularLayer();
  audio.stopDjeridung();
  cancelDrumPreview();
  bioacousticPreview.stop();

  liveRandomizers.clear();
  restartLiveRandomizerTimer();

  session = createDefaultSession();
  selectedTrack = 0;
  selectedMixerChannel = `track:${session.tracks[0].id}`;
  selectedDrumKitSlotId = 'kick';
  selectedSoundBankId = 'biopunkprei';
  selectedSoundPatchId = 'biopunkprei-chitin-pulse';
  soundBankMacroValues = {};
  activeSoundBankTarget = null;
  selectedRhythmStudyId = RHYTHM_STUDIES[0].id;
  drumEditorState = createDrumEditorState();
  bioacousticState = { id: 'cricket-rail', parameters: createBioacousticParameters('cricket-rail') };
  playingStep = -1;

  $('#playBtn').classList.remove('is-playing');
  $('#liveRate').value = '500';
  $('#presetKindSelect').value = 'instrument';
  $('#presetNameInput').value = '';
  $('#savedPresetSelect').value = '';
  $('#applyPresetBtn').disabled = true;
  $('#duplicatePresetBtn').disabled = true;
  $('#exportPresetBtn').disabled = true;
  $('#drumPresetSelect').value = '';
  $('#drumPresetName').value = 'Untitled Kick';
  $('#drumLoadPresetBtn').disabled = true;
  $('#drumKitPresetSelect').value = '';
  $('#bioacousticDuration').value = '1.25';
  $('#bioacousticDurationValue').textContent = '1.25 s';
  $('#micRecordBtn').disabled = false;
  $('#micStopBtn').disabled = true;
  $('#micCancelBtn').disabled = true;
  $('#micReviewActions').classList.add('hidden');
  $('#micCaptureStatus').textContent = 'MICROPHONE READY';

  audio.setSession(session);
  djeridungUI.reset();
  syncSessionControls();
  setTab('voice');
  await refreshDrumBrowser();
  renderBioacousticLab();
  renderSoundBankBrowser();
  renderRhythmStudy();
  updatePresetHelp();
  renderMatrix();
  renderDrumKitMatrix();
  syncDrumKitMixer();
  updateInspector();
  updateLiveButtonStates();
  paintPlayhead();
  setStatus('ENGINE READY / 44.1 kHz · STEREO');

  try {
    await store.saveSession(session);
    showToast(i18n.t('transport.resetAllDone'));
  } catch (error) {
    showToast(`${i18n.t('transport.resetAllSaveError')}: ${error.message}`);
  }
  return true;
}

function syncLoopBarsControl() {
  const select = $('#loopBars');
  if (!select) return;
  const maximum = maxLoopBarsForMeter(session.beatsPerBar, session.beatUnit);
  for (const option of select.options) {
    if (option.value === 'custom') continue;
    const allowed = Number(option.value) <= maximum;
    option.disabled = !allowed;
    option.hidden = !allowed;
  }
  select.value = String(session.loopBars);
  const beatsInput = $('#beatsInLoop');
  beatsInput.max = String(Math.floor(128 / (16 / session.beatUnit)));
  beatsInput.value = String(session.beatsInLoop);
}

function changeMeter() {
  const beatsPerBar = Number($('#beatsPerBar').value);
  const beatUnit = Number($('#beatUnit').value);
  const loopShortcut = $('#loopBars').value;
  const beatsInLoop = loopShortcut === 'custom'
    ? Number($('#beatsInLoop').value || session.beatsInLoop)
    : beatsPerBar * Number(loopShortcut || session.loopBars || 1);
  session = normalizeSession({ ...session, beatsPerBar, beatUnit, loopBars: loopShortcut, beatsInLoop });
  selectedTrack = Math.min(selectedTrack, session.tracks.length - 1);
  $('#beatsPerBar').value = String(session.beatsPerBar);
  $('#beatUnit').value = String(session.beatUnit);
  syncLoopBarsControl();
  audio.setSession(session);
  renderMatrix(); renderDrumKitMatrix(); updateInspector(); queueSave();
}

function changeBeatsInLoop() {
  const requested = Number($('#beatsInLoop').value);
  const maximum = maxBeatsInLoopForMeter(session.beatsPerBar, session.beatUnit);
  if (requested > maximum) showToast(`O limite desta subdivisão é ${maximum} beats (128 passos).`);
  session = normalizeSession({ ...session, loopBars: 'custom', beatsInLoop: requested });
  syncLoopBarsControl();
  audio.setSession(session);
  renderMatrix(); renderDrumKitMatrix(); updateInspector(); queueSave();
}
function setStatus(text) {
  $('#statusText').textContent = text;
  $('#statusIndicator').classList.toggle('rec', String(text).includes('REC'));
}
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}
function safeFilename(value) {
  return String(value || 'insectarium').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'insectarium';
}
function timestamp() {
  const d = new Date();
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function formatDuration(seconds) {
  const total = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
function queueSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try { await store.saveSession(session); }
    catch (error) { showToast(`Não foi possível salvar o padrão localmente: ${error.message}`); }
  }, 350);
}

function renderMatrix() {
  const host = $('#trackRows');
  const header = $('#matrixHead');
  host.replaceChildren(); header.replaceChildren();
  const voiceLabel = document.createElement('span'); voiceLabel.textContent = 'VOICE'; header.append(voiceLabel);
  const stepsPerBeat = 16 / session.beatUnit;
  const primaryGroupSteps = session.beatUnit === 8 && session.beatsPerBar % 3 === 0 ? stepsPerBeat * 3 : stepsPerBeat;
  for (let stepIndex = 0; stepIndex < session.stepsPerBar; stepIndex += 1) {
    const step = document.createElement('span');
    step.className = `step-header${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}${stepIndex % session.stepsPerMeasure === 0 ? ' bar-start' : ''}`;
    step.dataset.step = String(stepIndex); step.textContent = String(stepIndex + 1).padStart(2,'0');
    header.append(step);
  }
  $('#matrixGrid').style.setProperty('--step-count', String(session.stepsPerBar));
  $('#matrixMeta').innerHTML = `${session.tracks.length} VOICES <i>/</i> ${session.stepsPerLoop} STEPS <i>/</i> ${session.beatsInLoop} BEATS <i>/</i> ${session.loopBars === 'custom' ? 'CUSTOM LOOP' : `${session.loopBars} BARS`} <i>/</i> ${session.beatsPerBar}/${session.beatUnit}`;
  $('#removeTrackBtn').disabled = session.tracks.length <= 1;
  $('#addTrackBtn').disabled = session.tracks.length >= MAX_TRACKS;
  $('#duplicateTrackBtn').disabled = session.tracks.length >= MAX_TRACKS;
  session.tracks.forEach((track, trackIndex) => {
    const row = document.createElement('div');
    const bankClass = track.source?.bankId === 'biopunkprei' ? ' bank-biopunkprei' : track.source?.bankId === 'dragon-fly' ? ' bank-dragon-fly' : '';
    const sourceClass = track.source?.type && track.source.type !== 'synth' ? ` source-${track.source.type}` : '';
    row.className = `track-row${trackIndex === selectedTrack ? ' selected' : ''}${bankClass}${sourceClass}`;
    row.dataset.track = String(trackIndex);
    const voiceCell = document.createElement('div'); voiceCell.className = 'voice-cell';
    const name = document.createElement('button');
    name.type = 'button'; name.className = 'track-name'; name.textContent = track.name;
    const sourceLabels = { synth: 'sintetizador', drum: 'peça de bateria', bioacoustic: 'objeto bioacústico' };
    const bankLabels = { biopunkprei: 'BioPunkPrei', 'dragon-fly': 'Dragon Fly' };
    const sourceLabel = sourceLabels[track.source?.type] || 'sintetizador';
    const bankLabel = bankLabels[track.source?.bankId];
    name.setAttribute('aria-label', `Editar pista ${track.name}, fonte ${sourceLabel}${bankLabel ? `, banco ${bankLabel}` : ''}`);
    name.addEventListener('click', () => selectTrack(trackIndex));
    const mute = document.createElement('button');
    mute.type = 'button'; mute.className = `track-mute${track.muted ? ' muted' : ''}`; mute.textContent = 'M';
    mute.setAttribute('aria-label', `${track.muted ? 'Unmute' : 'Mute'} ${track.name}`);
    mute.addEventListener('click', () => { track.muted = !track.muted; audio.setSession(session); renderMatrix(); queueSave(); });
    voiceCell.append(name, mute); row.append(voiceCell);
    track.steps.forEach((active, stepIndex) => {
      const step = document.createElement('button');
      step.type = 'button'; step.className = `step${active ? ' active' : ''}${stepIndex % primaryGroupSteps === 0 ? ' beat-start' : ''}${stepIndex % session.stepsPerMeasure === 0 ? ' bar-start' : ''}`;
      step.textContent = active ? '●' : '·';
      step.dataset.track = String(trackIndex); step.dataset.step = String(stepIndex);
      step.setAttribute('aria-label', `${track.name}, passo ${stepIndex + 1}, ${active ? 'ativo' : 'inativo'}`);
      step.addEventListener('click', () => {
        track.steps[stepIndex] = !track.steps[stepIndex];
        step.classList.toggle('active', track.steps[stepIndex]);
        step.textContent = track.steps[stepIndex] ? '●' : '·';
        step.setAttribute('aria-label', `${track.name}, passo ${stepIndex + 1}, ${track.steps[stepIndex] ? 'ativo' : 'inativo'}`);
        audio.setSession(session);
        queueSave();
      });
      row.append(step);
    });
    host.append(row);
  });
  pianoRollUI.render();
  djeridungPianoRollUI.render();
  paintPlayhead();
}
function paintPlayhead() {
  $$('.step.playhead').forEach(button => button.classList.remove('playhead'));
  if (playingStep >= 0) {
    $$('.step').forEach(button => { if (Number(button.dataset.step) === playingStep) button.classList.add('playhead'); });
    $('#currentStepLabel').textContent = `STEP ${String(playingStep + 1).padStart(2, '0')}`;
  } else $('#currentStepLabel').textContent = 'STEP —';
}

function selectTrack(index) {
  selectedTrack = Math.max(0, Math.min(session.tracks.length - 1, index));
  selectedMixerChannel = `track:${selected().id}`;
  renderMatrix();
  updateInspector();
  renderSoundBankBrowser();
  renderMixerPanel();
}

function mixerSourceModel() {
  const key = String(selectedMixerChannel || '');
  if (key === 'drum') return session.drumBusState;
  if (key === 'djeridung') return session.djeridungMixer;
  if (key.startsWith('track:')) return session.tracks.find(track => track.id === key.slice(6)) || null;
  if (key.startsWith('drum-piece:')) return session.drumKit.slots.find(slot => slot.id === key.slice(11)) || null;
  if (key.startsWith('group:')) return session.subgroups.find(group => group.id === key.slice(6)) || null;
  return null;
}

function mixerSourceIsRoutable() {
  return selectedMixerChannel?.startsWith('track:') || selectedMixerChannel?.startsWith('drum-piece:') || selectedMixerChannel === 'djeridung';
}

function updateMixerChannelFlag(flag) {
  const target = mixerSourceModel();
  if (!target || !['muted', 'solo'].includes(flag) || selectedMixerChannel === 'master') return;
  target[flag] = target[flag] !== true;
  audio.setSession(session);
  queueSave();
  renderMixerPanel();
}

function updateMixerSourceMix() {
  const target = mixerSourceModel();
  if (!target || (!mixerSourceIsRoutable() && selectedMixerChannel !== 'drum')) return;
  const level = Math.max(0, Math.min(1, Number($('#mixerSourceVolume').value) || 0));
  const pan = Math.max(-1, Math.min(1, Number($('#mixerSourcePan').value) || 0));
  if (selectedMixerChannel === 'drum') {
    target.volume = level;
    target.pan = pan;
  } else if (selectedMixerChannel.startsWith('drum-piece:')) {
    target.level = level;
    target.pan = pan;
  } else if (selectedMixerChannel === 'djeridung') {
    target.volume = level;
    target.pan = pan;
  } else {
    target.volume = level;
    target.params.pan = pan;
  }
  $('#mixerSourceVolumeValue').textContent = `${Math.round(level * 100)}%`;
  $('#mixerSourcePanValue').textContent = pan.toFixed(2);
  audio.setSession(session);
  queueSave();
}

function updateMixerOutputGroup() {
  const target = mixerSourceModel();
  if (!target || !mixerSourceIsRoutable()) return;
  const selectedOutput = $('#mixerOutputGroupSelect').value;
  target.outputGroupId = selectedOutput && selectedOutput !== '@drum' ? selectedOutput : null;
  target.outputBus = selectedOutput === '@drum' ? 'drum' : 'master';
  target.sends = (target.sends || []).filter(send => send.groupId !== target.outputGroupId);
  audio.setSession(session);
  queueSave();
  renderMixerPanel();
}

function updateMixerSend(input) {
  const target = mixerSourceModel();
  if (!target || !mixerSourceIsRoutable()) return;
  const groupId = input.dataset.mixerSend;
  const level = Math.max(0, Math.min(1, Number(input.value) || 0));
  const current = [...(target.sends || [])].filter(send => send.groupId !== groupId);
  if (level > 0) current.push({ groupId, level });
  target.sends = current;
  const output = input.closest('label')?.querySelector('output');
  if (output) output.textContent = `${Math.round(level * 100)}%`;
  audio.setSession(session);
  queueSave();
}

function updateMixerGroup(event) {
  const target = mixerSourceModel();
  if (!selectedMixerChannel?.startsWith('group:') || !target) return;
  target.name = ($('#mixerGroupName').value || target.id).trim().slice(0, 32) || target.id;
  target.volume = Math.max(0, Math.min(1, Number($('#mixerGroupVolume').value) || 0));
  target.pan = Math.max(-1, Math.min(1, Number($('#mixerGroupPan').value) || 0));
  $('#mixerGroupVolumeValue').textContent = `${Math.round(target.volume * 100)}%`;
  $('#mixerGroupPanValue').textContent = target.pan.toFixed(2);
  audio.setSession(session);
  queueSave();
  if (event?.target?.id === 'mixerGroupName') renderMixerPanel();
}

function addMixerSubgroup() {
  const name = ($('#newSubgroupName').value || '').trim().slice(0, 32);
  if (!name || session.subgroups.length >= 16) return;
  const slug = name.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'group';
  let id = slug;
  let suffix = 2;
  while (session.subgroups.some(group => group.id === id)) { id = `${slug}-${suffix}`; suffix += 1; }
  session.subgroups.push({ id, name, muted: false, solo: false, volume: 1, pan: 0, fx: createDefaultFxStrip() });
  $('#newSubgroupName').value = '';
  selectedMixerChannel = `group:${id}`;
  audio.setSession(session);
  queueSave();
  renderMixerPanel();
}

function removeMixerSubgroup(groupId) {
  session.subgroups = session.subgroups.filter(group => group.id !== groupId);
  for (const source of [...session.tracks, ...session.drumKit.slots, session.djeridungMixer]) {
    if (source.outputGroupId === groupId) source.outputGroupId = null;
    source.sends = (source.sends || []).filter(send => send.groupId !== groupId);
  }
  if (selectedMixerChannel === `group:${groupId}`) selectedMixerChannel = `track:${selected().id}`;
  audio.setSession(session);
  queueSave();
  renderMixerPanel();
}

function renderMixerSourceControls() {
  const state = mixerSourceModel();
  const mute = $('#mixerMuteBtn');
  const solo = $('#mixerSoloBtn');
  if (mute) {
    mute.disabled = !state || selectedMixerChannel === 'master';
    mute.classList.toggle('is-active', state?.muted === true);
    mute.textContent = state?.muted ? 'MUTED' : 'MUTE';
    mute.setAttribute('aria-pressed', String(state?.muted === true));
  }
  if (solo) {
    solo.disabled = !state || selectedMixerChannel === 'master';
    solo.classList.toggle('is-active', state?.solo === true);
    solo.textContent = state?.solo ? 'SOLO ON' : 'SOLO';
    solo.setAttribute('aria-pressed', String(state?.solo === true));
  }

  const mixControls = $('#mixerSourceMixControls');
  const isRoutable = mixerSourceIsRoutable() && Boolean(state);
  const isDrumBus = selectedMixerChannel === 'drum' && Boolean(state);
  if (mixControls) mixControls.hidden = !(isRoutable || isDrumBus);
  if (isRoutable || isDrumBus) {
    const isPiece = selectedMixerChannel.startsWith('drum-piece:');
    const level = Number(isPiece ? state.level : state.volume);
    const pan = Number(isPiece || selectedMixerChannel === 'djeridung' || isDrumBus ? state.pan : state.params?.pan || 0);
    $('#mixerSourceVolume').value = String(Number.isFinite(level) ? level : 1);
    $('#mixerSourceVolumeValue').textContent = `${Math.round((Number.isFinite(level) ? level : 1) * 100)}%`;
    $('#mixerSourcePan').value = String(Number.isFinite(pan) ? pan : 0);
    $('#mixerSourcePanValue').textContent = (Number.isFinite(pan) ? pan : 0).toFixed(2);
  }

  const routing = $('#mixerRoutingControls');
  if (routing) routing.hidden = !isRoutable;
  if (isRoutable) {
    const output = $('#mixerOutputGroupSelect');
    output.replaceChildren(new Option('MASTER', ''), new Option('DRUM BUS', '@drum'));
    for (const group of session.subgroups) output.append(new Option(group.name, group.id));
    output.value = state.outputGroupId || (state.outputBus === 'drum' || selectedMixerChannel.startsWith('drum-piece:') ? '@drum' : '');
    const sends = $('#mixerSendControls');
    sends.replaceChildren();
    for (const group of session.subgroups) {
      const current = (state.sends || []).find(send => send.groupId === group.id);
      const label = document.createElement('label'); label.className = 'mixer-send-control';
      const top = document.createElement('span'); top.className = 'mixer-send-top';
      const name = document.createElement('span'); name.textContent = `SEND · ${group.name}`;
      const value = document.createElement('output'); value.textContent = `${Math.round((current?.level || 0) * 100)}%`;
      top.append(name, value);
      const slider = document.createElement('input');
      slider.type = 'range'; slider.min = '0'; slider.max = '1'; slider.step = '0.01';
      slider.value = String(current?.level || 0); slider.dataset.mixerSend = group.id;
      slider.disabled = state.outputGroupId === group.id;
      if (slider.disabled) value.textContent = 'MAIN';
      slider.setAttribute('aria-label', `Send para ${group.name}`);
      label.append(top, slider); sends.append(label);
    }
    if (!session.subgroups.length) sends.textContent = 'CRIE UM SUBGRUPO PARA ADICIONAR SENDS.';
  }

  const groupPanel = $('#mixerGroupControls');
  const selectedGroup = selectedMixerChannel?.startsWith('group:') ? state : null;
  if (groupPanel) groupPanel.hidden = !selectedGroup;
  if (selectedGroup) {
    $('#mixerGroupName').value = selectedGroup.name;
    $('#mixerGroupVolume').value = String(selectedGroup.volume);
    $('#mixerGroupVolumeValue').textContent = `${Math.round(selectedGroup.volume * 100)}%`;
    $('#mixerGroupPan').value = String(selectedGroup.pan);
    $('#mixerGroupPanValue').textContent = Number(selectedGroup.pan).toFixed(2);
  }

  const list = $('#mixerSubgroupList');
  if (list) {
    list.replaceChildren();
    for (const group of session.subgroups) {
      const item = document.createElement('div'); item.className = 'mixer-subgroup-item';
      const select = document.createElement('button'); select.type = 'button'; select.className = 'mixer-subgroup-select';
      select.textContent = group.name; select.dataset.mixerSelectGroup = group.id;
      select.setAttribute('aria-pressed', String(selectedMixerChannel === `group:${group.id}`));
      const status = document.createElement('span'); status.className = 'mixer-subgroup-status';
      status.textContent = [group.muted ? 'MUTE' : '', group.solo ? 'SOLO' : ''].filter(Boolean).join(' · ') || 'GROUP';
      const remove = document.createElement('button'); remove.type = 'button';
      remove.className = 'btn btn-quiet mixer-subgroup-remove'; remove.textContent = '×';
      remove.title = `Remover subgrupo ${group.name}`; remove.setAttribute('aria-label', remove.title);
      remove.dataset.removeSubgroup = group.id;
      item.append(select, status, remove); list.append(item);
    }
    if (!session.subgroups.length) list.textContent = 'NO SUBGROUPS';
  }
}

function renderSignalFlowMap() {
  const host = $('#signalFlowMap');
  if (!host) return;
  host.replaceChildren();
  const target = mixerTarget();
  const order = Array.isArray(target?.order) ? target.order : ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay'];
  const channel = selectedMixerChannel;
  const isMaster = channel === 'master';
  const isDrum = channel === 'drum';
  const isPiece = channel?.startsWith('drum-piece:');
  const isGroup = channel?.startsWith('group:');
  const track = channel?.startsWith('track:') ? session.tracks.find(item => item.id === channel.slice(6)) : null;
  const piece = isPiece ? session.drumKit.slots.find(item => item.id === channel.slice(11)) : null;
  const group = isGroup ? session.subgroups.find(item => item.id === channel.slice(6)) : null;
  let sourceLabel = track
    ? track.source?.type === 'bioacoustic' ? 'BIOACOUSTIC OBJECT' : track.source?.type === 'drum' ? 'DRUM SOURCE' : 'SYNTH VOICE'
    : piece ? piece.voice.toUpperCase().replaceAll('-', ' ')
    : group ? group.name
    : channel === 'djeridung' ? 'DJERIDUNG GENERATOR' : isDrum ? '10 KIT PIECES + ROUTED SOURCES' : isMaster ? 'MASTER SUM' : 'AUDIO SOURCE';
  const levelLabel = track ? 'TRACK LEVEL + PAN' : piece ? 'PIECE LEVEL + PAN' : group ? 'GROUP LEVEL + PAN' : channel === 'djeridung' ? 'DJERIDUNG LEVEL + PAN' : isDrum ? 'DRUM BUS LEVEL + PAN' : 'MASTER INPUT';

  const makeNode = (title, description, className = '') => {
    const node = document.createElement('div'); node.className = `signal-flow-node ${className}`.trim();
    const strong = document.createElement('strong'); strong.textContent = title;
    const small = document.createElement('small'); small.textContent = description;
    node.append(strong, small); return node;
  };
  const makeArrow = () => {
    const arrow = document.createElement('span'); arrow.className = 'signal-flow-arrow'; arrow.textContent = '→'; arrow.setAttribute('aria-hidden', 'true'); return arrow;
  };
  const header = document.createElement('div'); header.className = 'signal-flow-heading';
  const title = document.createElement('strong'); title.textContent = 'LIVE SIGNAL PATH';
  const note = document.createElement('small'); note.textContent = 'Ordem real do channel strip; sends saem em paralelo após os inserts.';
  header.append(title, note); host.append(header);

  const chain = document.createElement('div'); chain.className = 'signal-flow-chain';
  chain.append(makeNode(sourceLabel, 'Fonte independente do registro dinâmico', 'signal-source'));
  chain.append(makeArrow()); chain.append(makeNode(levelLabel, 'Ganho e panorama do canal', 'signal-level'));

  for (let index = 0; index < order.length; index += 1) {
    const key = order[index]; const module = FX_MODULES.find(item => item.key === key);
    if (!module) continue;
    chain.append(makeArrow());
    const stage = makeNode(module.title, target?.[key]?.enabled ? 'ACTIVE · insert stage' : 'BYPASS · dry path', target?.[key]?.enabled ? 'signal-active' : 'signal-bypass');
    const controls = document.createElement('div'); controls.className = 'signal-stage-actions';
    const up = document.createElement('button'); up.type = 'button'; up.textContent = '↑'; up.title = `Mover ${module.title} para cima`; up.setAttribute('aria-label', up.title); up.dataset.signalMove = key; up.dataset.direction = '-1'; up.disabled = index === 0;
    const down = document.createElement('button'); down.type = 'button'; down.textContent = '↓'; down.title = `Mover ${module.title} para baixo`; down.setAttribute('aria-label', down.title); down.dataset.signalMove = key; down.dataset.direction = '1'; down.disabled = index === order.length - 1;
    controls.append(up, down); stage.append(controls); chain.append(stage);
  }
  const selectedSource = mixerSourceModel();
  let destinationLabel = '';
  let destinationDescription = '';
  if (isDrum) {
    destinationLabel = 'MASTER SUM';
    destinationDescription = 'Drum Bus segue para a soma final';
  } else if (group) {
    destinationLabel = 'MASTER SUM';
    destinationDescription = 'Saída do subgrupo para a soma final';
  } else if (piece || track || channel === 'djeridung') {
    if (selectedSource?.outputGroupId) {
      const targetGroup = session.subgroups.find(item => item.id === selectedSource.outputGroupId);
      destinationLabel = targetGroup ? 'SUBGROUP · ' + targetGroup.name : 'MASTER SUM';
      destinationDescription = 'Saída principal exclusiva do canal';
    } else if (selectedSource?.outputBus === 'drum' || (piece && selectedSource?.outputBus !== 'master')) {
      destinationLabel = 'DRUM BUS';
      destinationDescription = 'Entrada principal exclusiva no Drum Bus';
    } else {
      destinationLabel = 'MASTER SUM';
      destinationDescription = 'Saída principal exclusiva para Master';
    }
  }
  if (destinationLabel) {
    chain.append(makeArrow());
    chain.append(makeNode(destinationLabel, destinationDescription, 'signal-destination'));
  }
  if (!isMaster) {
    const masterConfig = session.masterFx || createDefaultFxStrip();
    for (const key of masterConfig.order || []) {
      const module = FX_MODULES.find(item => item.key === key); if (!module) continue;
      chain.append(makeArrow());
      chain.append(makeNode(`MASTER · ${module.title}`, masterConfig[key]?.enabled ? 'ACTIVE · master insert' : 'BYPASS · dry path', masterConfig[key]?.enabled ? 'signal-active' : 'signal-bypass'));
    }
  }
  chain.append(makeArrow()); chain.append(makeNode('MASTER FADER', 'Nível global de saída', 'signal-level'));
  chain.append(makeArrow()); chain.append(makeNode('LIMITER · FIXED FINAL SAFETY', 'Estágio final de proteção', 'signal-fixed'));
  chain.append(makeArrow()); chain.append(makeNode('DEVICE OUTPUT', 'Saída física / rota de mídia', 'signal-destination'));
  host.append(chain);
}

function mixerTarget() {
  if (selectedMixerChannel === 'master') return session.masterFx;
  if (selectedMixerChannel === 'drum') return session.drumFx;
  if (selectedMixerChannel === 'djeridung') return session.djeridungMixer?.fx || null;
  if (selectedMixerChannel?.startsWith('drum-piece:')) return session.drumKit.slots.find(slot => slot.id === selectedMixerChannel.slice(11))?.fx || null;
  if (selectedMixerChannel?.startsWith('group:')) return session.subgroups.find(group => group.id === selectedMixerChannel.slice(6))?.fx || null;
  if (selectedMixerChannel?.startsWith('track:')) return session.tracks.find(track => track.id === selectedMixerChannel.slice(6))?.fx || null;
  return selected()?.fx || null;
}

function mixerChannelKey() { return selectedMixerChannel || `track:${selected().id}`; }

function syncDelayControlState() {
  const grid = $('#fxModuleGrid');
  const sync = grid?.querySelector('[data-fx-path="delay.sync"]');
  const time = grid?.querySelector('[data-fx-path="delay.timeMs"]');
  const division = grid?.querySelector('[data-fx-path="delay.division"]');
  if (sync && time && division) { time.disabled = sync.checked; division.disabled = !sync.checked; }
}

function renderMixerPanel() {
  const select = $('#mixerChannelSelect');
  if (!select) return;
  if (!selectedMixerChannel) selectedMixerChannel = `track:${selected().id}`;
  const registry = createMixerSourceRegistry(session);
  const options = registry.map(item => {
    const label = item.kind === 'source'
      ? item.sourceKind === 'track' ? `TRACK · ${item.name}` : item.sourceKind === 'drum-piece' ? `PIECE · ${item.name}` : 'SOURCE · DJERIDUNG'
      : item.kind === 'group' ? `GROUP · ${item.name}` : item.key === 'drum' ? 'DRUM BUS' : 'MASTER';
    return new Option(label, item.key);
  });
  select.replaceChildren(...options);
  if (!registry.some(item => item.key === selectedMixerChannel)) selectedMixerChannel = `track:${selected().id}`;
  select.value = selectedMixerChannel;
  renderMixerSourceControls();
  const target = mixerTarget();
  const grid = $('#fxModuleGrid'); grid.replaceChildren();
  if (!target) { renderSignalFlowMap(); return; }
  const visibleModuleOrder = [...(target.order || ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay'])];
  if (selectedMixerChannel === 'master') visibleModuleOrder.push('limiter');
  for (const key of visibleModuleOrder) {
    const module = FX_MODULES.find(item => item.key === key);
    if (!module || !target[key]) continue;
    const card = document.createElement('article'); card.className = `fx-module fx-${module.key}`;
    const header = document.createElement('div'); header.className = 'fx-module-header';
    const title = document.createElement('div'); title.className = 'fx-module-title';
    const name = document.createElement('strong'); name.textContent = module.title;
    const note = document.createElement('small'); note.textContent = module.note;
    title.append(name, note);
    if (module.key === 'compressor') { const reduction = document.createElement('output'); reduction.className = 'fx-reduction'; reduction.id = 'fxGainReduction'; reduction.textContent = `GR ${audio.getFxReduction(mixerChannelKey()).toFixed(1)} dB`; header.append(reduction); }
    const toggleLabel = document.createElement('label'); toggleLabel.className = 'fx-bypass';
    const toggle = document.createElement('input'); toggle.type = 'checkbox'; toggle.checked = target[module.key].enabled; toggle.dataset.fxEnabled = module.key; toggle.setAttribute('aria-label', `Ativar ${module.title}`);
    const toggleText = document.createElement('span'); toggleText.textContent = 'ON';
    toggleLabel.append(toggle, toggleText); header.append(title, toggleLabel); card.append(header);
    const controls = document.createElement('div'); controls.className = 'fx-controls';
    for (const [key, labelText, minimum, maximum, step, format] of module.fields) {
      const item = document.createElement('label'); item.className = 'fx-control';
      const top = document.createElement('span'); top.className = 'fx-control-top';
      const label = document.createElement('span'); label.textContent = labelText;
      const output = document.createElement('output'); output.textContent = formatFxValue(target[module.key][key], format);
      top.append(label, output);
      let input;
      if (format === 'toggle') { input = document.createElement('input'); input.type = 'checkbox'; input.checked = target[module.key][key]; }
      else if (format === 'select') {
        input = document.createElement('select');
        const choices = key === 'oversample' ? ['2x','4x'] : ['1/1','1/2','1/4','1/8','1/16','1/8D','1/8T','1/16T'];
        for (const value of choices) input.append(new Option(value, value));
        input.value = target[module.key][key];
      } else {
        input = document.createElement('input'); input.type = 'range';
        if (format === 'log') { input.min = '0'; input.max = '1000'; input.step = '1'; input.value = String(frequencyToSlider(target[module.key][key], minimum, maximum)); input.dataset.logMin = String(minimum); input.dataset.logMax = String(maximum); }
        else { input.min = String(minimum); input.max = String(maximum); input.step = String(step); input.value = String(target[module.key][key]); }
      }
      input.dataset.fxPath = `${module.key}.${key}`;
      input.setAttribute('aria-label', labelText);
      item.append(top, input); controls.append(item);
    }
    card.append(controls); grid.append(card);
  }
  syncDelayControlState(); renderSignalFlowMap();
}

function applyMixerControl(input) {
  const target = mixerTarget();
  if (!target) return;
  if (input.dataset.fxEnabled) target[input.dataset.fxEnabled].enabled = input.checked;
  else if (input.dataset.fxPath) {
    const [module, key] = input.dataset.fxPath.split('.');
    const control = FX_MODULES.find(item => item.key === module)?.fields.find(item => item[0] === key);
    if (!control) return;
    const value = input.type === 'checkbox' ? input.checked : input.tagName === 'SELECT' ? input.value : input.dataset.logMin ? sliderToFrequency(input.value, Number(input.dataset.logMin), Number(input.dataset.logMax)) : Number(input.value);
    target[module][key] = value;
    const output = input.parentElement.querySelector('output');
    if (output) output.textContent = formatFxValue(value, control[5]);
  } else return;
  audio.updateFxStrip(mixerChannelKey(), target);
  syncDelayControlState(); renderSignalFlowMap(); queueSave();
}

function bindMixerControls() {
  bindMixerChannelSelector($('#mixerChannelSelect'), () => session.tracks, {
    onTrackSelect: selectTrack,
    onBusSelect: channel => { selectedMixerChannel = channel; renderMixerPanel(); },
    onSourceSelect: channel => { selectedMixerChannel = channel; renderMixerPanel(); },
    onInvalid: () => renderMixerPanel(),
  });
  $('#fxModuleGrid').addEventListener('input', event => { if (event.target.matches('[data-fx-path]')) applyMixerControl(event.target); });
  $('#fxModuleGrid').addEventListener('change', event => { if (event.target.matches('[data-fx-enabled], [data-fx-path][type=checkbox], select[data-fx-path]')) applyMixerControl(event.target); });
  $('#mixerMuteBtn').addEventListener('click', () => updateMixerChannelFlag('muted'));
  $('#mixerSoloBtn').addEventListener('click', () => updateMixerChannelFlag('solo'));
  $('#mixerSourceVolume').addEventListener('input', updateMixerSourceMix);
  $('#mixerSourcePan').addEventListener('input', updateMixerSourceMix);
  $('#mixerOutputGroupSelect').addEventListener('change', updateMixerOutputGroup);
  $('#mixerSendControls').addEventListener('input', event => {
    const input = event.target.closest('[data-mixer-send]');
    if (input) updateMixerSend(input);
  });
  $('#mixerGroupName').addEventListener('change', updateMixerGroup);
  $('#mixerGroupVolume').addEventListener('input', updateMixerGroup);
  $('#mixerGroupPan').addEventListener('input', updateMixerGroup);
  $('#addSubgroupBtn').addEventListener('click', addMixerSubgroup);
  $('#mixerSubgroupList').addEventListener('click', event => {
    const remove = event.target.closest('[data-remove-subgroup]');
    if (remove) { removeMixerSubgroup(remove.dataset.removeSubgroup); return; }
    const selectGroup = event.target.closest('[data-mixer-select-group]');
    if (selectGroup) { selectedMixerChannel = `group:${selectGroup.dataset.mixerSelectGroup}`; renderMixerPanel(); }
  });
  $('#signalFlowMap').addEventListener('click', event => {
    const button = event.target.closest('[data-signal-move]');
    if (!button || button.disabled) return;
    const target = mixerTarget();
    const order = [...(target?.order || ['eq', 'distortion', 'compressor', 'chorus', 'reverb', 'delay'])];
    const from = order.indexOf(button.dataset.signalMove);
    const to = from + Number(button.dataset.direction);
    if (from < 0 || to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to], order[from]];
    target.order = order;
    audio.updateFxStrip(mixerChannelKey(), target);
    renderSignalFlowMap(); queueSave();
  });
  $('#resetPeakHoldBtn').addEventListener('click', () => { audio.resetPeakHold(); renderMixerMeter(); });
}

function dbToMeterWidth(db) { return `${Math.max(0, Math.min(100, (Number(db) + 60) / 60 * 100))}%`; }
function renderMixerMeter() {
  const meter = audio.getMeterSnapshot();
  if (!meter) return;
  $('#mixerLeftMeter').style.width = dbToMeterWidth(meter.leftPeakDbfs);
  $('#mixerRightMeter').style.width = dbToMeterWidth(meter.rightPeakDbfs);
  $('#mixerLeftPeak').textContent = `${meter.leftPeakDbfs.toFixed(1)} dBFS`;
  $('#mixerRightPeak').textContent = `${meter.rightPeakDbfs.toFixed(1)} dBFS`;
  $('#mixerPeakHold').textContent = `${meter.peakHoldDbfs.toFixed(1)} dBFS`;
  $('#mixerRms').textContent = `${meter.rmsDbfs.toFixed(1)} dBFS`;
  $('#mixerClipState').textContent = meter.clipped ? 'CLIP' : 'NO CLIP';
  $('#mixerClipState').classList.toggle('is-clipping', meter.clipped);
  const limiterEnabled = session.masterFx?.limiter?.enabled === true;
  $('#mixerLimiterMode').textContent = !audio.limiterMode ? 'NOT INITIALIZED' : audio.limiterMode === 'worklet' ? (limiterEnabled ? 'LOOK-AHEAD ACTIVE' : 'BYPASSED · LOOK-AHEAD READY') : (limiterEnabled ? 'SAFETY COMPRESSOR FALLBACK' : 'BYPASSED · SAFETY FALLBACK READY');
  const reduction = $('#fxGainReduction'); if (reduction) reduction.textContent = `GR ${audio.getFxReduction(mixerChannelKey()).toFixed(1)} dB`;
}
function startMixerMeter() {
  if (mixerMeterFrame !== null || typeof globalThis.requestAnimationFrame !== 'function') return;
  const tick = () => { renderMixerMeter(); mixerMeterFrame = globalThis.requestAnimationFrame(tick); };
  mixerMeterFrame = globalThis.requestAnimationFrame(tick);
}
function stopMixerMeter() {
  if (mixerMeterFrame !== null && typeof globalThis.cancelAnimationFrame === 'function') globalThis.cancelAnimationFrame(mixerMeterFrame);
  mixerMeterFrame = null;
}

function sourceParameterRanges(source) {
  if (source?.type === 'drum') return DRUM_PARAMETER_RANGES[source.voice] || {};
  if (source?.type === 'bioacoustic') return BIOACOUSTIC_PARAMETER_RANGES[source.objectId] || {};
  return {};
}

function formatSourceParameter(key, value) {
  if (key === 'frequency' || key === 'pitch') return `${Math.round(value)} Hz`;
  if (key === 'rate') return `${Number(value).toFixed(1)} Hz`;
  if (key === 'decay') return `${Number(value).toFixed(2)} s`;
  return Number(value).toFixed(2);
}

function randomValueInRange(key, bounds) {
  const [minimum, maximum] = bounds;
  if (key === 'frequency' || key === 'pitch') return Math.round(Math.exp(Math.log(minimum) + Math.random() * (Math.log(maximum) - Math.log(minimum))));
  if (key === 'burstCount') return Math.round(minimum + Math.random() * (maximum - minimum));
  return Number((minimum + Math.random() * (maximum - minimum)).toFixed(3));
}

function renderSelectedSourceParameters() {
  const panel = $('#sourceParameterPanel');
  const track = selected();
  const source = track.source || { type: 'synth' };
  const ranges = sourceParameterRanges(source);
  if (!Object.keys(ranges).length) { panel.classList.add('hidden'); return; }
  panel.classList.remove('hidden');
  $('#sourceParameterTitle').textContent = source.type === 'drum' ? `${source.voice.toUpperCase()} · TRACK SYNTHESIS` : `${source.objectId.toUpperCase()} · BIOACOUSTIC SOURCE`;
  $('#sourceParameterDescription').textContent = `LIVE PARAMETERS · TRACK ${track.name} · ${source.type.toUpperCase()}`;
  const grid = $('#sourceParameterGrid');
  grid.replaceChildren();
  for (const [key, bounds] of Object.entries(ranges)) {
    const value = Number(source.parameters?.[key] ?? bounds[0]);
    const item = document.createElement('div'); item.className = 'source-parameter-control';
    const top = document.createElement('div'); top.className = 'source-parameter-top';
    const label = document.createElement('label'); label.textContent = key.replaceAll(/([A-Z])/g, ' $1').toUpperCase();
    const output = document.createElement('output'); output.textContent = formatSourceParameter(key, value);
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'dice-btn'; dice.textContent = '⚄'; dice.title = 'Randomize this source parameter'; dice.addEventListener('click', () => randomizeSourceParameter(key, track.id));
    const live = document.createElement('button'); live.type = 'button'; live.className = 'live-parameter-btn'; live.setAttribute('data-live-scope', 'source'); live.setAttribute('data-live-owner', track.id); live.setAttribute('data-live-control', key); live.textContent = '↻'; live.title = 'Toggle LIVE randomization'; live.setAttribute('aria-pressed', 'false'); live.addEventListener('click', () => toggleLiveRandomizer(key, 'source', track.id));
    top.append(label, output, dice, live);
    const input = document.createElement('input'); input.type = 'range'; input.min = String(bounds[0]); input.max = String(bounds[1]); input.step = key === 'frequency' || key === 'pitch' ? '1' : key === 'rate' ? '0.1' : key === 'burstCount' ? '1' : '0.01'; input.value = String(value); input.setAttribute('aria-label', `${key} for track ${track.name}`);
    input.addEventListener('input', () => { output.textContent = formatSourceParameter(key, Number(input.value)); updateSelectedSourceParameter(key, Number(input.value), track.id); });
    item.append(top, input); grid.append(item);
  }
  updateLiveButtonStates();
}

function updateSelectedSourceParameter(controlKey, value, trackId) {
  trackId = trackId || selected().id;
  const track = session.tracks.find(item => item.id === trackId);
  if (!track || !['drum','bioacoustic'].includes(track.source?.type)) return false;
  track.source = normalizeTrackSource({ ...track.source, parameters: { ...(track.source.parameters || {}), [controlKey]: value } });
  audio.setSession(session);
  queueSave();
  return true;
}

function randomizeSourceParameters(keys, trackId = selected().id) {
  const track = session.tracks.find(item => item.id === trackId);
  if (!track || !['drum','bioacoustic'].includes(track.source?.type)) return false;
  const ranges = sourceParameterRanges(track.source);
  const parameters = { ...(track.source.parameters || {}) };
  for (const key of keys) if (ranges[key]) parameters[key] = randomValueInRange(key, ranges[key]);
  track.source = normalizeTrackSource({ ...track.source, parameters });
  audio.setSession(session);
  queueSave();
  if (selected().id === track.id) renderSelectedSourceParameters();
  return true;
}

function randomizeSourceParameter(controlKey, trackId) {
  trackId = trackId || selected().id;
  const track = session.tracks.find(item => item.id === trackId);
  if (!track) return false;
  return randomizeSourceParameters([controlKey], trackId);
}

function renderKitPieceEditor() {
  const slot = selectedDrumKitSlot();
  const ranges = DRUM_PARAMETER_RANGES[slot.voice] || {};
  $('#kitPieceEditorTitle').textContent = `${slot.voice.toUpperCase().replaceAll('-', ' ')} · LIVE SYNTHESIS`;
  $('#kitPieceEditorDescription').textContent = `SLOT ${slot.id.toUpperCase()} · CHANGES APPLY TO THE ACTIVE KIT VOICE`;
  const grid = $('#kitPieceEditorGrid');
  grid.replaceChildren();
  for (const [key, bounds] of Object.entries(ranges)) {
    const value = Number(slot.parameters?.[key] ?? bounds[0]);
    const item = document.createElement('div'); item.className = 'source-parameter-control';
    const top = document.createElement('div'); top.className = 'source-parameter-top';
    const label = document.createElement('label'); label.textContent = key.replaceAll(/([A-Z])/g, ' $1').toUpperCase();
    const output = document.createElement('output'); output.textContent = formatSourceParameter(key, value);
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'dice-btn'; dice.textContent = '⚄'; dice.title = 'Randomize this kit piece parameter'; dice.addEventListener('click', () => randomizeKitPieceParameter(key, slot.id));
    const live = document.createElement('button'); live.type = 'button'; live.className = 'live-parameter-btn'; live.setAttribute('data-live-scope', 'kit'); live.setAttribute('data-live-owner', slot.id); live.setAttribute('data-live-control', key); live.textContent = '↻'; live.title = 'Toggle LIVE randomization'; live.setAttribute('aria-pressed', 'false'); live.addEventListener('click', () => toggleLiveRandomizer(key, 'kit', slot.id));
    top.append(label, output, dice, live);
    const input = document.createElement('input'); input.type = 'range'; input.min = String(bounds[0]); input.max = String(bounds[1]); input.step = key === 'pitch' || key === 'burstCount' ? '1' : '0.01'; input.value = String(value); input.setAttribute('aria-label', `${key} for kit slot ${slot.id}`);
    input.addEventListener('input', () => { output.textContent = formatSourceParameter(key, Number(input.value)); updateKitPieceParameter(key, Number(input.value), slot.id); });
    item.append(top, input); grid.append(item);
  }
  updateLiveButtonStates();
}

function updateKitPieceParameter(controlKey, value, slotId) {
  slotId = slotId || selectedDrumKitSlotId;
  const slot = session.drumKit.slots.find(item => item.id === slotId);
  if (!slot) return false;
  const normalized = normalizeTrackSource({ type: 'drum', voice: slot.voice, parameters: { ...(slot.parameters || {}), [controlKey]: value } });
  slot.parameters = normalized.parameters;
  if (Object.hasOwn(slot.parameters, 'pitch')) constrainPitchedDrumKitSlots();
  audio.drumEngine?.updateSlotParameters(slot.id, slot.voice, slot.parameters);
  audio.setSession(session);
  queueSave();
  return true;
}

function randomizeKitPieceParameters(keys, slotId = selectedDrumKitSlotId) {
  const slot = session.drumKit.slots.find(item => item.id === slotId);
  if (!slot) return false;
  const ranges = DRUM_PARAMETER_RANGES[slot.voice] || {};
  const parameters = { ...(slot.parameters || {}) };
  for (const key of keys) if (ranges[key]) parameters[key] = randomValueInRange(key, ranges[key]);
  const normalized = normalizeTrackSource({ type: 'drum', voice: slot.voice, parameters });
  slot.parameters = normalized.parameters;
  if (Object.hasOwn(slot.parameters, 'pitch')) constrainPitchedDrumKitSlots();
  audio.drumEngine?.updateSlotParameters(slot.id, slot.voice, slot.parameters);
  audio.setSession(session);
  renderDrumKitMatrix();
  queueSave();
  return true;
}

function randomizeKitPieceParameter(controlKey, slotId) {
  return randomizeKitPieceParameters([controlKey], slotId || selectedDrumKitSlotId);
}

function updateInspector() {
  const track = selected();
  $('#selectedTrackName').textContent = track.name;
  const source = track.source || { type: 'synth', bankId: null };
  $('#selectedEngineBadge').textContent = source.type === 'drum' ? `DRUM · ${source.voice}` : source.type === 'bioacoustic' ? `BIO · ${source.objectId}` : track.engine;
  $('#engineSelect').value = track.engine;
  updateTrackSourceControls();
  renderSelectedSourceParameters();
  for (const [key, formatter] of Object.entries(PARAMETERS)) {
    const input = $(`#${key}`);
    const output = $(`#${key}Value`);
    if (!input || !output) continue;
    input.value = track.params[key];
    output.textContent = formatter.format(track.params[key]);
  }
  $('#harmonicProfile').value = track.params.harmonicProfile;
  $('#trackVolume').value = Math.round(track.volume * 100);
  $('#trackVolumeValue').textContent = `${Math.round(track.volume * 100)}%`;
  syncPitchEditor();
  updateWaveform();
  updateLiveButtonStates();
  renderMixerPanel();
}

function updateWaveform() {
  const canvas = $('#waveform');
  const ctx = canvas.getContext('2d');
  const width = canvas.width; const height = canvas.height; const mid = height / 2;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = '#111a15'; ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#334239'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, mid); ctx.lineTo(width, mid); ctx.stroke();
  const buffer = sourceBuffers.get(selected().sourceId);
  if (!buffer) {
    ctx.fillStyle = '#718174'; ctx.font = '13px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.fillText('IMPORT AUDIO TO CREATE GRAINS', width / 2, mid + 4);
    $('#sampleStatus').textContent = selected().sourceName ? `${selected().sourceName} · SOURCE NEEDS RELOAD` : 'NO FIELD RECORDING LOADED / GRANULAR SOURCE READY';
    return;
  }
  const data = buffer.getChannelData(0);
  const columns = Math.min(width - 18, 1100);
  const stride = Math.max(1, Math.floor(data.length / columns));
  ctx.strokeStyle = '#78c8b0'; ctx.lineWidth = 1;
  for (let x = 0; x < columns; x += 1) {
    let peak = 0; const start = x * stride;
    for (let i = start; i < Math.min(data.length, start + stride); i += 1) peak = Math.max(peak, Math.abs(data[i]));
    const amplitude = Math.max(1, peak * height * 0.42);
    ctx.beginPath(); ctx.moveTo(x + 9, mid - amplitude); ctx.lineTo(x + 9, mid + amplitude); ctx.stroke();
  }
  const duration = buffer.duration;
  const grainSpan = selected().params.grainMs / 1000;
  const markerGap = Math.max(8, Math.round(columns * grainSpan / Math.max(grainSpan, duration)));
  ctx.strokeStyle = 'rgba(212,237,104,.35)'; ctx.setLineDash([3, 5]);
  for (let x = markerGap; x < columns; x += markerGap) { ctx.beginPath(); ctx.moveTo(x + 9, 7); ctx.lineTo(x + 9, height - 7); ctx.stroke(); }
  ctx.setLineDash([]);
  const record = sampleRecords.get(selected().sourceId);
  $('#sampleStatus').textContent = `${record?.name || selected().sourceName || 'FIELD AUDIO'} · ${duration.toFixed(1)}s · ${Math.ceil(duration / Math.max(0.01, grainSpan * 0.38))} GRAIN WINDOWS`;
}

function setTab(name) {
  $$('.tab').forEach(tab => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  for (const panel of ['voice', 'spectrum', 'granular', 'pitch']) $(`#${panel}Panel`).classList.toggle('hidden', panel !== name);
}

function bindHelpAndLanguageControls() {
  const languageSelect = $('#languageSelect');
  languageSelect?.addEventListener('change', () => i18n.setLanguage(languageSelect.value));
  const paletteSelect = $('#paletteSelect');
  paletteSelect?.addEventListener('change', () => paletteController.setPalette(paletteSelect.value));
  const panel = $('#quickHelpPanel');
  const title = $('#quickHelpControlTitle');
  const description = $('#quickHelpDescription');
  const instruction = $('#quickHelpInstruction');
  const toggle = $('#quickHelpToggle');
  quickHelpController = new QuickHelpController({
    root: document,
    getLanguage: () => i18n.language,
    onHelp: (item, target) => {
      if (title) title.textContent = item.title;
      if (description) description.textContent = item.description;
      if (target && panel) {
        const rect = target.getBoundingClientRect();
        const width = Math.min(330, window.innerWidth - 20);
        const left = Math.max(10, Math.min(window.innerWidth - width - 10, rect.left + rect.width / 2 - width / 2));
        const estimatedHeight = panel.offsetHeight || 104;
        const top = rect.bottom + estimatedHeight + 12 < window.innerHeight ? rect.bottom + 8 : Math.max(10, rect.top - estimatedHeight - 8);
        panel.style.left = `${left}px`;
        panel.style.top = `${top}px`;
      }
    },
    onModeChange: enabled => {
      toggle?.setAttribute('aria-pressed', String(enabled));
      toggle?.classList.toggle('is-active', enabled);
      document.body.classList.toggle('quick-help-active', enabled);
      panel?.classList.toggle('hidden', !enabled);
      if (instruction) instruction.textContent = i18n.t(enabled ? 'help.active' : 'help.inactive');
      if (enabled) {
        if (title) title.textContent = i18n.t('help.title');
        if (description) description.textContent = i18n.t('help.active');
        const rect = toggle?.getBoundingClientRect?.();
        if (rect && panel) { panel.style.left = `${Math.max(10, Math.min(window.innerWidth - 340, rect.left))}px`; panel.style.top = `${Math.min(window.innerHeight - 110, rect.bottom + 8)}px`; }
      }
    },
  });
  toggle?.addEventListener('click', () => quickHelpController?.setEnabled(!quickHelpController.enabled));
  $('#quickHelpCloseBtn')?.addEventListener('click', () => quickHelpController?.setEnabled(false));
  const manualDialog = $('#manualDialog');
  $('#manualLink')?.addEventListener('click', event => { event.preventDefault(); quickHelpController?.setEnabled(false); manualDialog?.showModal?.(); });
  $('#manualCloseBtn')?.addEventListener('click', () => manualDialog?.close?.());
  manualDialog?.addEventListener('click', event => { if (event.target === manualDialog) manualDialog.close(); });

  document.addEventListener('insectarium:languagechange', () => {
    if (instruction) instruction.textContent = i18n.t(quickHelpController?.enabled ? 'help.active' : 'help.inactive');
    quickHelpController?.refresh();
  });
}

function bindWorkspaceNavigation() {
  const navigation = $('#workspaceNav');
  if (!navigation) return;
  const buttons = Array.from(document.querySelectorAll('[data-workspace-tab]'));
  const panels = Array.from(document.querySelectorAll('[data-workspace]'));
  const activate = workspace => {
    const next = panels.some(panel => panel.dataset.workspace === workspace) ? workspace : 'sequence';
    for (const button of buttons) {
      const active = button.dataset.workspaceTab === next;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const panel of panels) {
      panel.classList.toggle('workspace-inactive', panel.dataset.workspace !== next);
    }
    navigation.dataset.activeWorkspace = next;
  };
  navigation.addEventListener('click', event => {
    const button = event.target.closest('[data-workspace-tab]');
    if (!button || !navigation.contains(button)) return;
    activate(button.dataset.workspaceTab);
  });
  activate(navigation.dataset.activeWorkspace || 'sequence');
}

function bindControls() {
  bindWorkspaceNavigation();
  bindHelpAndLanguageControls();
  $$('[data-randomize]').forEach(dice => {
    if (dice.parentElement.querySelector(`[data-live-randomize="${dice.dataset.randomize}"]`)) return;
    const live = document.createElement('button');
    live.type = 'button'; live.className = 'live-btn'; live.dataset.liveRandomize = dice.dataset.randomize;
    live.textContent = '↻'; live.title = `Ativar randomização contínua de ${dice.dataset.randomize}`;
    live.setAttribute('aria-label', `Ativar randomização contínua de ${dice.dataset.randomize}`);
    live.setAttribute('aria-pressed', 'false');
    dice.insertAdjacentElement('afterend', live);
  });
  for (const key of Object.keys(PARAMETERS)) {
    const input = $(`#${key}`);
    input.addEventListener('input', () => {
      const value = Number(input.value);
      selected().params[key] = value;
      $(`#${key}Value`).textContent = PARAMETERS[key].format(value);
      if (key === 'grainMs') updateWaveform();
      audio.setSession(session);
      queueSave();
    });
  }
  $('#engineSelect').addEventListener('change', () => {
    selected().engine = $('#engineSelect').value;
    $('#selectedEngineBadge').textContent = selected().engine;
    audio.setSession(session);
    queueSave();
  });
  $('#harmonicProfile').addEventListener('change', () => { selected().params.harmonicProfile = $('#harmonicProfile').value; audio.setSession(session); queueSave(); });
  document.addEventListener('click', event => {
    const live = event.target.closest('[data-live-randomize]');
    if (live) { toggleLiveRandomizer(live.dataset.liveRandomize); return; }
    const dice = event.target.closest('[data-randomize]');
    if (dice) randomizeSelectedControl(dice.dataset.randomize);
  });
  $('#randomizeTrackBtn').addEventListener('click', randomizeWholeTrack);
  $('#randomizeTrackLiveBtn').addEventListener('click', () => toggleLiveRandomizer('__ALL__'));
  $('#sourceParameterLiveAllBtn').addEventListener('click', () => toggleLiveRandomizer('__ALL__', 'source', selected().id));
  $('#kitPieceLiveAllBtn').addEventListener('click', () => toggleLiveRandomizer('__ALL__', 'kit', selectedDrumKitSlotId));
  $('#sourceParameterRandomizeAllBtn').addEventListener('click', () => randomizeSourceParameters(Object.keys(sourceParameterRanges(selected().source)), selected().id));
  $('#kitPieceRandomizeAllBtn').addEventListener('click', () => randomizeKitPieceParameters(Object.keys(DRUM_PARAMETER_RANGES[selectedDrumKitSlot().voice] || {}), selectedDrumKitSlotId));
  $('#compositionTheoryLiveAllBtn').addEventListener('click', () => toggleLiveRandomizer('__ALL__', 'theory', 'composition'));
  $('#compositionTheoryRandomizeAllBtn').addEventListener('click', randomizeWholePitchTheory);
  $('#liveRate').addEventListener('change', restartLiveRandomizerTimer);
  $('#addTrackBtn').addEventListener('click', addTrack);
  $('#duplicateTrackBtn').addEventListener('click', duplicateSelectedTrack);
  $('#removeTrackBtn').addEventListener('click', removeSelectedTrack);
  $('#beatsPerBar').addEventListener('change', changeMeter);
  $('#beatUnit').addEventListener('change', changeMeter);
  $('#loopBars').addEventListener('change', changeMeter);
  $('#beatsInLoop').addEventListener('change', changeBeatsInLoop);
  for (const id of ['pitchMode','pitchRoot','scaleSelect','octaveLow','octaveHigh','atonalMethod','atonalCollection','serialForm','serialTransposition']) {
    $(`#${id}`).addEventListener('change', generateSelectedPitchSequence);
  }
  $('#generatePitchBtn').addEventListener('click', generateSelectedPitchSequence);
  $('#newSerialRowBtn').addEventListener('click', () => { (session.globalPitch || (session.globalPitch = { ...selected().pitch })).serialRow = createSerialRow(); updateSerialDisplay(); generateSelectedPitchSequence(); });
  $('#clearPitchBtn').addEventListener('click', () => { for (const track of session.tracks) track.stepPitches = Array(session.stepsPerLoop).fill(null); generateSelectedPitchSequence(); showToast('GLOBAL PITCH REAPPLIED TO ALL PITCHED TRACKS'); });
  $('#trackVolume').addEventListener('input', () => {
    selected().volume = Number($('#trackVolume').value) / 100;
    $('#trackVolumeValue').textContent = `${$('#trackVolume').value}%`;
    audio.setSession(session);
    queueSave();
  });
  const updateTempo = commit => {
    session.bpm = Math.max(40, Math.min(240, Math.round(Number($('#bpm').value) || 112)));
    if (commit) $('#bpm').value = session.bpm;
    audio.setSession(session);
    queueSave();
  };
  $('#bpm').addEventListener('input', () => updateTempo(false));
  $('#bpm').addEventListener('change', () => updateTempo(true));
  $('#swing').addEventListener('input', () => { session.swing = Number($('#swing').value); $('#swingValue').textContent = `${session.swing}%`; audio.setSession(session); queueSave(); });
  $('#master').addEventListener('input', () => { session.master = Number($('#master').value) / 100; $('#masterValue').textContent = `${$('#master').value}%`; audio.setMaster(session.master); queueSave(); });
  $$('.tab').forEach(tab => tab.addEventListener('click', () => setTab(tab.dataset.tab)));
  $('#playBtn').addEventListener('click', startPlayback);
  $('#speakerTestBtn').addEventListener('click', testSpeakerOutput);
  $('#stopBtn').addEventListener('click', () => { stopMixerMeter(); audio.stop(); $('#playBtn').classList.remove('is-playing'); playingStep = -1; paintPlayhead(); });
  $('#recBtn').addEventListener('click', toggleRecording);
  $('#saveBtn').addEventListener('click', exportPattern);
  $('#clearSequencerBtn').addEventListener('click', clearSequencer);
  $('#resetAllBtn').addEventListener('click', () => { resetAll().catch(error => showToast(`RESET ALL: ${error.message}`)); });
  $('#loadBtn').addEventListener('click', () => $('#patternFile').click());
  $('#patternFile').addEventListener('change', importPattern);
  $('#savePresetBtn').addEventListener('click', saveCurrentPreset);
  $('#applyPresetBtn').addEventListener('click', applySelectedPreset);
  $('#duplicatePresetBtn').addEventListener('click', duplicateSelectedPreset);
  $('#exportPresetBtn').addEventListener('click', exportSelectedPreset);
  $('#importPresetBtn').addEventListener('click', () => $('#presetFile').click());
  $('#presetFile').addEventListener('change', importPresetFile);
  $('#savedPresetSelect').addEventListener('change', () => {
    const preset = presetItems.find(item => item.id === $('#savedPresetSelect').value);
    if (preset) $('#presetNameInput').value = preset.name;
  });
  $('#presetKindSelect').addEventListener('change', updatePresetHelp);
  bindSoundBankControls();
  bindTrackSourceControls();
  bindMixerControls();
  bindDrumEditorControls();
  bindDrumKitControls();
  $('#rhythmStudySelect').addEventListener('change', () => { selectedRhythmStudyId = $('#rhythmStudySelect').value; renderRhythmStudy(); });
  $('#loadRhythmStudyBtn').addEventListener('click', loadSelectedRhythmStudy);
  bindBioacousticControls();
  djeridungUI.bind();
  $('#libraryBtn').addEventListener('click', openLibrary);
  $('#closeLibraryBtn').addEventListener('click', closeLibrary);
  $('#drawerBackdrop').addEventListener('click', closeLibrary);
  $('#importBtn').addEventListener('click', () => $('#audioFile').click());
  $('#audioFile').addEventListener('change', importAudio);
  $('#micRecordBtn').addEventListener('click', startMicrophoneCapture);
  $('#micStopBtn').addEventListener('click', stopMicrophoneCapture);
  $('#micCancelBtn').addEventListener('click', cancelMicrophoneCapture);
  $('#micSaveBtn').addEventListener('click', () => saveMicrophoneCapture(false));
  $('#micUseBtn').addEventListener('click', () => saveMicrophoneCapture(true));
  $('#micDiscardTakeBtn').addEventListener('click', discardPendingMicrophoneCapture);
  $('#auditionBtn').addEventListener('click', auditionSelected);
  $('#granularAuditionBtn').addEventListener('click', auditionSelected);
  $('#startGranularLayerBtn').addEventListener('click', startContinuousGranularLayer);
  $('#stopGranularLayerBtn').addEventListener('click', stopContinuousGranularLayer);
  $('#renderBtn').addEventListener('click', renderAmbience);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      audio.stop(); stopContinuousGranularLayer(); audio.stopDjeridung(); djeridungUI.setStatus(false); cancelDrumPreview(); bioacousticPreview.stop(); playingStep = -1; paintPlayhead();
      if (audio.recording || audio.recordedFrames > 0) finishRecording().catch(error => showToast(error.message));
      if (isMicRecording) stopMicrophoneCapture().catch(error => showToast(error.message));
      setStatus('APP PAUSED · RETURN TO CONTINUE');
    }
  });
  window.addEventListener('beforeunload', () => { microphoneCapture?.cancel().catch(() => {}); audio.destroy(); drumPreview.destroy().catch(() => {}); bioacousticPreview.destroy().catch(() => {}); });
}

async function ensureSourcesDecoded() {
  await audio.init();
  const ids = new Set(session.tracks.map(track => track.sourceId).filter(Boolean));
  for (const id of ids) {
    if (sourceBuffers.has(id)) continue;
    const record = sampleRecords.get(id) || await store.getSample(id);
    if (!record?.blob) continue;
    try {
      const bytes = await record.blob.arrayBuffer();
      const decoded = await audio.ctx.decodeAudioData(bytes.slice(0));
      sourceBuffers.set(id, decoded); audio.addSourceBuffer(id, decoded); sampleRecords.set(id, record);
    } catch (error) {
      showToast(`Não consegui abrir ${record.name || 'o sample'}: ${error.message}`);
      for (const track of session.tracks) if (track.sourceId === id) { track.sourceId = null; track.sourceName = null; }
    }
  }
  updateWaveform();
  queueSave();
}

function testSpeakerOutput() {
  const context = audio.ctx;
  if (!context) {
    showToast('Primeiro toque em PLAY para inicializar o áudio; depois teste o alto-falante.');
    return;
  }
  let oscillator;
  let gain;
  try {
    // Build the diagnostic tone synchronously in this trusted tap. It bypasses
    // every mixer, recorder and meter node and targets the iOS audio destination.
    const resume = context.state === 'running' ? Promise.resolve() : context.resume();
    audio.activateOutputFromGesture();
    oscillator = context.createOscillator();
    gain = context.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = 440;
    const start = context.currentTime;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.12, start + 0.025);
    gain.gain.setValueAtTime(0.12, start + 0.48);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.56);
    oscillator.connect(gain);
    gain.connect(audio.getOutputDestination() || context.destination);
    oscillator.onended = () => {
      try { oscillator.disconnect(); gain.disconnect(); } catch { /* already disconnected */ }
    };
    oscillator.start(start);
    oscillator.stop(start + 0.57);
    resume.then(() => {
      showToast(`Tom de teste enviado diretamente à saída · AudioContext: ${context.state}.`);
    }).catch(error => showToast(`Falha ao reativar a saída: ${error.message}`));
  } catch (error) {
    try { oscillator?.disconnect(); gain?.disconnect(); } catch { /* cleanup */ }
    showToast(`Teste de alto-falante falhou: ${error.message}`);
  }
}

async function startPlayback() {
  try {
    // Unlock Web Audio immediately in the PLAY gesture, before IndexedDB,
    // sample decoding, or AudioWorklet setup can consume iOS activation.
    await audio.primeFromGesture();
    await ensureSourcesDecoded();
    await audio.play(session);
    $('#playBtn').classList.add('is-playing');
    startMixerMeter();
  } catch (error) { showToast(`Áudio não iniciou: ${error.message}`); }
}

async function auditionSelected() {
  try {
    await ensureSourcesDecoded();
    await audio.auditionTrack(selected());
    showToast(`AUDITION · ${selected().name} / ${selected().engine}`);
  } catch (error) { showToast(`Não foi possível ouvir a pista: ${error.message}`); }
}

async function startContinuousGranularLayer() {
  const track = selected();
  if (!track.sourceId) { showToast('Carregue um sample ou uma gravação nesta pista antes de iniciar a camada contínua.'); return; }
  // Keep the iOS/Safari audio unlock inside the trusted START tap, before any await.
  try {
    const unlock = audio.primeFromGesture();
    await unlock;
    await ensureSourcesDecoded();
    audio.setSession(session);
    audio.startGranularLayer(track);
    $('#granularLayerStatus').textContent = i18n.t('granular.layerRunning');
    $('#startGranularLayerBtn').disabled = true;
    $('#stopGranularLayerBtn').disabled = false;
    showToast('CAMADA GRANULAR CONTÍNUA ATIVA · independente do PLAY/STOP do sequenciador.');
  } catch (error) {
    showToast(`Não foi possível iniciar a camada granular: ${error.message}`);
  }
}

function stopContinuousGranularLayer() {
  audio.stopGranularLayer();
  $('#granularLayerStatus').textContent = i18n.t('granular.layerStopped');
  $('#startGranularLayerBtn').disabled = false;
  $('#stopGranularLayerBtn').disabled = true;
}


async function importAudio(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 45 * 1024 * 1024) {
    showToast('Arquivo acima de 45 MB. Converta ou use um trecho menor para evitar falta de memória no iPhone.');
    event.target.value = ''; return;
  }
  try {
    $('#sampleStatus').textContent = 'DECODING FIELD RECORDING…';
    await audio.init();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = await audio.ctx.decodeAudioData(arrayBuffer.slice(0));
    const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    await store.saveSample({ id, name: file.name, blob: file, sampleRate: buffer.sampleRate, channels: buffer.numberOfChannels, duration: buffer.duration });
    const track = selected();
    if (track.sourceId) audio.removeSourceBuffer(track.sourceId);
    track.sourceId = id; track.sourceName = file.name; track.engine = 'GRANULAR';
    $('#engineSelect').value = 'GRANULAR'; $('#selectedEngineBadge').textContent = 'GRANULAR';
    sourceBuffers.set(id, buffer); sampleRecords.set(id, { id, name: file.name, blob: file, duration: buffer.duration });
    audio.addSourceBuffer(id, buffer);
    updateWaveform(); queueSave();
    showToast(`${file.name} · ${(buffer.duration).toFixed(1)}s · GRANULAR SOURCE READY`);
  } catch (error) {
    $('#sampleStatus').textContent = 'AUDIO COULD NOT BE DECODED';
    showToast(`Falha ao importar áudio: ${error.message}`);
  } finally { event.target.value = ''; }
}

async function toggleRecording() {
  if (!isRecording) {
    try {
      await ensureSourcesDecoded();
      // REC behaves like a recorder: if transport is stopped, start the pattern first.
      if (!audio.playing) {
        await audio.play(session);
        $('#playBtn').classList.add('is-playing');
        startMixerMeter();
      }
      await audio.startRecording(session);
      isRecording = true;
      $('#recBtn').classList.add('is-recording');
      $('#recBtn').innerHTML = '<span>■</span> SAVE TAKE';
      $('#recBtn').setAttribute('data-i18n', 'transport.saveTake');
      i18n.refresh();
      showToast('REC iniciado · grave até 3 minutos por tomada.');
    } catch (error) { showToast(`REC indisponível: ${error.message}`); }
  } else await finishRecording();
}

async function finishRecording() {
  if (!isRecording && audio.recordedFrames === 0) return;
  try {
    const take = await audio.stopRecording();
    isRecording = false;
    $('#recBtn').classList.remove('is-recording');
    $('#recBtn').innerHTML = '<span>●</span> REC';
    $('#recBtn').setAttribute('data-i18n', 'transport.rec');
    i18n.refresh();
    if (!take) return;
    const name = `insectarium_${timestamp()}.wav`;
    await store.addRecording({ ...take, name, kind: 'take' });
    await refreshLibrary();
    showToast(`GRAVADO · ${name} · ${formatDuration(take.duration)}`);
  } catch (error) {
    isRecording = false;
    $('#recBtn').classList.remove('is-recording'); $('#recBtn').innerHTML = '<span>●</span> REC';
    $('#recBtn').setAttribute('data-i18n', 'transport.rec');
    i18n.refresh();
    showToast(error.message);
  }
}


async function startMicrophoneCapture() {
  if (isMicRecording) return;
  try {
    await audio.init();
    if (!microphoneCapture) microphoneCapture = new MicrophoneCapture(audio.ctx, {
      maxSeconds: 180,
      onState: state => {
        if (state === 'limit' && isMicRecording) {
          showToast('Limite de 3 minutos atingido. Finalizando a tomada de microfone.');
          stopMicrophoneCapture().catch(error => showToast(error.message));
        }
      },
    });
    await microphoneCapture.start();
    isMicRecording = true;
    $('#micRecordBtn').disabled = true;
    $('#micStopBtn').disabled = false;
    $('#micCancelBtn').disabled = false;
    $('#micCaptureStatus').textContent = `MICROPHONE LIVE · ${audio.ctx.sampleRate} HZ`;
    $('#micReviewActions').classList.add('hidden');
    showToast('MICROFONE ATIVO · captura independente do sequenciador e do master.');
  } catch (error) {
    isMicRecording = false;
    $('#micCaptureStatus').textContent = 'MICROPHONE NOT READY';
    showToast(`Captura de microfone indisponível: ${error.message}`);
  }
}

async function stopMicrophoneCapture() {
  if (!isMicRecording || !microphoneCapture) return;
  try {
    const capture = await microphoneCapture.stop();
    isMicRecording = false;
    pendingMicCapture = capture;
    $('#micRecordBtn').disabled = false;
    $('#micStopBtn').disabled = true;
    $('#micCancelBtn').disabled = true;
    $('#micCaptureStatus').textContent = `TAKE REVIEW · ${formatDuration(capture.duration)} · ${capture.sampleRate} HZ`;
    $('#micReviewActions').classList.remove('hidden');
    showToast('TOMADA CAPTURADA. Escolha salvar ou carregar como fonte granular.');
  } catch (error) {
    isMicRecording = false;
    $('#micRecordBtn').disabled = false;
    $('#micStopBtn').disabled = true;
    $('#micCancelBtn').disabled = true;
    $('#micCaptureStatus').textContent = 'CAPTURE FAILED';
    showToast(error.message);
  }
}

async function cancelMicrophoneCapture() {
  if (microphoneCapture) await microphoneCapture.cancel();
  isMicRecording = false;
  pendingMicCapture = null;
  $('#micRecordBtn').disabled = false;
  $('#micStopBtn').disabled = true;
  $('#micCancelBtn').disabled = true;
  $('#micReviewActions').classList.add('hidden');
  $('#micCaptureStatus').textContent = 'MICROPHONE READY · NO TAKE SAVED';
  showToast('CAPTURA DESCARTADA · nenhum arquivo foi salvo.');
}

function discardPendingMicrophoneCapture() {
  pendingMicCapture = null;
  $('#micReviewActions').classList.add('hidden');
  $('#micCaptureStatus').textContent = 'TAKE DISCARDED';
  showToast('TOMADA DESCARTADA.');
}

async function saveMicrophoneCapture(useAsSource) {
  const capture = pendingMicCapture;
  if (!capture) return;
  const name = `microphone_${timestamp()}.wav`;
  try {
    await store.addRecording({ id: capture.id, name, blob: capture.blob, duration: capture.duration, sampleRate: capture.sampleRate, kind: 'microphone' });
    if (useAsSource) await assignRecordingToGranularSource({
      id: capture.id, name, blob: capture.blob, duration: capture.duration,
      sampleRate: capture.sampleRate, channels: capture.channels,
    }, capture.audioBuffer);
    pendingMicCapture = null;
    $('#micReviewActions').classList.add('hidden');
    $('#micCaptureStatus').textContent = useAsSource ? 'SAVED · GRANULAR SOURCE LOADED' : 'TAKE SAVED TO LOCAL LIBRARY';
    await refreshLibrary();
    showToast(useAsSource ? 'TAKE SALVO E CARREGADO NA PISTA GRANULAR.' : 'TAKE DE MICROFONE SALVO NA BIBLIOTECA.');
  } catch (error) {
    showToast(`Não foi possível salvar a tomada: ${error.message}`);
  }
}

async function assignRecordingToGranularSource(recording, decodedBuffer = null) {
  await audio.init();
  const buffer = decodedBuffer || await audio.ctx.decodeAudioData((await recording.blob.arrayBuffer()).slice(0));
  await store.saveSample({
    id: recording.id, name: recording.name, blob: recording.blob,
    sampleRate: buffer.sampleRate, channels: buffer.numberOfChannels, duration: buffer.duration,
  });
  const track = selected();
  if (track.sourceId && track.sourceId !== recording.id) audio.removeSourceBuffer(track.sourceId);
  track.sourceId = recording.id;
  track.sourceName = recording.name;
  track.engine = 'GRANULAR';
  sourceBuffers.set(recording.id, buffer);
  sampleRecords.set(recording.id, { id: recording.id, name: recording.name, blob: recording.blob, duration: buffer.duration });
  audio.addSourceBuffer(recording.id, buffer);
  $('#engineSelect').value = 'GRANULAR';
  $('#selectedEngineBadge').textContent = 'GRANULAR';
  updateInspector();
  updateWaveform();
  queueSave();
}

async function loadRecordingAsGranularSource(recording) {
  try {
    await assignRecordingToGranularSource(recording);
    closeLibrary();
    setTab('granular');
    showToast(`FONTE GRANULAR CARREGADA · ${recording.name}`);
  } catch (error) {
    showToast(`Não foi possível carregar esta tomada: ${error.message}`);
  }
}

async function renderAmbience() {
  const track = selected();
  const buffer = sourceBuffers.get(track.sourceId);
  if (!buffer) { showToast('Importe primeiro um áudio na pista GRANULAR.'); setTab('granular'); return; }
  const seconds = Math.max(5, Math.min(60, Math.round(Number($('#ambienceSeconds').value) || 30)));
  $('#renderBtn').disabled = true; $('#renderBtn').textContent = 'RENDERING…';
  setStatus('RENDERING GRANULAR AMBIENCE');
  try {
    await new Promise(resolve => setTimeout(resolve, 30));
    const { samples: cloud, sampleRate } = renderGranularBuffer(buffer, seconds, {
      grainMs: track.params.grainMs, density: track.params.grainDensity,
      pitchJitter: track.params.pitchJitter, positionSpread: track.params.positionSpread,
      seed: Date.now() % 1000000,
    });
    const blob = encodeWav24(cloud, cloud, sampleRate);
    const item = { id: globalThis.crypto?.randomUUID?.() || `${Date.now()}`, blob, duration: seconds, sampleRate };
    const name = `ambience_${timestamp()}.wav`;
    await store.addRecording({ ...item, name, kind: 'ambience' });
    await refreshLibrary();
    setStatus(`AMBIENCE RENDERED · ${seconds}s`);
    showToast(`AMBIENCE SALVA · ${name}`);
  } catch (error) { setStatus('AMBIENCE RENDER FAILED'); showToast(`Falha na renderização: ${error.message}`); }
  finally { $('#renderBtn').disabled = false; $('#renderBtn').textContent = 'RENDER AMBIENCE ↗'; }
}

function openLibrary() {
  $('#recordingsDrawer').classList.add('open');
  $('#recordingsDrawer').setAttribute('aria-hidden', 'false');
  $('#drawerBackdrop').classList.remove('hidden');
  refreshLibrary().catch(error => showToast(error.message));
}
function closeLibrary() {
  $('#recordingsDrawer').classList.remove('open');
  $('#recordingsDrawer').setAttribute('aria-hidden', 'true');
  $('#drawerBackdrop').classList.add('hidden');
}

async function refreshLibrary() {
  const recordings = await store.listRecordings();
  $('#recordingCount').textContent = String(recordings.length);
  const list = $('#recordingsList'); list.replaceChildren();
  if (!recordings.length) {
    const empty = document.createElement('div'); empty.className = 'empty-library';
    empty.innerHTML = 'NO RECORDINGS YET<br><span>Press REC to capture the master output.</span>';
    list.append(empty); return;
  }
  for (const recording of recordings) {
    const item = document.createElement('article'); item.className = 'recording-item';
    const top = document.createElement('div'); top.className = 'recording-item-top';
    const name = document.createElement('div'); name.className = 'recording-name'; name.textContent = recording.name;
    const kind = document.createElement('span'); kind.className = 'recording-kind'; kind.textContent = recording.kind === 'ambience' ? 'AMBIENCE' : recording.kind === 'microphone' ? 'MIC TAKE' : 'TAKE';
    top.append(name, kind);
    const meta = document.createElement('div'); meta.className = 'recording-meta';
    meta.textContent = `${new Date(recording.createdAt).toLocaleString('pt-BR')} · ${formatDuration(recording.duration)} · ${formatBytes(recording.blob.size)} · WAV 24-BIT`;
    const actions = document.createElement('div'); actions.className = 'recording-actions';
    const play = makeButton('▶ PLAY', 'btn btn-quiet', () => playRecording(recording));
    const exportBtn = makeButton('↗ EXPORT', 'btn btn-library', () => exportRecording(recording));
    const sourceBtn = makeButton('LOAD GRANULAR', 'btn btn-quiet', () => loadRecordingAsGranularSource(recording));
    const deleteBtn = makeButton('DELETE', 'btn btn-quiet', () => deleteRecording(recording.id));
    actions.append(play, exportBtn, sourceBtn, deleteBtn);
    item.append(top, meta, actions); list.append(item);
  }
}
function makeButton(text, className, handler) {
  const button = document.createElement('button'); button.type = 'button'; button.className = className; button.textContent = text;
  button.addEventListener('click', handler); return button;
}

async function playRecording(recording) {
  if (lastPlayerUrl) URL.revokeObjectURL(lastPlayerUrl);
  lastPlayerUrl = URL.createObjectURL(recording.blob);
  $('#libraryPlayer').src = lastPlayerUrl;
  try { await $('#libraryPlayer').play(); } catch (error) { showToast(`Não foi possível reproduzir: ${error.message}`); }
}

async function exportRecording(recording) {
  const file = new File([recording.blob], recording.name, { type: 'audio/wav' });
  try {
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: recording.name });
      showToast('Arquivo enviado ao menu de compartilhamento. Escolha Salvar em Arquivos.');
    } else downloadBlob(recording.blob, recording.name);
  } catch (error) {
    if (error.name !== 'AbortError') showToast(`Exportação não concluída: ${error.message}`);
  }
}

async function deleteRecording(id) {
  if (!confirm('Apagar esta gravação da biblioteca do INSECTARIUM?')) return;
  await store.deleteRecording(id); await refreshLibrary(); showToast('Gravação removida da biblioteca.');
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.rel = 'noopener';
  document.body.append(anchor); anchor.click(); anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
}

async function exportPattern() {
  try {
    await store.saveSession(session);
    const blob = new Blob([JSON.stringify(session, null, 2)], { type: 'application/json' });
    const file = new File([blob], `insectarium_pattern_${timestamp()}.json`, { type: 'application/json' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'INSECTARIUM Pattern' });
    else downloadBlob(blob, file.name);
    showToast('PADRÃO SALVO NA BIBLIOTECA LOCAL E EXPORTADO.');
  } catch (error) {
    if (error.name !== 'AbortError') showToast(`Não foi possível salvar o padrão: ${error.message}`);
  }
}

async function importPattern(event) {
  const file = event.target.files?.[0]; if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    session = normalizeSession(parsed);
    audio.setSession(session);
    await store.saveSession(session);
    syncSessionControls();
    audio.setMaster(session.master); selectTrack(0);
    showToast('PADRÃO IMPORTADO.');
  } catch (error) { showToast(`Arquivo de padrão inválido: ${error.message}`); }
  finally { event.target.value = ''; }
}

function syncSessionControls() {
  $('#bpm').value = session.bpm;
  $('#beatsPerBar').value = String(session.beatsPerBar);
  $('#beatUnit').value = String(session.beatUnit);
  syncLoopBarsControl();
  $('#swing').value = session.swing;
  $('#swingValue').textContent = `${session.swing}%`;
  $('#master').value = Math.round(session.master * 100);
  $('#masterValue').textContent = `${Math.round(session.master * 100)}%`;
}

function drumFamilyForVoice(voice) {
  return Object.entries(DRUM_FAMILIES).find(([, voices]) => voices.includes(voice))?.[0] || 'kick';
}

function drumParameterLabel(key) {
  return ({ pitch: 'PITCH', decay: 'DECAY', transient: 'TRANSIENT', noise: 'NOISE', noiseColor: 'NOISE COLOR', body: 'BODY', tone: 'TONE', saturation: 'SATURATION', velocityResponse: 'VELOCITY RESPONSE', pitchSweep: 'PITCH SWEEP', sweepTime: 'SWEEP TIME', modalMix: 'MODAL MIX', snap: 'SNAP', metallicity: 'METALLICITY', burstCount: 'BURST COUNT', burstSpacing: 'BURST SPACING' })[key] || key.toUpperCase();
}

function formatDrumParameter(key, value) {
  if (key === 'pitch') return `${Math.round(value)} Hz`;
  if (key === 'decay') return `${Number(value).toFixed(2)} s`;
  if (key === 'sweepTime' || key === 'burstSpacing') return `${(value * 1000).toFixed(1)} ms`;
  if (key === 'burstCount') return `${Math.round(value)}`;
  if (key === 'velocityResponse') return `${Number(value).toFixed(2)}×`;
  return `${Number(value).toFixed(2)}`;
}

function applyDrumEditorLiveChanges() {
  const voice = drumEditorState.voice;
  let changed = false;
  const slot = selectedDrumKitSlot();
  if (slot && slot.voice === voice) {
    session.drumKit = assignDrumPieceToKitSlot(session.drumKit, slot.id, {
      id: drumEditorState.selectedPresetId,
      voice,
      parameters: drumEditorState.parameters,
    }, session.stepsPerLoop);
    constrainPitchedDrumKitSlots();
    changed = true;
  }
  const track = selected();
  if (track?.source?.type === 'drum' && track.source.voice === voice) {
    track.source = normalizeTrackSource({ ...track.source, parameters: drumEditorState.parameters });
    changed = true;
  }
  if (!changed) return false;
  audio.setSession(session);
  renderDrumKitMatrix();
  renderMatrix();
  queueSave();
  return true;
}

function randomizeDrumEditorValue(voice, key) {
  const bounds = DRUM_PARAMETER_RANGES[voice]?.[key];
  if (!bounds) return null;
  const [minimum, maximum] = bounds;
  if (key === 'pitch') return Math.round(Math.exp(Math.log(minimum) + Math.random() * (Math.log(maximum) - Math.log(minimum))));
  if (key === 'burstCount') return Math.round(minimum + Math.random() * (maximum - minimum));
  return Number((minimum + Math.random() * (maximum - minimum)).toFixed(3));
}

function randomizeDrumEditorParameter(key) {
  const value = randomizeDrumEditorValue(drumEditorState.voice, key);
  if (value === null) return;
  drumEditorState = updateDrumParameter(drumEditorState, key, value);
  renderDrumEditor();
  applyDrumEditorLiveChanges();
}

function toggleDrumEditorLive(key = '__ALL__') {
  const voice = drumEditorState.voice;
  const slot = selectedDrumKitSlot();
  const track = selected();
  const slotId = slot?.voice === voice ? slot.id : null;
  const trackId = track?.source?.type === 'drum' && track.source.voice === voice ? track.id : null;
  if (!slotId && !trackId) {
    showToast('Selecione uma peça do kit ou uma pista DRUM correspondente antes de ativar LIVE.');
    return;
  }
  const targetId = `drum-editor:${voice}`;
  const allKey = liveKey(targetId, '__ALL__');
  const itemKey = liveKey(targetId, key);
  if (key === '__ALL__') {
    if (liveRandomizers.has(allKey)) liveRandomizers.delete(allKey);
    else {
      for (const [existingKey, item] of liveRandomizers) if (item.target === 'drum-editor' && item.voice === voice) liveRandomizers.delete(existingKey);
      liveRandomizers.set(allKey, { target: 'drum-editor', voice, parameterKey: '__ALL__', parameters: { ...drumEditorState.parameters }, slotId, trackId });
    }
  } else {
    if (liveRandomizers.has(itemKey)) liveRandomizers.delete(itemKey);
    else {
      liveRandomizers.delete(allKey);
      liveRandomizers.set(itemKey, { target: 'drum-editor', voice, parameterKey: key, parameters: { ...drumEditorState.parameters }, slotId, trackId });
    }
  }
  restartLiveRandomizerTimer();
  updateLiveButtonStates();
  queueSave();
}

function applyDrumEditorLiveTarget(item) {
  let changed = false;
  if (item.slotId) {
    const slot = session.drumKit.slots.find(candidate => candidate.id === item.slotId && candidate.voice === item.voice);
    if (slot) {
      session.drumKit = assignDrumPieceToKitSlot(session.drumKit, slot.id, {
        id: drumEditorState.voice === item.voice ? drumEditorState.selectedPresetId : slot.presetId,
        voice: item.voice,
        parameters: item.parameters,
      }, session.stepsPerLoop);
      constrainPitchedDrumKitSlots();
      changed = true;
    }
  }
  if (item.trackId) {
    const track = session.tracks.find(candidate => candidate.id === item.trackId);
    if (track?.source?.type === 'drum' && track.source.voice === item.voice) {
      track.source = normalizeTrackSource({ ...track.source, parameters: item.parameters });
      changed = true;
    }
  }
  return changed;
}

function renderDrumEditor() {
  const voice = drumEditorState.voice;
  $('#drumEditorStatus').textContent = drumPreview.isPlaying ? 'PREVIEW PLAYING' : 'EDITOR READY';
  $('#drumVoiceTitle').textContent = voice.toUpperCase().replaceAll('-', ' ');
  $('#drumFamilySelect').value = drumFamilyForVoice(voice);
  const voiceSelect = $('#drumVoiceSelect');
  voiceSelect.replaceChildren(...DRUM_FAMILIES[drumFamilyForVoice(voice)].map(item => new Option(item.toUpperCase().replaceAll('-', ' '), item)));
  voiceSelect.value = voice;
  const grid = $('#drumParameterGrid');
  grid.replaceChildren();
  for (const [key, [minimum, maximum]] of Object.entries(DRUM_PARAMETER_RANGES[voice])) {
    const value = drumEditorState.parameters[key];
    const wrap = document.createElement('div');
    wrap.className = 'drum-parameter';
    const top = document.createElement('div');
    top.className = 'drum-parameter-top';
    const label = document.createElement('label');
    label.htmlFor = `drum-param-${key}`;
    label.textContent = drumParameterLabel(key);
    const output = document.createElement('output');
    output.id = `drum-param-${key}-value`;
    output.textContent = formatDrumParameter(key, value);
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'dice-btn'; dice.textContent = '⚄'; dice.title = 'Randomize this drum parameter'; dice.setAttribute('aria-label', `Randomize ${key}`); dice.addEventListener('click', () => randomizeDrumEditorParameter(key));
    const live = document.createElement('button'); live.type = 'button'; live.className = 'live-parameter-btn'; live.dataset.drumLiveRandomize = key; live.textContent = '↻'; live.title = 'Toggle live randomization'; live.setAttribute('aria-pressed', 'false'); live.addEventListener('click', () => toggleDrumEditorLive(key));
    top.append(label, output, dice, live);
    const input = document.createElement('input');
    input.type = 'range';
    input.id = `drum-param-${key}`;
    input.min = String(minimum);
    input.max = String(maximum);
    input.step = key === 'burstCount' || key === 'pitch' ? '1' : key === 'decay' || key === 'sweepTime' || key === 'burstSpacing' ? '0.001' : '0.01';
    input.value = String(value);
    input.addEventListener('input', () => {
      try {
        drumEditorState = updateDrumParameter(drumEditorState, key, Number(input.value));
        output.textContent = formatDrumParameter(key, drumEditorState.parameters[key]);
        $('#drumPresetName').value = $('#drumPresetName').value || `Untitled ${voice}`;
        cancelDrumPreview();
        applyDrumEditorLiveChanges();
      } catch (error) { showToast(`Parâmetro inválido: ${error.message}`); }
    });
    const range = document.createElement('div');
    range.className = 'drum-parameter-range';
    const minText = document.createElement('span'); minText.textContent = formatDrumParameter(key, minimum);
    const maxText = document.createElement('span'); maxText.textContent = formatDrumParameter(key, maximum);
    range.append(minText, maxText);
    wrap.append(top, input, range);
    grid.append(wrap);
  }
}

async function refreshDrumBrowser(selectedValue = '') {
  const family = drumFamilyForVoice(drumEditorState.voice);
  const voices = DRUM_FAMILIES[family];
  $('#drumVoiceSelect').replaceChildren(...voices.map(voice => new Option(voice.toUpperCase().replaceAll('-', ' '), voice)));
  $('#drumVoiceSelect').value = drumEditorState.voice;
  const select = $('#drumPresetSelect');
  select.replaceChildren(new Option('— SELECT PRESET —', ''));
  const factoryGroup = document.createElement('optgroup'); factoryGroup.label = 'FACTORY / SYNTHESIS';
  for (const preset of DRUM_FACTORY_PRESETS.filter(item => voices.includes(item.voice))) {
    factoryGroup.append(new Option(preset.name, `factory:${preset.id}`));
  }
  select.append(factoryGroup);
  const localItems = presetItems.filter(item => {
    if (item.kind !== 'drum-piece' || !DRUM_VOICES.includes(item.payload?.voice) || !voices.includes(item.payload.voice)) return false;
    try { selectDrumPreset(drumEditorState, item); return true; } catch { return false; }
  });
  if (localItems.length) {
    const localGroup = document.createElement('optgroup'); localGroup.label = 'LOCAL / USER PRESETS';
    for (const preset of localItems) localGroup.append(new Option(preset.name, `local:${preset.id}`));
    select.append(localGroup);
  }
  if (selectedValue) select.value = selectedValue.startsWith('factory:') || selectedValue.startsWith('local:') ? selectedValue : `local:${selectedValue}`;
  renderDrumEditor();
  const selected = select.value;
  $('#drumLoadPresetBtn').disabled = !selected;
  const localSelected = selected.startsWith('local:');
  $('#drumDuplicateBtn').disabled = !localSelected;
  $('#drumExportBtn').disabled = !selected;
}

function selectedDrumBrowserPreset() {
  const value = $('#drumPresetSelect').value;
  if (value.startsWith('factory:')) return DRUM_FACTORY_PRESETS.find(item => item.id === value.slice(8)) || null;
  if (value.startsWith('local:')) return presetItems.find(item => item.id === value.slice(6) && item.kind === 'drum-piece') || null;
  return null;
}

function loadSelectedDrumPreset() {
  const preset = selectedDrumBrowserPreset();
  if (!preset) return;
  try {
    cancelDrumPreview();
    drumEditorState = selectDrumPreset(drumEditorState, preset);
    $('#drumPresetName').value = preset.name;
    renderDrumEditor();
    $('#drumEditorStatus').textContent = 'PRESET LOADED';
    showToast(`TIMBRE CARREGADO · ${preset.name}`);
  } catch (error) { showToast(`Não foi possível carregar o timbre: ${error.message}`); }
}

function cancelDrumPreview() {
  drumPreview.stop();
  $('#drumPreviewStopBtn').disabled = true;
  $('#drumEditorStatus').textContent = 'EDITOR READY';
}

function bindDrumEditorControls() {
  $('#drumFamilySelect').addEventListener('change', async () => {
    const voices = DRUM_FAMILIES[$('#drumFamilySelect').value];
    drumEditorState = selectDrumVoice(drumEditorState, voices[0]);
    cancelDrumPreview(); await refreshDrumBrowser();
  });
  $('#drumVoiceSelect').addEventListener('change', async () => {
    drumEditorState = selectDrumVoice(drumEditorState, $('#drumVoiceSelect').value);
    cancelDrumPreview(); await refreshDrumBrowser();
  });
  $('#drumLoadPresetBtn').addEventListener('click', loadSelectedDrumPreset);
  $('#drumPresetSelect').addEventListener('change', () => {
    const value = $('#drumPresetSelect').value;
    $('#drumLoadPresetBtn').disabled = !value;
    $('#drumDuplicateBtn').disabled = !value.startsWith('local:');
    $('#drumExportBtn').disabled = !value;
    if (value) loadSelectedDrumPreset();
  });
  $('#drumPreviewBtn').addEventListener('click', async () => {
    try {
      $('#drumEditorStatus').textContent = 'RENDERING PREVIEW';
      $('#drumPreviewStopBtn').disabled = false;
      await drumPreview.play(drumEditorState.voice, drumEditorState.parameters, { seed: 20261217 });
    } catch (error) { $('#drumEditorStatus').textContent = 'PREVIEW ERROR'; $('#drumPreviewStopBtn').disabled = true; showToast(`Preview indisponível: ${error.message}`); }
  });
  $('#drumPreviewStopBtn').addEventListener('click', cancelDrumPreview);
  $('#drumResetBtn').addEventListener('click', () => { cancelDrumPreview(); drumEditorState = resetDrumEditor(drumEditorState); $('#drumPresetName').value = `Untitled ${drumEditorState.voice}`; renderDrumEditor(); showToast('PARÂMETROS RESTAURADOS AOS DEFAULTS DSP'); });
  $('#drumCaptureABtn').addEventListener('click', () => { drumEditorState = captureDrumSnapshot(drumEditorState, 'A'); updateDrumSnapshotLabels(); });
  $('#drumCaptureBBtn').addEventListener('click', () => { drumEditorState = captureDrumSnapshot(drumEditorState, 'B'); updateDrumSnapshotLabels(); });
  $('#drumPlayABtn').addEventListener('click', () => playDrumSnapshot('A'));
  $('#drumPlayBBtn').addEventListener('click', () => playDrumSnapshot('B'));
  $('#drumSaveBtn').addEventListener('click', saveEditedDrumPreset);
  $('#drumApplyBtn').addEventListener('click', loadSelectedDrumPreset);
  $('#drumDuplicateBtn').addEventListener('click', duplicateEditedDrumPreset);
  $('#drumExportBtn').addEventListener('click', exportEditedDrumPreset);
  $('#drumImportBtn').addEventListener('click', () => $('#drumPresetFile').click());
  $('#drumPresetFile').addEventListener('change', importDrumPresetFile);
  $('#drumKitAssignBtn').addEventListener('click', applyDrumEditorToKitSlot);
  $('#drumEditorLiveAllBtn').addEventListener('click', () => toggleDrumEditorLive('__ALL__'));
  $('#drumAssignTrackBtn').addEventListener('click', () => {
    try {
      const current = selected();
      current.name = `${drumEditorState.voice.toUpperCase()} TRACK`.slice(0, 24);
      current.source = normalizeTrackSource({ type: 'drum', voice: drumEditorState.voice, parameters: drumEditorState.parameters, bankId: current.source?.bankId });
      session = normalizeSession(session);
      audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
      showToast(`DRUM VOICE ASSIGNED · ${drumEditorState.voice.toUpperCase()}`);
    } catch (error) { showToast(`Não foi possível atribuir a peça à pista: ${error.message}`); }
  });
}

function selectedDrumKitSlot() {
  return session.drumKit.slots.find(slot => slot.id === selectedDrumKitSlotId) || session.drumKit.slots[0];
}

function syncDrumKitMixer() {
  const slot = selectedDrumKitSlot();
  $('#drumKitSlotSelect').value = slot.id;
  $('#drumKitLevel').value = String(slot.level);
  $('#drumKitLevelValue').textContent = `${Math.round(slot.level * 100)}%`;
  $('#drumKitPan').value = String(slot.pan);
  $('#drumKitPanValue').textContent = Number(slot.pan).toFixed(2);
  $('#drumKitChokeGroup').value = slot.chokeGroup || '';
}

function renderDrumKitMatrix() {
  const stepCount = session.stepsPerBar;
  const rows = createDrumKitMatrixRows(session.drumKit, stepCount);
  const host = $('#drumKitMatrix');
  host.replaceChildren();
  host.style.setProperty('--kit-step-count', String(stepCount));
  const stepsPerBeat = 16 / session.beatUnit;
  const header = document.createElement('div');
  header.className = 'drum-kit-header';
  const label = document.createElement('span'); label.textContent = 'PIECE'; header.append(label);
  for (let index = 0; index < stepCount; index += 1) {
    const cell = document.createElement('span');
    cell.textContent = String(index + 1).padStart(2, '0');
    if (index % stepsPerBeat === 0) cell.classList.add('beat-start');
    if (index % session.stepsPerMeasure === 0) cell.classList.add('bar-start');
    header.append(cell);
  }
  host.append(header);
  for (const rowData of rows) {
    const row = document.createElement('div');
    row.className = `drum-kit-row${rowData.id === selectedDrumKitSlotId ? ' selected' : ''}`;
    const slotButton = document.createElement('button');
    slotButton.type = 'button'; slotButton.className = 'drum-kit-slot-name';
    slotButton.dataset.kitSelect = rowData.id;
    slotButton.textContent = rowData.voice.toUpperCase().replaceAll('-', ' ');
    slotButton.setAttribute('aria-pressed', String(rowData.id === selectedDrumKitSlotId));
    row.append(slotButton);
    for (const cellData of rowData.cells) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `drum-kit-step${cellData.active ? ' is-active' : ''}${cellData.index % stepsPerBeat === 0 ? ' beat-start' : ''}${cellData.index % session.stepsPerMeasure === 0 ? ' bar-start' : ''}`;
      button.dataset.kitStep = String(cellData.index);
      button.dataset.kitSlot = rowData.id;
      button.setAttribute('aria-label', `${rowData.voice} step ${cellData.index + 1}`);
      button.setAttribute('aria-pressed', String(cellData.active));
      row.append(button);
    }
    host.append(row);
  }
  $('#drumKitMeta').textContent = `10 PIECES / ${stepCount} STEPS / ${session.beatsInLoop} BEATS / ${session.loopBars === 'custom' ? 'CUSTOM LOOP' : `${session.loopBars} BARS`} / ${session.beatsPerBar}/${session.beatUnit}`;
  syncDrumKitMixer();
  renderKitPieceEditor();
}

function loadKitSlotIntoDrumEditor() {
  const slot = selectedDrumKitSlot();
  cancelDrumPreview();
  drumEditorState = selectDrumPreset(drumEditorState, {
    id: slot.presetId,
    voice: slot.voice,
    parameters: slot.parameters,
  });
  $('#drumPresetName').value = slot.presetId ? (presetItems.find(item => item.id === slot.presetId)?.name || `${slot.voice} kit piece`) : `${slot.voice} kit piece`;
  const factoryValue = DRUM_FACTORY_PRESETS.some(item => item.id === slot.presetId) ? `factory:${slot.presetId}` : '';
  const localValue = presetItems.some(item => item.id === slot.presetId && item.kind === 'drum-piece') ? `local:${slot.presetId}` : '';
  void refreshDrumBrowser(factoryValue || localValue);
}

function selectDrumKitSlot(slotId) {
  if (!session.drumKit.slots.some(slot => slot.id === slotId)) return;
  selectedDrumKitSlotId = slotId;
  loadKitSlotIntoDrumEditor();
  renderDrumKitMatrix();
}

function applyDrumEditorToKitSlot() {
  const slot = selectedDrumKitSlot();
  if (drumEditorState.voice !== slot.voice) {
    showToast(`O slot ${slot.voice.toUpperCase()} aceita apenas essa voz. Selecione o slot para carregar seu timbre.`);
    return;
  }
  session.drumKit = assignDrumPieceToKitSlot(session.drumKit, slot.id, {
    id: drumEditorState.selectedPresetId,
    voice: drumEditorState.voice,
    parameters: drumEditorState.parameters,
  }, session.stepsPerBar);
  audio.setSession(session);
  queueSave();
  renderDrumKitMatrix();
  showToast(`${slot.voice.toUpperCase()} ATUALIZADO NO KIT`);
}

async function refreshDrumKitPresetBrowser(selectedId = '') {
  const select = $('#drumKitPresetSelect');
  select.replaceChildren(new Option('— SELECT KIT —', ''));
  const factoryGroup = document.createElement('optgroup'); factoryGroup.label = 'FACTORY KITS';
  for (const preset of DRUM_FACTORY_KITS) factoryGroup.append(new Option(preset.name, `factory:${preset.id}`));
  select.append(factoryGroup);
  const localGroup = document.createElement('optgroup'); localGroup.label = 'LOCAL KITS';
  for (const preset of presetItems.filter(item => item.kind === 'kit')) localGroup.append(new Option(preset.name, `local:${preset.id}`));
  select.append(localGroup);
  if (selectedId) select.value = selectedId;
  $('#drumKitLoadBtn').disabled = !select.value;
  $('#drumKitDuplicateBtn').disabled = !select.value;
  $('#drumKitExportBtn').disabled = !select.value;
}

async function saveDrumKitPreset() {
  try {
    const name = $('#drumKitName').value.trim() || `Insectarium Kit ${timestamp()}`;
    const preset = createDrumKitPreset({ name, kit: session.drumKit, description: 'Kit de bateria sintetizada do INSECTARIUM.' });
    const saved = await persistPreset(preset);
    if (saved) {
      $('#drumKitName').value = saved.name;
      await refreshDrumKitPresetBrowser(`local:${saved.id}`);
      showToast(`KIT SALVO · ${saved.name}`);
    }
  } catch (error) { showToast(`Falha ao salvar kit: ${error.message}`); }
}

function loadSelectedDrumKitPreset() {
  const selectedId = $('#drumKitPresetSelect').value;
  const preset = selectedId.startsWith('factory:')
    ? DRUM_FACTORY_KITS.find(item => item.id === selectedId.slice(8))
    : presetItems.find(item => item.id === selectedId.slice(6) && item.kind === 'kit');
  if (!preset) return;
  try {
    session.drumKit = kitFromPreset(preset, session.stepsPerBar);
    audio.setSession(session);
    $('#drumKitName').value = preset.name;
    selectedDrumKitSlotId = 'kick';
    loadKitSlotIntoDrumEditor();
    renderDrumKitMatrix();
    queueSave();
    showToast(`KIT CARREGADO · ${preset.name}`);
  } catch (error) { showToast(`Kit inválido: ${error.message}`); }
}

async function duplicateDrumKitPreset() {
  const selectedId = $('#drumKitPresetSelect').value;
  const source = selectedId.startsWith('factory:')
    ? DRUM_FACTORY_KITS.find(item => item.id === selectedId.slice(8))
    : presetItems.find(item => item.id === selectedId.slice(6) && item.kind === 'kit');
  if (!source) return;
  try {
    const requested = $('#drumKitName').value.trim();
    const name = requested && requested !== source.name ? requested : `${source.name} copy`;
    const saved = await persistPreset(createDrumKitPreset({ name, kit: session.drumKit, description: 'Cópia editável do kit atual.' }));
    if (saved) { $('#drumKitName').value = saved.name; await refreshDrumKitPresetBrowser(`local:${saved.id}`); showToast(`CÓPIA DE KIT · ${saved.name}`); }
  } catch (error) { showToast(`Falha ao duplicar kit: ${error.message}`); }
}

function exportDrumKitPreset() {
  const selectedId = $('#drumKitPresetSelect').value;
  const source = selectedId.startsWith('factory:')
    ? DRUM_FACTORY_KITS.find(item => item.id === selectedId.slice(8))
    : presetItems.find(item => item.id === selectedId.slice(6) && item.kind === 'kit');
  if (!source) return;
  const preset = source.kind === 'kit' && source.schemaVersion ? source : createDrumKitPreset({ id: source.id, name: source.name, kit: source.payload, description: source.description });
  downloadBlob(new Blob([serializePreset(preset)], { type: 'application/json' }), `insectarium_kit_${safeFilename(preset.name)}_${timestamp()}.json`);
  showToast(`KIT EXPORTADO · ${preset.name}`);
}

async function importDrumKitPresetFile(event) {
  const file = event.target.files?.[0]; if (!file) return;
  try {
    const preset = importPreset(await file.text());
    if (preset.kind !== 'kit') throw new TypeError('Este importador aceita somente presets do tipo kit.');
    kitFromPreset(preset, session.stepsPerBar);
    const saved = await persistPreset(preset);
    if (saved) {
      session.drumKit = kitFromPreset(saved, session.stepsPerBar);
      audio.setSession(session);
      $('#drumKitName').value = saved.name;
      selectedDrumKitSlotId = 'kick';
      loadKitSlotIntoDrumEditor();
      renderDrumKitMatrix();
      await refreshDrumKitPresetBrowser(`local:${saved.id}`);
      queueSave();
      showToast(`KIT IMPORTADO · ${saved.name}`);
    }
  } catch (error) { showToast(`Arquivo de kit inválido: ${error.message}`); }
  finally { event.target.value = ''; }
}

function bindDrumKitControls() {
  $('#drumKitSlotSelect').addEventListener('change', () => selectDrumKitSlot($('#drumKitSlotSelect').value));
  $('#drumKitMatrix').addEventListener('click', event => {
    const step = event.target.closest('[data-kit-step]');
    if (step) {
      const slot = session.drumKit.slots.find(item => item.id === step.dataset.kitSlot);
      const index = Number(step.dataset.kitStep);
      if (!slot || !Number.isInteger(index) || index < 0 || index >= slot.steps.length) return;
      slot.steps[index] = !slot.steps[index];
      queueSave(); renderDrumKitMatrix(); return;
    }
    const select = event.target.closest('[data-kit-select]');
    if (select) selectDrumKitSlot(select.dataset.kitSelect);
  });
  $('#drumKitLevel').addEventListener('input', () => {
    const slot = selectedDrumKitSlot();
    slot.level = Number($('#drumKitLevel').value);
    audio.drumEngine?.updateSlotMix(slot.id, slot.level, slot.pan);
    $('#drumKitLevelValue').textContent = `${Math.round(slot.level * 100)}%`;
    queueSave();
  });
  $('#drumKitPan').addEventListener('input', () => {
    const slot = selectedDrumKitSlot();
    slot.pan = Number($('#drumKitPan').value);
    audio.drumEngine?.updateSlotMix(slot.id, slot.level, slot.pan);
    $('#drumKitPanValue').textContent = Number(slot.pan).toFixed(2);
    queueSave();
  });
  $('#drumKitChokeGroup').addEventListener('change', () => {
    const value = $('#drumKitChokeGroup').value.trim();
    if (value.length > 32) { showToast('O grupo de choke aceita até 32 caracteres.'); syncDrumKitMixer(); return; }
    selectedDrumKitSlot().chokeGroup = value || null;
    queueSave();
  });
  $('#drumKitPresetSelect').addEventListener('change', () => {
    const active = Boolean($('#drumKitPresetSelect').value);
    $('#drumKitLoadBtn').disabled = !active;
    $('#drumKitDuplicateBtn').disabled = !active;
    $('#drumKitExportBtn').disabled = !active;
    if (active) loadSelectedDrumKitPreset();
  });
  $('#drumKitSaveBtn').addEventListener('click', saveDrumKitPreset);
  $('#drumKitLoadBtn').addEventListener('click', loadSelectedDrumKitPreset);
  $('#drumKitDuplicateBtn').addEventListener('click', duplicateDrumKitPreset);
  $('#drumKitExportBtn').addEventListener('click', exportDrumKitPreset);
  $('#drumKitImportBtn').addEventListener('click', () => $('#drumKitPresetFile').click());
  $('#drumKitPresetFile').addEventListener('change', importDrumKitPresetFile);
}

function updateDrumSnapshotLabels() {
  for (const slot of ['A', 'B']) {
    const snapshot = drumEditorState.slots[slot];
    $(`#drumSlot${slot}Status`).textContent = snapshot ? `${snapshot.voice.toUpperCase()} · ${snapshot.parameters.pitch ?? '—'}` : 'EMPTY';
    $(`#drumPlay${slot}Btn`).disabled = !snapshot;
  }
}

async function playDrumSnapshot(slot) {
  try {
    const snapshot = drumEditorState.slots[slot];
    if (!snapshot) throw new Error(`Slot ${slot} vazio.`);
    await drumPreview.play(snapshot.voice, snapshot.parameters, { seed: slot === 'A' ? 101 : 202 });
  } catch (error) { showToast(`Não foi possível ouvir ${slot}: ${error.message}`); }
}

async function saveEditedDrumPreset() {
  try {
    const name = $('#drumPresetName').value.trim() || `${drumEditorState.voice} ${timestamp()}`;
    const preset = createEditedDrumPreset(drumEditorState, name);
    const saved = await persistPreset(preset);
    if (saved) {
      drumEditorState = selectDrumPreset(drumEditorState, saved);
      $('#drumPresetName').value = name;
      await refreshDrumBrowser(`local:${saved.id}`);
      showToast(`PRESET DE BATERIA SALVO · ${name}`);
    }
  } catch (error) { showToast(`Falha ao salvar timbre: ${error.message}`); }
}

async function duplicateEditedDrumPreset() {
  try {
    const selected = selectedDrumBrowserPreset();
    const name = suggestDrumDuplicateName($('#drumPresetName').value, selected?.name || drumEditorState.voice);
    const preset = createEditedDrumPreset(drumEditorState, name);
    const saved = await persistPreset(preset);
    if (saved) {
      drumEditorState = selectDrumPreset(drumEditorState, saved);
      await refreshDrumBrowser(`local:${saved.id}`);
      showToast(`CÓPIA CRIADA · ${name}`);
    }
  } catch (error) { showToast(`Falha ao duplicar timbre: ${error.message}`); }
}

function exportEditedDrumPreset() {
  try {
    const selected = selectedDrumBrowserPreset();
    const name = $('#drumPresetName').value.trim() || selected?.name || `${drumEditorState.voice} export`;
    const preset = createEditedDrumPreset(drumEditorState, name);
    downloadBlob(new Blob([serializePreset(preset)], { type: 'application/json' }), `insectarium_drum_${safeFilename(name)}_${timestamp()}.json`);
    showToast(`TIMBRE EXPORTADO · ${name}`);
  } catch (error) { showToast(`Falha ao exportar timbre: ${error.message}`); }
}

function updatePresetHelp() {
  const kind = $('#presetKindSelect').value;
  const help = {
    instrument: 'Salva motor, parâmetros tímbricos e configuração de alturas da voz selecionada.',
    track: 'Salva a voz completa, incluindo passos, alturas por passo, mute e nível.',
    session: 'Salva a sessão inteira: métrica, andamento, swing, master e todas as pistas.',
    kit: 'Salva as dez peças, timbres, padrões, níveis, panoramas e grupos de choke do kit.',
    bioacoustic: 'Salva o objeto bioacústico e seus oito parâmetros procedurais para reedição e exportação.',
  };
  $('#presetHelp').textContent = help[kind] || 'Este tipo será aplicado quando o módulo correspondente entrar na próxima etapa.';
}

async function refreshPresets(selectId = '') {
  presetItems = await store.listPresets();
  const select = $('#savedPresetSelect');
  select.replaceChildren(new Option('— PRESETS LOCAIS —', ''));
  const kindLabels = { instrument: 'INSTRUMENTO', 'drum-piece': 'PEÇA', kit: 'KIT', track: 'PISTA', session: 'SESSÃO', bioacoustic: 'OBJETO' };
  for (const preset of presetItems) {
    const option = new Option(`${kindLabels[preset.kind] || preset.kind.toUpperCase()} · ${preset.name}`, preset.id);
    select.add(option);
  }
  if (selectId && presetItems.some(item => item.id === selectId)) select.value = selectId;
  const selectedPreset = presetItems.find(item => item.id === select.value);
  if (selectedPreset) $('#presetNameInput').value = selectedPreset.name;
  $('#applyPresetBtn').disabled = !selectedPreset;
  $('#duplicatePresetBtn').disabled = !selectedPreset;
  $('#exportPresetBtn').disabled = !selectedPreset;
  await refreshDrumBrowser();
  await refreshDrumKitPresetBrowser();
  return presetItems;
}

function presetPayloadForKind(kind) {
  const track = selected();
  if (kind === 'instrument') return { engine: track.engine, params: track.params, pitch: track.pitch };
  if (kind === 'track') return track;
  if (kind === 'session') return session;
  if (kind === 'kit') return session.drumKit;
  if (kind === 'bioacoustic') return { objectId: bioacousticState.id, parameters: bioacousticState.parameters };
  throw new TypeError(`O tipo ${kind} ainda não possui um editor nesta etapa.`);
}

async function persistPreset(preset, { askOverwrite = true } = {}) {
  const conflict = findPresetConflict(presetItems, preset);
  let overwrite = false;
  if (conflict) {
    if (!askOverwrite || !window.confirm(`Já existe "${conflict.name}". Sobrescrever este preset?`)) return false;
    overwrite = true;
  }
  const next = upsertPreset(presetItems, preset, { overwrite });
  const saved = next.find(item => item.id === (conflict?.id || preset.id));
  await store.savePreset(saved);
  await refreshPresets(saved.id);
  return saved;
}

async function saveCurrentPreset() {
  try {
    const kind = $('#presetKindSelect').value;
    const name = $('#presetNameInput').value.trim() || (kind === 'session' ? `Session ${timestamp()}` : kind === 'kit' ? `Insectarium Kit ${timestamp()}` : kind === 'track' ? `${selected().name} Track` : kind === 'bioacoustic' ? `${bioacousticState.id} Object` : `${selected().name} ${selected().engine}`);
    $('#presetNameInput').value = name;
    const preset = createPreset({ name, kind, payload: presetPayloadForKind(kind) });
    const saved = await persistPreset(preset);
    if (saved) showToast(`PRESET SALVO · ${preset.name}`);
  } catch (error) { showToast(`Não foi possível salvar o preset: ${error.message}`); }
}

async function applySelectedPreset() {
  const preset = presetItems.find(item => item.id === $('#savedPresetSelect').value);
  if (!preset) return;
  try {
    if (preset.kind === 'instrument') {
      selected().engine = preset.payload.engine;
      selected().params = JSON.parse(JSON.stringify(preset.payload.params));
      selected().pitch = JSON.parse(JSON.stringify(preset.payload.pitch));
      updateInspector(); renderMatrix(); queueSave();
    } else if (preset.kind === 'track') {
      if (!window.confirm(`Substituir o conteúdo da pista "${selected().name}" pelo preset "${preset.name}"?`)) return;
      const currentId = selected().id;
      session.tracks[selectedTrack] = normalizeSession({
        ...session,
        tracks: session.tracks.map((track, index) => index === selectedTrack ? { ...preset.payload, id: currentId } : track),
      }).tracks[selectedTrack];
      renderMatrix(); updateInspector(); queueSave();
    } else if (preset.kind === 'kit') {
      if (patch.meter) {
        session = normalizeSession({ ...session, beatsPerBar: patch.meter.beatsPerBar, beatUnit: patch.meter.beatUnit });
        syncSessionControls();
      }
      session.drumKit = kitFromPreset(preset, session.stepsPerBar);
      audio.setSession(session);
      $('#drumKitName').value = preset.name;
      selectedDrumKitSlotId = 'kick';
      loadKitSlotIntoDrumEditor(); renderDrumKitMatrix(); queueSave();
    } else if (preset.kind === 'bioacoustic') {
      bioacousticPreview.stop();
      bioacousticState = { id: preset.payload.objectId, parameters: { ...preset.payload.parameters } };
      renderBioacousticLab();
    } else if (preset.kind === 'session') {
      if (!window.confirm(`Substituir a sessão atual inteira por "${preset.name}"?`)) return;
      session = normalizeSession(preset.payload);
      audio.setSession(session);
      selectedTrack = 0;
      $('#drumKitName').value = preset.name;
      syncSessionControls(); audio.setMaster(session.master); renderMatrix(); renderDrumKitMatrix(); updateInspector(); queueSave();
    } else {
      throw new TypeError(`O editor de ${preset.kind} será ativado na etapa de síntese de bateria.`);
    }
    showToast(`PRESET APLICADO · ${preset.name}`);
  } catch (error) { showToast(`Não foi possível aplicar o preset: ${error.message}`); }
}

async function duplicateSelectedPreset() {
  const preset = presetItems.find(item => item.id === $('#savedPresetSelect').value);
  if (!preset) return;
  try {
    const requestedName = $('#presetNameInput').value.trim();
    const name = requestedName && requestedName !== preset.name ? requestedName : `${preset.name} copy`;
    const copy = clonePreset(preset, { name });
    const saved = await persistPreset(copy);
    if (saved) showToast(`PRESET DUPLICADO · ${copy.name}`);
  } catch (error) { showToast(`Não foi possível duplicar o preset: ${error.message}`); }
}

function exportSelectedPreset() {
  const preset = presetItems.find(item => item.id === $('#savedPresetSelect').value);
  if (!preset) return;
  try {
    const blob = new Blob([serializePreset(preset)], { type: 'application/json' });
    downloadBlob(blob, `insectarium_preset_${safeFilename(preset.name)}_${timestamp()}.json`);
    showToast(`PRESET EXPORTADO · ${preset.name}`);
  } catch (error) { showToast(`Não foi possível exportar o preset: ${error.message}`); }
}

async function importDrumPresetFile(event) {
  const file = event.target.files?.[0]; if (!file) return;
  try {
    const preset = importPreset(await file.text());
    const candidateState = selectImportedDrumPreset(drumEditorState, preset);
    const saved = await persistPreset(preset);
    if (saved) {
      drumEditorState = selectImportedDrumPreset(candidateState, saved);
      $('#drumPresetName').value = saved.name;
      await refreshDrumBrowser(`local:${saved.id}`);
      showToast(`TIMBRE IMPORTADO · ${saved.name}`);
    }
  } catch (error) { showToast(`Arquivo de timbre inválido: ${error.message}`); }
  finally { event.target.value = ''; }
}

async function importPresetFile(event) {
  const file = event.target.files?.[0]; if (!file) return;
  try {
    const preset = importPreset(await file.text());
    const saved = await persistPreset(preset);
    if (saved) showToast(`PRESET IMPORTADO · ${preset.name}`);
  } catch (error) { showToast(`Arquivo de preset inválido: ${error.message}`); }
  finally { event.target.value = ''; }
}

function selectedSoundBankPatch() {
  return getBankPatch(selectedSoundBankId, selectedSoundPatchId);
}

function applyLiveSoundBankMacros(patch) {
  const active = activeSoundBankTarget;
  if (!active || active.patchId !== patch.id || active.kind !== patch.kind) return false;
  if (active.trackId && !session.tracks.some(track => track.id === active.trackId)) return false;
  const rendered = applyPatchMacros(patch, soundBankMacroValues);
  if (patch.kind === 'track') {
    const track = session.tracks.find(item => item.id === active.trackId);
    if (!track) return false;
    for (const macro of patch.macros) for (const target of macro.targets) {
      const parts = target.path.split('.');
      if (parts[0] !== 'payload') continue;
      let sourceValue = rendered;
      for (const part of parts) sourceValue = sourceValue?.[part];
      let destination = track;
      for (const part of parts.slice(1, -1)) {
        if (!destination[part] || typeof destination[part] !== 'object') destination[part] = {};
        destination = destination[part];
      }
      destination[parts.at(-1)] = sourceValue;
    }
  } else if (patch.kind === 'bioacoustic') {
    const track = session.tracks.find(item => item.id === active.trackId);
    if (!track?.source?.parameters) return false;
    for (const macro of patch.macros) for (const target of macro.targets) {
      const parts = target.path.split('.');
      if (parts[0] !== 'payload' || parts[1] !== 'parameters') continue;
      let value = rendered;
      for (const part of parts) value = value?.[part];
      track.source.parameters[parts.at(-1)] = value;
    }
  } else if (patch.kind === 'kit') {
    const sourceSlots = rendered.payload?.slots || [];
    for (const macro of patch.macros) for (const target of macro.targets) {
      const parts = target.path.split('.');
      if (parts[0] !== 'payload' || parts[1] !== 'slots' || parts[2] !== '*') continue;
      const nested = parts.slice(3);
      for (const slot of session.drumKit.slots) {
        const sourceSlot = sourceSlots.find(item => item.id === slot.id);
        if (!sourceSlot) continue;
        let value = sourceSlot;
        for (const part of nested) value = value?.[part];
        let destination = slot;
        for (const part of nested.slice(0, -1)) {
          if (!destination[part] || typeof destination[part] !== 'object') destination[part] = {};
          destination = destination[part];
        }
        destination[nested.at(-1)] = value;
      }
    }
    constrainPitchedDrumKitSlots();
    for (const slot of session.drumKit.slots) audio.drumEngine?.updateSlotParameters?.(slot.id, slot.voice, slot.parameters);
  } else return false;
  audio.setSession(session);
  if (patch.kind === 'kit') syncDrumKitMixer();
  queueSave();
  return true;
}

function randomizeSoundBankMacro(patch, macro) {
  const value = macro.min + Math.random() * (macro.max - macro.min);
  soundBankMacroValues[macro.id] = Number(value.toFixed(3));
  const input = document.querySelector(`#soundMacro-${macro.id}`);
  const output = document.querySelector(`#soundMacro-${macro.id}-value`);
  if (input) input.value = String(soundBankMacroValues[macro.id]);
  if (output) output.textContent = soundBankMacroValues[macro.id].toFixed(2);
  applyLiveSoundBankMacros(patch);
}

function randomizeWholeSoundBankPatch(patch) {
  for (const macro of patch.macros) {
    soundBankMacroValues[macro.id] = Number((macro.min + Math.random() * (macro.max - macro.min)).toFixed(3));
  }
  renderSoundBankBrowser();
  if (!applyLiveSoundBankMacros(patch)) showToast('MACROS RANDOMIZED · LOAD THIS PATCH TO HEAR IT');
  return true;
}

function toggleSoundBankMacroLive(patch, macroId = '__ALL__') {
  const active = activeSoundBankTarget;
  if (!active || active.patchId !== patch.id || active.kind !== patch.kind) {
    showToast('Carregue o patch em uma pista ou no kit antes de ativar LIVE.');
    return;
  }
  const targetId = `soundbank:${patch.id}`;
  const allKey = liveKey(targetId, '__ALL__');
  const itemKey = liveKey(targetId, macroId);
  if (macroId === '__ALL__') {
    if (liveRandomizers.has(allKey)) liveRandomizers.delete(allKey);
    else {
      for (const [existingKey, item] of liveRandomizers) if (item.target === 'soundbank' && item.patchId === patch.id) liveRandomizers.delete(existingKey);
      liveRandomizers.set(allKey, { target: 'soundbank', patchId: patch.id, macroId: '__ALL__', trackId: active.trackId || null });
    }
  } else {
    if (liveRandomizers.has(itemKey)) liveRandomizers.delete(itemKey);
    else {
      liveRandomizers.delete(allKey);
      liveRandomizers.set(itemKey, { target: 'soundbank', patchId: patch.id, macroId, trackId: active.trackId || null });
    }
  }
  restartLiveRandomizerTimer();
  updateLiveButtonStates();
  queueSave();
}

function renderSoundBankBrowser() {
  const bank = getSoundBank(selectedSoundBankId);
  for (const button of $$('.sound-bank-tab')) {
    const active = button.dataset.bank === selectedSoundBankId;
    button.classList.toggle('active', active);
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  }
  const activeTabId = bank.id === 'biopunkprei' ? 'bankTabBioPunkPrei' : 'bankTabDragonFly';
  $('#soundBankPatchPanel').setAttribute('aria-labelledby', activeTabId);
  const patchSelect = $('#soundBankPatchSelect');
  patchSelect.replaceChildren(...bank.patches.map(patch => new Option(`${patch.preset.name.toUpperCase()} · ${patch.kind.toUpperCase()}`, patch.id)));
  if (!bank.patches.some(patch => patch.id === selectedSoundPatchId)) selectedSoundPatchId = bank.patches[0].id;
  patchSelect.value = selectedSoundPatchId;
  const patch = selectedSoundBankPatch();
  if (activeSoundBankTarget?.patchId !== patch.id) soundBankMacroValues = getPatchMacroDefaults(patch);
  $('#soundBankPanel').classList.toggle('bank-biopunkprei', bank.id === 'biopunkprei');
  $('#soundBankPanel').classList.toggle('bank-dragon-fly', bank.id === 'dragon-fly');
  $('#soundBankKind').textContent = `${patch.kind.toUpperCase()} PATCH`;
  $('#soundBankPatchName').textContent = patch.preset.name.toUpperCase();
  $('#soundBankDescription').textContent = patch.description;
  $('#soundBankIdentity').textContent = `${bank.name.toUpperCase()} · ${bank.subtitle}`;
  const liveOnSelection = activeSoundBankTarget?.patchId === patch.id
    && (patch.kind === 'kit' || activeSoundBankTarget.trackId === selected().id);
  $('#soundBankLoadBtn').textContent = liveOnSelection ? 'LIVE ON INSTRUMENT' : patch.kind === 'kit' ? 'LOAD KIT' : 'LOAD TO TRACK';
  $('#soundBankLoadBtn').classList.toggle('is-live', liveOnSelection);
  const grid = $('#soundBankMacroGrid');
  grid.replaceChildren();
  for (const item of patch.macros) {
    const wrapper = document.createElement('div'); wrapper.className = 'sound-bank-macro';
    const top = document.createElement('div'); top.className = 'sound-bank-macro-top';
    const label = document.createElement('label'); label.htmlFor = `soundMacro-${item.id}`; label.textContent = item.label;
    const output = document.createElement('output'); output.id = `soundMacro-${item.id}-value`; output.textContent = Number(soundBankMacroValues[item.id]).toFixed(2);
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'dice-btn'; dice.textContent = '⚄'; dice.title = 'Randomize this macro'; dice.setAttribute('aria-label', `Randomize ${item.label}`); dice.addEventListener('click', () => randomizeSoundBankMacro(patch, item));
    const live = document.createElement('button'); live.type = 'button'; live.className = 'live-parameter-btn'; live.dataset.soundBankLiveRandomize = item.id; live.setAttribute('data-live-scope', 'bankMacro'); live.setAttribute('data-live-owner', activeSoundBankTarget?.trackId || patch.id); live.setAttribute('data-live-control', item.id); live.textContent = '↻'; live.title = 'Toggle live macro randomization'; live.setAttribute('aria-pressed', 'false'); live.addEventListener('click', () => toggleSoundBankMacroLive(patch, item.id));
    top.append(label, output, dice, live);
    const input = document.createElement('input'); input.type = 'range'; input.id = `soundMacro-${item.id}`; input.min = String(item.min); input.max = String(item.max); input.step = '0.01'; input.value = String(soundBankMacroValues[item.id]);
    input.setAttribute('aria-label', `${item.label} performance macro`);
    input.addEventListener('input', () => {
      soundBankMacroValues[item.id] = Number(input.value);
      output.textContent = Number(input.value).toFixed(2);
      applyLiveSoundBankMacros(patch);
    });
    wrapper.append(top, input); grid.append(wrapper);
  }
}

function bindSoundBankControls() {
  const bankTabs = $$('.sound-bank-tab');
  for (const button of bankTabs) {
    button.addEventListener('click', () => {
      selectedSoundBankId = button.dataset.bank;
      const bank = getSoundBank(selectedSoundBankId);
      selectedSoundPatchId = bank.patches[0].id;
      renderSoundBankBrowser();
    });
    button.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const currentIndex = bankTabs.indexOf(button);
      const nextIndex = event.key === 'Home' ? 0 : event.key === 'End' ? bankTabs.length - 1 : (currentIndex + (event.key === 'ArrowRight' ? 1 : -1) + bankTabs.length) % bankTabs.length;
      bankTabs[nextIndex].focus();
      bankTabs[nextIndex].click();
    });
  }
  $('#soundBankPatchSelect').addEventListener('change', () => {
    selectedSoundPatchId = $('#soundBankPatchSelect').value;
    renderSoundBankBrowser();
  });
  $('#soundBankLoadBtn').addEventListener('click', applySelectedSoundPatch);
  $('#soundBankRandomizeAllBtn').addEventListener('click', () => randomizeWholeSoundBankPatch(selectedSoundBankPatch()));
  $('#soundBankLiveAllBtn').addEventListener('click', () => toggleSoundBankMacroLive(selectedSoundBankPatch(), '__ALL__'));
}

function updateTrackSourceControls() {
  const track = selected();
  const source = track.source || { type: 'synth', bankId: null };
  const typeSelect = $('#trackSourceType');
  const voiceField = $('#trackSourceVoiceField');
  const voiceSelect = $('#trackSourceVoice');
  typeSelect.value = source.type;
  const items = source.type === 'drum'
    ? DRUM_VOICES.map(voice => ({ value: voice, label: voice.toUpperCase() }))
    : source.type === 'bioacoustic'
      ? BIOACOUSTIC_OBJECTS.map(object => ({ value: object.id, label: object.name.toUpperCase() }))
      : [];
  voiceField.classList.toggle('hidden', source.type === 'synth');
  voiceSelect.replaceChildren(...items.map(item => new Option(item.label, item.value)));
  if (source.type === 'drum') voiceSelect.value = source.voice;
  if (source.type === 'bioacoustic') voiceSelect.value = source.objectId;
  voiceSelect.disabled = source.type === 'synth';
  $('#engineSelect').disabled = source.type !== 'synth';
  const engineDice = $('[data-randomize="engine"]');
  if (engineDice) engineDice.disabled = source.type !== 'synth';
  const synthOnly = source.type === 'synth';
  $$('[data-synth-only]').forEach(element => element.classList.toggle('hidden', !synthOnly));
  if (!synthOnly) setTab('pitch');
  $('#trackSourceHelp').textContent = source.type === 'synth'
    ? 'SYNTH · frequência, envelope, espectro e granular da pista selecionada.'
    : source.type === 'drum'
      ? 'DRUM PIECE · os parâmetros de síntese LIVE desta track estão logo abaixo dos sequenciadores.'
      : 'BIOACOUSTIC OBJECT · os parâmetros de síntese LIVE desta track estão logo abaixo dos sequenciadores.';
}

function bindTrackSourceControls() {
  $('#trackSourceType').addEventListener('change', () => {
    const type = $('#trackSourceType').value;
    const current = selected();
    if (type === 'drum') current.source = normalizeTrackSource({ type, voice: 'kick', bankId: current.source?.bankId });
    else if (type === 'bioacoustic') current.source = normalizeTrackSource({ type, objectId: 'cricket-rail', bankId: current.source?.bankId });
    else current.source = normalizeTrackSource({ type: 'synth', bankId: current.source?.bankId });
    audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
  });
  $('#trackSourceVoice').addEventListener('change', () => {
    const current = selected();
    current.source = current.source?.type === 'drum'
      ? normalizeTrackSource({ type: 'drum', voice: $('#trackSourceVoice').value, bankId: current.source.bankId })
      : normalizeTrackSource({ type: 'bioacoustic', objectId: $('#trackSourceVoice').value, bankId: current.source?.bankId });
    audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
  });
}

function applySelectedSoundPatch() {
  try {
    const patch = selectedSoundBankPatch();
    const preset = applyPatchMacros(patch, soundBankMacroValues);
    if (preset.kind === 'track') {
      const current = selected();
      const next = {
        ...current,
        name: preset.name.toUpperCase(),
        engine: preset.payload.engine,
        params: { ...preset.payload.params },
        source: { type: 'synth', bankId: patch.bankId },
      };
      session = normalizeSession({
        ...session,
        tracks: session.tracks.map((track, index) => index === selectedTrack ? next : track),
      });
      audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
      activeSoundBankTarget = { patchId: patch.id, kind: 'track', trackId: session.tracks[selectedTrack].id };
    } else if (preset.kind === 'kit') {
      if (!window.confirm(`Substituir o DRUM KIT atual por "${preset.name}"? As dez linhas de bateria serão alteradas.`)) return;
      if (patch.meter) {
        session = normalizeSession({ ...session, beatsPerBar: patch.meter.beatsPerBar, beatUnit: patch.meter.beatUnit });
        syncSessionControls();
      }
      session.drumKit = kitFromPreset(preset, session.stepsPerBar);
      audio.setSession(session); activeSoundBankTarget = { patchId: patch.id, kind: 'kit' }; $('#drumKitName').value = preset.name; selectedDrumKitSlotId = 'kick';
      loadKitSlotIntoDrumEditor(); renderDrumKitMatrix(); queueSave();
    } else if (preset.kind === 'bioacoustic') {
      const current = selected();
      current.name = preset.name.toUpperCase();
      current.source = normalizeTrackSource({
        type: 'bioacoustic', objectId: preset.payload.objectId,
        parameters: preset.payload.parameters, bankId: patch.bankId,
      });
      session = normalizeSession(session);
      audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
      activeSoundBankTarget = { patchId: patch.id, kind: 'bioacoustic', trackId: current.id };
      bioacousticPreview.stop();
      bioacousticState = { id: preset.payload.objectId, parameters: { ...preset.payload.parameters } };
      renderBioacousticLab();
    } else {
      throw new TypeError(`Tipo de patch não suportado: ${preset.kind}.`);
    }
    renderSoundBankBrowser();
    showToast(preset.kind === 'kit' ? `DRUM KIT LOADED · ${preset.name}` : `TRACK PATCH LOADED · ${preset.name}`);
  } catch (error) { showToast(`Não foi possível carregar o patch: ${error.message}`); }
}

const BIOACOUSTIC_PARAMETER_LABELS = Object.freeze({
  frequency: ['FREQUENCY', 'Main resonant or carrier frequency'], rate: ['RATE', 'Repetition or modulation rate'],
  density: ['DENSITY', 'Event density / harmonic population'], decay: ['DECAY', 'Resonance and tail duration'],
  resonance: ['RESONANCE', 'Strength of resonant body or cavity'], roughness: ['ROUGHNESS', 'Friction, turbulence or timing irregularity'],
  modulation: ['MODULATION', 'Depth of periodic movement'], brightness: ['BRIGHTNESS', 'Spectral brightness'],
});

function renderRhythmStudy() {
  const select = $('#rhythmStudySelect');
  if (!select.options.length) {
    select.replaceChildren(...RHYTHM_STUDIES.map(study => new Option(study.title, study.id)));
  }
  select.value = selectedRhythmStudyId;
  const study = getRhythmStudy(selectedRhythmStudyId);
  $('#rhythmStudyTradition').textContent = study.tradition.toUpperCase();
  $('#rhythmStudyMeter').textContent = `${study.cycleSteps} GRID STEPS · ${study.meter.beatsPerBar}/${study.meter.beatUnit} TECHNICAL GRID`;
  $('#rhythmStudyGrouping').textContent = `${study.region} · ${study.grouping} · tempo de estudo: ${study.tempoHint} BPM`;
  $('#rhythmStudyContext').textContent = study.context;
  $('#rhythmStudyListening').textContent = study.listeningGuide;
  $('#rhythmStudyTranscription').textContent = study.transcriptionNote;
  const grid = $('#rhythmStudyGrid');
  grid.replaceChildren();
  grid.style.setProperty('--rhythm-step-count', String(study.cycleSteps));
  const stepsPerBeat = 16 / study.meter.beatUnit;
  for (const lane of study.lanes) {
    const row = document.createElement('div'); row.className = 'rhythm-study-lane';
    const name = document.createElement('span'); name.className = 'rhythm-study-lane-name';
    name.textContent = lane.voice.toUpperCase().replaceAll('-', ' ');
    name.title = lane.role;
    const cells = document.createElement('div'); cells.className = 'rhythm-study-cells';
    const active = new Set(lane.steps);
    for (let index = 0; index < study.cycleSteps; index += 1) {
      const cell = document.createElement('span');
      cell.className = `rhythm-study-cell${active.has(index) ? ' is-hit' : ''}${index % stepsPerBeat === 0 ? ' is-group-start' : ''}`;
      cell.title = `Step ${index + 1}${active.has(index) ? ' · attack' : ''}`;
      cell.setAttribute('aria-label', `Step ${index + 1}${active.has(index) ? ', attack' : ', rest'}`);
      cells.append(cell);
    }
    row.append(name, cells); grid.append(row);
  }
  const bols = $('#rhythmStudyBols');
  if (study.bols) {
    bols.classList.remove('hidden');
    bols.textContent = study.bols.map((bol, index) => [0, 4, 8, 12].includes(index) && index > 0 ? `| ${bol}` : bol).join(' ');
  } else {
    bols.classList.add('hidden'); bols.textContent = '';
  }
  const sources = $('#rhythmStudySources');
  sources.replaceChildren();
  for (const source of study.sources) {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = source.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = `${source.author} (${source.year}) — ${source.title}`;
    const detail = document.createElement('span'); detail.textContent = ` · ${source.publication}. ${source.type}.`;
    item.append(link, detail); sources.append(item);
  }
  $('#rhythmStudyStatus').textContent = 'DOCUMENTED STUDY / READY';
}

function loadSelectedRhythmStudy() {
  const study = getRhythmStudy(selectedRhythmStudyId);
  const message = `Carregar “${study.title}” no DRUM KIT? Isso substituirá os padrões atuais das dez peças e ajustará a métrica da sessão para ${study.meter.beatsPerBar}/${study.meter.beatUnit}. BPM, timbres, níveis, pan e pistas de síntese serão preservados.`;
  if (!confirm(message)) return;
  try {
    if (audio.playing) {
      stopMixerMeter(); audio.stop(); $('#playBtn').classList.remove('is-playing');
      playingStep = -1; paintPlayhead();
    }
    session = applyRhythmStudy(session, study.id);
    audio.setSession(session);
    syncSessionControls();
    renderMatrix(); renderDrumKitMatrix(); updateInspector();
    queueSave();
    $('#rhythmStudyStatus').textContent = 'STUDY LOADED INTO DRUM KIT';
    showToast(`RHYTHM STUDY LOADED · ${study.title}`);
  } catch (error) {
    $('#rhythmStudyStatus').textContent = 'LOAD ERROR';
    showToast(`Não foi possível carregar o estudo: ${error.message}`);
  }
}

function bioacousticRandomValue(objectId, key) {
  const bounds = BIOACOUSTIC_PARAMETER_RANGES[objectId]?.[key];
  if (!bounds) return null;
  const [minimum, maximum] = bounds;
  if (key === 'frequency') return Math.round(Math.exp(Math.log(minimum) + Math.random() * (Math.log(maximum) - Math.log(minimum))));
  return Number((minimum + Math.random() * (maximum - minimum)).toFixed(3));
}

function applyBioacousticLiveChanges() {
  const track = selected();
  if (track?.source?.type !== 'bioacoustic' || track.source.objectId !== bioacousticState.id) return false;
  track.source = normalizeTrackSource({ ...track.source, parameters: bioacousticState.parameters });
  audio.setSession(session);
  queueSave();
  return true;
}

function randomizeBioacousticParameter(key) {
  const value = bioacousticRandomValue(bioacousticState.id, key);
  if (value === null) return;
  bioacousticState.parameters[key] = value;
  renderBioacousticLab();
  applyBioacousticLiveChanges();
}

function toggleBioacousticLive(key = '__ALL__') {
  const track = selected();
  if (track?.source?.type !== 'bioacoustic' || track.source.objectId !== bioacousticState.id) {
    showToast('Atribua este objeto bioacústico à pista selecionada antes de ativar LIVE.');
    return;
  }
  const allKey = liveKey(track.id, '__BIO_ALL__');
  const itemKey = liveKey(track.id, `bio:${key}`);
  if (key === '__ALL__') {
    if (liveRandomizers.has(allKey)) liveRandomizers.delete(allKey);
    else {
      for (const [existingKey, item] of liveRandomizers) if (item.trackId === track.id && item.target === 'bioacoustic') liveRandomizers.delete(existingKey);
      liveRandomizers.set(allKey, { trackId: track.id, target: 'bioacoustic', objectId: bioacousticState.id, parameterKey: '__ALL__' });
    }
  } else {
    if (liveRandomizers.has(itemKey)) liveRandomizers.delete(itemKey);
    else {
      liveRandomizers.delete(allKey);
      liveRandomizers.set(itemKey, { trackId: track.id, target: 'bioacoustic', objectId: bioacousticState.id, parameterKey: key });
    }
  }
  restartLiveRandomizerTimer();
  updateLiveButtonStates();
  queueSave();
}

function renderBioacousticLab() {
  const select = $('#bioacousticObjectSelect');
  if (!select.options.length) select.replaceChildren(...BIOACOUSTIC_OBJECTS.map(item => new Option(`${item.name} / ${item.family}`, item.id)));
  select.value = bioacousticState.id;
  const object = BIOACOUSTIC_OBJECTS.find(item => item.id === bioacousticState.id);
  $('#bioacousticObjectName').textContent = object.name.toUpperCase();
  $('#bioacousticObjectNote').textContent = object.note;
  $('#bioacousticMechanism').textContent = object.mechanism;
  const grid = $('#bioacousticParameterGrid');
  grid.replaceChildren();
  for (const [key, [minimum, maximum]] of Object.entries(BIOACOUSTIC_PARAMETER_RANGES[bioacousticState.id])) {
    const value = bioacousticState.parameters[key];
    const item = document.createElement('div'); item.className = 'bioacoustic-parameter';
    const top = document.createElement('div'); top.className = 'bioacoustic-parameter-top';
    const label = document.createElement('label'); label.htmlFor = `bioacoustic-${key}`; label.textContent = BIOACOUSTIC_PARAMETER_LABELS[key][0];
    const output = document.createElement('output'); output.id = `bioacoustic-${key}-value`; output.textContent = key === 'frequency' ? `${Math.round(value)} Hz` : key === 'rate' ? `${value.toFixed(1)} Hz` : key === 'decay' ? `${value.toFixed(2)} s` : value.toFixed(2);
    const dice = document.createElement('button'); dice.type = 'button'; dice.className = 'dice-btn'; dice.textContent = '⚄'; dice.title = 'Randomize this bioacoustic parameter'; dice.setAttribute('aria-label', `Randomize ${key}`); dice.addEventListener('click', () => randomizeBioacousticParameter(key));
    const live = document.createElement('button'); live.type = 'button'; live.className = 'live-parameter-btn'; live.dataset.bioLiveRandomize = key; live.textContent = '↻'; live.title = 'Toggle live randomization'; live.setAttribute('aria-pressed', 'false'); live.addEventListener('click', () => toggleBioacousticLive(key));
    top.append(label, output, dice, live);
    const input = document.createElement('input'); input.type = 'range'; input.id = `bioacoustic-${key}`; input.min = String(minimum); input.max = String(maximum); input.step = key === 'frequency' || key === 'rate' ? '1' : key === 'decay' ? '0.01' : '0.01'; input.value = String(value);
    input.title = BIOACOUSTIC_PARAMETER_LABELS[key][1];
    input.addEventListener('input', () => {
      bioacousticState.parameters[key] = Number(input.value);
      output.textContent = key === 'frequency' ? `${Math.round(Number(input.value))} Hz` : key === 'rate' ? `${Number(input.value).toFixed(1)} Hz` : key === 'decay' ? `${Number(input.value).toFixed(2)} s` : Number(input.value).toFixed(2);
      bioacousticPreview.stop();
      applyBioacousticLiveChanges();
    });
    item.append(top, input); grid.append(item);
  }
}

function bindBioacousticControls() {
  $('#bioacousticLiveAllBtn').addEventListener('click', () => toggleBioacousticLive('__ALL__'));
  $('#bioacousticObjectSelect').addEventListener('change', () => {
    bioacousticPreview.stop();
    bioacousticState = { id: $('#bioacousticObjectSelect').value, parameters: createBioacousticParameters($('#bioacousticObjectSelect').value) };
    renderBioacousticLab();
  });
  $('#bioacousticDuration').addEventListener('input', () => { $('#bioacousticDurationValue').textContent = `${Number($('#bioacousticDuration').value).toFixed(2)} s`; bioacousticPreview.stop(); });
  $('#bioacousticPreviewBtn').addEventListener('click', async () => {
    try {
      await bioacousticPreview.play(bioacousticState.id, { parameters: bioacousticState.parameters, duration: Number($('#bioacousticDuration').value), seed: 20261217, velocity: 0.92 });
    } catch (error) { showToast(`Preview bioacústico indisponível: ${error.message}`); }
  });
  $('#bioacousticStopBtn').addEventListener('click', () => bioacousticPreview.stop());
  $('#bioacousticAssignTrackBtn').addEventListener('click', () => {
    try {
      const current = selected();
      current.name = `${BIOACOUSTIC_OBJECTS.find(item => item.id === bioacousticState.id)?.name || 'BIOACOUSTIC'}`.toUpperCase().slice(0, 24);
      current.source = normalizeTrackSource({ type: 'bioacoustic', objectId: bioacousticState.id, parameters: bioacousticState.parameters, bankId: current.source?.bankId });
      session = normalizeSession(session);
      audio.setSession(session); renderMatrix(); updateInspector(); queueSave();
      showToast(`BIOACOUSTIC OBJECT ASSIGNED · ${bioacousticState.id.toUpperCase()}`);
    } catch (error) { showToast(`Não foi possível atribuir o objeto à pista: ${error.message}`); }
  });
  $('#bioacousticExportBtn').addEventListener('click', () => {
    try {
      const samples = renderBioacousticObject(bioacousticState.id, { sampleRate: 44100, duration: Number($('#bioacousticDuration').value), seed: 20261217, velocity: 0.92, parameters: bioacousticState.parameters });
      const wav = encodeWav24(samples, samples, 44100);
      downloadBlob(wav, `insectarium_${bioacousticState.id}_${timestamp()}.wav`);
      showToast(`OBJETO EXPORTADO · ${bioacousticState.id.toUpperCase()} · WAV 24-BIT`);
    } catch (error) { showToast(`Não foi possível exportar o objeto: ${error.message}`); }
  });
}

async function initialize() {
  paletteController.init();
  djeridungUI.render();
  populatePitchOptions();
  bindControls();
  try {
    await store.open();
    const saved = await store.loadSession();
    if (saved) session = normalizeSession(saved);
    constrainPitchedDrumKitSlots();
    for (const sample of await store.listSamples()) sampleRecords.set(sample.id, sample);
    await refreshPresets();
    updatePresetHelp();
    renderDrumEditor();
    await refreshDrumBrowser();
    updateDrumSnapshotLabels();
    if (store.storageMode === 'memory') {
      $('#libraryStorageNote').textContent = 'TEMPORARY · EXPORT BEFORE CLOSING';
      showToast('Armazenamento permanente bloqueado neste contexto. A biblioteca é temporária; exporte suas gravações antes de fechar.');
    } else {
      $('#libraryStorageNote').textContent = 'LOCAL · THIS DEVICE';
    }
  } catch (error) {
    $('#libraryStorageNote').textContent = 'LOCAL STORAGE ERROR';
    showToast(`Aviso: armazenamento local indisponível: ${error.message}`);
  }
  audio.setSession(session);
  renderBioacousticLab();
  renderSoundBankBrowser();
  renderRhythmStudy();
  syncSessionControls();
  renderMatrix(); renderDrumKitMatrix(); updateInspector(); await refreshLibrary();
  setStatus('ENGINE READY / 44.1 kHz · STEREO');
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js').catch(error => console.warn('Offline cache unavailable:', error));
  }
}

initialize().catch(error => {
  console.error(error);
  showToast(`Falha ao abrir o INSECTARIUM: ${error.message}`);
});
