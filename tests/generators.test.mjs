import test from 'node:test';
import assert from 'node:assert/strict';

import { SUBJECTS, getActiveTopics, getTopicsForMode } from '../public/js/curriculum.js';
import { gcd, gcdMany, lcm, lcmMany, isPrime, simplifyFraction } from '../public/js/generators/utils.js';
import { generateQuestion, generateQuizQuestions } from '../public/js/generators/index.js';

const LEVELS = [1, 2, 3];
const ITERATIONS_PER_LEVEL = 200;
const POSITIVE_INT_RE = /^[1-9]\d*$/;
const SUP_MAP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };

function parseIntEs(str) {
  return Number(String(str).replace(/\s+/g, ''));
}

function parseDecEs(str) {
  assert.doesNotMatch(str, /\./, `Decimal string "${str}" must use Spanish comma, not dot`);
  return Number(String(str).replace(/\s+/g, '').replace(',', '.'));
}

function parseFractionOrInt(str) {
  if (str.includes(' ')) {
    const [whole, frac] = str.split(' ');
    const [n, d] = frac.split('/').map(Number);
    return { n: Number(whole) * d + n, d };
  }
  if (str.includes('/')) {
    const [n, d] = str.split('/').map(Number);
    return { n, d };
  }
  return { n: Number(str), d: 1 };
}

function parseSup(str) {
  return Number(str.split('').map((c) => SUP_MAP[c] ?? c).join(''));
}

function assertBaseChoice(q) {
  assert.equal(typeof q.q, 'string');
  assert.ok(q.q.length > 0, 'Question text must not be empty');
  assert.equal(typeof q.explain, 'string');
  assert.ok(q.explain.length > 0, 'Explanation must not be empty');
  assert.equal(typeof q.a, 'string');
  assert.equal(q.opts.length, 4, `Expected 4 options, got ${q.opts.length}`);
  assert.equal(new Set(q.opts).size, 4, `Duplicate options in: ${q.opts.join(', ')}`);
  assert.ok(q.opts.includes(q.a), `Correct answer ${q.a} missing from options ${q.opts}`);
  for (const opt of q.opts) {
    assert.ok(!opt.includes('NaN') && !opt.includes('Infinity'), `Invalid option: ${opt}`);
  }
}

function assertPositiveIntChoice(q) {
  assertBaseChoice(q);
  for (const opt of q.opts) {
    assert.match(opt, POSITIVE_INT_RE, `Option "${opt}" must be a positive integer`);
  }
}

test('curriculum preserves all 9 Edelvives units with Primer Trimestre (U1–U3) active', () => {
  assert.equal(SUBJECTS.length, 10);
  const unitIds = SUBJECTS.filter((s) => s.id.startsWith('u')).map((s) => s.id);
  assert.deepEqual(unitIds, ['u1', 'u2', 'u3', 'u4', 'u5', 'u6', 'u7', 'u8', 'u9']);
  for (const id of ['basics', 'u1', 'u2', 'u3']) {
    assert.equal(SUBJECTS.find((s) => s.id === id).available, true);
  }
  for (const id of ['u4', 'u5', 'u6', 'u7', 'u8', 'u9']) {
    assert.equal(SUBJECTS.find((s) => s.id === id).available, false);
  }
  assert.equal(getActiveTopics().length, 20);
});

// ==================== BASICS ====================

test('basics: multiplication and division produce exact answers across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const m = generateQuestion('multiplication', level);
      assertPositiveIntChoice(m);
      const mm = m.q.match(/^(\d+) × (\d+) = \?$/);
      assert.equal(Number(m.a), Number(mm[1]) * Number(mm[2]));

      const d = generateQuestion('division', level);
      assertPositiveIntChoice(d);
      const dm = d.q.match(/^(\d+) ÷ (\d+) = \?$/);
      assert.equal(Number(dm[1]) % Number(dm[2]), 0);
      assert.equal(Number(d.a), Number(dm[1]) / Number(dm[2]));
    }
  }
});

// ==================== UNIT 1 ====================

