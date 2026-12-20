import { DJERIDUNG_DEFAULTS, normalizeDjeridungSettings } from './djeridung.js';

const CONTROL_FORMATS = Object.freeze({
  djeridungLevel: value => Math.round(value * 100) + '%',
  djeridungSubLevel: value => Math.round(value * 100) + '%',
  djeridungFifthLevel: value => Math.round(value * 100) + '%',
  djeridungOctaveLevel: value => Math.round(value * 100) + '%',
  djeridungCutoff: value => Math.round(value) + ' Hz',
  djeridungResonance: value => Number(value).toFixed(1),
  djeridungVibratoRate: value => Number(value).toFixed(2) + ' Hz',
  djeridungVibratoDepth: value => Number(value).toFixed(1) + ' cents',
  djeridungPan: value => Number(value).toFixed(2),
  djeridungFadeIn: value => Number(value).toFixed(1) + ' s',
  djeridungFadeOut: value => Number(value).toFixed(1) + ' s',
  djeridungPartial3Level: value => Math.round(value * 100) + '%',
  djeridungPartial4Level: value => Math.round(value * 100) + '%',
  djeridungPartial5Level: value => Math.round(value * 100) + '%',
  djeridungBreathLevel: value => Math.round(value * 100) + '%',
  djeridungBreathCutoff: value => Math.round(value) + ' Hz',
  djeridungBodyLevel: value => Math.round(value * 100) + '%',
  djeridungFormant1Frequency: value => Math.round(value) + ' Hz',
  djeridungFormant1Q: value => Number(value).toFixed(1),
  djeridungFormant2Frequency: value => Math.round(value) + ' Hz',
  djeridungFormant2Q: value => Number(value).toFixed(1),
});

