import { rnd, buildIntegerDistractors, makeChoiceQuestion } from './utils.js';

export function generateMultiplication(level = 2) {
  let a;
  let b;

  if (level === 1) {
    a = rnd(2, 9);
    b = rnd(2, 9);
  } else if (level === 3) {
    a = rnd(11, 25);
    b = rnd(3, 9);
  } else {
    a = rnd(3, 12);
    b = rnd(3, 12);
  }

  const ans = a * b;

  const distractors = buildIntegerDistractors(ans, {
    min: 2,
    spread: Math.max(8, Math.floor(ans * 0.25)),
    candidates: [
      (a + 1) * b,
      (a - 1) * b,
      a * (b + 1),
      a * (b - 1),
      ans + 2,
      ans - 2,
      ans + 10,
      ans - 10,
      ans + 1,
      ans - 1,
    ],
  });

  return makeChoiceQuestion(
    `${a} × ${b} = ?`,
    ans,
    `${a} × ${b} = ${ans} (${a} grupos de ${b}).`,
    distractors
  );
}

export function generateDivision(level = 2) {
  let b;
  let ans;

  if (level === 1) {
    b = rnd(2, 9);
    ans = rnd(2, 9);
  } else if (level === 3) {
    b = rnd(4, 12);
    ans = rnd(11, 25);
  } else {
    b = rnd(3, 12);
    ans = rnd(3, 12);
  }

  const a = b * ans;

  const distractors = buildIntegerDistractors(ans, {
    min: 1,
    max: Math.max(25, ans + 8),
    spread: 5,
    candidates: [ans - 2, ans - 1, ans + 1, ans + 2, ans + 3, b],
  });

  return makeChoiceQuestion(
    `${a} ÷ ${b} = ?`,
    ans,
    `${a} ÷ ${b} = ${ans}, porque ${b} × ${ans} = ${a}.`,
    distractors
  );
}
