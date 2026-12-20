import {
  rnd,
  pickOne,
  pickUnique,
  shuffle,
  gcd,
  lcm,
  simplifyFraction,
  formatFraction,
  formatScaledDecimal,
  formatIntEs,
  buildIntegerDistractors,
  makeChoiceQuestion,
} from './utils.js';

function clampLevel(level) {
  return level === 1 || level === 3 ? level : 2;
}

function buildFractionDistractors(ansN, ansD, candidates = []) {
  const simplifiedAns = simplifyFraction(ansN, ansD);
  const ansStr = formatFraction(simplifiedAns.n, simplifiedAns.d);
  const chosen = [];
  const seenStrings = new Set([ansStr]);

  const tryAdd = (n, d) => {
    if (!Number.isInteger(n) || !Number.isInteger(d) || n <= 0 || d <= 0) return;
    if (n * simplifiedAns.d === d * simplifiedAns.n) return; // mathematically equivalent!
    const simp = simplifyFraction(n, d);
    const str = formatFraction(simp.n, simp.d);
    if (!seenStrings.has(str)) {
      seenStrings.add(str);
      chosen.push(str);
    }
  };

  for (const [cn, cd] of shuffle(candidates)) {
    if (chosen.length >= 3) break;
    tryAdd(cn, cd);
  }

  for (let attempt = 0; attempt < 120 && chosen.length < 3; attempt++) {
    const dn = Math.max(1, simplifiedAns.n + rnd(-3, 4));
    const dd = Math.max(2, simplifiedAns.d + rnd(-2, 3));
    tryAdd(dn, dd);
  }

  return chosen.slice(0, 3);
}