test('u1: bigNumbers validates place value, rounding, and comparison across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('bigNumbers', level);
      assertBaseChoice(q);

      if (q.q.startsWith('¿Cuál de estos números es mayor?')) {
        const vals = q.opts.map(parseIntEs);
        assert.equal(parseIntEs(q.a), Math.max(...vals));
      } else if (q.q.startsWith('¿Qué valor tiene la cifra')) {
        const m = q.q.match(/cifra (\d) en ([\d ]+)\?$/);
        assert.ok(m);
        const digit = m[1];
        const raw = m[2].replace(/\s+/g, '');
        const idx = raw.indexOf(digit);
        assert.equal(raw.indexOf(digit, idx + 1), -1, 'Target digit must appear only once');
        const expected = Number(digit) * 10 ** (raw.length - 1 - idx);
        assert.equal(parseIntEs(q.a), expected);
      } else if (q.q.startsWith('Redondea')) {
        const m = q.q.match(/^Redondea ([\d ]+) a la (.+)\.$/);
        assert.ok(m);
        const n = parseIntEs(m[1]);
        const unitMap = {
          'unidad de millar': 1000,
          'centena de millar': 100000,
          'unidad de millón': 1000000,
          'decena de millón': 10000000,
        };
        const unit = unitMap[m[2]];
        assert.ok(unit);
        const expected = Math.floor((n + unit / 2) / unit) * unit;
        assert.equal(parseIntEs(q.a), expected);
      } else {
        assert.fail(`Unexpected bigNumbers prompt: ${q.q}`);
      }
    }
  }
});

test('u1: addSubProps validates subtraction proof, estimation, and fundamental property', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('addSubProps', level);
      assertBaseChoice(q);

      if (q.q.includes('sustraendo')) {
        const m = q.q.match(/sustraendo es ([\d ]+) y la diferencia es ([\d ]+)/);
        assert.equal(parseIntEs(q.a), parseIntEs(m[1]) + parseIntEs(m[2]));
      } else if (q.q.startsWith('Estima')) {
        const m = q.q.match(/^Estima ([\d ]+) ([+−]) ([\d ]+) redondeando a la (centena|decena)\.$/);
        assert.ok(m);
        const unit = m[4] === 'centena' ? 100 : 10;
        const ra = Math.floor((parseIntEs(m[1]) + unit / 2) / unit) * unit;
        const rb = Math.floor((parseIntEs(m[3]) + unit / 2) / unit) * unit;
        const expected = m[2] === '+' ? ra + rb : ra - rb;
        assert.equal(parseIntEs(q.a), expected);
      } else if (q.q.startsWith('Si ')) {
        const m = q.q.match(/^Si (\d+) − (\d+) = (\d+)/);
        assert.equal(parseIntEs(q.a), Number(m[3]));
      } else {
        assert.fail(`Unexpected addSubProps prompt: ${q.q}`);
      }
    }
  }
});

test('u1: mulDivProps validates division proof, distributive property, and property identification', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('mulDivProps', level);
      assertBaseChoice(q);

      if (q.q.startsWith('En una división')) {
        const m = q.q.match(/divisor = (\d+), cociente = (\d+) y resto = (\d+)/);
        assert.ok(Number(m[3]) < Number(m[1]));
        assert.equal(parseIntEs(q.a), Number(m[1]) * Number(m[2]) + Number(m[3]));
      } else if (q.q.startsWith('Aplica la propiedad distributiva')) {
        const m = q.q.match(/(\d+) × \((\d+) ([+−]) (\d+)\)/);
        const expected =
          m[3] === '+'
            ? Number(m[1]) * (Number(m[2]) + Number(m[4]))
            : Number(m[1]) * (Number(m[2]) - Number(m[4]));
        assert.equal(parseIntEs(q.a), expected);
      } else {
        assert.ok(['Conmutativa', 'Asociativa', 'Distributiva'].includes(q.a));
      }
    }
  }
});

test('u1: powers validates exact powers and powers of 10 across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('powers', level);
      assertBaseChoice(q);

      const m1 = q.q.match(/^Calcula (\d+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+) = \?$/);
      const m2 = q.q.match(/^¿A qué número equivale 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/);
      const m3 = q.q.match(/^¿Qué número representa (\d+) × 10([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\?$/);
      assert.ok(m1 || m2 || m3, `Unexpected powers prompt: ${q.q}`);

      if (m1) {
        assert.equal(parseIntEs(q.a), Number(m1[1]) ** parseSup(m1[2]));
      } else if (m2) {
        assert.equal(parseIntEs(q.a), 10 ** parseSup(m2[1]));
      } else {
        assert.equal(parseIntEs(q.a), Number(m3[1]) * 10 ** parseSup(m3[2]));
      }
    }
  }
});

