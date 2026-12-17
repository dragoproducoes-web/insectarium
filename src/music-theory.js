export const PITCH_CLASS_NAMES = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];

const scale = (id, name, group, intervals, description = '', tuning = '12-TET') => ({
  id, name, group, intervals: [...intervals], description, tuning,
});

export const SCALE_CATALOG = [
  // Common-practice tonal collections and diatonic modes.
  scale('major', 'Major / Ionian', 'Western · diatonic', [0,2,4,5,7,9,11]),
  scale('natural-minor', 'Natural minor / Aeolian', 'Western · diatonic', [0,2,3,5,7,8,10]),
  scale('dorian', 'Dorian', 'Western · diatonic', [0,2,3,5,7,9,10]),
  scale('phrygian', 'Phrygian', 'Western · diatonic', [0,1,3,5,7,8,10]),
  scale('lydian', 'Lydian', 'Western · diatonic', [0,2,4,6,7,9,11]),
  scale('mixolydian', 'Mixolydian', 'Western · diatonic', [0,2,4,5,7,9,10]),
  scale('locrian', 'Locrian', 'Western · diatonic', [0,1,3,5,6,8,10]),
  scale('harmonic-minor', 'Harmonic minor', 'Western · minor / harmonic fields', [0,2,3,5,7,8,11]),
  scale('melodic-minor', 'Melodic minor (ascending)', 'Western · minor / harmonic fields', [0,2,3,5,7,9,11]),
  scale('harmonic-major', 'Harmonic major', 'Western · minor / harmonic fields', [0,2,4,5,7,8,11]),
  scale('double-harmonic', 'Double harmonic major', 'Western · synthetic', [0,1,4,5,7,8,11]),
  scale('pentatonic-major', 'Major pentatonic', 'Western · pentatonic / blues', [0,2,4,7,9]),
  scale('pentatonic-minor', 'Minor pentatonic', 'Western · pentatonic / blues', [0,3,5,7,10]),
  scale('blues', 'Blues hexatonic', 'Western · pentatonic / blues', [0,3,5,6,7,10]),
  scale('chromatic', 'Chromatic aggregate', 'Western · symmetric / atonal', [0,1,2,3,4,5,6,7,8,9,10,11]),
  scale('whole-tone', 'Whole tone', 'Western · symmetric / atonal', [0,2,4,6,8,10]),
  scale('octatonic-hw', 'Octatonic · half-whole', 'Western · symmetric / atonal', [0,1,3,4,6,7,9,10]),
  scale('octatonic-wh', 'Octatonic · whole-half', 'Western · symmetric / atonal', [0,2,3,5,6,8,9,11]),
  scale('diminished-seventh', 'Diminished seventh', 'Western · symmetric / atonal', [0,3,6,9]),
  scale('augmented', 'Augmented hexatonic', 'Western · symmetric / atonal', [0,3,4,7,8,11]),
  scale('prometheus', 'Prometheus', 'Western · synthetic', [0,2,4,6,9,10]),
  scale('enigmatic', 'Enigmatic', 'Western · synthetic', [0,1,4,6,8,10,11]),
  scale('neapolitan-major', 'Neapolitan major', 'Western · synthetic', [0,1,3,5,7,9,11]),
  scale('neapolitan-minor', 'Neapolitan minor', 'Western · synthetic', [0,1,3,5,7,8,11]),
  scale('hungarian-minor', 'Hungarian minor', 'Western · synthetic', [0,2,3,6,7,8,11]),
  scale('hungarian-major', 'Hungarian major', 'Western · synthetic', [0,3,4,6,7,9,10]),
  // Modes of harmonic minor.
  scale('hm-locrian-natural6', 'Locrian ♮6', 'Western · harmonic minor modes', [0,1,3,5,6,9,10]),
  scale('hm-ionian-sharp5', 'Ionian ♯5', 'Western · harmonic minor modes', [0,2,4,5,8,9,11]),
  scale('hm-dorian-sharp4', 'Dorian ♯4', 'Western · harmonic minor modes', [0,2,3,6,7,9,10]),
  scale('phrygian-dominant', 'Phrygian dominant', 'Western · harmonic minor modes', [0,1,4,5,7,8,10]),
  scale('hm-lydian-sharp2', 'Lydian ♯2', 'Western · harmonic minor modes', [0,3,4,6,7,9,11]),
  scale('hm-ultralocrian', 'Ultralocrian', 'Western · harmonic minor modes', [0,1,3,4,6,8,9]),
  // Modes of melodic minor.
  scale('mm-dorian-flat2', 'Dorian ♭2', 'Western · melodic minor modes', [0,1,3,5,7,9,10]),
  scale('lydian-augmented', 'Lydian augmented', 'Western · melodic minor modes', [0,2,4,6,8,9,11]),
  scale('lydian-dominant', 'Lydian dominant', 'Western · melodic minor modes', [0,2,4,6,7,9,10]),
  scale('mixolydian-flat6', 'Mixolydian ♭6', 'Western · melodic minor modes', [0,2,4,5,7,8,10]),
  scale('mm-locrian-sharp2', 'Locrian ♯2', 'Western · melodic minor modes', [0,2,3,5,6,8,10]),
  scale('altered', 'Altered / Super-Locrian', 'Western · melodic minor modes', [0,1,3,4,6,8,10]),
  // Japanese and East Asian pitch collections.
  scale('japanese-in', 'Japanese In', 'East Asian · 12-TET collection', [0,1,5,7,8]),
  scale('japanese-yo', 'Japanese Yo', 'East Asian · 12-TET collection', [0,2,5,7,9]),
  scale('hirajoshi', 'Hirajoshi', 'East Asian · 12-TET collection', [0,2,3,7,8]),
  scale('kumoi', 'Kumoi', 'East Asian · 12-TET collection', [0,2,3,7,9]),
  scale('iwato', 'Iwato', 'East Asian · 12-TET collection', [0,1,5,6,10]),
  scale('chinese-pentatonic', 'Chinese pentatonic (equal-tempered analogue)', 'East Asian · 12-TET collection', [0,2,4,7,9]),
  scale('mongolian', 'Mongolian pentatonic (equal-tempered analogue)', 'East Asian · 12-TET collection', [0,2,4,7,9]),
  // Indian thaat pitch collections; these are not full raga grammars.
  scale('thaat-bilawal', 'Bilawal thaat', 'South Asian · thaat collection', [0,2,4,5,7,9,11]),
  scale('thaat-khamaj', 'Khamaj thaat', 'South Asian · thaat collection', [0,2,4,5,7,9,10]),
  scale('thaat-kafi', 'Kafi thaat', 'South Asian · thaat collection', [0,2,3,5,7,9,10]),
  scale('thaat-asavari', 'Asavari thaat', 'South Asian · thaat collection', [0,2,3,5,7,8,10]),
  scale('thaat-bhairavi', 'Bhairavi thaat', 'South Asian · thaat collection', [0,1,3,5,7,8,10]),
  scale('thaat-bhairav', 'Bhairav thaat', 'South Asian · thaat collection', [0,1,4,5,7,8,11]),
  scale('thaat-kalyan', 'Kalyan thaat', 'South Asian · thaat collection', [0,2,4,6,7,9,11]),
  scale('thaat-marwa', 'Marwa thaat', 'South Asian · thaat collection', [0,1,4,6,7,9,11]),
  scale('thaat-purvi', 'Purvi thaat', 'South Asian · thaat collection', [0,1,4,6,7,8,11]),
  scale('thaat-todi', 'Todi thaat', 'South Asian · thaat collection', [0,1,3,6,7,8,11]),
  scale('bhupali', 'Bhupali pitch collection', 'South Asian · raga-derived collection', [0,2,4,7,9], 'Pitch inventory only; does not encode pakad, vadi/samvadi or gamaka.'),
  scale('malkauns', 'Malkauns pitch collection', 'South Asian · raga-derived collection', [0,3,5,8,10], 'Pitch inventory only; does not encode raga grammar.'),
  scale('durga', 'Durga pitch collection', 'South Asian · raga-derived collection', [0,2,5,7,9], 'Pitch inventory only; does not encode raga grammar.'),
  scale('hamsadhwani', 'Hamsadhwani pitch collection', 'South Asian · raga-derived collection', [0,2,4,7,11], 'Pitch inventory only; does not encode raga grammar.'),
  // Arabic maqamat: fractional semitones represent a 24-EDO pedagogical model.
  scale('maqam-ajam-24', 'Maqam ʿAjam · 24-EDO', 'Middle Eastern · maqam approximation', [0,2,4,5,7,9,11], 'Equal-tempered major-like interval model.', '24-EDO'),
  scale('maqam-rast-24', 'Maqam Rast · 24-EDO', 'Middle Eastern · maqam approximation', [0,2,3.5,5,7,9,10.5], 'Quarter-tone model; real neutral intervals vary by region and performer.', '24-EDO'),
  scale('maqam-nahawand-24', 'Maqam Nahawand · 24-EDO', 'Middle Eastern · maqam approximation', [0,2,3,5,7,8,11], 'Minor-family pitch collection; melodic pathways vary.', '24-EDO'),
  scale('maqam-bayati-24', 'Maqam Bayati · 24-EDO', 'Middle Eastern · maqam approximation', [0,1.5,3,5,6.5,8,10], 'Quarter-tone model of common Bayati interval structure.', '24-EDO'),
  scale('maqam-saba-24', 'Maqam Saba · 24-EDO', 'Middle Eastern · maqam approximation', [0,1.5,3,4,7,8,10], 'Simplified octave-completing 24-EDO collection.', '24-EDO'),
  scale('maqam-hijaz-24', 'Maqam Hijaz · 24-EDO', 'Middle Eastern · maqam approximation', [0,1,4,5,6.5,8,10], 'Quarter-tone model; ascending and descending forms may differ.', '24-EDO'),
  scale('maqam-sikah-24', 'Maqam Sikah · 24-EDO', 'Middle Eastern · maqam approximation', [0,1.5,3.5,5.5,7,8.5,10.5], 'Simplified 24-EDO pitch collection; jins and melodic path are not modeled.', '24-EDO'),
  scale('maqam-kurd-24', 'Maqam Kurd · 24-EDO', 'Middle Eastern · maqam approximation', [0,1,3,5,6,8,10], 'Equal-tempered Kurd-like collection.', '24-EDO'),
  // Indonesian tunings are deliberately marked as rough equal-tempered analogues.
  scale('slendro-approx', 'Slendro · 12-TET approximation', 'Indonesian · tuning approximation', [0,2,5,7,10], 'Not a gamelan tuning; real slendro intervals vary by ensemble.'),
  scale('pelog-approx', 'Pelog selisir · 12-TET approximation', 'Indonesian · tuning approximation', [0,1,3,7,8], 'Not a gamelan tuning; pelog has variable interval sizes and ensemble-specific tuning.'),
];