// 1. Conocer las fracciones: propias, impropias, mixtas, equivalentes y representación visual (p. 44)
export function generateFractionsIntro(level = 2) {
  const tier = clampLevel(level);

  // Visual SVG fraction recognition (bars & pies, proper at L1, improper/mixed at L2–L3)
  if (Math.random() < 0.25) {
    const den = pickOne(tier === 1 ? [3, 4, 5, 6, 8] : [3, 4, 5, 6, 8]);
    const num = tier === 1 ? rnd(1, den - 1) : rnd(den + 1, den * 2 - 1);
    const visualType = Math.random() < 0.5 ? 'fraction-bar' : 'fraction-pie';
    const answer = `${num}/${den}`;

    const rawCandidates = [
      `${Math.max(1, num - 1)}/${den}`,
      `${num + 1}/${den}`,
      `${den}/${num}`,
      `${num}/${den + 1}`,
      `${num}/${Math.max(2, den - 1)}`,
      `${Math.max(1, den - num)}/${den}`,
    ];
    const distractors = [];
    const seen = new Set([answer]);
    for (const c of shuffle(rawCandidates)) {
      const [cn, cd] = c.split('/').map(Number);
      if (cn > 0 && cd > 1 && cn * den !== cd * num && !seen.has(c)) {
        seen.add(c);
        distractors.push(c);
      }
      if (distractors.length === 3) break;
    }

    if (distractors.length === 3) {
      return {
        ...makeChoiceQuestion(
          '¿Qué fracción representa la parte coloreada?',
          answer,
          `Cada unidad está dividida en ${den} partes iguales y hay ${num} partes coloreadas: ${answer}.`,
          distractors
        ),
        visual: { type: visualType, num, den },
      };
    }
  }

  const variant = tier === 1 ? rnd(0, 2) : rnd(1, 3);

  // Variant 0: Propia / Impropia / Igual a 1
  if (variant === 0) {
    const den = pickOne([3, 4, 5, 6, 7, 8, 9, 12]);
    const kind = rnd(0, 2);
    let num;
    let answer;
    let explain;

    if (kind === 0) {
      num = rnd(1, den - 1);
      answer = 'Propia (< 1)';
      explain = `${num}/${den} es propia porque el numerador (${num}) es menor que el denominador (${den}).`;
    } else if (kind === 1) {
      num = rnd(den + 1, den * 2 + 2);
      answer = 'Impropia (> 1)';
      explain = `${num}/${den} es impropia porque el numerador (${num}) es mayor que el denominador (${den}).`;
    } else {
      num = den;
      answer = 'Igual a 1';
      explain = `${num}/${den} es igual a 1 porque el numerador y el denominador son iguales.`;
    }

    const opts = ['Propia (< 1)', 'Impropia (> 1)', 'Igual a 1', 'Un número mixto'].filter(
      (o) => o !== answer
    );
    return makeChoiceQuestion(`La fracción ${num}/${den} es…`, answer, explain, opts);
  }

  // Variant 1: Fracción impropia → número mixto (p. 44)
  if (variant === 1) {
    const den = pickOne(tier === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8, 9]);
    const whole = rnd(1, tier === 3 ? 6 : 4);
    const rem = rnd(1, den - 1);
    const num = whole * den + rem;
    const answer = `${whole} ${rem}/${den}`;

    const candidateStrs = [
      `${whole + 1} ${rem}/${den}`,
      `${Math.max(1, whole - 1)} ${rem}/${den}`,
      `${whole} ${den - rem}/${den}`,
      `${rem} ${whole}/${den}`,
      `${whole} ${Math.min(den - 1, rem + 1)}/${den}`,
      `${whole + 2} ${rem}/${den}`,
      `${whole + 3} ${rem}/${den}`,
      `${whole} ${rem}/${den + 1}`,
      `${whole + 1} ${rem}/${den + 1}`,
    ];
    const distractors = [];
    const seen = new Set([answer]);
    for (const c of shuffle(candidateStrs)) {
      if (!seen.has(c) && !c.startsWith(`${whole} 0/`)) {
        seen.add(c);
        distractors.push(c);
      }
      if (distractors.length === 3) break;
    }

    return makeChoiceQuestion(
      `Expresa ${num}/${den} como número mixto.`,
      answer,
      `Dividimos ${num} : ${den} = ${whole} y sobran ${rem}; por tanto, ${num}/${den} = ${answer}.`,
      distractors
    );
  }

  // Variant 2: Número mixto → fracción impropia (p. 44)
  if (variant === 2) {
    const den = pickOne(tier === 1 ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8]);
    const whole = rnd(1, tier === 3 ? 6 : 4);
    const rem = rnd(1, den - 1);
    const num = whole * den + rem;
    const answer = `${num}/${den}`;

    const candidates = [
      `${whole + rem}/${den}`,
      `${whole * den + 1 === num ? num + 1 : whole * den + 1}/${den}`,
      `${num + den}/${den}`,
      `${Math.max(den + 1, num - 1)}/${den}`,
      `${num + 2}/${den}`,
      `${whole * rem + den}/${den}`,
    ];
    const distractors = [];
    const seen = new Set([answer]);
    for (const c of shuffle(candidates)) {
      const [cn, cd] = c.split('/').map(Number);
      if (cn * den !== cd * num && !seen.has(c)) {
        seen.add(c);
        distractors.push(c);
      }
      if (distractors.length === 3) break;
    }

    return makeChoiceQuestion(
      `¿Qué fracción impropia equivale al número mixto ${whole} ${rem}/${den}?`,
      answer,
      `${whole} ${rem}/${den} = (${whole} × ${den} + ${rem})/${den} = ${answer}.`,
      distractors
    );
  }

  // Variant 3: Fracciones equivalentes — simplificar o amplificar (p. 44)
  const basePairs = [
    [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [3, 7], [3, 8], [5, 8],
  ];
  const [bn, bd] = pickOne(basePairs);
  const k = rnd(2, tier === 3 ? 6 : 4);
  const askSimplify = Math.random() < 0.55;

  if (askSimplify) {
    const bigN = bn * k;
    const bigD = bd * k;
    const distractors = buildFractionDistractors(bn, bd, [
      [bn + 1, bd],
      [bn, bd + 1],
      [bn + 1, bd + 1],
      [Math.max(1, bn - 1), bd],
      [bd, bn],
    ]);
    return makeChoiceQuestion(
      `¿Cuál es la fracción irreducible equivalente a ${bigN}/${bigD}?`,
      `${bn}/${bd}`,
      `Dividimos numerador y denominador entre ${k}: ${bigN} : ${k} = ${bn} y ${bigD} : ${k} = ${bd} → ${bn}/${bd}.`,
      distractors
    );
  }

  const ansN = bn * k;
  const ansD = bd * k;
  const answer = `${ansN}/${ansD}`;
  const rawDistractors = [
    `${ansN}/${bd}`,
    `${bn}/${ansD}`,
    `${bn + k}/${bd + k}`,
    `${ansN + 1}/${ansD}`,
    `${ansN}/${ansD + 1}`,
  ];
  const distractors = [];
  const seen = new Set([answer]);
  for (const c of shuffle(rawDistractors)) {
    const [cn, cd] = c.split('/').map(Number);
    if (cn * bd !== cd * bn && !seen.has(c)) {
      seen.add(c);
      distractors.push(c);
    }
    if (distractors.length === 3) break;
  }

  return makeChoiceQuestion(
    `¿Qué fracción es equivalente a ${bn}/${bd}?`,
    answer,
    `Multiplicamos numerador y denominador por ${k}: (${bn} × ${k})/(${bd} × ${k}) = ${answer}.`,
    distractors
  );
}

