export function rnd(min, max) {
  const lo = Math.ceil(min);
  const hi = Math.floor(max);
  if (hi < lo) {
    throw new RangeError(`Invalid random range: [${min}, ${max}]`);
  }
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickOne(list) {
  return list[rnd(0, list.length - 1)];
}

export function pickUnique(list, count) {
  return shuffle(list).slice(0, count);
}

export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export function lcm(a, b) {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / gcd(a, b);
}

export function getDivisors(n) {
  const divisors = [];
  for (let i = 1; i <= n; i++) {
    if (n % i === 0) divisors.push(i);
  }
  return divisors;
}

export function isPrime(n) {
  if (!Number.isInteger(n) || n < 2) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

export function smallestFactor(n) {
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return i;
  }
  return n;
}

export function buildIntegerDistractors(
  answer,
  {
    count = 3,
    min = 1,
    max = Number.MAX_SAFE_INTEGER,
    candidates = [],
    spread = 10,
    filter = () => true,
  } = {}
) {
  const chosen = new Set();

  const tryAdd = (value) => {
    if (
      Number.isInteger(value) &&
      value !== answer &&
      value >= min &&
      value <= max &&
      !chosen.has(value) &&
      filter(value)
    ) {
      chosen.add(value);
      return true;
    }
    return false;
  };

  for (const candidate of shuffle(candidates)) {
    if (chosen.size >= count) break;
    tryAdd(candidate);
  }

  let currentSpread = Math.max(3, Math.floor(spread));
  for (let attempt = 0; attempt < 200 && chosen.size < count; attempt++) {
    if (attempt > 0 && attempt % 40 === 0) {
      currentSpread *= 2;
    }
    const lo = Math.max(min, answer - currentSpread);
    const hi = Math.min(max, answer + currentSpread);
    if (lo <= hi) {
      tryAdd(rnd(lo, hi));
    }
  }

  // Deterministic fallback scan around answer so generation always terminates
  for (let delta = 1; delta <= 500 && chosen.size < count; delta++) {
    tryAdd(answer + delta);
    if (chosen.size < count) tryAdd(answer - delta);
  }

  if (chosen.size < count) {
    throw new Error(`Could not generate ${count} valid distractors for ${answer}`);
  }

  return [...chosen].slice(0, count);
}

export function makeChoiceQuestion(q, answer, explain, distractors) {
  const answerStr = String(answer);
  const uniqueDistractors = [];
  const seen = new Set([answerStr]);

  for (const d of distractors) {
    const str = String(d);
    if (!seen.has(str)) {
      seen.add(str);
      uniqueDistractors.push(str);
    }
    if (uniqueDistractors.length === 3) break;
  }

  if (uniqueDistractors.length < 3) {
    throw new Error(`Question requires 3 unique distractors: "${q}"`);
  }

  return {
    q,
    a: answerStr,
    opts: shuffle([answerStr, ...uniqueDistractors]),
    explain,
  };
}