export function createDjeridungControls({
  root = globalThis.document,
  audio,
  getSession = () => null,
  pitchClassNames = [],
  midiNoteToFrequency = note => 440 * Math.pow(2, (note - 69) / 12),
  constrainFrequencyToGlobalPitch = frequency => frequency,
  showToast = () => {},
} = {}) {
  let settings = normalizeDjeridungSettings(DJERIDUNG_DEFAULTS);
  let bound = false;
  const element = id => root?.getElementById?.(id) || root?.querySelector?.('#' + id);

  function readControls() {
    const next = {
      note: Number(element('djeridungNote')?.value),
      waveform: element('djeridungWaveform')?.value,
      level: Number(element('djeridungLevel')?.value),
      subLevel: Number(element('djeridungSubLevel')?.value),
      fifthLevel: Number(element('djeridungFifthLevel')?.value),
      octaveLevel: Number(element('djeridungOctaveLevel')?.value),
      cutoff: Number(element('djeridungCutoff')?.value),
      resonance: Number(element('djeridungResonance')?.value),
      vibratoRate: Number(element('djeridungVibratoRate')?.value),
      vibratoDepth: Number(element('djeridungVibratoDepth')?.value),
      pan: Number(element('djeridungPan')?.value),
      fadeIn: Number(element('djeridungFadeIn')?.value),
      fadeOut: Number(element('djeridungFadeOut')?.value),
      partial3Level: Number(element('djeridungPartial3Level')?.value),
      partial4Level: Number(element('djeridungPartial4Level')?.value),
      partial5Level: Number(element('djeridungPartial5Level')?.value),
      breathLevel: Number(element('djeridungBreathLevel')?.value),
      breathCutoff: Number(element('djeridungBreathCutoff')?.value),
      bodyLevel: Number(element('djeridungBodyLevel')?.value),
      formant1Frequency: Number(element('djeridungFormant1Frequency')?.value),
      formant1Q: Number(element('djeridungFormant1Q')?.value),
      formant2Frequency: Number(element('djeridungFormant2Frequency')?.value),
      formant2Q: Number(element('djeridungFormant2Q')?.value),
    };
    if (element('djeridungFollowTheory')?.checked) {
      const session = getSession();
      const constrained = constrainFrequencyToGlobalPitch(midiNoteToFrequency(next.note), session);
      next.note = Math.max(24, Math.min(95, Math.round(69 + 12 * Math.log2(Math.max(1, constrained) / 440))));
      const noteSelect = element('djeridungNote');
      if (noteSelect) noteSelect.value = String(next.note);
    }
    return normalizeDjeridungSettings(next);
  }

  function updateReadouts() {
    for (const [id, format] of Object.entries(CONTROL_FORMATS)) {
      const input = element(id);
      const output = element(id + 'Value');
      if (input && output) output.textContent = format(Number(input.value));
    }
  }

  function setStatus(playing) {
    const panel = element('djeridungPanel');
    const status = element('djeridungStatus');
    const start = element('djeridungStartBtn');
    const stop = element('djeridungStopBtn');
    const select = element('djeridungNote');
    const note = select?.selectedOptions?.[0]?.textContent || ('MIDI ' + settings.note);
    panel?.classList?.toggle('is-playing', Boolean(playing));
    if (status) status.textContent = playing ? ('PEDAL ACTIVE · ' + note) : 'DJERIDUNG READY';
    if (start) start.disabled = Boolean(playing);
    if (stop) stop.disabled = !playing;
  }

  function update() {
    settings = readControls();
    updateReadouts();
    audio?.updateDjeridung?.(settings);
    if (audio?.djeridungEngine?.isPlaying) {
      const select = element('djeridungNote');
      const note = select?.selectedOptions?.[0]?.textContent || ('MIDI ' + settings.note);
      const status = element('djeridungStatus');
      if (status) status.textContent = 'PEDAL ACTIVE · ' + note;
    }
    return settings;
  }

  function render() {
    const select = element('djeridungNote');
    if (!select) throw new Error('Djeridung note selector is missing from the interface.');
    if (!select.options?.length) {
      const options = Array.from({ length: 72 }, (_, index) => index + 24).map(note => {
        const name = pitchClassNames[note % 12] || String(note % 12);
        return new Option(name + (Math.floor(note / 12) - 1) + ' · MIDI ' + note, String(note));
      });
      select.replaceChildren(...options);
    }
    select.value = String(settings.note);
    element('djeridungWaveform').value = settings.waveform;
    const values = {
      djeridungLevel: settings.level, djeridungSubLevel: settings.subLevel,
      djeridungFifthLevel: settings.fifthLevel, djeridungOctaveLevel: settings.octaveLevel,
      djeridungCutoff: settings.cutoff, djeridungResonance: settings.resonance,
      djeridungVibratoRate: settings.vibratoRate, djeridungVibratoDepth: settings.vibratoDepth,
      djeridungPan: settings.pan,
      djeridungFadeIn: settings.fadeIn, djeridungFadeOut: settings.fadeOut,
      djeridungPartial3Level: settings.partial3Level, djeridungPartial4Level: settings.partial4Level,
      djeridungPartial5Level: settings.partial5Level, djeridungBreathLevel: settings.breathLevel,
      djeridungBreathCutoff: settings.breathCutoff, djeridungBodyLevel: settings.bodyLevel,
      djeridungFormant1Frequency: settings.formant1Frequency, djeridungFormant1Q: settings.formant1Q,
      djeridungFormant2Frequency: settings.formant2Frequency, djeridungFormant2Q: settings.formant2Q,
    };
    for (const [id, value] of Object.entries(values)) element(id).value = String(value);
    updateReadouts();
    setStatus(false);
  }

  function randomize() {
    const between = (minimum, maximum, digits = 3) => Number((minimum + Math.random() * (maximum - minimum)).toFixed(digits));
    element('djeridungNote').value = String(28 + Math.floor(Math.random() * 36));
    element('djeridungWaveform').value = ['sine', 'triangle', 'sawtooth', 'square'][Math.floor(Math.random() * 4)];
    element('djeridungLevel').value = String(between(0.08, 0.38));
    element('djeridungSubLevel').value = String(between(0.05, 0.5));
    element('djeridungFifthLevel').value = String(between(0.02, 0.32));
    element('djeridungOctaveLevel').value = String(between(0.01, 0.24));
    element('djeridungCutoff').value = String(Math.round(between(450, 8500, 0)));
    element('djeridungResonance').value = String(between(0.4, 7));
    element('djeridungVibratoRate').value = String(between(0.05, 2.2));
    element('djeridungVibratoDepth').value = String(between(0, 15));
    element('djeridungPan').value = String(between(-0.65, 0.65));
    element('djeridungPartial3Level').value = String(between(0, 0.35));
    element('djeridungPartial4Level').value = String(between(0, 0.25));
    element('djeridungPartial5Level').value = String(between(0, 0.2));
    element('djeridungBreathLevel').value = String(between(0, 0.22));
    element('djeridungBreathCutoff').value = String(Math.round(between(1800, 9500, 0)));
    element('djeridungBodyLevel').value = String(between(0, 0.3));
    element('djeridungFormant1Frequency').value = String(Math.round(between(180, 900, 0)));
    element('djeridungFormant1Q').value = String(between(1, 9));
    element('djeridungFormant2Frequency').value = String(Math.round(between(900, 4200, 0)));
    element('djeridungFormant2Q').value = String(between(1, 12));
    update();
  }

  function reset() {
    audio?.stopDjeridung?.();
    element('djeridungFollowTheory').checked = false;
    settings = normalizeDjeridungSettings(DJERIDUNG_DEFAULTS);
    render();
    return update();
  }

  function bind() {
    if (bound) return;
    bound = true;
    element('djeridungControls').addEventListener('input', event => {
      if (event.target?.matches?.('input[type="range"]')) updateReadouts();
      update();
    });
    element('djeridungNote').addEventListener('change', update);
    element('djeridungWaveform').addEventListener('change', update);
    element('djeridungFollowTheory').addEventListener('change', update);
    element('djeridungRandomizeBtn').addEventListener('click', randomize);
    element('djeridungStartBtn').addEventListener('click', () => {
      const next = update();
      try {
        // Start the unlock request synchronously within the trusted iOS/Safari tap.
        const activation = audio.primeFromGesture();
        activation.then(() => audio.startDjeridung(next)).then(() => {
          setStatus(true);
          showToast('DJERIDUNG · PEDAL NOTE STARTED');
        }).catch(error => {
          setStatus(false);
          showToast('Não foi possível iniciar o Djeridung: ' + error.message);
        });
      } catch (error) {
        setStatus(false);
        showToast('Não foi possível iniciar o Djeridung: ' + error.message);
      }
    });
    element('djeridungStopBtn').addEventListener('click', () => {
      audio.stopDjeridung();
      setStatus(false);
    });
  }

  return {
    bind,
    render,
    randomize,
    reset,
    setStatus,
    syncTheory() {
      if (!element('djeridungFollowTheory')?.checked) return settings;
      return update();
    },
    update,
    get settings() { return { ...settings }; },
  };
}