// 2. Comparar y ordenar fracciones (p. 46)
export function generateFractionsCompare(level = 2) {
  const tier = clampLevel(level);

  // Level 1: mismo denominador o mismo numerador (p. 46)
  if (tier === 1) {
    const sameDen = Math.random() < 0.5;
    if (sameDen) {
      const den = pickOne([5, 6, 7, 8, 9, 10, 12]);
      const nums = pickUnique(
        Array.from({ length: den - 1 }, (_, i) => i + 1),
        4
      );
      const best = Math.max(...nums);
      return makeChoiceQuestion(
        '¿Cuál de estas fracciones es mayor?',
        `${best}/${den}`,
        `Con el mismo denominador (${den}), es mayor la fracción de mayor numerador: ${best}/${den}.`,
        nums.filter((n) => n !== best).map((n) => `${n}/${den}`)
      );
    }

    const num = rnd(2, 6);
    const dens = pickUnique([3, 4, 5, 6, 7, 8, 9, 10, 12].filter((d) => d > num), 4);
    const bestDen = Math.min(...dens);
    return makeChoiceQuestion(
      '¿Cuál de estas fracciones es mayor?',
      `${num}/${bestDen}`,
      `Con el mismo numerador (${num}), es mayor la fracción de menor denominador: ${num}/${bestDen}.`,
      dens.filter((d) => d !== bestDen).map((d) => `${num}/${d}`)
    );
  }

  // Levels 2 & 3: distinto numerador y denominador usando m.c.m. (p. 46)
  const pool =
    tier === 2
      ? [
          [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [5, 8], [7, 8],
        ]
      : [
          [2, 3], [3, 4], [3, 5], [4, 5], [5, 6], [4, 7], [5, 7], [5, 8], [7, 8], [5, 9], [7, 9], [7, 10], [7, 12], [11, 12],
        ];

  const picked = [];
  for (const frac of shuffle(pool)) {
    const [n, d] = frac;
    if (picked.every(([pn, pd]) => pn * d !== pd * n)) {
      picked.push(frac);
    }
    if (picked.length === 4) break;
  }

  const askSmallest = tier === 3 && Math.random() < 0.4;
  const target = picked.reduce((best, cur) => {
    const cmp = cur[0] * best[1] - best[0] * cur[1];
    return askSmallest ? (cmp < 0 ? cur : best) : (cmp > 0 ? cur : best);
  });

  const commonDen = picked.reduce((acc, [, d]) => lcm(acc, d), 1);
  const targetScaled = target[0] * (commonDen / target[1]);
  const answer = `${target[0]}/${target[1]}`;
  const distractors = picked
    .filter(([n, d]) => !(n === target[0] && d === target[1]))
    .map(([n, d]) => `${n}/${d}`);

  return makeChoiceQuestion(
    askSmallest ? '¿Cuál de estas fracciones es menor?' : '¿Cuál de estas fracciones es mayor?',
    answer,
    `Con denominador común ${commonDen}, ${answer} = ${targetScaled}/${commonDen}, que es la fracción ${askSmallest ? 'menor' : 'mayor'}.`,
    distractors
  );
}

// 3. Sumar y restar fracciones (p. 48)
export function generateFractionsAddSub(level = 2) {
  const tier = clampLevel(level);
  const isAdd = Math.random() < 0.55;

  // Level 1: mismo denominador (resultado irreducible)
  if (tier === 1) {
    const d = pickOne([4, 5, 6, 8, 9, 10, 12]);
    let a;
    let b;
    let rawN;
    if (isAdd) {
      a = rnd(1, d - 1);
      b = rnd(1, d - 1);
      rawN = a + b;
    } else {
      a = rnd(2, d);
      b = rnd(1, a - 1);
      rawN = a - b;
    }

    const ans = simplifyFraction(rawN, d);
    const ansStr = formatFraction(ans.n, ans.d);
    const sym = isAdd ? '+' : '−';
    const distractors = buildFractionDistractors(ans.n, ans.d, [
      [rawN, d * 2],
      [rawN + 1, d],
      [Math.max(1, rawN - 1), d],
      [a + b, d + d],
    ]);

    const simplifiedNote = ans.d !== d ? ` = ${ansStr}` : '';
    return makeChoiceQuestion(
      `${a}/${d} ${sym} ${b}/${d} = ?`,
      ansStr,
      `Mismo denominador: (${a} ${sym} ${b})/${d} = ${rawN}/${d}${simplifiedNote}.`,
      distractors
    );
  }

  // Levels 2 & 3: distinto denominador con m.c.m. (p. 48)
  const denPairs =
    tier === 2
      ? [
          [2, 4], [2, 6], [3, 6], [2, 3], [3, 4], [2, 5], [4, 8], [3, 9], [5, 10],
        ]
      : [
          [3, 4], [3, 5], [4, 5], [4, 6], [5, 6], [6, 8], [6, 9], [4, 10], [8, 12],
        ];

  let [d1, d2] = pickOne(denPairs);
  if (Math.random() < 0.5) [d1, d2] = [d2, d1];
  const m = lcm(d1, d2);
  let a = rnd(1, d1 - 1);
  let b = rnd(1, d2 - 1);

  if (!isAdd) {
    // Ensure strictly positive difference
    if (a * d2 === b * d1) {
      a = Math.min(d1 - 1, a + 1);
    }
    if (a * d2 < b * d1) {
      [a, b] = [b, a];
      [d1, d2] = [d2, d1];
    }
    if (a * d2 === b * d1) {
      a = d1;
      b = 1;
    }
  }

  const na = a * (m / d1);
  const nb = b * (m / d2);
  const rawN = isAdd ? na + nb : na - nb;
  const ans = simplifyFraction(rawN, m);
  const ansStr = formatFraction(ans.n, ans.d);
  const sym = isAdd ? '+' : '−';

  const distractors = buildFractionDistractors(ans.n, ans.d, [
    [isAdd ? a + b : Math.abs(a - b) || 1, d1 + d2],
    [rawN + 1, m],
    [Math.max(1, rawN - 1), m],
    [rawN + 2, m],
  ]);

  const simplifiedNote = ans.d !== m ? ` = ${ansStr}` : '';
  return makeChoiceQuestion(
    `${a}/${d1} ${sym} ${b}/${d2} = ?`,
    ansStr,
    `m.c.m.(${d1}, ${d2}) = ${m}: ${na}/${m} ${sym} ${nb}/${m} = ${rawN}/${m}${simplifiedNote}.`,
    distractors
  );
}

// 4. Multiplicar, dividir y fracción de un número (p. 49)
export function generateFractionsMulDiv(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Fracción de un número (p. 49)
  if (variant === 0) {
    const den = pickOne(tier === 1 ? [2, 3, 4, 5] : tier === 2 ? [3, 4, 5, 6, 8] : [4, 5, 6, 8, 9, 10, 12]);
    const num = rnd(1, den - 1);
    const mult = tier === 1 ? rnd(2, 8) : tier === 2 ? rnd(4, 15) : rnd(8, 30);
    const total = den * mult;
    const ans = num * mult;

    const distractors = buildIntegerDistractors(ans, {
      min: 1,
      spread: Math.max(8, mult * 2),
      candidates: [
        (den - num) * mult,
        ans + mult,
        Math.max(1, ans - mult),
        Math.floor(total / num),
        ans + num,
      ],
    });

    return makeChoiceQuestion(
      `Calcula ${num}/${den} de ${total}.`,
      ans,
      `Multiplicamos ${total} × ${num} = ${total * num} y dividimos entre ${den}: ${total * num} : ${den} = ${ans}.`,
      distractors
    );
  }

  // Variant 1: Multiplicar fracciones (p. 49)
  if (variant === 1) {
    const maxD = tier === 1 ? 5 : tier === 2 ? 8 : 10;
    const b = rnd(2, maxD);
    const a = rnd(1, b - 1);
    const d = rnd(2, maxD);
    const c = rnd(1, d - 1);
    const rawN = a * c;
    const rawD = b * d;
    const ans = simplifyFraction(rawN, rawD);
    const ansStr = formatFraction(ans.n, ans.d);

    const distractors = buildFractionDistractors(ans.n, ans.d, [
      [a * d, b * c],
      [a + c, b + d],
      [ans.n + 1, ans.d],
      [ans.n, ans.d + 1],
    ]);

    const simplifiedNote = ans.d !== rawD ? ` = ${ansStr}` : '';
    return makeChoiceQuestion(
      `${a}/${b} × ${c}/${d} = ?`,
      ansStr,
      `Multiplicamos en línea: (${a} × ${c})/(${b} × ${d}) = ${rawN}/${rawD}${simplifiedNote}.`,
      distractors
    );
  }

  // Variant 2: Dividir fracciones (p. 49 — multiplicación en cruz)
  const maxD = tier === 1 ? 5 : tier === 2 ? 8 : 10;
  const b = rnd(2, maxD);
  const a = rnd(1, b + 1);
  const d = rnd(2, maxD);
  const c = rnd(1, d - 1);
  const rawN = a * d;
  const rawD = b * c;
  const ans = simplifyFraction(rawN, rawD);
  const ansStr = formatFraction(ans.n, ans.d);

  const distractors = buildFractionDistractors(ans.n, ans.d, [
    [a * c, b * d],
    [b * c, a * d],
    [ans.n + 1, ans.d],
    [ans.n, ans.d + 1],
  ]);

  const simplifiedNote = ans.d !== rawD ? ` = ${ansStr}` : '';
  return makeChoiceQuestion(
    `${a}/${b} : ${c}/${d} = ?`,
    ansStr,
    `Multiplicamos en cruz: (${a} × ${d})/(${b} × ${c}) = ${rawN}/${rawD}${simplifiedNote}.`,
    distractors
  );
}

// 5. Conocer los números decimales y fracciones decimales (p. 52)
export function generateDecimalsIntro(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 2);

  // Variant 0: Fracción decimal → número decimal (p. 52)
  if (variant === 0) {
    const scale = tier === 1 ? pickOne([1, 2]) : tier === 2 ? pickOne([1, 2, 3]) : pickOne([2, 3]);
    const den = 10 ** scale;
    let num = rnd(3, tier === 1 ? 95 : 895);
    while (num % 10 === 0) num += 1;

    const answer = formatScaledDecimal(num, scale, { trimTrailingZeros: false });
    const wrongScales = [0, 1, 2, 3, 4].filter((s) => s !== scale);
    const distractors = [];
    const seen = new Set([answer]);
    for (const ws of shuffle(wrongScales)) {
      const str = formatScaledDecimal(num, ws, { trimTrailingZeros: false });
      if (!seen.has(str)) {
        seen.add(str);
        distractors.push(str);
      }
      if (distractors.length === 3) break;
    }

    return makeChoiceQuestion(
      `Expresa la fracción decimal ${num}/${formatIntEs(den)} como número decimal.`,
      answer,
      `${formatIntEs(den)} tiene ${scale} ${scale === 1 ? 'cero' : 'ceros'} → ${scale} ${scale === 1 ? 'cifra decimal' : 'cifras decimales'}: ${answer}.`,
      distractors
    );
  }

  // Variant 1: Número decimal → fracción decimal (p. 52)
  if (variant === 1) {
    const scale = tier === 1 ? pickOne([1, 2]) : pickOne([2, 3]);
    const den = 10 ** scale;
    let num = rnd(4, tier === 1 ? 89 : 459);
    while (num % 10 === 0) num += 1;

    const decStr = formatScaledDecimal(num, scale, { trimTrailingZeros: false });
    const answer = `${num}/${formatIntEs(den)}`;
    const wrongDens = [10, 100, 1000, 10000].filter((d) => d !== den);
    const distractors = wrongDens.slice(0, 3).map((d) => `${num}/${formatIntEs(d)}`);

    return makeChoiceQuestion(
      `¿Qué fracción decimal corresponde a ${decStr}?`,
      answer,
      `${decStr} tiene ${scale} ${scale === 1 ? 'cifra decimal' : 'cifras decimales'}, así que el denominador lleva ${scale} ${scale === 1 ? 'cero' : 'ceros'}: ${answer}.`,
      distractors
    );
  }

  // Variant 2: Comparar números decimales (p. 52)
  const intPart = rnd(2, tier === 3 ? 250 : 45);
  const scale = tier === 1 ? 2 : 3;
  const maxFrac = 10 ** scale - 1;
  const d1 = rnd(1, 8);
  const rawFracs = new Set([
    d1 * 10 ** (scale - 1) + rnd(1, 9),
    d1 * 10 ** (scale - 1) + (scale === 3 ? rnd(10, 89) : rnd(1, 9)),
    (d1 + 1) * 10 ** (scale - 1),
    Math.max(1, d1 * 10 ** (scale - 1) - rnd(1, 9)),
    rnd(1, maxFrac),
  ]);
  const fracs = [...rawFracs].filter((f) => f > 0 && f <= maxFrac).slice(0, 4);
  while (fracs.length < 4) {
    const f = rnd(1, maxFrac);
    if (!fracs.includes(f)) fracs.push(f);
  }

  const values = fracs.map((f) => intPart * 10 ** scale + f);
  const best = Math.max(...values);
  const answer = formatScaledDecimal(best, scale);
  const distractors = values
    .filter((v) => v !== best)
    .map((v) => formatScaledDecimal(v, scale));

  return makeChoiceQuestion(
    '¿Cuál de estos números decimales es mayor?',
    answer,
    `Comparamos parte entera, décimas, centésimas y milésimas en orden: el mayor es ${answer}.`,
    distractors
  );
}

