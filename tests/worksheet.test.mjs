import test from 'node:test';
import assert from 'node:assert/strict';

import {
  FICHA_REPASO_BLOCKS,
  WORKSHEET_COMPLETION_BONUS_XP,
  getWorksheetBlockById,
  getNextRecommendedBlock,
  getWorksheetStats,
} from '../public/js/banks/ficha-repaso.js';
import { TOPIC_NAMES } from '../public/js/curriculum.js';
import { gcd, gcdMany, lcmMany, simplifyFraction } from '../public/js/generators/utils.js';
import { createDefaultData, mergePlayerData, migrateData } from '../public/js/storage.js';
import { applyQuizCompletionRewards } from '../public/js/gamification.js';
import { createWorksheetQuizSession, submitAnswer, advanceSession, getQuizSummary } from '../public/js/quiz.js';
import { formatModeNameEs } from '../public/js/analytics.js';

function parseIntEs(s) {
  return Number(String(s).replace(/\s+/g, ''));
}

function parseDecEs(s) {
  return Number(String(s).replace(/\s+/g, '').replace(',', '.'));
}

function parseFrac(s) {
  if (s.includes('/')) {
    const [n, d] = s.split('/').map(Number);
    return { n, d };
  }
  return { n: Number(s), d: 1 };
}

test('ficha de repaso has 15 ordered daily blocks, 75 exercises, Spanish theory, and step-by-step resolutions', () => {
  assert.equal(FICHA_REPASO_BLOCKS.length, 15);
  let totalQuestions = 0;

  FICHA_REPASO_BLOCKS.forEach((block, idx) => {
    assert.equal(block.day, idx + 1);
    assert.equal(block.number, idx + 1);
    assert.ok(TOPIC_NAMES[block.topic], `Unknown topic ${block.topic} in ${block.id}`);
    assert.ok(block.theory.heading.length > 5);
    assert.ok(block.theory.summary.length > 15);
    assert.ok(Array.isArray(block.theory.steps) && block.theory.steps.length >= 2);
    assert.ok(block.theory.example.length > 10);
    assert.equal(block.questions.length, 5);

    for (const q of block.questions) {
      totalQuestions += 1;
      assert.equal(q.opts.length, 4, `Expected 4 options in ${block.id}: ${q.q}`);
      assert.equal(new Set(q.opts).size, 4, `Duplicate options in ${block.id}: ${q.q}`);
      assert.ok(q.opts.includes(q.a), `Answer "${q.a}" missing in ${block.id}: ${q.q}`);
      assert.ok(q.explain.length > 5);
      assert.ok(Array.isArray(q.steps) && q.steps.length >= 2, `Missing steps in ${block.id}: ${q.q}`);
    }
  });

  assert.equal(totalQuestions, 75);
});

