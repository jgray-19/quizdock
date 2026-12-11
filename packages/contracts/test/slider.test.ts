import { describe, expect, it } from 'vitest';
import { questionIssues } from '../src/question-content';
import { sliderShare } from '../src/slider';

const RANGE = { min: 0, max: 1000, step: 1 };

describe('sliderShare', () => {
  it('gives everything on the target', () => {
    expect(sliderShare(420, 420, RANGE)).toBe(1);
  });
  it('keeps 1/e at a tenth of the range, either side', () => {
    expect(sliderShare(520, 420, RANGE)).toBeCloseTo(Math.exp(-1), 12);
    expect(sliderShare(320, 420, RANGE)).toBeCloseTo(Math.exp(-1), 12);
    expect(sliderShare(670, 420, RANGE)).toBeCloseTo(Math.exp(-2.5), 12);
  });
  it('scales with the range, not the units', () => {
    expect(sliderShare(5.2, 4.2, { min: 0, max: 10, step: 0.1 })).toBeCloseTo(Math.exp(-1), 12);
  });
});

describe('slider question completeness', () => {
  const q = (over: Record<string, unknown>) =>
    questionIssues({
      prompt: 'Q',
      type: 'slider',
      sliderMin: 0,
      sliderMax: 100,
      sliderStep: 1,
      numericValue: 42,
      ...over,
    } as never).map((i) => i.code);
  it('is complete with a range and a target inside it', () => {
    expect(q({})).toEqual([]);
    expect(q({ numericValue: 100 })).toEqual([]);
  });
  it('needs a range with min below max', () => {
    expect(q({ sliderMax: 0 })).toEqual(['question.slider.range']);
    expect(q({ sliderStep: null })).toEqual(['question.slider.range']);
  });
  it('needs a target inside the range', () => {
    expect(q({ numericValue: null })).toEqual(['question.slider.target']);
    expect(q({ numericValue: 101 })).toEqual(['question.slider.target']);
  });
});
