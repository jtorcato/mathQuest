import {
  rnd,
  pickOne,
  pickUnique,
  gcd,
  gcdMany,
  lcm,
  lcmMany,
  getDivisors,
  smallestFactor,
  buildIntegerDistractors,
  makeChoiceQuestion,
} from './utils.js';

const DIVISOR_POOLS = {
  1: [12, 16, 18, 20, 24, 28, 30, 36],
  2: [24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 56, 60],
  3: [48, 54, 56, 60, 64, 72, 75, 80, 84, 90, 96],
};

// Matches Edelvives Unit 2 p. 28: criteria for 2, 3, 4, 5, 9, 10, 11 plus composite criteria 6 and 12
const DIVISIBILITY_RULE_POOLS = {
  1: [2, 3, 5, 10],
  2: [2, 3, 4, 5, 6, 9, 10],
  3: [2, 3, 4, 5, 6, 9, 10, 11, 12],
};

const PRIMES_POOLS = {
  1: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29],
  2: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47],
  3: [19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97],
};

const ODD_COMPOSITES_POOLS = {
  1: [9, 15, 21, 25, 27],
  2: [9, 15, 21, 25, 27, 33, 35, 39, 45, 49],
  3: [27, 33, 39, 49, 51, 55, 57, 63, 65, 69, 75, 77, 81, 85, 87, 91, 93, 95, 99],
};

const EVEN_COMPOSITES_POOLS = {
  1: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30],
  2: [4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48],
  3: [34, 38, 42, 46, 50, 52, 54, 56, 58, 62, 64, 68, 74, 76, 82, 86, 92, 94, 98],
};

const LCM_POOLS = {
  1: { pool: [2, 3, 4, 5, 6, 8, 9, 10], maxLcm: 40 },
  2: { pool: [4, 6, 8, 9, 10, 12, 14, 15, 16, 18], maxLcm: 120 },
  3: { pool: [6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24], maxLcm: 180 },
};

const LCM_TRIPLES_L3 = [
  [4, 6, 8],
  [4, 6, 10],
  [6, 8, 12],
  [6, 10, 12],
  [5, 6, 8],
  [6, 9, 12],
  [8, 12, 16],
  [10, 12, 15],
  [4, 9, 12],
  [6, 8, 9],
];

const GCD_POOLS = {
  1: [8, 10, 12, 16, 18, 20, 24, 30],
  2: [12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 54, 60],
  3: [24, 28, 32, 36, 40, 42, 45, 48, 54, 56, 60, 64, 72, 80, 84, 90, 96],
};

const GCD_TRIPLES_L3 = [
  [12, 18, 24],
  [16, 24, 40],
  [18, 27, 45],
  [20, 30, 50],
  [24, 36, 60],
  [30, 45, 54],
  [24, 40, 56],
  [18, 30, 42],
  [28, 42, 56],
  [36, 48, 60],
];

function clampLevel(level) {
  return level === 1 || level === 3 ? level : 2;
}

function explainDivisibility(x, d) {
  if (d === 2) {
    return `${x} termina en cifra par (${x % 10}), por eso es divisible por 2.`;
  }
  if (d === 3 || d === 9) {
    const digits = String(x).split('').map(Number);
    const sum = digits.reduce((acc, n) => acc + n, 0);
    return `Las cifras de ${x} suman ${digits.join(' + ')} = ${sum}, que es múltiplo de ${d}.`;
  }
  if (d === 4) {
    const lastTwo = x % 100;
    const lastTwoStr = String(lastTwo).padStart(2, '0');
    return `Las dos últimas cifras de ${x} forman ${lastTwoStr}, y ${lastTwo} : 4 = ${lastTwo / 4} (exacta).`;
  }
  if (d === 5) {
    return `${x} termina en ${x % 10}, por eso es divisible por 5.`;
  }
  if (d === 6) {
    return `${x} es divisible por 6 porque lo es por 2 (termina en cifra par) y por 3 a la vez.`;
  }
  if (d === 10) {
    return `${x} termina en 0, por eso es divisible por 10.`;
  }
  if (d === 11) {
    const digits = String(x).split('').map(Number);
    if (digits.length === 3) {
      const [a, b, c] = digits;
      const diff = a + c - b;
      return diff === 0
        ? `En ${x}, (${a} + ${c}) − ${b} = 0, por eso es divisible por 11.`
        : `En ${x}, (${a} + ${c}) − ${b} = ${diff}, que es múltiplo de 11.`;
    }
    return `${x} : 11 = ${x / 11} (división exacta).`;
  }
  if (d === 12) {
    return `${x} es divisible por 12 porque lo es por 3 y por 4 a la vez.`;
  }
  return `${x} : ${d} = ${x / d} (división exacta).`;
}

