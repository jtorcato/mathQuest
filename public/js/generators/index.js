import { shuffle, pickOne } from './utils.js';
import { getBankQuestionsForTopic } from '../banks/primer-trimestre.js';
import { generateMultiplication, generateDivision } from './basics.js';
import {
  generateBigNumbers,
  generateAddSubProps,
  generateMulDivProps,
  generatePowers,
  generateCombinedOps,
} from './unit1.js';
import {
  generateMultiples,
  generateDivisors,
  generateDivisibility,
  generatePrimes,
  generateLcm,
  generateGcd,
} from './unit2.js';
import {
  generateFractionsIntro,
  generateFractionsCompare,
  generateFractionsAddSub,
  generateFractionsMulDiv,
  generateDecimalsIntro,
  generateDecimalsAddSub,
  generateDecimalsMulDiv,
} from './unit3.js';

export const GENERATORS = {
  // Entrenamiento básico
  multiplication: generateMultiplication,
  division: generateDivision,

  // Unidad 1: Una entre cien mil millones
  bigNumbers: generateBigNumbers,
  addSubProps: generateAddSubProps,
  mulDivProps: generateMulDivProps,
  powers: generatePowers,
  combinedOps: generateCombinedOps,

  // Unidad 2: Divide y vencerás
  multiples: generateMultiples,
  divisors: generateDivisors,
  divisibility: generateDivisibility,
  primes: generatePrimes,
  lcm: generateLcm,
  gcd: generateGcd,

  // Unidad 3: A una décima del oro
  fractionsIntro: generateFractionsIntro,
  fractionsCompare: generateFractionsCompare,
  fractionsAddSub: generateFractionsAddSub,
  fractionsMulDiv: generateFractionsMulDiv,
  decimalsIntro: generateDecimalsIntro,
  decimalsAddSub: generateDecimalsAddSub,
  decimalsMulDiv: generateDecimalsMulDiv,
};

const INPUT_ELIGIBLE_TOPICS = new Set([
  'multiplication',
  'division',
  'combinedOps',
  'lcm',
  'gcd',
  'decimalsAddSub',
]);

const SIMPLE_NUMERIC_ANSWER_RE = /^[\d ]+(,\d+)?$/;

export function generateQuestion(topic, level = 2) {
  const fn = GENERATORS[topic];
  if (!fn) {
    throw new Error(`Unknown exercise topic: "${topic}"`);
  }
  const normalizedLevel = level === 1 || level === 3 ? level : 2;
  return {
    format: 'choice',
    source: 'generator',
    ...fn(normalizedLevel),
    topic,
    difficulty: normalizedLevel,
  };
}

function hydrateBankItem(item) {
  const opts =
    item.format === 'boolean'
      ? ['Verdadero', 'Falso']
      : shuffle([...item.opts]);
  return {
    q: item.q,
    a: String(item.a),
    opts,
    explain: item.explain,
    topic: item.topic,
    difficulty: item.difficulty,
    format: item.format || 'choice',
    source: 'ai-bank',
    bankId: item.id,
    ...(item.visual ? { visual: item.visual } : {}),
  };
}

export function generateQuizQuestions(
  topics,
  count = 10,
  getDifficultyForTopic = () => 2,
  { seenBankIds = [], includeBank = true, includeInput = true } = {}
) {
  if (!Array.isArray(topics) || topics.length === 0) {
    throw new Error('Cannot generate a quiz without topics.');
  }

  const plannedTopics = [];
  const shuffledBase = shuffle(topics);
  for (let i = 0; i < count; i++) {
    plannedTopics.push(shuffledBase[i % shuffledBase.length]);
  }
  const orderedTopics = shuffle(plannedTopics);

  const questions = [];
  const seenSignatures = new Set();
  const usedBankIds = new Set(Array.isArray(seenBankIds) ? seenBankIds : []);
  const roundBankIds = new Set();

  let bankCount = 0;
  const maxBankCount = includeBank ? Math.min(3, Math.floor(count * 0.35)) : 0;
  let inputCount = 0;
  const maxInputCount = includeInput ? Math.min(2, Math.floor(count * 0.2)) : 0;

  const signatureOf = (q) => `${q.q}|${[...(q.opts || [])].sort().join(',')}`;

  for (const topic of orderedTopics) {
    const level =
      typeof getDifficultyForTopic === 'function'
        ? getDifficultyForTopic(topic)
        : getDifficultyForTopic;

    let chosen = null;

    // Mix in curated word problems & True/False challenges from the curriculum bank
    if (bankCount < maxBankCount && Math.random() < 0.45) {
      const bankPool = getBankQuestionsForTopic(topic, level, usedBankIds).filter(
        (item) => !roundBankIds.has(item.id)
      );
      if (bankPool.length > 0) {
        const picked = pickOne(bankPool);
        const hydrated = hydrateBankItem(picked);
        if (!seenSignatures.has(signatureOf(hydrated))) {
          chosen = hydrated;
          roundBankIds.add(picked.id);
          usedBankIds.add(picked.id);
          bankCount += 1;
        }
      }
    }

    if (!chosen) {
      for (let attempt = 0; attempt < 25; attempt++) {
        const candidate = generateQuestion(topic, level);
        if (!seenSignatures.has(signatureOf(candidate))) {
          chosen = candidate;
          break;
        }
        chosen = candidate;
      }

      // Occasionally turn clean arithmetic drills into direct numeric input
      if (
        inputCount < maxInputCount &&
        chosen.format === 'choice' &&
        !chosen.visual &&
        INPUT_ELIGIBLE_TOPICS.has(topic) &&
        SIMPLE_NUMERIC_ANSWER_RE.test(chosen.a) &&
        Math.random() < 0.25
      ) {
        chosen = { ...chosen, format: 'input' };
        inputCount += 1;
      }
    }

    seenSignatures.add(signatureOf(chosen));
    questions.push(chosen);
  }

  return questions;
}
