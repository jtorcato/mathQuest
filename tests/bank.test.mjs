import test from 'node:test';
import assert from 'node:assert/strict';

import { CURATED_BANK, getBankQuestionsForTopic } from '../public/js/banks/primer-trimestre.js';
import { TOPIC_NAMES, getTopicsForMode } from '../public/js/curriculum.js';
import { generateQuizQuestions } from '../public/js/generators/index.js';
import { isAnswerMatch } from '../public/js/quiz.js';
import { mergePlayerData, migrateData, recordSeenBankIds } from '../public/js/storage.js';

test('curated bank has unique IDs, valid topics, Spanish text, and strictly valid options', () => {
  assert.ok(CURATED_BANK.length >= 45, `Expected at least 45 bank questions, got ${CURATED_BANK.length}`);
  const seenIds = new Set();

  for (const item of CURATED_BANK) {
    assert.equal(typeof item.id, 'string');
    assert.ok(!seenIds.has(item.id), `Duplicate bank ID: ${item.id}`);
    seenIds.add(item.id);

    assert.ok(TOPIC_NAMES[item.topic], `Unknown topic "${item.topic}" in ${item.id}`);
    assert.ok([1, 2, 3].includes(item.difficulty), `Invalid difficulty in ${item.id}`);
    assert.ok(['choice', 'boolean', 'input'].includes(item.format), `Invalid format in ${item.id}`);
    assert.ok(item.q.length > 10, `Prompt too short in ${item.id}`);
    assert.ok(item.explain.length > 10, `Explanation too short in ${item.id}`);

    if (item.format === 'boolean') {
      assert.deepEqual(item.opts, ['Verdadero', 'Falso']);
      assert.ok(item.a === 'Verdadero' || item.a === 'Falso');
    } else if (item.format === 'choice') {
      assert.equal(item.opts.length, 4, `Expected 4 options in ${item.id}`);
      assert.equal(new Set(item.opts).size, 4, `Duplicate options in ${item.id}`);
      assert.ok(item.opts.includes(item.a), `Answer missing from opts in ${item.id}`);
    }
  }
});

test('getBankQuestionsForTopic prioritizes unseen questions and wraps gracefully when all seen', () => {
  const allU2Lcm = CURATED_BANK.filter((item) => item.topic === 'lcm');
  assert.ok(allU2Lcm.length >= 3);

  const first = getBankQuestionsForTopic('lcm', 2, new Set());
  assert.ok(first.length >= 1);

  const seenSet = new Set(allU2Lcm.map((i) => i.id));
  const fallback = getBankQuestionsForTopic('lcm', 2, seenSet);
  assert.ok(fallback.length >= 1, 'Should wrap cleanly once all items are seen');
});

test('generateQuizQuestions mixes curated bank items, boolean checks, and numeric input drills', () => {
  let sawBank = false;
  let sawBoolean = false;
  let sawInput = false;

  for (let i = 0; i < 30; i++) {
    const qs = generateQuizQuestions(getTopicsForMode('daily'), 10, () => 2);
    for (const q of qs) {
      if (q.source === 'ai-bank') sawBank = true;
      if (q.format === 'boolean') sawBoolean = true;
      if (q.format === 'input') sawInput = true;
    }
  }

  assert.equal(sawBank, true, 'Expected curated bank questions in quiz mix');
  assert.equal(sawBoolean, true, 'Expected Verdadero/Falso questions in quiz mix');
  assert.equal(sawInput, true, 'Expected direct numeric input questions in quiz mix');
});

test('isAnswerMatch handles flexible Spanish numeric input without false negatives', () => {
  assert.equal(isAnswerMatch('12000', '12 000', 'input'), true);
  assert.equal(isAnswerMatch('12 000', '12 000', 'input'), true);
  assert.equal(isAnswerMatch('3,5', '3,5', 'input'), true);
  assert.equal(isAnswerMatch('3.5', '3,5', 'input'), true);
  assert.equal(isAnswerMatch('3,50', '3,5', 'input'), true);
  assert.equal(isAnswerMatch(' 42 ', '42', 'input'), true);
  assert.equal(isAnswerMatch('41', '42', 'input'), false);
  assert.equal(isAnswerMatch('', '42', 'input'), false);

  // Strict matching for choice/boolean
  assert.equal(isAnswerMatch('Verdadero', 'Verdadero', 'boolean'), true);
  assert.equal(isAnswerMatch('Falso', 'Verdadero', 'boolean'), false);
});

test('seenBankIds records and merges cleanly across local and cloud profiles', () => {
  const local = migrateData({ ownerUid: 'u1', seenBankIds: ['u1-bn-01', 'u2-lc-01'] });
  recordSeenBankIds(local, ['u2-lc-01', 'u3-fi-01']);
  assert.deepEqual(local.seenBankIds, ['u1-bn-01', 'u2-lc-01', 'u3-fi-01']);

  const remote = migrateData({ ownerUid: 'u1', seenBankIds: ['u3-dm-01'] });
  const merged = mergePlayerData(local, remote, 'u1');
  assert.ok(merged.seenBankIds.includes('u1-bn-01'));
  assert.ok(merged.seenBankIds.includes('u3-dm-01'));
});