const SCALE_BY_ID = new Map(SCALE_CATALOG.map(item => [item.id, item]));
export const getScale = id => SCALE_BY_ID.get(id) || SCALE_BY_ID.get('major');

function uniquePitchClasses(values) {
  return [...new Set((values || []).map(value => ((Math.round(Number(value)) % 12) + 12) % 12))].sort((a,b)=>a-b);
}

export function transposePitchClasses(pcs, transposition = 0) {
  const amount = ((Math.trunc(Number(transposition) || 0) % 12) + 12) % 12;
  return (pcs || []).map(value => ((Math.trunc(value) + amount) % 12 + 12) % 12);
}

export function invertPitchClasses(pcs, transposition = 0) {
  const axis = ((Math.trunc(Number(transposition) || 0) % 12) + 12) % 12;
  return (pcs || []).map(value => ((axis - Math.trunc(value)) % 12 + 12) % 12);
}

function rotations(values) {
  const sorted = [...values].sort((a,b)=>a-b);
  return sorted.map((_, index) => {
    const cycle = sorted.slice(index).concat(sorted.slice(0,index).map(value => value + 12));
    return cycle.map(value => value - cycle[0]);
  });
}

function comparePacked(left, right) {
  const leftSpan = left[left.length - 1] - left[0];
  const rightSpan = right[right.length - 1] - right[0];
  if (leftSpan !== rightSpan) return leftSpan - rightSpan;
  for (let i = 0; i < left.length - 1; i += 1) {
    const leftDistance = left[i + 1] - left[i];
    const rightDistance = right[i + 1] - right[i];
    if (leftDistance !== rightDistance) return leftDistance - rightDistance;
  }
  return 0;
}

