export function linearToDbfs(value) {
  const amplitude = Number(value);
  if (!Number.isFinite(amplitude) || amplitude <= 0) return -120;
  return Math.max(-120, 20 * Math.log10(amplitude));
}

export function analyzePeak(channels) {
  const arrays = Array.isArray(channels) ? channels.filter(channel => channel && Number.isFinite(channel.length)) : [];
  let peak = 0;
  let sumSquares = 0;
  let count = 0;
  for (const channel of arrays) {
    for (let index = 0; index < channel.length; index += 1) {
      const sample = Number(channel[index]);
      const safe = Number.isFinite(sample) ? sample : 0;
      peak = Math.max(peak, Math.abs(safe));
      sumSquares += safe * safe;
      count += 1;
    }
  }
  const rms = count ? Math.sqrt(sumSquares / count) : 0;
  return { peakLinear: peak, rmsLinear: rms, peakDbfs: linearToDbfs(peak), rmsDbfs: linearToDbfs(rms), clipped: peak >= 1 };
}

export function decayPeakHold(currentDbfs, heldDbfs, elapsedSeconds, decayDbPerSecond = 12) {
  const current = Number.isFinite(Number(currentDbfs)) ? Number(currentDbfs) : -120;
  const held = Number.isFinite(Number(heldDbfs)) ? Number(heldDbfs) : -120;
  const elapsed = Math.max(0, Number.isFinite(Number(elapsedSeconds)) ? Number(elapsedSeconds) : 0);
  const rate = Math.max(0, Number.isFinite(Number(decayDbPerSecond)) ? Number(decayDbPerSecond) : 12);
  return Math.max(current, held - elapsed * rate);
}

export function advancePeakHold(currentDbfs, heldDbfs, elapsedSeconds, holdRemainingSeconds = 0, decayDbPerSecond = 12, holdDurationSeconds = 0.75) {
  const current = Number.isFinite(Number(currentDbfs)) ? Number(currentDbfs) : -120;
  const held = Number.isFinite(Number(heldDbfs)) ? Number(heldDbfs) : -120;
  const elapsed = Math.max(0, Number.isFinite(Number(elapsedSeconds)) ? Number(elapsedSeconds) : 0);
  const remaining = Math.max(0, Number.isFinite(Number(holdRemainingSeconds)) ? Number(holdRemainingSeconds) : 0);
  const duration = Math.max(0, Number.isFinite(Number(holdDurationSeconds)) ? Number(holdDurationSeconds) : 0);
  if (current >= held) return { value: current, remaining: duration };
  if (remaining > elapsed) return { value: held, remaining: remaining - elapsed };
  const decayElapsed = Math.max(0, elapsed - remaining);
  return { value: decayPeakHold(-120, held, decayElapsed, decayDbPerSecond), remaining: 0 };
}
