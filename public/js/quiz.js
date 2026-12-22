import { getUnitIdForTopic, getActiveTopics } from './curriculum.js';
import {
  XP_PER_CORRECT,
  getLevel,
  getTopicDifficulty,
  getUnlockedBadges,
} from './gamification.js';
import { computeTopicDifficulties, getUnresolvedMistakes, getWeakTopics } from './analytics.js';
import { generateQuizQuestions } from './generators/index.js';
import { shuffle } from './generators/utils.js';

export const QUIZ_LENGTH = 10;

function makeId(prefix) {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function hashPromptKey(topic, prompt) {
  let h = 2166136261;
  const text = `${topic}|${prompt}`;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `m_${(h >>> 0).toString(36)}`;
}

export function normalizeUserAnswer(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');
}

export function isAnswerMatch(selectedValue, expectedAnswer, format = 'choice') {
  const selTrim = String(selectedValue ?? '').trim();
  const expTrim = String(expectedAnswer ?? '').trim();
  if (selTrim === expTrim) return true;
  if (format !== 'input') return false;

  const selNorm = normalizeUserAnswer(selTrim);
  const expNorm = normalizeUserAnswer(expTrim);
  if (!selNorm) return false;
  if (selNorm === expNorm) return true;

  if (/^-?\d+(\.\d+)?$/.test(selNorm) && /^-?\d+(\.\d+)?$/.test(expNorm)) {
    return Math.abs(Number(selNorm) - Number(expNorm)) < 1e-9;
  }
  return false;
}

export function createQuizSession(modeId, topics, playerData = null, length = QUIZ_LENGTH, nowMs = Date.now()) {
  const getLevelForTopic = (topic) => (playerData ? getTopicDifficulty(topic, playerData) : 2);
  const seenBankIds = playerData?.seenBankIds || [];
  return {
    id: makeId('s'),
    modeId,
    difficultyMode: playerData?.difficulty ?? 'auto',
    questions: generateQuizQuestions(topics, length, getLevelForTopic, { seenBankIds }),
    index: 0,
    xp: 0,
    correct: 0,
    locked: false,
    finished: false,
    startedAt: new Date(nowMs).toISOString(),
    startedAtMs: nowMs,
    questionShownAtMs: nowMs,
    items: [],
    resolvedMistakeIds: [],
    seenBankIdsThisRun: [],
    initialLevel: playerData ? getLevel(playerData.xp) : 1,
    initialBadgeIds: playerData ? getUnlockedBadges(playerData).map((b) => b.id) : [],
  };
}

export function createReviewQuizSession(playerData, length = QUIZ_LENGTH, nowMs = Date.now()) {
  const unresolved = getUnresolvedMistakes(playerData?.mistakes || []);
  const selectedMistakes = unresolved.slice(0, Math.min(5, length));

  const reviewQuestions = selectedMistakes.map((m) => ({
    q: m.prompt,
    a: String(m.correctAnswer),
    opts: m.format === 'boolean' ? ['Verdadero', 'Falso'] : shuffle([...(m.options || [])]),
    explain: m.explain,
    topic: m.topic,
    difficulty: m.difficulty || 2,
    format: m.format || (m.options?.length === 2 ? 'boolean' : 'choice'),
    source: 'mistake-review',
    mistakeId: m.id,
    ...(m.visual ? { visual: m.visual } : {}),
  }));

  const remaining = Math.max(0, length - reviewQuestions.length);
  let extraQuestions = [];
  if (remaining > 0) {
    const difficulties = computeTopicDifficulties(
      playerData?.byTopic,
      playerData?.recentSessions,
      playerData?.mistakes
    );
    const weakTopics = getWeakTopics(difficulties, 3);
    const topicsPool = weakTopics.length > 0 ? weakTopics : getActiveTopics();
    const getLevelForTopic = (topic) => (playerData ? getTopicDifficulty(topic, playerData) : 1);
    extraQuestions = generateQuizQuestions(topicsPool, remaining, getLevelForTopic, {
      seenBankIds: playerData?.seenBankIds || [],
    });
  }

  return {
    id: makeId('s'),
    modeId: 'review',
    difficultyMode: playerData?.difficulty ?? 'auto',
    questions: shuffle([...reviewQuestions, ...extraQuestions]),
    index: 0,
    xp: 0,
    correct: 0,
    locked: false,
    finished: false,
    startedAt: new Date(nowMs).toISOString(),
    startedAtMs: nowMs,
    questionShownAtMs: nowMs,
    items: [],
    resolvedMistakeIds: [],
    seenBankIdsThisRun: [],
    initialLevel: playerData ? getLevel(playerData.xp) : 1,
    initialBadgeIds: playerData ? getUnlockedBadges(playerData).map((b) => b.id) : [],
  };
}

export function createWorksheetQuizSession(block, playerData = null, nowMs = Date.now()) {
  if (!block || !Array.isArray(block.questions) || block.questions.length === 0) {
    throw new Error('Invalid worksheet block.');
  }

  const questions = block.questions.map((item, idx) => ({
    q: item.q,
    a: String(item.a),
    opts: shuffle([...item.opts]),
    explain: item.explain,
    steps: Array.isArray(item.steps) ? [...item.steps] : [],
    topic: block.topic,
    difficulty: 2,
    format: 'choice',
    source: 'worksheet',
    worksheetBlockId: block.id,
    worksheetIndex: idx + 1,
  }));

  return {
    id: makeId('s'),
    modeId: block.id,
    worksheetBlockId: block.id,
    worksheetDay: block.day,
    theory: block.theory,
    difficultyMode: 'ficha',
    questions,
    index: 0,
    xp: 0,
    correct: 0,
    locked: false,
    finished: false,
    startedAt: new Date(nowMs).toISOString(),
    startedAtMs: nowMs,
    questionShownAtMs: nowMs,
    items: [],
    resolvedMistakeIds: [],
    seenBankIdsThisRun: [],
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

export function submitAnswer(session, selectedValue, playerData, nowMs = Date.now()) {
  if (!session || session.locked || session.finished) {
    return null;
  }

  const question = getCurrentQuestion(session);
  if (!question) return null;

  session.locked = true;
  const format = question.format || 'choice';
  const selectedStr = String(selectedValue ?? '').trim();
  const isCorrect = isAnswerMatch(selectedStr, question.a, format);
  const responseTimeMs = Math.max(0, Math.min(600000, nowMs - (session.questionShownAtMs || nowMs)));

  if (question.bankId) {
    session.seenBankIdsThisRun = session.seenBankIdsThisRun || [];
    session.seenBankIdsThisRun.push(question.bankId);
  }

  if (isCorrect) {
    session.correct += 1;
    session.xp += XP_PER_CORRECT;
    if (question.mistakeId) {
      session.resolvedMistakeIds = session.resolvedMistakeIds || [];
      session.resolvedMistakeIds.push(question.mistakeId);
    }
  }

  const unitId = getUnitIdForTopic(question.topic);
  const item = {
    topic: question.topic,
    unitId,
    difficulty: question.difficulty || 2,
    format,
    source: question.source || 'generator',
    prompt: question.q,
    options: [...(question.opts || [])],
    correctAnswer: question.a,
    selectedAnswer: selectedStr,
    isCorrect,
    explain: question.explain,
    responseTimeMs,
    answeredAt: new Date(nowMs).toISOString(),
    ...(question.visual ? { visual: question.visual } : {}),
  };
  session.items.push(item);

  if (playerData) {
    playerData.answered += 1;
    if (!playerData.byTopic[question.topic]) {
      playerData.byTopic[question.topic] = { a: 0, c: 0, t: 0 };
    }
    playerData.byTopic[question.topic].a += 1;
    playerData.byTopic[question.topic].t =
      (playerData.byTopic[question.topic].t || 0) + responseTimeMs;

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
    steps: question.steps || [],
    xpEarned: isCorrect ? XP_PER_CORRECT : 0,
    responseTimeMs,
    item,
  };
}

export function advanceSession(session, nowMs = Date.now()) {
  if (!session || session.finished) {
    return { done: true };
  }
  if (session.index < session.questions.length - 1) {
    session.index += 1;
    session.locked = false;
    session.questionShownAtMs = nowMs;
    return { done: false };
  }
  session.finished = true;
  return { done: true };
}

export function buildSessionRecord(session, rewards = {}, nowMs = Date.now()) {
  const topicBreakdown = {};
  for (const item of session.items || []) {
    if (!topicBreakdown[item.topic]) {
      topicBreakdown[item.topic] = { a: 0, c: 0, t: 0 };
    }
    topicBreakdown[item.topic].a += 1;
    if (item.isCorrect) topicBreakdown[item.topic].c += 1;
    topicBreakdown[item.topic].t += item.responseTimeMs || 0;
  }

  const durationSec = Math.max(
    1,
    Math.round((nowMs - (session.startedAtMs || nowMs)) / 1000)
  );

  return {
    id: session.id || makeId('s'),
    modeId: session.modeId,
    difficultyMode: session.difficultyMode ?? 'auto',
    startedAt: session.startedAt || new Date(nowMs).toISOString(),
    finishedAt: new Date(nowMs).toISOString(),
    durationSec,
    totalQuestions: session.items.length || session.questions.length,
    correctCount: session.correct,
    xpEarned: session.xp,
    bonusXP: (rewards.dailyBonusAwarded || 0) + (rewards.worksheetBonusAwarded || 0),
    topicBreakdown,
    items: (session.items || []).map((item) => ({ ...item })),
  };
}

export function extractSessionMistakes(sessionRecord) {
  const mistakes = [];
  for (const item of sessionRecord.items || []) {
    if (item.isCorrect) continue;
    mistakes.push({
      id: hashPromptKey(item.topic, item.prompt),
      topic: item.topic,
      unitId: item.unitId,
      difficulty: item.difficulty,
      format: item.format || 'choice',
      prompt: item.prompt,
      options: [...(item.options || [])],
      correctAnswer: item.correctAnswer,
      lastSelectedAnswer: item.selectedAnswer,
      explain: item.explain,
      lastMissedAt: item.answeredAt || sessionRecord.finishedAt,
      missCount: 1,
      resolved: false,
      ...(item.visual ? { visual: item.visual } : {}),
    });
  }
  return mistakes;
}

export function getQuizSummary(session, rewards = {}) {
  const total = session.questions.length;
  const correct = session.correct;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const bonusXP = (rewards.dailyBonusAwarded || 0) + (rewards.worksheetBonusAwarded || 0);
  const bonusLabel =
    rewards.worksheetBonusAwarded > 0
      ? `📋 ¡Bloque diario de ficha completado! +${rewards.worksheetBonusAwarded} XP`
      : rewards.dailyBonusAwarded > 0
        ? `🚀 ¡Bono de misión diaria! +${rewards.dailyBonusAwarded} XP`
        : '';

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
    bonusLabel,
    pct,
    emoji,
    headline,
    isWorksheet: Boolean(session.worksheetBlockId),
    worksheetBlockId: session.worksheetBlockId || null,
    worksheetDay: session.worksheetDay || null,
    leveledUp: Boolean(rewards.leveledUp),
    newLevel: rewards.newLevel || null,
    newBadges: rewards.newBadges || [],
  };
}