// 6. Sumar y restar números decimales (p. 54)
export function generateDecimalsAddSub(level = 2) {
  const tier = clampLevel(level);
  const isAdd = Math.random() < 0.55;
  const scale = tier === 1 ? 1 : tier === 2 ? 2 : 3;
  const factor = 10 ** scale;

  let a;
  let b;
  if (tier === 1) {
    a = rnd(12, 95);
    b = rnd(11, 85);
  } else if (tier === 2) {
    a = rnd(125, 1950);
    b = rnd(115, 1250);
  } else {
    a = rnd(1250, 18500);
    // Frequently align different decimal lengths like p. 54 (e.g., 17,98 - 0,652)
    b = Math.random() < 0.5 ? rnd(125, 4850) : rnd(12, 480) * 10;
  }

  if (!isAdd && a <= b) {
    const tmp = a;
    a = b + rnd(5, Math.max(15, factor));
    b = tmp;
  }

  const ansUnits = isAdd ? a + b : a - b;
  const ansStr = formatScaledDecimal(ansUnits, scale);
  const aStr = formatScaledDecimal(a, scale);
  const bStr = formatScaledDecimal(b, scale);
  const sym = isAdd ? '+' : '−';

  const distractorUnits = buildIntegerDistractors(ansUnits, {
    min: 1,
    spread: Math.max(10, Math.floor(factor * 1.5)),
    candidates: [
      ansUnits + 1,
      ansUnits - 1,
      ansUnits + 10,
      ansUnits - 10,
      ansUnits + factor,
      ansUnits - factor,
      ansUnits + Math.floor(factor / 10),
      ansUnits - Math.floor(factor / 10),
    ],
  });

  return makeChoiceQuestion(
    `${aStr} ${sym} ${bStr} = ?`,
    ansStr,
    `Alineamos las comas y ${isAdd ? 'sumamos' : 'restamos'} columna a columna: ${aStr} ${sym} ${bStr} = ${ansStr}.`,
    distractorUnits.map((u) => formatScaledDecimal(u, scale))
  );
}

