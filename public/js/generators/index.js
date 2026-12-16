import { shuffle } from './utils.js';
import { generateMultiplication, generateDivision } from './basics.js';
import {
  generateMultiples,
  generateDivisors,
  generateDivisibility,
  generatePrimes,
  generateLcm,
  generateGcd,
} from './unit2.js';

export const GENERATORS = {
  multiplication: generateMultiplication,
  division: generateDivision,
  multiples: generateMultiples,
  divisors: generateDivisors,
  divisibility: generateDivisibility,
  primes: generatePrimes,
  lcm: generateLcm,
  gcd: generateGcd,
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
  const seenPrompts = new Set();

  for (const topic of orderedTopics) {
    const level =
      typeof getDifficultyForTopic === 'function'
        ? getDifficultyForTopic(topic)
        : getDifficultyForTopic;

    let question = null;
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidate = generateQuestion(topic, level);
      if (!seenPrompts.has(candidate.q)) {
        question = candidate;
        break;
      }
      question = candidate;
    }
    seenPrompts.add(question.q);
    questions.push(question);
  }

  return questions;
}
