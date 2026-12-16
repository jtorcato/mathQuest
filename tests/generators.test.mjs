import test from 'node:test';
import assert from 'node:assert/strict';

import { SUBJECTS, getActiveTopics, getTopicsForMode } from '../public/js/curriculum.js';
import { gcd, lcm, isPrime } from '../public/js/generators/utils.js';
import { generateQuestion, generateQuizQuestions } from '../public/js/generators/index.js';

const LEVELS = [1, 2, 3];
const ITERATIONS_PER_LEVEL = 250;
const POSITIVE_INT_RE = /^[1-9]\d*$/;

function assertValidMultipleChoice(q) {
  assert.equal(typeof q.q, 'string');
  assert.ok(q.q.length > 0, 'Question text must not be empty');
  assert.equal(typeof q.explain, 'string');
  assert.ok(q.explain.length > 0, 'Explanation must not be empty');
  assert.equal(typeof q.a, 'string');
  assert.equal(q.opts.length, 4, `Expected 4 options, got ${q.opts.length}`);
  assert.equal(new Set(q.opts).size, 4, `Duplicate options in: ${q.opts.join(', ')}`);
  assert.ok(q.opts.includes(q.a), `Correct answer ${q.a} missing from options ${q.opts}`);

  for (const opt of q.opts) {
    assert.match(opt, POSITIVE_INT_RE, `Option "${opt}" must be a positive integer`);
  }
}

test('curriculum preserves all 9 Edelvives units plus basics', () => {
  assert.equal(SUBJECTS.length, 10);
  const unitIds = SUBJECTS.filter((s) => s.id.startsWith('u')).map((s) => s.id);
  assert.deepEqual(unitIds, ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9']);
  assert.equal(SUBJECTS.find((s) => s.id === 'u2').available, true);
  assert.equal(SUBJECTS.find((s) => s.id === 'basics').available, true);
  for (const id of ['u1', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9']) {
    assert.equal(SUBJECTS.find((s) => s.id === id).available, false);
  }
});

test('multiplication generator produces exact products across all 3 difficulty levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('multiplication', level);
      assertValidMultipleChoice(q);
      assert.equal(q.difficulty, level);
      const match = q.q.match(/^(\d+) × (\d+) = \?$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const expected = Number(match[1]) * Number(match[2]);
      assert.equal(Number(q.a), expected);
    }
  }
});

test('division generator produces exact integer quotients across all 3 difficulty levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('division', level);
      assertValidMultipleChoice(q);
      assert.equal(q.difficulty, level);
      const match = q.q.match(/^(\d+) ÷ (\d+) = \?$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const dividend = Number(match[1]);
      const divisor = Number(match[2]);
      assert.equal(dividend % divisor, 0);
      assert.equal(Number(q.a), dividend / divisor);
    }
  }
});

test('multiples generator has exactly one multiple of x across all 3 difficulty levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('multiples', level);
      assertValidMultipleChoice(q);
      const match = q.q.match(/múltiplo de (\d+)\?$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const x = Number(match[1]);
      const ans = Number(q.a);
      assert.equal(ans % x, 0, `${ans} must be a multiple of ${x}`);

      for (const opt of q.opts) {
        const val = Number(opt);
        if (val !== ans) {
          assert.notEqual(val % x, 0, `Distractor ${val} is also a multiple of ${x}!`);
        }
      }
    }
  }
});

test('divisors generator has exactly one proper divisor and plausible distractors < x across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('divisors', level);
      assertValidMultipleChoice(q);
      const match = q.q.match(/divisor de (\d+)\?$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const x = Number(match[1]);
      const ans = Number(q.a);

      assert.ok(ans > 1 && ans < x, `Answer ${ans} should be a proper divisor of ${x}`);
      assert.equal(x % ans, 0, `${ans} must divide ${x}`);

      for (const opt of q.opts) {
        const val = Number(opt);
        assert.ok(val >= 2 && val < x, `Option ${val} must be in [2, ${x - 1}]`);
        if (val !== ans) {
          assert.notEqual(x % val, 0, `Distractor ${val} also divides ${x}!`);
        }
      }
    }
  }
});