// 7. Multiplicar y dividir números decimales (pp. 56–58)
export function generateDecimalsMulDiv(level = 2) {
  const tier = clampLevel(level);
  const variant = rnd(0, 3);

  // Variant 0: Multiplicación por potencia de 10 (p. 56)
  if (variant === 0) {
    const scale = tier === 1 ? 2 : 3;
    let units = rnd(125, tier === 1 ? 985 : 9875);
    while (units % 10 === 0) units += 1;
    const shift = pickOne(tier === 1 ? [1, 2] : [1, 2, 3]);
    const mult = 10 ** shift;
    const decStr = formatScaledDecimal(units, scale, { trimTrailingZeros: false });

    const formatShifted = (s) => {
      if (s <= scale) {
        return formatScaledDecimal(units, scale - s);
      }
      return formatIntEs(units * 10 ** (s - scale));
    };

    const answer = formatShifted(shift);
    const wrongShifts = [0, 1, 2, 3, 4].filter((s) => s !== shift);
    const distractors = [];
    const seen = new Set([answer]);
    for (const ws of shuffle(wrongShifts)) {
      const str = formatShifted(ws);
      if (!seen.has(str)) {
        seen.add(str);
        distractors.push(str);
      }
      if (distractors.length === 3) break;
    }

    return makeChoiceQuestion(
      `${decStr} × ${formatIntEs(mult)} = ?`,
      answer,
      `Desplazamos la coma ${shift} ${shift === 1 ? 'lugar' : 'lugares'} hacia la derecha: ${answer}.`,
      distractors
    );
  }

  // Variant 1: Cálculo mental del libro — × 0,5 / × 0,25 / × 0,2 / × 0,1 / × 0,01 (pp. 56–57)
  if (variant === 1) {
    const rules =
      tier === 1
        ? [
            { factorStr: '0,5', div: 2, hint: 'dividir entre 2' },
            { factorStr: '0,1', div: 10, hint: 'dividir entre 10' },
          ]
        : [
            { factorStr: '0,5', div: 2, hint: 'dividir entre 2' },
            { factorStr: '0,25', div: 4, hint: 'dividir entre 4' },
            { factorStr: '0,2', div: 5, hint: 'dividir entre 5' },
            { factorStr: '0,1', div: 10, hint: 'dividir entre 10' },
            { factorStr: '0,01', div: 100, hint: 'dividir entre 100' },
          ];

    const rule = pickOne(rules);
    if (rule.div === 10 || rule.div === 100) {
      const scale = rule.div === 10 ? 1 : 2;
      let n = rnd(12, tier === 3 ? 895 : 245);
      while (n % 10 === 0) n += 1;
      const answer = formatScaledDecimal(n, scale);
      const distractors = buildIntegerDistractors(n, {
        min: 1,
        spread: Math.max(15, Math.floor(n * 0.3)),
        candidates: [n * 10, Math.max(1, Math.floor(n / 10)), n + 10, n - 10, n + 1],
      }).map((u) => formatScaledDecimal(u, scale));

      return makeChoiceQuestion(
        `${n} × ${rule.factorStr} = ?`,
        answer,
        `Multiplicar por ${rule.factorStr} equivale a ${rule.hint}: ${n} : ${rule.div} = ${answer}.`,
        distractors
      );
    }

    const quotient = rnd(tier === 1 ? 4 : 8, tier === 3 ? 65 : 35);
    const n = quotient * rule.div;
    const distractors = buildIntegerDistractors(quotient, {
      min: 1,
      spread: Math.max(6, Math.floor(quotient * 0.35)),
      candidates: [quotient * 2, Math.max(1, Math.floor(quotient / 2)), quotient + 2, quotient - 2, n * 2],
    }).map(formatIntEs);

    return makeChoiceQuestion(
      `${formatIntEs(n)} × ${rule.factorStr} = ?`,
      formatIntEs(quotient),
      `Multiplicar por ${rule.factorStr} equivale a ${rule.hint}: ${formatIntEs(n)} : ${rule.div} = ${formatIntEs(quotient)}.`,
      distractors
    );
  }

  // Variant 2: Multiplicar decimal por natural o decimal (p. 56)
  if (variant === 2) {
    if (tier < 3) {
      const aUnits = rnd(12, tier === 1 ? 48 : 85); // 1 decimal
      const b = rnd(2, tier === 1 ? 6 : 9);
      const prod = aUnits * b;
      const ansStr = formatScaledDecimal(prod, 1);
      const aStr = formatScaledDecimal(aUnits, 1);

      const distractors = buildIntegerDistractors(prod, {
        min: 2,
        spread: Math.max(10, b * 4),
        candidates: [prod * 10, prod + b, prod - b, prod + 10, prod - 10, prod + 2],
      }).map((u) => formatScaledDecimal(u, 1));

      return makeChoiceQuestion(
        `${aStr} × ${b} = ?`,
        ansStr,
        `Multiplicamos como naturales (${aUnits} × ${b} = ${prod}) y colocamos 1 cifra decimal: ${ansStr}.`,
        distractors
      );
    }

    const aUnits = rnd(12, 45); // 1 decimal
    const bUnits = rnd(12, 35); // 1 decimal
    const prod = aUnits * bUnits; // 2 decimals
    const ansStr = formatScaledDecimal(prod, 2);
    const aStr = formatScaledDecimal(aUnits, 1);
    const bStr = formatScaledDecimal(bUnits, 1);

    const distractors = buildIntegerDistractors(prod, {
      min: 10,
      spread: 60,
      candidates: [prod + 10, prod - 10, prod + 100, prod - 100, prod + aUnits, prod - bUnits],
    }).map((u) => formatScaledDecimal(u, 2));

    return makeChoiceQuestion(
      `${aStr} × ${bStr} = ?`,
      ansStr,
      `${aUnits} × ${bUnits} = ${prod}; como hay 1 + 1 = 2 cifras decimales en total, el producto es ${ansStr}.`,
      distractors
    );
  }

  // Variant 3: Dividir números decimales (p. 57)
  if (tier < 3) {
    // Decimal ÷ natural (exacto)
    const divisor = rnd(2, tier === 1 ? 5 : 8);
    const qUnits = rnd(12, tier === 1 ? 45 : 95); // 1 decimal
    const dividendUnits = qUnits * divisor;
    const ansStr = formatScaledDecimal(qUnits, 1);
    const divdStr = formatScaledDecimal(dividendUnits, 1);

    const distractors = buildIntegerDistractors(qUnits, {
      min: 2,
      spread: 15,
      candidates: [qUnits + 10, qUnits - 10, qUnits + 1, qUnits - 1, qUnits * 10, qUnits + 2],
    }).map((u) => formatScaledDecimal(u, 1));

    return makeChoiceQuestion(
      `${divdStr} : ${divisor} = ?`,
      ansStr,
      `Dividimos la parte entera y bajamos las décimas colocando la coma en el cociente: ${divdStr} : ${divisor} = ${ansStr}.`,
      distractors
    );
  }

  // Level 3: decimal ÷ decimal (e.g., 6,8 : 0,4 = 68 : 4 = 17, p. 57)
  const divisorTenths = pickOne([2, 3, 4, 5, 6, 8, 9]);
  const quotient = rnd(4, 24);
  const dividendTenths = divisorTenths * quotient;
  const divdStr = formatScaledDecimal(dividendTenths, 1);
  const divsStr = formatScaledDecimal(divisorTenths, 1);

  const distractors = buildIntegerDistractors(quotient, {
    min: 1,
    spread: 8,
    candidates: [quotient * 10, quotient + 1, quotient - 1, quotient + 2, quotient - 2, quotient + divisorTenths],
  }).map(formatIntEs);

  return makeChoiceQuestion(
    `${divdStr} : ${divsStr} = ?`,
    formatIntEs(quotient),
    `Multiplicamos ambos términos por 10: ${dividendTenths} : ${divisorTenths} = ${quotient}.`,
    distractors
  );
}
