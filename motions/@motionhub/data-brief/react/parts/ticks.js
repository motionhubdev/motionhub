/** The brief labels both ends when the step divides the range. */
export function ticks(min, max, step) {
  if (![min, max, step].every(Number.isFinite) || min >= max || step <= 0) {
    throw new RangeError('Use finite axis limits with min < max and a positive tick step.');
  }
  const last = Math.floor((max - min) / step + 1e-6);
  if (last >= 512) throw new RangeError('Increase the tick step: an axis can show at most 512 ticks.');
  const out = [];
  for (let i = 0; i <= last; i++) {
    const v = min + i * step;
    const rounded = Number(v.toFixed(6));
    const tick = Math.abs(rounded - v) <= step * 1e-6 ? rounded : v;
    if (!Number.isFinite(tick) || (i && tick <= out[i - 1])) throw new RangeError('Increase the tick step so each tick advances on the axis.');
    out.push(tick);
  }
  return out;
}

/** Thin category labels at round periods (1, 2, 5, 10, 20, 25, …). */
export function niceEvery(k) {
  if (Number.isFinite(k)) {
    if (k <= 1) return 1;
    for (let m = 1; Number.isFinite(m); m *= 10) {
      for (const b of [1, 2, 2.5, 5]) if (b * m >= k && Number.isInteger(b * m)) return b * m;
    }
  }
  throw new RangeError('Give the chart enough width for a finite category label interval.');
}
