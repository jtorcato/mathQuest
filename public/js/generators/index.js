import { shuffle } from './utils.js';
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

export function generateQuestion(topic, level = 2) {
  const fn = GENERATORS[topic];
  if (!fn) {
    throw new Error(`Unknown exercise topic: "${topic}"`);
  }
  const normalizedLevel = level === 1 || level === 3 ? level : 2;
  return { ...fn(normalizedLevel), topic, difficulty: normalizedLevel };
}

export function generateQuizQuestions(topics, count = 10, getDifficultyForTopic = () => 2) {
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

  const signatureOf = (q) => `${q.q}|${[...q.opts].sort().join(',')}`;

  for (const topic of orderedTopics) {
    const level =
      typeof getDifficultyForTopic === 'function'
        ? getDifficultyForTopic(topic)
        : getDifficultyForTopic;

    let question = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = generateQuestion(topic, level);
      if (!seenSignatures.has(signatureOf(candidate))) {
        question = candidate;
        break;
      }
      question = candidate;
    }
    seenSignatures.add(signatureOf(question));
    questions.push(question);
  }

  return questions;
}
