import test from 'node:test';
import assert from 'node:assert/strict';

import {
  computeTopicDifficulties,
  getWeakTopics,
  getUnresolvedMistakes,
  formatDurationEs,
  formatModeNameEs,
} from '../public/js/analytics.js';
import { createDefaultData, markLocalMistakesResolved } from '../public/js/storage.js';
import { createReviewQuizSession, submitAnswer, advanceSession } from '../public/js/quiz.js';

test('computeTopicDifficulties ranks weakest topics with unresolved mistakes and slow response times first', () => {
  const byTopic = {
    multiplication: { a: 20, c: 19, t: 60000 }, // 95%, 3s avg -> mastered
    fractionsAddSub: { a: 10, c: 5, t: 140000 }, // 50%, 14s avg -> needs-work
    lcm: { a: 10, c: 7, t: 80000 }, // 70%, 8s avg -> in-progress
  };
  const mistakes = [
    {
      id: 'm_1',
      topic: 'fractionsAddSub',
      prompt: '2/3 + 1/6 = ?',
      options: ['5/6', '3/9', '1/2', '4/6'],
      correctAnswer: '5/6',
      explain: 'm.c.m.(3, 6) = 6.',
      missCount: 2,
      resolved: false,
      lastMissedAt: '2026-12-19T12:00:00Z',
    },
    {
      id: 'm_old',
      topic: 'multiplication',
      prompt: '7 × 8 = ?',
      options: ['56', '54', '58', '48'],
      correctAnswer: '56',
      explain: '7 × 8 = 56.',
      missCount: 1,
      resolved: true,
      lastMissedAt: '2026-12-10T12:00:00Z',
    },
  ];

  const ranked = computeTopicDifficulties(byTopic, [], mistakes);
  assert.equal(ranked[0].topic, 'fractionsAddSub');
  assert.equal(ranked[0].level, 'needs-work');
  assert.equal(ranked[0].unresolvedMistakes, 2);
  assert.equal(ranked[0].avgTimeSec, 14);

  assert.equal(ranked[1].topic, 'lcm');
  assert.equal(ranked[1].level, 'in-progress');

  assert.equal(ranked[2].topic, 'multiplication');
  assert.equal(ranked[2].level, 'mastered');
  assert.equal(ranked[2].unresolvedMistakes, 0);

  const weak = getWeakTopics(ranked, 2);
  assert.deepEqual(weak, ['fractionsAddSub', 'lcm']);
  assert.equal(getUnresolvedMistakes(mistakes).length, 1);
});

test('createReviewQuizSession mixes unresolved mistakes with weak topics and marks solved mistakes resolved', () => {
  const data = createDefaultData();
  data.byTopic = {
    fractionsAddSub: { a: 10, c: 4, t: 90000 },
    divisibility: { a: 10, c: 6, t: 70000 },
  };
  data.mistakes = [
    {
      id: 'm_frac1',
      topic: 'fractionsAddSub',
      unitId: 'u3',
      difficulty: 2,
      prompt: '1/2 + 1/4 = ?',
      options: ['3/4', '2/6', '1/4', '2/4'],
      correctAnswer: '3/4',
      explain: '1/2 + 1/4 = 2/4 + 1/4 = 3/4.',
      missCount: 2,
      resolved: false,
      lastMissedAt: '2026-12-19T10:00:00Z',
    },
    {
      id: 'm_div1',
      topic: 'divisibility',
      unitId: 'u2',
      difficulty: 2,
      prompt: '¿Cuál de estos números es divisible por 3?',
      options: ['123', '124', '125', '127'],
      correctAnswer: '123',
      explain: '1 + 2 + 3 = 6, múltiplo de 3.',
      missCount: 1,
      resolved: false,
      lastMissedAt: '2026-12-19T11:00:00Z',
    },
  ];

  const session = createReviewQuizSession(data, 10);
  assert.equal(session.modeId, 'review');
  assert.equal(session.questions.length, 10);

  const reviewItems = session.questions.filter((q) => q.source === 'mistake-review');
  assert.equal(reviewItems.length, 2);

  // Answer every question correctly
  for (let i = 0; i < 10; i++) {
    const q = session.questions[session.index];
    submitAnswer(session, q.a, data);
    advanceSession(session);
  }

  assert.equal(session.resolvedMistakeIds.length, 2);
  markLocalMistakesResolved(data, session.resolvedMistakeIds);
  assert.equal(getUnresolvedMistakes(data.mistakes).length, 0);
});

test('Spanish duration and mode formatting helpers work cleanly', () => {
  assert.equal(formatDurationEs(42), '42 s');
  assert.equal(formatDurationEs(60), '1 min');
  assert.equal(formatDurationEs(135), '2 min 15 s');
  assert.equal(formatModeNameEs('daily'), '🚀 Despegue diario');
  assert.equal(formatModeNameEs('review'), '🔁 Repaso de fallos');
  assert.match(formatModeNameEs('u3'), /A una décima del oro/);
});