test('all 75 worksheet exercises are mathematically verified against independent computation', () => {
  // Block 1: Restas llevando
  for (const q of getWorksheetBlockById('ficha-01').questions) {
    const m = q.q.match(/^([\d ]+) − ([\d ]+) = \?$/);
    assert.equal(parseIntEs(q.a), parseIntEs(m[1]) - parseIntEs(m[2]));
  }

  // Block 2: Multiplicaciones
  for (const q of getWorksheetBlockById('ficha-02').questions) {
    const m = q.q.match(/^([\d ]+) × ([\d ]+) = \?$/);
    assert.equal(parseIntEs(q.a), parseIntEs(m[1]) * parseIntEs(m[2]));
  }

  // Block 3: Divisiones (cociente y resto)
  for (const q of getWorksheetBlockById('ficha-03').questions) {
    const m = q.q.match(/([\d ]+) : ([\d ]+)\.$/);
    const dividend = parseIntEs(m[1]);
    const divisor = parseIntEs(m[2]);
    const ansMatch = q.a.match(/Cociente: ([\d ]+) · Resto: ([\d ]+)$/);
    const quotient = parseIntEs(ansMatch[1]);
    const remainder = parseIntEs(ansMatch[2]);
    assert.equal(quotient, Math.floor(dividend / divisor));
    assert.equal(remainder, dividend % divisor);
    assert.equal(divisor * quotient + remainder, dividend);
  }

  // Block 4: Operaciones combinadas
  for (const q of getWorksheetBlockById('ficha-04').questions) {
    const expr = q.q.replace(' = ?', '').replace(/×/g, '*').replace(/:/g, '/').replace(/−/g, '-');
    const expected = Function(`"use strict"; return (${expr});`)();
    assert.equal(parseIntEs(q.a), expected);
  }

  // Block 5: MCM
  for (const q of getWorksheetBlockById('ficha-05').questions) {
    const nums = [...q.q.matchAll(/\d+/g)].map((m) => Number(m[0]));
    assert.equal(parseIntEs(q.a), lcmMany(nums));
  }

  // Block 6: MCD
  for (const q of getWorksheetBlockById('ficha-06').questions) {
    const nums = [...q.q.matchAll(/\d+/g)].map((m) => Number(m[0]));
    assert.equal(parseIntEs(q.a), gcdMany(nums));
  }

  // Block 7: Fracciones equivalentes
  for (const q of getWorksheetBlockById('ficha-07').questions) {
    const filled = q.q.replace('Completa el hueco: ', '').replace('___', q.a);
    const [left, right] = filled.split(' = ').map(parseFrac);
    assert.equal(left.n * right.d, right.n * left.d, `Non-equivalent: ${filled}`);
  }

  // Blocks 8, 9, 10, 11: Sumas y restas de fracciones (irreducibles)
  for (const blockId of ['ficha-08', 'ficha-09', 'ficha-10', 'ficha-11']) {
    for (const q of getWorksheetBlockById(blockId).questions) {
      const m = q.q.match(/^(\d+)\/(\d+) ([+−]) (\d+)\/(\d+)/);
      const [a, d1, b, d2] = [Number(m[1]), Number(m[2]), Number(m[4]), Number(m[5])];
      const rawN = m[3] === '+' ? a * d2 + b * d1 : a * d2 - b * d1;
      const expected = simplifyFraction(rawN, d1 * d2);
      const ans = parseFrac(q.a);
      assert.equal(ans.n, expected.n);
      assert.equal(ans.d, expected.d);
      assert.equal(gcd(ans.n, ans.d), 1);
    }
  }

  // Blocks 12 & 13: Multiplicación y división de fracciones (irreducibles)
  for (const blockId of ['ficha-12', 'ficha-13']) {
    for (const q of getWorksheetBlockById(blockId).questions) {
      const m = q.q.match(/^(\d+)\/(\d+) ([×:]) (\d+)\/(\d+)/);
      const [a, b, c, d] = [Number(m[1]), Number(m[2]), Number(m[4]), Number(m[5])];
      const expected = m[3] === '×' ? simplifyFraction(a * c, b * d) : simplifyFraction(a * d, b * c);
      const ans = parseFrac(q.a);
      assert.equal(ans.n, expected.n);
      assert.equal(ans.d, expected.d);
      assert.equal(gcd(ans.n, ans.d), 1);
    }
  }

  // Blocks 14 & 15: Multiplicación y división por unidad seguida de ceros
  for (const blockId of ['ficha-14', 'ficha-15']) {
    for (const q of getWorksheetBlockById(blockId).questions) {
      const m = q.q.match(/^([\d ,]+) ([×:]) ([\d ]+) = \?$/);
      const x = parseDecEs(m[1]);
      const p = parseIntEs(m[3]);
      const expected = m[2] === '×' ? x * p : x / p;
      assert.ok(Math.abs(parseDecEs(q.a) - expected) < 1e-9, `Mismatch on ${q.q}: got ${q.a}, expected ${expected}`);
    }
  }
});

test('worksheet session advances daily progression, awards one-time completion bonus, and merges across devices', () => {
  const data = createDefaultData();
  assert.equal(getNextRecommendedBlock(data.worksheetProgress).id, 'ficha-01');
  assert.equal(getWorksheetStats(data.worksheetProgress).completedCount, 0);

  const block1 = getWorksheetBlockById('ficha-01');
  const session = createWorksheetQuizSession(block1, data);
  assert.equal(session.questions.length, 5);
  assert.ok(session.theory.heading.length > 0);

  for (let i = 0; i < 5; i++) {
    const q = session.questions[session.index];
    const outcome = submitAnswer(session, q.a, data);
    assert.equal(outcome.isCorrect, true);
    assert.ok(outcome.steps.length >= 2);
    advanceSession(session);
  }

  const rewards1 = applyQuizCompletionRewards(data, session, new Date(2026, 11, 22, 10, 0));
  assert.equal(rewards1.worksheetBonusAwarded, WORKSHEET_COMPLETION_BONUS_XP);
  assert.equal(data.xp, 50 + WORKSHEET_COMPLETION_BONUS_XP);
  assert.equal(getWorksheetStats(data.worksheetProgress).completedCount, 1);
  assert.equal(getNextRecommendedBlock(data.worksheetProgress).id, 'ficha-02');

  const summary = getQuizSummary(session, rewards1);
  assert.equal(summary.isWorksheet, true);
  assert.equal(summary.worksheetDay, 1);
  assert.equal(formatModeNameEs('ficha-01'), '📋 Día 1 · 1. Restas llevando');

  // Replaying block 1 does not double-award first-time bonus
  const session2 = createWorksheetQuizSession(block1, data);
  for (let i = 0; i < 5; i++) {
    submitAnswer(session2, session2.questions[session2.index].a, data);
    advanceSession(session2);
  }
  const rewards2 = applyQuizCompletionRewards(data, session2, new Date(2026, 11, 22, 11, 0));
  assert.equal(rewards2.worksheetBonusAwarded, 0);
  assert.equal(data.worksheetProgress['ficha-01'].attempts, 2);

  // Merge preserves worksheetProgress across devices
  const remote = migrateData({
    ownerUid: 'u1',
    worksheetProgress: {
      'ficha-02': { completedAt: '2026-12-23T10:00:00Z', bestCorrect: 4, total: 5, attempts: 1 },
    },
  });
  data.ownerUid = 'u1';
  const merged = mergePlayerData(data, remote, 'u1');
  assert.equal(getWorksheetStats(merged.worksheetProgress).completedCount, 2);
  assert.equal(getNextRecommendedBlock(merged.worksheetProgress).id, 'ficha-03');
});
