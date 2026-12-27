// src/lib/snap.ts
/** Where a release at `position` moving at `velocity` (px/s) would coast to. */
export const project = (position: number, velocity: number, coast = 0.18) => position + velocity * coast;

/** Index of the stop nearest to `value`, given stops spaced `step` apart starting at 0 and going negative. */
export const nearestStop = (value: number, step: number, count: number) =>
  Math.max(0, Math.min(count - 1, Math.round(-value / step)));

/** Past the ends, the content resists: it moves a third as far as the pointer. */
export function rubberBand(value: number, min: number, max: number, give = 0.35) {
  if (value > max) return max + (value - max) * give;
  if (value < min) return min + (value - min) * give;
  return value;
}
