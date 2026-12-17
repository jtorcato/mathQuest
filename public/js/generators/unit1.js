import {
  rnd,
  pickOne,
  pickUnique,
  shuffle,
  formatIntEs,
  buildIntegerDistractors,
  makeChoiceQuestion,
} from './utils.js';

const SUPERSCRIPTS = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };

function clampLevel(level) {
  return level === 1 || level === 3 ? level : 2;
}

function toSup(exp) {
  return String(exp)
    .split('')
    .map((ch) => SUPERSCRIPTS[ch] || ch)
    .join('');
}

function roundHalfUp(n, unit) {
  return Math.floor((n + unit / 2) / unit) * unit;
}

export function generateBigNumbers(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Valor posicional (p. 8)
  if (variant === 0) {
    const length = tier === 3 ? 8 : 7;
    const digits = pickUnique([1, 2, 3, 4, 5, 6, 7, 8, 9], length);
    const num = Number(digits.join(''));
    const targetIdx = rnd(0, length - 3); // Focus on C, UM, DM, CM, UMM, DMM
    const digit = digits[targetIdx];
    const power = length - 1 - targetIdx;
    const placeValue = 10 ** power;
    const answer = digit * placeValue;

    const placeNames = {
      2: 'centenas (C)',
      3: 'unidades de millar (UM)',
      4: 'decenas de millar (DM)',
      5: 'centenas de millar (CM)',
      6: 'unidades de millón (UMM)',
      7: 'decenas de millón (DMM)',
    };

    const candidatePowers = [
      ...new Set([power - 2, power - 1, power + 1, power + 2, 0].filter((p) => p >= 0 && p !== power && p <= 8)),
    ];
    const distractors = pickUnique(candidatePowers, 3).map((p) => formatIntEs(digit * 10 ** p));

    return makeChoiceQuestion(
      `¿Qué valor tiene la cifra ${digit} en ${formatIntEs(num)}?`,
      formatIntEs(answer),
      `La cifra ${digit} ocupa el lugar de las ${placeNames[power]}: ${digit} × ${formatIntEs(placeValue)} = ${formatIntEs(answer)}.`,
      distractors
    );
  }

  // Variant 1: Redondeo por defecto / por exceso (p. 8)
  if (variant === 1) {
    const unitOptions =
      tier === 1
        ? [{ unit: 1000, label: 'unidad de millar' }]
        : tier === 2
          ? [
              { unit: 100000, label: 'centena de millar' },
              { unit: 1000000, label: 'unidad de millón' },
            ]
          : [
              { unit: 1000000, label: 'unidad de millón' },
              { unit: 10000000, label: 'decena de millón' },
            ];

    const { unit, label } = pickOne(unitOptions);
    const baseUnits = unit === 10000000 ? rnd(1, 8) : rnd(2, 18);
    const inspectDigit = pickOne([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const rest = rnd(1, Math.max(1, unit / 10 - 1));
    const n = baseUnits * unit + inspectDigit * (unit / 10) + rest;
    const answer = roundHalfUp(n, unit);
    const lower = Math.floor(n / unit) * unit;
    const upper = lower + unit;
    const otherBound = answer === lower ? upper : lower;

    const rawDistractors = [
      otherBound,
      answer + unit,
      answer - unit,
      answer + 2 * unit,
      answer + 3 * unit,
      lower + unit / 2,
      lower - unit,
      upper + unit,
    ].filter((v) => v > 0 && v !== answer);

    const uniqueDistractors = [...new Set(rawDistractors)].slice(0, 3).map(formatIntEs);
    const modeText =
      inspectDigit < 5
        ? `como la cifra siguiente es ${inspectDigit} (< 5), aproximamos por defecto`
        : `como la cifra siguiente es ${inspectDigit} (≥ 5), aproximamos por exceso`;

    return makeChoiceQuestion(
      `Redondea ${formatIntEs(n)} a la ${label}.`,
      formatIntEs(answer),
      `${formatIntEs(n)} está entre ${formatIntEs(lower)} y ${formatIntEs(upper)}; ${modeText}: ${formatIntEs(answer)}.`,
      uniqueDistractors
    );
  }

  // Variant 2: Comparar números de más de 6 cifras (p. 8)
  const prefix = tier === 3 ? rnd(12, 89) * 1000000 : rnd(2, 9) * 1000000;
  const cm = rnd(1, 8) * 100000;
  const tails = pickUnique([12, 18, 25, 29, 34, 41, 47, 53, 62, 68, 74, 85], 4);
  const nums = tails.map((t) => prefix + cm + t * 1000 + rnd(100, 999));
  const answer = Math.max(...nums);
  const distractors = nums.filter((v) => v !== answer).map(formatIntEs);

  return makeChoiceQuestion(
    '¿Cuál de estos números es mayor?',
    formatIntEs(answer),
    `Comparando las cifras de izquierda a derecha, el mayor número es ${formatIntEs(answer)}.`,
    distractors
  );
}

export function generateAddSubProps(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Prueba de la resta (p. 10)
  if (variant === 0) {
    const s = tier === 1 ? rnd(40, 180) : tier === 2 ? rnd(150, 650) : rnd(1200, 4800);
    const d = tier === 1 ? rnd(30, 150) : tier === 2 ? rnd(120, 550) : rnd(1100, 4200);
    const m = s + d;

    const distractors = buildIntegerDistractors(m, {
      min: 10,
      spread: tier === 3 ? 250 : 40,
      candidates: [Math.abs(s - d), m + 10, m - 10, m + 100, m - 100, m + 1, m - 1],
    }).map(formatIntEs);

    return makeChoiceQuestion(
      `Si el sustraendo es ${formatIntEs(s)} y la diferencia es ${formatIntEs(d)}, ¿cuál es el minuendo?`,
      formatIntEs(m),
      `Prueba de la resta: sustraendo + diferencia = minuendo → ${formatIntEs(s)} + ${formatIntEs(d)} = ${formatIntEs(m)}.`,
      distractors
    );
  }

  // Variant 1: Estimar sumas (centena) o restas (decena) — Cálculo mental p. 10
  if (variant === 1) {
    const isSum = Math.random() < 0.55;
    if (isSum) {
      const a = rnd(1, tier === 1 ? 5 : 8) * 100 + pickOne([12, 18, 23, 34, 67, 74, 82, 89]);
      const b = rnd(1, tier === 1 ? 4 : 7) * 100 + pickOne([14, 21, 29, 36, 63, 72, 81, 88]);
      const ra = roundHalfUp(a, 100);
      const rb = roundHalfUp(b, 100);
      const ans = ra + rb;

      const distractors = buildIntegerDistractors(ans, {
        min: 100,
        candidates: [ans - 100, ans + 100, ans - 200, ans + 200, a + b],
        spread: 200,
      }).map(formatIntEs);

      return makeChoiceQuestion(
        `Estima ${formatIntEs(a)} + ${formatIntEs(b)} redondeando a la centena.`,
        formatIntEs(ans),
        `${formatIntEs(a)} ≈ ${formatIntEs(ra)} y ${formatIntEs(b)} ≈ ${formatIntEs(rb)}; ${formatIntEs(ra)} + ${formatIntEs(rb)} = ${formatIntEs(ans)}.`,
        distractors
      );
    }

    const a = rnd(4, tier === 1 ? 7 : 9) * 100 + rnd(2, 8) * 10 + pickOne([1, 2, 3, 7, 8, 9]);
    const b = rnd(1, 3) * 100 + rnd(1, 7) * 10 + pickOne([1, 2, 3, 7, 8, 9]);
    const ra = roundHalfUp(a, 10);
    const rb = roundHalfUp(b, 10);
    const ans = ra - rb;

    const distractors = buildIntegerDistractors(ans, {
      min: 10,
      candidates: [ans - 10, ans + 10, ans - 20, ans + 20, ans + 100],
      spread: 40,
    }).map(formatIntEs);

    return makeChoiceQuestion(
      `Estima ${formatIntEs(a)} − ${formatIntEs(b)} redondeando a la decena.`,
      formatIntEs(ans),
      `${formatIntEs(a)} ≈ ${formatIntEs(ra)} y ${formatIntEs(b)} ≈ ${formatIntEs(rb)}; ${formatIntEs(ra)} − ${formatIntEs(rb)} = ${formatIntEs(ans)}.`,
      distractors
    );
  }

  // Variant 2: Propiedad fundamental de la resta (p. 10)
  const a = tier === 1 ? rnd(80, 200) : rnd(300, 950);
  const b = tier === 1 ? rnd(20, a - 25) : rnd(100, a - 120);
  const diff = a - b;
  const k = pickOne([15, 25, 30, 40, 50]);
  const addBoth = Math.random() < 0.5;
  const op = addBoth ? '+' : '−';
  const safeK = addBoth ? k : Math.min(k, b - 5);

  const distractors = buildIntegerDistractors(diff, {
    min: 5,
    candidates: [diff + safeK, diff - safeK, diff + 2 * safeK, diff - 2 * safeK],
    spread: Math.max(20, safeK * 2),
  }).map(formatIntEs);

  return makeChoiceQuestion(
    `Si ${a} − ${b} = ${diff}, ¿cuánto es (${a} ${op} ${safeK}) − (${b} ${op} ${safeK})?`,
    formatIntEs(diff),
    `Propiedad fundamental de la resta: si sumamos o restamos el mismo número (${safeK}) al minuendo y al sustraendo, la diferencia no varía (${diff}).`,
    distractors
  );
}

export function generateMulDivProps(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Prueba de la división (p. 12)
  if (variant === 0) {
    const divisor = tier === 1 ? rnd(4, 10) : tier === 2 ? rnd(6, 18) : rnd(12, 35);
    const cociente = tier === 1 ? rnd(4, 12) : tier === 2 ? rnd(8, 24) : rnd(12, 45);
    const resto = rnd(1, divisor - 1);
    const dividendo = divisor * cociente + resto;

    const distractors = buildIntegerDistractors(dividendo, {
      min: 10,
      spread: Math.max(12, divisor * 2),
      candidates: [
        divisor * cociente,
        divisor * cociente - resto,
        divisor * (cociente + 1) + resto,
        divisor * (cociente - 1) + resto,
        (divisor + resto) * cociente,
      ],
    }).map(formatIntEs);

    return makeChoiceQuestion(
      `En una división, divisor = ${divisor}, cociente = ${cociente} y resto = ${resto}. ¿Cuál es el dividendo?`,
      formatIntEs(dividendo),
      `Prueba de la división: divisor × cociente + resto = ${divisor} × ${cociente} + ${resto} = ${formatIntEs(dividendo)}.`,
      distractors
    );
  }

  // Variant 1: Propiedad distributiva (p. 12)
  if (variant === 1) {
    const isAdd = Math.random() < 0.6;
    const a = tier === 1 ? rnd(2, 7) : tier === 2 ? rnd(4, 12) : rnd(6, 15);
    const b = tier === 1 ? rnd(4, 9) : tier === 2 ? rnd(6, 15) : rnd(12, 24);
    const c = isAdd ? rnd(2, tier === 1 ? 6 : 12) : rnd(2, b - 2);
    const ans = isAdd ? a * (b + c) : a * (b - c);
    const sym = isAdd ? '+' : '−';

    const distractors = buildIntegerDistractors(ans, {
      min: 2,
      spread: Math.max(10, a * 3),
      candidates: [
        isAdd ? a * b + c : Math.max(2, a * b - c),
        a + b + c,
        ans + a,
        ans - a,
        ans + b,
        ans - b,
      ],
    }).map(formatIntEs);

    return makeChoiceQuestion(
      `Aplica la propiedad distributiva: ${a} × (${b} ${sym} ${c}) = ?`,
      formatIntEs(ans),
      `${a} × (${b} ${sym} ${c}) = ${a} × ${b} ${sym} ${a} × ${c} = ${a * b} ${sym} ${a * c} = ${formatIntEs(ans)}.`,
      distractors
    );
  }

  // Variant 2: Identificar propiedad de la multiplicación (p. 12)
  const a = rnd(3, 12);
  const b = rnd(4, 15);
  const c = rnd(2, 9);
  const propType = rnd(0, 2);

  if (propType === 0) {
    return makeChoiceQuestion(
      `¿Qué propiedad se aplica en ${a} × ${b} = ${b} × ${a}?`,
      'Conmutativa',
      'Propiedad conmutativa: el orden de los factores no altera el producto.',
      ['Asociativa', 'Distributiva', 'Elemento neutro']
    );
  }
  if (propType === 1) {
    return makeChoiceQuestion(
      `¿Qué propiedad se aplica en (${a} × ${b}) × ${c} = ${a} × (${b} × ${c})?`,
      'Asociativa',
      'Propiedad asociativa: el modo de agrupar los factores no cambia el producto.',
      ['Conmutativa', 'Distributiva', 'Elemento neutro']
    );
  }
  return makeChoiceQuestion(
    `¿Qué propiedad se aplica en ${a} × (${b} + ${c}) = ${a} × ${b} + ${a} × ${c}?`,
    'Distributiva',
    'Propiedad distributiva respecto a la suma: multiplicamos el factor por cada sumando.',
    ['Conmutativa', 'Asociativa', 'Elemento neutro']
  );
}

export function generatePowers(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Calcular potencia b^e (p. 14)
  if (variant === 0) {
    const pools = {
      1: [
        [2, 2], [2, 3], [3, 2], [3, 3], [4, 2], [5, 2], [6, 2], [7, 2], [8, 2], [9, 2], [10, 2], [4, 0], [7, 0],
      ],
      2: [
        [2, 4], [2, 5], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [8, 2], [9, 2], [11, 2], [12, 2], [9, 0], [15, 0],
      ],
      3: [
        [2, 5], [2, 6], [3, 4], [3, 5], [4, 4], [5, 4], [6, 3], [11, 2], [12, 2], [13, 2], [14, 2], [15, 2], [25, 0],
      ],
    };

    const [base, exp] = pickOne(pools[tier]);
    const ans = base ** exp;

    const distractors = buildIntegerDistractors(ans, {
      min: 0,
      spread: Math.max(8, Math.floor(ans * 0.35)),
      candidates: [
        base * exp,
        base + exp,
        exp === 0 ? base : base ** Math.max(1, exp - 1),
        ans + base,
        ans - base,
        ans + 1,
        ans - 1,
      ],
    }).map(formatIntEs);

    const explain =
      exp === 0
        ? `Toda potencia con exponente 0 (y base distinta de 0) vale 1: ${base}⁰ = 1.`
        : `${base}${toSup(exp)} = ${Array(exp).fill(base).join(' × ')} = ${formatIntEs(ans)}.`;

    return makeChoiceQuestion(
      `Calcula ${base}${toSup(exp)} = ?`,
      formatIntEs(ans),
      explain,
      distractors
    );
  }

  // Variant 1: Potencias de base 10 (p. 14)
  if (variant === 1) {
    const exp = tier === 1 ? rnd(2, 5) : tier === 2 ? rnd(3, 6) : rnd(4, 8);
    const ans = 10 ** exp;

    const candidateExps = [exp - 2, exp - 1, exp + 1, exp + 2].filter((e) => e >= 1 && e !== exp);
    const distractors = [
      ...pickUnique(candidateExps, 2).map((e) => formatIntEs(10 ** e)),
      formatIntEs(10 * exp),
    ];

    return makeChoiceQuestion(
      `¿A qué número equivale 10${toSup(exp)}?`,
      formatIntEs(ans),
      `Una potencia de base 10 es un 1 seguido de tantos ceros como indica el exponente (${exp} ceros): ${formatIntEs(ans)}.`,
      distractors
    );
  }

  // Variant 2: Expresión abreviada k × 10^e (p. 14)
  const k = tier === 1 ? rnd(2, 9) : tier === 2 ? rnd(12, 85) : rnd(125, 680);
  const exp = tier === 1 ? rnd(2, 4) : tier === 2 ? rnd(3, 6) : rnd(4, 6);
  const ans = k * 10 ** exp;
  const wrongExps = pickUnique(
    [exp - 2, exp - 1, exp + 1, exp + 2].filter((e) => e >= 1 && e !== exp),
    3
  );
  const distractors = wrongExps.map((e) => formatIntEs(k * 10 ** e));

  return makeChoiceQuestion(
    `¿Qué número representa ${k} × 10${toSup(exp)}?`,
    formatIntEs(ans),
    `Multiplicar ${k} por 10${toSup(exp)} equivale a añadir ${exp} ceros a ${k}: ${formatIntEs(ans)}.`,
    distractors
  );
}

export function generateCombinedOps(level = 2) {
  const tier = clampLevel(level);

  // Level 1: sin paréntesis ni potencias (jerarquía × y : antes que + y −)
  if (tier === 1) {
    const pattern = rnd(0, 2);
    if (pattern === 0) {
      const a = rnd(3, 15);
      const b = rnd(2, 8);
      const c = rnd(2, 9);
      const ans = a + b * c;
      const distractors = buildIntegerDistractors(ans, {
        min: 1,
        candidates: [(a + b) * c, a + b + c, ans + b, ans - b, ans + 2],
      });
      return makeChoiceQuestion(
        `${a} + ${b} × ${c} = ?`,
        ans,
        `Primero multiplicamos: ${b} × ${c} = ${b * c}. Después sumamos: ${a} + ${b * c} = ${ans}.`,
        distractors
      );
    }
    if (pattern === 1) {
      const a = rnd(4, 10);
      const b = rnd(3, 8);
      const c = rnd(2, a * b - 2);
      const ans = a * b - c;
      const distractors = buildIntegerDistractors(ans, {
        min: 1,
        candidates: [a * Math.max(1, b - c), a * b + c, ans + 2, ans - 2, ans + a],
      });
      return makeChoiceQuestion(
        `${a} × ${b} − ${c} = ?`,
        ans,
        `Primero multiplicamos: ${a} × ${b} = ${a * b}. Después restamos: ${a * b} − ${c} = ${ans}.`,
        distractors
      );
    }
    const b = rnd(2, 8);
    const q = rnd(2, 9);
    const dividend = b * q;
    const a = rnd(3, 15);
    const ans = a + q;
    const distractors = buildIntegerDistractors(ans, {
      min: 1,
      candidates: [Math.floor((a + dividend) / b), a + dividend, ans + 2, ans - 2, ans + b],
    });
    return makeChoiceQuestion(
      `${a} + ${dividend} : ${b} = ?`,
      ans,
      `Primero dividimos: ${dividend} : ${b} = ${q}. Después sumamos: ${a} + ${q} = ${ans}.`,
      distractors
    );
  }

  // Level 2: con paréntesis (p. 16)
  if (tier === 2) {
    const pattern = rnd(0, 1);
    if (pattern === 0) {
      const a = rnd(2, 8);
      const b = rnd(3, 9);
      const c = rnd(2, 7);
      const prod = a * (b + c);
      const d = rnd(3, Math.min(20, prod - 2));
      const ans = prod - d;
      const distractors = buildIntegerDistractors(ans, {
        min: 1,
        candidates: [a * b + c - d, prod + d, ans + a, ans - a, ans + 2],
      });
      return makeChoiceQuestion(
        `${a} × (${b} + ${c}) − ${d} = ?`,
        ans,
        `1.º Paréntesis: ${b} + ${c} = ${b + c}. 2.º Multiplicación: ${a} × ${b + c} = ${prod}. 3.º Resta: ${prod} − ${d} = ${ans}.`,
        distractors
      );
    }

    const c = rnd(2, 8);
    const q = rnd(3, 10);
    const sum = c * q;
    const a = rnd(2, sum - 2);
    const b = sum - a;
    const d = rnd(2, 12);
    const ans = q + d;
    const distractors = buildIntegerDistractors(ans, {
      min: 1,
      candidates: [a + Math.floor(b / c) + d, sum + d, ans + 2, ans - 2, ans + c],
    });
    return makeChoiceQuestion(
      `(${a} + ${b}) : ${c} + ${d} = ?`,
      ans,
      `1.º Paréntesis: ${a} + ${b} = ${sum}. 2.º División: ${sum} : ${c} = ${q}. 3.º Suma: ${q} + ${d} = ${ans}.`,
      distractors
    );
  }

  // Level 3: con paréntesis y potencias (p. 16)
  const pattern = rnd(0, 1);
  if (pattern === 0) {
    const a = rnd(4, 15);
    const b = rnd(2, 6);
    const c = rnd(2, 5);
    const sq = c * c;
    const ans = a + b * sq;
    const distractors = buildIntegerDistractors(ans, {
      min: 1,
      candidates: [a + b * c * 2, (a + b) * sq, a + (b * c) ** 2, ans + b, ans - b],
    });
    return makeChoiceQuestion(
      `${a} + ${b} × ${c}² = ?`,
      ans,
      `1.º Potencia: ${c}² = ${sq}. 2.º Multiplicación: ${b} × ${sq} = ${b * sq}. 3.º Suma: ${a} + ${b * sq} = ${ans}.`,
      distractors
    );
  }

  const base = rnd(4, 7);
  const sq = base * base;
  const c = pickOne([2, 3, 4, 5]);
  const validB = [];
  for (let b = 2; b < sq - c; b++) {
    if ((sq - b) % c === 0) validB.push(b);
  }
  const b = pickOne(validB);
  const q = (sq - b) / c;
  const d = rnd(3, 14);
  const ans = q + d;

  const distractors = buildIntegerDistractors(ans, {
    min: 1,
    candidates: [sq - b + d, Math.max(1, q - d), ans + 2, ans - 2, ans + c],
  });

  return makeChoiceQuestion(
    `(${base}² − ${b}) : ${c} + ${d} = ?`,
    ans,
    `1.º Paréntesis y potencia: ${base}² − ${b} = ${sq} − ${b} = ${sq - b}. 2.º División: ${sq - b} : ${c} = ${q}. 3.º Suma: ${q} + ${d} = ${ans}.`,
    distractors
  );
}
