import {
  XP_PER_CORRECT,
  getLevel,
  getTopicDifficulty,
  getUnlockedBadges,
} from './gamification.js';
import { generateQuizQuestions } from './generators/index.js';

export const QUIZ_LENGTH = 10;

export function createQuizSession(modeId, topics, playerData = null, length = QUIZ_LENGTH) {
  const getLevelForTopic = (topic) => (playerData ? getTopicDifficulty(topic, playerData) : 2);
  return {
    modeId,
    questions: generateQuizQuestions(topics, length, getLevelForTopic),
    index: 0,
    xp: 0,
    correct: 0,
    locked: false,
    finished: false,
    initialLevel: playerData ? getLevel(playerData.xp) : 1,
    initialBadgeIds: playerData ? getUnlockedBadges(playerData).map((b) => b.id) : [],
  };
}

export function getCurrentQuestion(session) {
  if (!session || session.index < 0 || session.index >= session.questions.length) {
    return null;
  }
  return session.questions[session.index];
}

export function submitAnswer(session, selectedValue, playerData) {
  if (!session || session.locked || session.finished) {
    return null;
  }

  const question = getCurrentQuestion(session);
  if (!question) return null;

  session.locked = true;
  const isCorrect = String(selectedValue) === question.a;

  if (isCorrect) {
    session.correct += 1;
    session.xp += XP_PER_CORRECT;
  }

  if (playerData) {
    playerData.answered += 1;
    if (!playerData.byTopic[question.topic]) {
      playerData.byTopic[question.topic] = { a: 0, c: 0 };
    }
    playerData.byTopic[question.topic].a += 1;

    if (isCorrect) {
      playerData.correct += 1;
      playerData.xp += XP_PER_CORRECT;
      playerData.byTopic[question.topic].c += 1;
    }
  }

  return {
    isCorrect,
    correctAnswer: question.a,
    explain: question.explain,
    xpEarned: isCorrect ? XP_PER_CORRECT : 0,
  };
}

export function advanceSession(session) {
  if (!session || session.finished) {
    return { done: true };
  }
  if (session.index < session.questions.length - 1) {
    session.index += 1;
    session.locked = false;
    return { done: false };
  }
  session.finished = true;
  return { done: true };
}

export function getQuizSummary(session, rewards = {}) {
  const total = session.questions.length;
  const correct = session.correct;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const bonusXP = rewards.dailyBonusAwarded || 0;

  let emoji = '💪';
  let headline = '¡Sigue entrenando!';
  if (pct === 100) {
    emoji = '👑';
    headline = '¡Ronda perfecta!';
  } else if (pct >= 80) {
    emoji = '🏆';
    headline = '¡Misión conquistada!';
  } else if (pct >= 50) {
    emoji = '⭐';
    headline = '¡Buen trabajo!';
  }

  return {
    total,
    correct,
    xp: session.xp + bonusXP,
    bonusXP,
    pct,
    emoji,
    headline,
    leveledUp: Boolean(rewards.leveledUp),
    newLevel: rewards.newLevel || null,
    newBadges: rewards.newBadges || [],
  };
}