export function generateMultiples(level = 2) {
  const tier = clampLevel(level);
  const x = tier === 1 ? rnd(2, 9) : tier === 3 ? rnd(6, 15) : rnd(3, 12);
  const k = tier === 1 ? rnd(2, 6) : tier === 3 ? rnd(4, 12) : rnd(2, 9);
  const answer = x * k;

  const distractors = buildIntegerDistractors(answer, {
    min: Math.max(2, answer - x * 2),
    max: answer + x * 2,
    spread: Math.max(6, x),
    candidates: [
      answer - 3,
      answer - 2,
      answer - 1,
      answer + 1,
      answer + 2,
      answer + 3,
      answer + 4,
      answer - 4,
    ],
    filter: (n) => n % x !== 0,
  });

  return makeChoiceQuestion(
    `¿Cuál de estos números es múltiplo de ${x}?`,
    answer,
    `${x} × ${k} = ${answer}; por tanto, ${answer} es múltiplo de ${x}.`,
    distractors
  );
}

export function generateDivisors(level = 2) {
  const tier = clampLevel(level);
  const x = pickOne(DIVISOR_POOLS[tier]);
  const properDivisors = getDivisors(x).filter((d) => d > 1 && d < x);
  const answer = pickOne(properDivisors);

  const upperBound = Math.min(x - 1, Math.max(15, answer * 2));
  const distractors = buildIntegerDistractors(answer, {
    min: 2,
    max: x - 1,
    spread: Math.min(8, Math.max(4, upperBound - 2)),
    candidates: [
      answer - 2,
      answer - 1,
      answer + 1,
      answer + 2,
      answer + 3,
      answer - 3,
      answer + 4,
      answer + 5,
    ].filter((n) => n <= upperBound),
    filter: (n) => x % n !== 0,
  });

  return makeChoiceQuestion(
    `¿Cuál de estos números es divisor de ${x}?`,
    answer,
    `${answer} es divisor de ${x} porque ${x} : ${answer} = ${x / answer} (división exacta).`,
    distractors
  );
}

