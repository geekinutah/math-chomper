export const DESIGN_W = 960;
export const DESIGN_H = 600;

/** Whole steps at or above 1×; a fractional fit below it. */
export function computeScale(availW: number, availH: number): number {
  const fit = Math.min(availW / DESIGN_W, availH / DESIGN_H);
  if (!Number.isFinite(fit) || fit <= 0) return 1;
  if (fit >= 1) return Math.floor(fit);
  return fit;
}