export function normalForm(pcs) {
  const values = uniquePitchClasses(pcs);
  if (!values.length) return [];
  if (values.length === 1) return [0];
  return rotations(values).sort(comparePacked)[0];
}

export function primeForm(pcs) {
  const direct = normalForm(pcs);
  const inverted = normalForm(invertPitchClasses(pcs, 0));
  const directZero = direct.map(value => value - direct[0]);
  const invertedZero = inverted.map(value => value - inverted[0]);
  return comparePacked(directZero, invertedZero) <= 0 ? directZero : invertedZero;
}

export function intervalVector(pcs) {
  const values = uniquePitchClasses(pcs);
  const vector = [0,0,0,0,0,0];
  for (let i = 0; i < values.length; i += 1) {
    for (let j = i + 1; j < values.length; j += 1) {
      const distance = Math.abs(values[j] - values[i]);
      const intervalClass = Math.min(distance, 12 - distance);
      if (intervalClass >= 1 && intervalClass <= 6) vector[intervalClass - 1] += 1;
    }
  }
  return vector;
}

export function createSerialRow(rng = Math.random) {
  const row = Array.from({ length: 12 }, (_, index) => index);
  for (let i = row.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.max(0, Math.min(0.999999999, rng())) * (i + 1));
    [row[i], row[j]] = [row[j], row[i]];
  }
  return row;
}