export function generateDivisibility(level = 2) {
  const tier = clampLevel(level);
  const rules = DIVISIBILITY_RULE_POOLS[tier];
  const maxVal = tier === 1 ? 499 : 999;
  const minVal = tier === 3 ? 110 : 100;

  // Missing-digit puzzle directly from Edelvives p. 30 (e.g. "56_ es divisible por 3")
  if (tier >= 2 && Math.random() < 0.25) {
    const missingRules = tier === 2 ? [2, 3, 4, 5, 9] : [3, 4, 6, 9];
    const d = pickOne(missingRules);
    const prefix = rnd(12, 89); // 2-digit prefix -> 3-digit number prefix * 10 + digit
    const allDigits = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
    const validDigits = allDigits.filter((dig) => (prefix * 10 + dig) % d === 0);
    const invalidDigits = allDigits.filter((dig) => (prefix * 10 + dig) % d !== 0);

    if (validDigits.length >= 1 && invalidDigits.length >= 3) {
      const answerDigit = pickOne(validDigits);
      const distractors = pickUnique(invalidDigits, 3);
      const fullNum = prefix * 10 + answerDigit;
      return makeChoiceQuestion(
        `¿Qué cifra completa el hueco para que ${prefix}_ sea divisible por ${d}?`,
        answerDigit,
        `Con la cifra ${answerDigit} formamos ${fullNum}. ${explainDivisibility(fullNum, d)}`,
        distractors
      );
    }
  }

  const useWhichNumberStyle = tier === 1 ? Math.random() < 0.7 : Math.random() < 0.55;

  if (useWhichNumberStyle) {
    const d = pickOne(rules);
    const minK = Math.ceil(minVal / d);
    const maxK = Math.floor(maxVal / d);
    const answer = d * rnd(minK, maxK);

    const distractors = buildIntegerDistractors(answer, {
      min: minVal,
      max: maxVal,
      spread: Math.max(12, d * 2),
      candidates: [
        answer - 3,
        answer - 2,
        answer - 1,
        answer + 1,
        answer + 2,
        answer + 3,
        answer + 4,
        answer + 5,
        answer + 7,
      ],
      filter: (n) => n % d !== 0,
    });

    return makeChoiceQuestion(
      `¿Cuál de estos números es divisible por ${d}?`,
      answer,
      explainDivisibility(answer, d),
      distractors
    );
  }

  // Style B: Pick a 3-digit number and ask which criterion divides it
  const styleBRules = tier === 1 ? [2, 3, 4, 5, 9, 10] : rules;
  let x = 0;
  let validRules = [];
  let invalidRules = [];

  for (let attempt = 0; attempt < 50; attempt++) {
    const candidate = rnd(minVal, maxVal);
    const valid = styleBRules.filter((d) => candidate % d === 0);
    const invalid = styleBRules.filter((d) => candidate % d !== 0);
    if (valid.length >= 1 && invalid.length >= 3) {
      x = candidate;
      validRules = valid;
      invalidRules = invalid;
      break;
    }
  }

  if (!x) {
    x = 135;
    validRules = [3, 5, 9];
    invalidRules = [2, 4, 10, 11];
  }

  const answer = pickOne(validRules);
  const distractors = pickUnique(invalidRules, 3);

  return makeChoiceQuestion(
    `¿Por cuál de estos números es divisible ${x}?`,
    answer,
    explainDivisibility(x, answer),
    distractors
  );
}

export function generatePrimes(level = 2) {
  const tier = clampLevel(level);
  const primes = PRIMES_POOLS[tier];
  const oddComposites = ODD_COMPOSITES_POOLS[tier];
  const evenComposites = EVEN_COMPOSITES_POOLS[tier];
  const askForPrime = Math.random() < 0.5;

  if (askForPrime) {
    const answer = pickOne(primes);
    const oddCount = tier === 1 ? 1 : tier === 3 ? 3 : 2;
    const oddDistractors = pickUnique(oddComposites, oddCount);
    const remainingNeeded = 3 - oddDistractors.length;
    const evenDistractors = remainingNeeded > 0 ? pickUnique(evenComposites, remainingNeeded) : [];

    return makeChoiceQuestion(
      '¿Cuál de estos números es primo?',
      answer,
      `${answer} es primo porque solo tiene dos divisores: 1 y ${answer}.`,
      [...oddDistractors, ...evenDistractors]
    );
  }

  const oddChance = tier === 1 ? 0.4 : tier === 3 ? 0.85 : 0.65;
  const answer = pickOne(Math.random() < oddChance ? oddComposites : evenComposites);
  const distractors = pickUnique(primes, 3);
  const factor = smallestFactor(answer);

  return makeChoiceQuestion(
    '¿Cuál de estos números es compuesto?',
    answer,
    `${answer} es compuesto porque ${answer} = ${factor} × ${answer / factor} (tiene más de dos divisores).`,
    distractors
  );
}