test('u1: combinedOps strictly follows Edelvives operation hierarchy across all 3 levels', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('combinedOps', level);
      assertPositiveIntChoice(q);
      const expr = q.q
        .replace(' = ?', '')
        .replace(/×/g, '*')
        .replace(/:/g, '/')
        .replace(/−/g, '-')
        .replace(/(\d+)²/g, '($1 ** 2)');
      const expected = Function(`"use strict"; return (${expr});`)();
      assert.equal(Number.isInteger(expected), true);
      assert.equal(Number(q.a), expected);
    }
  }
});

// ==================== UNIT 2 ====================

test('u2: multiples, divisors, divisibility (incl. 6 & 12), primes, lcm (incl. 3 nums), gcd (incl. 3 nums)', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      // Multiples
      const mult = generateQuestion('multiples', level);
      assertPositiveIntChoice(mult);
      const xm = Number(mult.q.match(/múltiplo de (\d+)\?$/)[1]);
      assert.equal(Number(mult.a) % xm, 0);
      for (const opt of mult.opts) {
        if (opt !== mult.a) assert.notEqual(Number(opt) % xm, 0);
      }

      // Divisors
      const div = generateQuestion('divisors', level);
      assertPositiveIntChoice(div);
      const xd = Number(div.q.match(/divisor de (\d+)\?$/)[1]);
      assert.equal(xd % Number(div.a), 0);
      for (const opt of div.opts) {
        const v = Number(opt);
        assert.ok(v >= 2 && v < xd);
        if (opt !== div.a) assert.notEqual(xd % v, 0);
      }

      // Divisibility (3 styles: which number, which rule, and missing-digit puzzle)
      const dvs = generateQuestion('divisibility', level);
      assertBaseChoice(dvs);
      const mA = dvs.q.match(/^¿Cuál de estos números es divisible por (\d+)\?$/);
      const mB = dvs.q.match(/^¿Por cuál de estos números es divisible (\d+)\?$/);
      const mC = dvs.q.match(/para que (\d+)_ sea divisible por (\d+)\?$/);
      assert.ok(mA || mB || mC, `Unexpected divisibility prompt: ${dvs.q}`);
      if (mA) {
        assertPositiveIntChoice(dvs);
        const d = Number(mA[1]);
        assert.equal(Number(dvs.a) % d, 0);
        for (const opt of dvs.opts) {
          if (opt !== dvs.a) assert.notEqual(Number(opt) % d, 0);
        }
      } else if (mB) {
        assertPositiveIntChoice(dvs);
        const x = Number(mB[1]);
        assert.equal(x % Number(dvs.a), 0);
        for (const opt of dvs.opts) {
          if (opt !== dvs.a) assert.notEqual(x % Number(opt), 0);
        }
      } else {
        const prefix = Number(mC[1]);
        const d = Number(mC[2]);
        for (const opt of dvs.opts) {
          assert.match(opt, /^[0-9]$/);
          const candidate = prefix * 10 + Number(opt);
          if (opt === dvs.a) {
            assert.equal(candidate % d, 0);
          } else {
            assert.notEqual(candidate % d, 0);
          }
        }
      }

      // Primes
      const pr = generateQuestion('primes', level);
      assertPositiveIntChoice(pr);
      if (pr.q.includes('primo')) {
        assert.equal(isPrime(Number(pr.a)), true);
        for (const opt of pr.opts) {
          if (opt !== pr.a) assert.equal(isPrime(Number(opt)), false);
        }
      } else {
        assert.equal(isPrime(Number(pr.a)), false);
        for (const opt of pr.opts) {
          if (opt !== pr.a) assert.equal(isPrime(Number(opt)), true);
        }
      }

      // LCM (2 or 3 numbers)
      const l = generateQuestion('lcm', level);
      assertPositiveIntChoice(l);
      const lNums = [...l.q.matchAll(/\d+/g)].map((m) => Number(m[0]));
      assert.ok(lNums.length === 2 || lNums.length === 3);
      assert.equal(Number(l.a), lcmMany(lNums));

      // GCD (2 or 3 numbers)
      const g = generateQuestion('gcd', level);
      assertPositiveIntChoice(g);
      const gNums = [...g.q.matchAll(/\d+/g)].map((m) => Number(m[0]));
      assert.ok(gNums.length === 2 || gNums.length === 3);
      assert.equal(Number(g.a), gcdMany(gNums));
    }
  }
});

// ==================== UNIT 3 ====================