export function transformSerialRow(row, form = 'P', transposition = 0) {
  const source = Array.isArray(row) && row.length === 12 ? row.map(value => ((Math.round(value) % 12) + 12) % 12) : createSerialRow();
  const normalizedForm = String(form).toUpperCase();
  let transformed = source;
  if (normalizedForm === 'I' || normalizedForm === 'RI') {
    const first = source[0];
    transformed = source.map(value => ((2 * first - value) % 12 + 12) % 12);
  }
  if (normalizedForm === 'R' || normalizedForm === 'RI') transformed = [...transformed].reverse();
  const amount = ((Math.trunc(Number(transposition) || 0) % 12) + 12) % 12;
  return transformed.map(value => (value + amount) % 12);
}

function randomIndex(length, rng) {
  return Math.min(length - 1, Math.floor(Math.max(0, Math.min(0.999999999, rng())) * length));
}

export function generatePitchOffsets(pitch = {}, stepCount = 16, rng = Math.random) {
  const count = Math.max(0, Math.min(128, Math.trunc(Number(stepCount) || 0)));
  if (!count) return [];
  const lowOctave = Math.max(0, Math.min(7, Math.trunc(Number(pitch.octaveLow ?? 3))));
  const highOctave = Math.max(lowOctave, Math.min(8, Math.trunc(Number(pitch.octaveHigh ?? 5))));
  const minMidi = (lowOctave + 1) * 12;
  const maxMidi = (highOctave + 2) * 12 - 1;
  const mode = pitch.mode === 'atonal' ? 'atonal' : 'tonal';
  const root = mode === 'tonal' ? ((Math.trunc(Number(pitch.root) || 0) % 12) + 12) % 12 : 0;
  const method = pitch.method === 'serial' ? 'serial' : 'modal';
  const collection = mode === 'atonal' && method === 'modal'
    ? getScale(pitch.collectionId || 'chromatic')
    : getScale(pitch.scaleId || 'major');
  const intervals = collection.intervals;
  const candidates = [];
  for (let octave = lowOctave; octave <= highOctave; octave += 1) {
    for (const interval of intervals) {
      const note = (octave + 1) * 12 + root + interval;
      if (note >= minMidi && note <= maxMidi + 0.999) candidates.push(note);
    }
  }
  if (!candidates.length) candidates.push(minMidi + root);
  if (mode === 'atonal' && method === 'serial') {
    const row = Array.isArray(pitch.serialRow) && pitch.serialRow.length === 12
      ? pitch.serialRow : createSerialRow(rng);
    const transformed = transformSerialRow(row, pitch.serialForm || 'P', pitch.transposition || 0);
    return Array.from({ length: count }, (_, index) => {
      const pc = transformed[index % 12];
      const octaves = [];
      for (let octave = lowOctave; octave <= highOctave; octave += 1) {
        const note = (octave + 1) * 12 + root + pc;
        if (note >= minMidi && note <= maxMidi) octaves.push(note);
      }
      return octaves.length ? octaves[randomIndex(octaves.length, rng)] : minMidi + root + pc;
    });
  }
  return Array.from({ length: count }, () => candidates[randomIndex(candidates.length, rng)]);
}

export function midiNoteToFrequency(midiNote) {
  const note = Number(midiNote);
  return Number.isFinite(note) ? 440 * (2 ** ((note - 69) / 12)) : 440;
}
