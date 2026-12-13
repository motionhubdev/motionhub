/** Start on a multiple of the step, leaving space for the arrowhead and skipping the crossing. */
export function ticks([min, max], step, skip) {
  if (![min, max, step].every(Number.isFinite) || min >= max || step <= 0) {
    throw new RangeError('Use finite axis limits with min < max and a positive tick step.');
  }
  const first = Math.ceil(min / step - 1e-9) * step;
  const count = Math.ceil((max - first) / step - 0.25);
  if (!Number.isFinite(first) || !Number.isFinite(count) || count > 512) throw new RangeError('Increase the tick step: an axis can show at most 512 ticks.');
  const out = [];
  for (let i = 0; i < count; i++) {
    const v = first + i * step;
    if (!Number.isFinite(v) || (i && v <= first + (i - 1) * step)) throw new RangeError('Increase the tick step so each tick advances on the axis.');
    if (Math.abs(v - skip) > step * 1e-6) {
      const rounded = Number(v.toFixed(6));
      out.push(Math.abs(rounded - v) <= step * 1e-6 ? rounded : v);
    }
  }
  return out;
}