test('u3: fractionsIntro validates proper/improper, mixed numbers, and equivalent fractions', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('fractionsIntro', level);
      assertBaseChoice(q);

      if (q.q === '¿Qué fracción representa la parte coloreada?') {
        assert.ok(q.visual && (q.visual.type === 'fraction-bar' || q.visual.type === 'fraction-pie'));
        assert.equal(q.a, `${q.visual.num}/${q.visual.den}`);
        for (const opt of q.opts) {
          if (opt !== q.a) {
            const o = parseFractionOrInt(opt);
            assert.notEqual(o.n * q.visual.den, o.d * q.visual.num);
          }
        }
      } else if (q.q.startsWith('La fracción')) {
        const [, n, d] = q.q.match(/(\d+)\/(\d+)/).map(Number);
        const expected = n < d ? 'Propia (< 1)' : n > d ? 'Impropia (> 1)' : 'Igual a 1';
        assert.equal(q.a, expected);
      } else if (q.q.startsWith('Expresa')) {
        const [, n, d] = q.q.match(/(\d+)\/(\d+)/).map(Number);
        const ans = parseFractionOrInt(q.a);
        assert.equal(ans.n * d, ans.d * n);
      } else if (q.q.includes('equivale al número mixto')) {
        const m = q.q.match(/(\d+) (\d+)\/(\d+)\?$/);
        const expectedN = Number(m[1]) * Number(m[3]) + Number(m[2]);
        const expectedD = Number(m[3]);
        const ans = parseFractionOrInt(q.a);
        assert.equal(ans.n * expectedD, ans.d * expectedN);
        for (const opt of q.opts) {
          if (opt !== q.a) {
            const o = parseFractionOrInt(opt);
            assert.notEqual(o.n * expectedD, o.d * expectedN);
          }
        }
      } else {
        const [, n, d] = q.q.match(/(\d+)\/(\d+)\?$/).map(Number);
        const ans = parseFractionOrInt(q.a);
        assert.equal(ans.n * d, ans.d * n);
        if (q.q.includes('irreducible')) {
          assert.equal(gcd(ans.n, ans.d), 1);
        }
        for (const opt of q.opts) {
          if (opt !== q.a) {
            const o = parseFractionOrInt(opt);
            assert.notEqual(o.n * d, o.d * n, `Distractor ${opt} is equivalent to ${n}/${d}`);
          }
        }
      }
    }
  }
});

test('u3: fractionsCompare identifies exact largest or smallest fraction with no ties', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('fractionsCompare', level);
      assertBaseChoice(q);
      const parsed = q.opts.map((opt) => ({ opt, ...parseFractionOrInt(opt) }));
      const ans = parseFractionOrInt(q.a);
      const isSmallest = q.q.includes('menor');

      for (const item of parsed) {
        if (item.opt === q.a) continue;
        const cmp = ans.n * item.d - item.n * ans.d;
        assert.ok(isSmallest ? cmp < 0 : cmp > 0, `Comparison failed for ${q.opts.join(', ')} (ans=${q.a})`);
      }
    }
  }
});

test('u3: fractionsAddSub computes exact irreducible sum/difference and non-equivalent distractors', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('fractionsAddSub', level);
      assertBaseChoice(q);
      const m = q.q.match(/^(\d+)\/(\d+) ([+−]) (\d+)\/(\d+) = \?$/);
      assert.ok(m, `Unexpected prompt: ${q.q}`);
      const [a, d1, b, d2] = [Number(m[1]), Number(m[2]), Number(m[4]), Number(m[5])];
      const rawN = m[3] === '+' ? a * d2 + b * d1 : a * d2 - b * d1;
      const rawD = d1 * d2;
      const expected = simplifyFraction(rawN, rawD);
      const ans = parseFractionOrInt(q.a);
      assert.equal(ans.n, expected.n);
      assert.equal(ans.d, expected.d);
      assert.equal(gcd(ans.n, ans.d), 1);

      for (const opt of q.opts) {
        if (opt !== q.a) {
          const o = parseFractionOrInt(opt);
          assert.notEqual(o.n * expected.d, o.d * expected.n, `Distractor ${opt} equals answer ${q.a}`);
        }
      }
    }
  }
});