export function generateLcm(level = 2) {
  const tier = clampLevel(level);

  // Level 3 includes 3-number m.c.m. directly from Edelvives pp. 32 & 34
  if (tier === 3 && Math.random() < 0.45) {
    const [a, b, c] = pickOne(LCM_TRIPLES_L3);
    const answer = lcmMany([a, b, c]);
    const distractors = buildIntegerDistractors(answer, {
      min: 6,
      max: answer * 2 + 24,
      spread: Math.max(12, Math.floor(answer * 0.4)),
      candidates: [
        answer * 2,
        Math.floor(answer / 2),
        lcm(a, b),
        lcm(b, c),
        a + b + c,
        answer + a,
        answer - a,
        answer + c,
      ],
    });
    return makeChoiceQuestion(
      `Calcula el m.c.m. de ${a}, ${b} y ${c}.`,
      answer,
      `m.c.m.(${a}, ${b}, ${c}) = ${answer}, porque es el menor múltiplo común de ${a}, ${b} y ${c}.`,
      distractors
    );
  }

  const { pool, maxLcm } = LCM_POOLS[tier];
  let a = 6;
  let b = 8;

  for (let attempt = 0; attempt < 60; attempt++) {
    const c1 = pickOne(pool);
    const c2 = pickOne(pool);
    if (c1 !== c2 && lcm(c1, c2) <= maxLcm) {
      a = c1;
      b = c2;
      break;
    }
  }

  const answer = lcm(a, b);
  const commonDiv = gcd(a, b);

  const distractors = buildIntegerDistractors(answer, {
    min: 2,
    max: Math.max(answer * 2 + 12, a * b + 12),
    spread: Math.max(8, Math.floor(answer * 0.4)),
    candidates: [
      a * b,
      answer * 2,
      Math.floor(answer / 2),
      a + b,
      commonDiv,
      answer + a,
      answer + b,
      answer - a,
      answer - b,
      answer + 2,
      answer - 2,
    ],
  });

  return makeChoiceQuestion(
    `Calcula el m.c.m. de ${a} y ${b}.`,
    answer,
    `m.c.m.(${a}, ${b}) = ${answer}, porque ${a} × ${answer / a} = ${answer} y ${b} × ${answer / b} = ${answer} es el menor múltiplo común.`,
    distractors
  );
}

export function generateGcd(level = 2) {
  const tier = clampLevel(level);

  // Level 3 includes 3-number m.c.d. directly from Edelvives pp. 33 & 34
  if (tier === 3 && Math.random() < 0.45) {
    const [a, b, c] = pickOne(GCD_TRIPLES_L3);
    const answer = gcdMany([a, b, c]);
    const distractors = buildIntegerDistractors(answer, {
      min: 1,
      max: Math.min(a, b, c),
      spread: Math.max(6, answer),
      candidates: [
        ...getDivisors(answer).filter((d) => d !== answer),
        answer * 2,
        gcd(a, b),
        gcd(b, c),
        answer + 1,
        answer - 1,
        answer + 2,
        answer + 3,
      ],
    });
    return makeChoiceQuestion(
      `Calcula el m.c.d. de ${a}, ${b} y ${c}.`,
      answer,
      `m.c.d.(${a}, ${b}, ${c}) = ${answer}, porque ${answer} es el mayor divisor común de ${a}, ${b} y ${c}.`,
      distractors
    );
  }

  const pool = GCD_POOLS[tier];
  let a = 24;
  let b = 36;

  for (let attempt = 0; attempt < 60; attempt++) {
    const c1 = pickOne(pool);
    const c2 = pickOne(pool);
    if (c1 !== c2 && gcd(c1, c2) >= 2) {
      a = c1;
      b = c2;
      break;
    }
  }

  const answer = gcd(a, b);
  const commonDivisors = getDivisors(answer).filter((d) => d !== answer);

  const distractors = buildIntegerDistractors(answer, {
    min: 1,
    max: Math.max(a, b),
    spread: Math.max(6, answer),
    candidates: [
      ...commonDivisors,
      answer * 2,
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 3,
      answer + 4,
      Math.min(a, b),
    ],
  });

  return makeChoiceQuestion(
    `Calcula el m.c.d. de ${a} y ${b}.`,
    answer,
    `m.c.d.(${a}, ${b}) = ${answer}, porque ${a} : ${answer} = ${a / answer} y ${b} : ${answer} = ${b / answer}, y no hay un divisor común mayor.`,
    distractors
  );
}
