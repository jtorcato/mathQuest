import test from 'node:test';
import assert from 'node:assert/strict';

import { getTopicsForMode } from '../public/js/curriculum.js';
import { createDefaultData } from '../public/js/storage.js';
import { applyQuizCompletionRewards, DAILY_BONUS_XP } from '../public/js/gamification.js';
import {
  createQuizSession,
  getCurrentQuestion,
  submitAnswer,
  advanceSession,
  getQuizSummary,
} from '../public/js/quiz.js';

test('quiz session updates player data immediately, locks against double submit, and summarizes cleanly', () => {
  const data = createDefaultData();
  const session = createQuizSession('u2', getTopicsForMode('u2'), data, 10);

  assert.equal(session.questions.length, 10);
  // New player in adaptive mode starts at difficulty 1
  for (const q of session.questions) {
    assert.equal(q.difficulty, 1);
  }

  for (let i = 0; i < 10; i++) {
    const q = getCurrentQuestion(session);
    assert.ok(q);

    const chosen = i < 8 ? q.a : q.opts.find((opt) => opt !== q.a);
    const outcome = submitAnswer(session, chosen, data);
    assert.ok(outcome);
    assert.equal(outcome.isCorrect, i < 8);

    // Double submit on same question is ignored
    assert.equal(submitAnswer(session, q.a, data), null);

    const step = advanceSession(session);
    assert.equal(step.done, i === 9);
  }

  assert.equal(data.answered, 10);
  assert.equal(data.correct, 8);
  assert.equal(data.xp, 80);

  const rewards = applyQuizCompletionRewards(data, session, new Date(2026, 11, 16, 12, 0));
  const summary = getQuizSummary(session, rewards);
  assert.equal(summary.total, 10);
  assert.equal(summary.correct, 8);
  assert.equal(summary.xp, 80);
  assert.equal(summary.pct, 80);
  assert.equal(summary.emoji, '🏆');
  assert.equal(summary.headline, '¡Misión conquistada!');
});

test('daily perfect 10/10 session awards daily bonus, level up, and perfect badge', () => {
  const data = createDefaultData();
  const session = createQuizSession('daily', getTopicsForMode('daily'), data, 10);

  for (let i = 0; i < 10; i++) {
    const q = getCurrentQuestion(session);
    submitAnswer(session, q.a, data);
    advanceSession(session);
  }

  const rewards = applyQuizCompletionRewards(data, session, new Date(2026, 11, 16, 12, 0));
  const summary = getQuizSummary(session, rewards);
  assert.equal(summary.emoji, '👑');
  assert.equal(summary.headline, '¡Ronda perfecta!');
  assert.equal(summary.bonusXP, DAILY_BONUS_XP);
  assert.equal(summary.xp, 100 + DAILY_BONUS_XP);
  assert.equal(summary.leveledUp, true);
  assert.equal(summary.newLevel, 2);
  assert.ok(summary.newBadges.some((b) => b.id === 'perfect-round'));
});
