export const FX_MODULES = [
  { key: 'eq', title: 'EQUALIZER', note: '7-band tone shaping', fields: [
    ['highpassHz','HIGH-PASS',20,1000,1,'log'], ['lowShelfHz','LOW SHELF FREQ',30,1000,1,'log'], ['lowShelfDb','LOW SHELF GAIN',-18,18,0.1,'db'],
    ['lowMidFreq','LOW-MID FREQ',20,20000,1,'log'], ['lowMidGainDb','LOW-MID GAIN',-24,24,0.1,'db'], ['lowMidQ','LOW-MID Q',0.1,18,0.1,'q'],
    ['midFreq','MID FREQ',20,20000,1,'log'], ['midGainDb','MID GAIN',-24,24,0.1,'db'], ['midQ','MID Q',0.1,18,0.1,'q'],
    ['highMidFreq','HIGH-MID FREQ',20,20000,1,'log'], ['highMidGainDb','HIGH-MID GAIN',-24,24,0.1,'db'], ['highMidQ','HIGH-MID Q',0.1,18,0.1,'q'],
    ['highShelfHz','HIGH SHELF FREQ',1000,20000,1,'log'], ['highShelfDb','HIGH SHELF GAIN',-18,18,0.1,'db'], ['lowpassHz','LOW-PASS',1000,20000,1,'log'],
  ] },
  { key: 'distortion', title: 'DISTORTION', note: 'Waveshaper / harmonic saturation', fields: [
    ['mix','WET LEVEL',0,1,0.01,'percent'], ['drive','DRIVE',1,24,0.1,'drive'], ['toneHz','TONE',100,18000,10,'log'], ['oversample','OVERSAMPLE','2x','4x',0,'select'],
  ] },
  { key: 'compressor', title: 'COMPRESSOR', note: 'Dynamics / gain reduction', fields: [
    ['thresholdDb','THRESHOLD',-60,0,0.5,'db'], ['ratio','RATIO',1,20,0.1,'ratio'], ['attackMs','ATTACK',0.1,200,0.1,'ms'],
    ['releaseMs','RELEASE',5,2000,1,'ms'], ['kneeDb','KNEE',0,40,0.5,'db'], ['makeupDb','MAKEUP',-12,24,0.1,'db'],
  ] },
  { key: 'chorus', title: 'CHORUS', note: 'Stereo dual-delay modulation', fields: [
    ['mix','WET LEVEL',0,1,0.01,'percent'], ['rateHz','RATE',0.05,5,0.01,'hz'], ['depthMs','DEPTH',0,12,0.1,'ms'], ['feedback','FEEDBACK',0,0.45,0.01,'percent'],
  ] },
  { key: 'reverb', title: 'REVERB', note: 'Procedural stereo convolution', fields: [
    ['mix','WET LEVEL',0,1,0.01,'percent'], ['decaySeconds','DECAY',0.1,6,0.05,'seconds'], ['preDelayMs','PRE-DELAY',0,120,1,'ms'], ['damping','DAMPING',0,1,0.01,'percent'],
  ] },
  { key: 'delay', title: 'DELAY', note: 'Stereo feedback delay', fields: [
    ['mix','WET LEVEL',0,1,0.01,'percent'], ['timeMs','TIME',1,2000,1,'ms'], ['feedback','FEEDBACK',0,0.95,0.01,'percent'], ['toneHz','TONE',100,18000,10,'log'],
    ['sync','TEMPO SYNC',false,true,0,'toggle'], ['division','NOTE VALUE','1/1','1/16T',0,'select'],
  ] },
  { key: 'limiter', title: 'LIMITER', note: 'MASTER ONLY · linked stereo look-ahead', fields: [
    ['ceilingDb','CEILING',-12,0,0.1,'db'], ['lookaheadMs','LOOK-AHEAD',1,20,0.1,'ms'], ['releaseMs','RELEASE',10,500,1,'ms'],
  ] },
];

export function frequencyToSlider(value, minimum, maximum) {
  return Math.round(Math.log(value / minimum) / Math.log(maximum / minimum) * 1000);
}
export function sliderToFrequency(value, minimum, maximum) {
  return minimum * ((maximum / minimum) ** (Number(value) / 1000));
}
export function formatFxValue(value, format) {
  if (format === 'log') return `${Math.round(value)} Hz`;
  if (format === 'db') return `${Number(value).toFixed(1)} dB`;
  if (format === 'q') return Number(value).toFixed(1);
  if (format === 'ratio') return `${Number(value).toFixed(1)}:1`;
  if (format === 'ms') return `${Number(value).toFixed(1)} ms`;
  if (format === 'seconds') return `${Number(value).toFixed(2)} s`;
  if (format === 'hz') return `${Number(value).toFixed(2)} Hz`;
  if (format === 'drive') return `${Number(value).toFixed(1)}×`;
  if (format === 'percent') return `${Math.round(Number(value) * 100)}%`;
  if (format === 'toggle') return value ? 'SYNC' : 'FREE';
  return String(value);
}

/**
 * Resolve the mixer selector without conflating bus selection with the
 * sequencer's currently active track.
 */
export function resolveMixerChannelSelection(channel, tracks) {
  const value = String(channel ?? '');
  if (value === 'drum' || value === 'master') return { kind: 'bus', channel: value };
  if (value === 'djeridung' || value.startsWith('drum-piece:') || value.startsWith('group:')) {
    return { kind: 'source', channel: value };
  }
  const trackIndex = Array.isArray(tracks)
    ? tracks.findIndex(track => `track:${track.id}` === value)
    : -1;
  if (trackIndex >= 0) return { kind: 'track', channel: value, trackIndex };
  return { kind: 'invalid', channel: value };
}

/**
 * Bind the mixer channel selector to the shared track-selection flow.
 * Bus selection only changes the mixer target; it never selects a sequencer row.
 */
export function bindMixerChannelSelector(selectElement, getTracks, handlers = {}) {
  if (!selectElement || typeof selectElement.addEventListener !== 'function' || typeof getTracks !== 'function') {
    return () => {};
  }
  const callbacks = handlers && typeof handlers === 'object' ? handlers : {};
  const handleChange = () => {
    const selection = resolveMixerChannelSelection(selectElement.value, getTracks());
    if (selection.kind === 'track') {
      callbacks.onTrackSelect?.(selection.trackIndex, selection.channel);
    } else if (selection.kind === 'bus') {
      callbacks.onBusSelect?.(selection.channel);
    } else if (selection.kind === 'source') {
      callbacks.onSourceSelect?.(selection.channel);
    } else {
      callbacks.onInvalid?.(selection.channel);
    }
  };
  selectElement.addEventListener('change', handleChange);
  return () => selectElement.removeEventListener?.('change', handleChange);
}