test('u3: fractionsMulDiv computes exact products, quotients, and fraction-of-number', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      const q = generateQuestion('fractionsMulDiv', level);
      assertBaseChoice(q);

      if (q.q.startsWith('Calcula')) {
        const m = q.q.match(/^Calcula (\d+)\/(\d+) de (\d+)\.$/);
        assert.equal((Number(m[1]) * Number(m[3])) % Number(m[2]), 0);
        assert.equal(Number(q.a), (Number(m[1]) * Number(m[3])) / Number(m[2]));
      } else {
        const m = q.q.match(/^(\d+)\/(\d+) ([×:]) (\d+)\/(\d+) = \?$/);
        assert.ok(m);
        const [a, b, c, d] = [Number(m[1]), Number(m[2]), Number(m[4]), Number(m[5])];
        const expected =
          m[3] === '×' ? simplifyFraction(a * c, b * d) : simplifyFraction(a * d, b * c);
        const ans = parseFractionOrInt(q.a);
        assert.equal(ans.n, expected.n);
        assert.equal(ans.d, expected.d);
        for (const opt of q.opts) {
          if (opt !== q.a) {
            const o = parseFractionOrInt(opt);
            assert.notEqual(o.n * expected.d, o.d * expected.n);
          }
        }
      }
    }
  }
});

test('u3: decimalsIntro, decimalsAddSub, and decimalsMulDiv produce exact Spanish decimal results', () => {
  for (const level of LEVELS) {
    for (let i = 0; i < ITERATIONS_PER_LEVEL; i++) {
      // decimalsIntro
      const di = generateQuestion('decimalsIntro', level);
      assertBaseChoice(di);
      if (di.q.startsWith('Expresa la fracción decimal')) {
        const m = di.q.match(/(\d+)\/([\d ]+) como/);
        const expected = Number(m[1]) / parseIntEs(m[2]);
        assert.ok(Math.abs(parseDecEs(di.a) - expected) < 1e-9);
      } else if (di.q.startsWith('¿Qué fracción decimal')) {
        const dec = parseDecEs(di.q.match(/a ([\d,]+)\?$/)[1]);
        const [n, d] = di.a.split('/').map(parseIntEs);
        assert.ok(Math.abs(n / d - dec) < 1e-9);
      } else {
        const vals = di.opts.map(parseDecEs);
        assert.equal(parseDecEs(di.a), Math.max(...vals));
      }

      // decimalsAddSub
      const da = generateQuestion('decimalsAddSub', level);
      assertBaseChoice(da);
      const ma = da.q.match(/^([\d ,]+) ([+−]) ([\d ,]+) = \?$/);
      assert.ok(ma, `Unexpected decimalsAddSub prompt: ${da.q}`);
      const a = parseDecEs(ma[1]);
      const b = parseDecEs(ma[3]);
      const expAdd = ma[2] === '+' ? a + b : a - b;
      assert.ok(Math.abs(parseDecEs(da.a) - expAdd) < 1e-6);

      // decimalsMulDiv
      const dm = generateQuestion('decimalsMulDiv', level);
      assertBaseChoice(dm);
      const mm = dm.q.match(/^([\d ,]+) ([×:]) ([\d ,]+) = \?$/);
      assert.ok(mm, `Unexpected decimalsMulDiv prompt: ${dm.q}`);
      const x = parseDecEs(mm[1]);
      const y = parseDecEs(mm[3]);
      const expMul = mm[2] === '×' ? x * y : x / y;
      assert.ok(Math.abs(parseDecEs(dm.a) - expMul) < 1e-6, `${dm.q} -> got ${dm.a}, expected ${expMul}`);
    }
  }
});

test('generateQuizQuestions avoids duplicate prompts across all active modes and levels', () => {
  const modes = ['daily', 'basics', 'u1', 'u2', 'u3'];
  for (const level of LEVELS) {
    for (const mode of modes) {
      const topics = getTopicsForMode(mode);
      for (let run = 0; run < 15; run++) {
        const questions = generateQuizQuestions(topics, 10, () => level);
        assert.equal(questions.length, 10);
        const signatures = new Set(questions.map((q) => `${q.q}|${[...q.opts].sort().join(',')}`));
        assert.equal(signatures.size, 10, `Duplicate question detected in mode "${mode}" level ${level}`);
        for (const q of questions) {
          assert.ok(topics.includes(q.topic));
          if (q.source === 'generator') {
            assert.equal(q.difficulty, level);
          }
          if (q.format === 'boolean') {
            assert.equal(q.opts.length, 2);
            assert.ok(q.opts.includes(q.a));
          } else {
            assertBaseChoice(q);
          }
        }
      }
    }
  }
});
