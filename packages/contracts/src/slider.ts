/** A slider question (`slider`): players pick a number in a range, points fall with the distance. */

/** Share of the range at which an answer keeps 1/e of the points. */
export const SLIDER_SCALE = 0.1;

export interface SliderRange {
  min: number;
  max: number;
  step: number;
}

/** Share of the points an answer earns: `exp(-|answer - target| / (0.1 * (max - min)))`. */
export function sliderShare(answer: number, target: number, range: SliderRange): number {
  const width = range.max - range.min;
  if (!(width > 0)) return answer === target ? 1 : 0;
  return Math.exp(-Math.abs(answer - target) / (SLIDER_SCALE * width));
}