test('divisibility generator validates exact divisibility for every option across all 3 levels', () => {
  let styleACount = 0;
  let styleBCount = 0;

  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('divisibility', level);
      assertValidMultipleChoice(q);

      const matchA = q.q.match(/^¿Cuál de estos números es divisible por (\d+)\?$/);
      const matchB = q.q.match(/^¿Por cuál de estos números es divisible (\d+)\?$/);
      assert.ok(matchA || matchB, `Unexpected prompt: ${q.q}`);

      if (matchA) {
        styleACount++;
        const d = Number(matchA[1]);
        const ans = Number(q.a);
        assert.equal(ans % d, 0, `${ans} must be divisible by ${d}`);
        for (const opt of q.opts) {
          const val = Number(opt);
          if (val !== ans) {
            assert.notEqual(val % d, 0, `Distractor ${val} is also divisible by ${d}`);
          }
        }
      } else {
        styleBCount++;
        const x = Number(matchB[1]);
        const ans = Number(q.a);
        assert.equal(x % ans, 0, `${x} must be divisible by ${ans}`);
        for (const opt of q.opts) {
          const val = Number(opt);
          if (val !== ans) {
            assert.notEqual(x % val, 0, `Distractor ${val} also divides ${x}`);
          }
        }
      }
    }
  }

  assert.ok(styleACount > 0 && styleBCount > 0, 'Both divisibility question styles should appear');
});

test('primes generator has exactly one prime or one composite across all 3 levels', () => {
  let primePromptCount = 0;
  let compPromptCount = 0;

  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('primes', level);
      assertValidMultipleChoice(q);
      const ans = Number(q.a);

      if (q.q === '¿Cuál de estos números es primo?') {
        primePromptCount++;
        assert.equal(isPrime(ans), true, `${ans} must be prime`);
        for (const opt of q.opts) {
          const val = Number(opt);
          if (val !== ans) {
            assert.equal(isPrime(val), false, `Distractor ${val} is also prime`);
          }
        }
      } else if (q.q === '¿Cuál de estos números es compuesto?') {
        compPromptCount++;
        assert.equal(isPrime(ans), false, `${ans} must be composite`);
        assert.ok(ans > 1);
        for (const opt of q.opts) {
          const val = Number(opt);
          if (val !== ans) {
            assert.equal(isPrime(val), true, `Distractor ${val} is also composite`);
          }
        }
      } else {
        assert.fail(`Unexpected primes prompt: ${q.q}`);
      }
    }
  }

  assert.ok(primePromptCount > 0 && compPromptCount > 0);
});

test('lcm generator always uses distinct inputs and computes exact m.c.m. across all 3 levels', () => {
  const maxByLevel = { 1: 40, 2: 120, 3: 180 };
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('lcm', level);
      assertValidMultipleChoice(q);
      const match = q.q.match(/m\.c\.m\. de (\d+) y (\d+)\.$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const a = Number(match[1]);
      const b = Number(match[2]);
      assert.notEqual(a, b, 'm.c.m. inputs must be distinct');
      assert.equal(Number(q.a), lcm(a, b));
      assert.ok(Number(q.a) <= maxByLevel[level]);
    }
  }
});

test('gcd generator always uses distinct inputs and computes exact m.c.d. across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('gcd', level);
      assertValidMultipleChoice(q);
      const match = q.q.match(/m\.c\.d\. de (\d+) y (\d+)\.$/);
      assert.ok(match, `Unexpected prompt: ${q.q}`);
      const a = Number(match[1]);
      const b = Number(match[2]);
      assert.notEqual(a, b, 'm.c.d. inputs must be distinct');
      assert.equal(Number(q.a), gcd(a, b));
      assert.ok(Number(q.a) >= 2);
    }
  }
});

test('generateQuizQuestions avoids duplicate prompts within a 10-question round across levels', () => {
  const modes = ['daily', 'basics', 'u2'];
  for (const level of LEVELS) {
    for (const mode of modes) {
      const topics = getTopicsForMode(mode);
      for (let run = 0; run < 20; run++) {
        const questions = generateQuizQuestions(topics, 10, () => level);
        assert.equal(questions.length, 10);
        const prompts = new Set(questions.map((q) => q.q));
        assert.equal(prompts.size, 10, `Duplicate prompt detected in mode "${mode}" level ${level}`);
        for (const q of questions) {
          assert.ok(topics.includes(q.topic));
          assert.equal(q.difficulty, level);
          assertValidMultipleChoice(q);
        }
      }
    }
  }

  assert.equal(getActiveTopics().length, 8);
});
