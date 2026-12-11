import { describe, expect, it } from 'vitest';
import type { QuizDetailDtoQuestionsItem } from '../api/generated/model';
import { savedQuestionIssues } from './question-issues';

const saved = (over: Partial<QuizDetailDtoQuestionsItem>) =>
  ({
    type: 'slider',
    prompt: 'How long is the LHC, in km?',
    media: { visual: null, audio: null },
    multiSelect: false,
    numericValue: '26.7',
    numericTolerance: null,
    mapLat: null,
    mapLon: null,
    sliderMin: 0,
    sliderMax: 100,
    sliderStep: 0.1,
    options: [],
    acceptedAnswers: [],
    ...over,
  }) as QuizDetailDtoQuestionsItem;

describe('savedQuestionIssues', () => {
  it('a saved slider with its range and target is complete', () => {
    expect(savedQuestionIssues(saved({}))).toEqual([]);
  });
  it('a saved slider without a range is not', () => {
    expect(savedQuestionIssues(saved({ sliderMax: null })).map((i) => i.code)).toEqual([
      'question.slider.range',
    ]);
  });
});
