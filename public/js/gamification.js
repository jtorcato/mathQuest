import { getSubjectById } from './curriculum.js';
import {
  toLocalDateKey,
  normalizeDays,
  recordWorksheetBlockCompletion,
} from './storage.js';
import { WORKSHEET_COMPLETION_BONUS_XP } from './banks/ficha-repaso.js';

export const XP_PER_CORRECT = 10;
export const XP_PER_LEVEL = 100;
export const DAILY_BONUS_XP = 25;

export const DIFFICULTY_META = {
  auto: { id: 'auto', label: 'Adaptativo', emoji: '✨', desc: 'Sube automáticamente según tu dominio' },
  1: { id: 1, label: 'Explorador', emoji: '🌱', desc: 'Números base para ganar confianza' },
  2: { id: 2, label: 'Maestro', emoji: '🚀', desc: 'Nivel estándar de 6.º de Primaria' },
  3: { id: 3, label: 'Campeón', emoji: '👑', desc: 'Retos avanzados y cálculo rápido' },
};

function dateKeyToUtcMs(key) {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysBetweenKeys(earlierKey, laterKey) {
  const diffMs = dateKeyToUtcMs(laterKey) - dateKeyToUtcMs(earlierKey);
  return Math.round(diffMs / 86400000);
}

export function getLevel(xp) {
  return Math.floor(Math.max(0, xp) / XP_PER_LEVEL) + 1;
}

export function getLevelProgress(xp) {
  const safeXp = Math.max(0, xp);
  const level = getLevel(safeXp);
  const current = safeXp % XP_PER_LEVEL;
  const remaining = XP_PER_LEVEL - current;
  const pct = Math.round((current / XP_PER_LEVEL) * 100);
  return { level, current, target: XP_PER_LEVEL, remaining, pct };
}

export function getAccuracy(correct, answered) {
  if (!answered || answered <= 0) return null;
  return Math.round((correct / answered) * 100);
}

export function getTopicDifficulty(topic, data) {
  if (data && (data.difficulty === 1 || data.difficulty === 2 || data.difficulty === 3)) {
    return data.difficulty;
  }
  const stats = data?.byTopic?.[topic];
  if (!stats || stats.a < 5) return 1;
  const pct = Math.round((stats.c / stats.a) * 100);
  if (stats.a >= 12 && pct >= 85) return 3;
  if (pct >= 75) return 2;
  return 1;
}

export function getEffectiveStreak(data, now = new Date()) {
  const todayKey = toLocalDateKey(now);
  const days = normalizeDays(data.days);
  if (!days.length) {
    return 0;
  }

  const lastDay = days[days.length - 1];
  const gap = daysBetweenKeys(lastDay, todayKey);

  // Active streak only if the student played today (gap === 0) or yesterday (gap === 1)
  if (gap > 1) {
    return 0;
  }

  let consecutive = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (daysBetweenKeys(days[i - 1], days[i]) === 1) {
      consecutive++;
    } else {
      break;
    }
  }

  return Math.max(consecutive, data.streak || 0);
}

export function isDailyCompletedToday(data, now = new Date()) {
  const todayKey = toLocalDateKey(now);
  return Boolean(data.dailyCompletedDate && data.dailyCompletedDate === todayKey);
}

export function recordQuizCompletionDay(data, now = new Date()) {
  const todayKey = toLocalDateKey(now);
  const days = normalizeDays(data.days);

  if (days.includes(todayKey)) {
    data.days = days;
    data.streak = Math.max(1, getEffectiveStreak(data, now));
    data.bestStreak = Math.max(data.bestStreak || 0, data.streak);
    return data;
  }

  const lastDay = days.length ? days[days.length - 1] : null;
  const gap = lastDay ? daysBetweenKeys(lastDay, todayKey) : null;
  if (gap === 1) {
    const previousStreak = Math.max(1, getEffectiveStreak(data, now));
    data.streak = previousStreak + 1;
  } else {
    data.streak = 1;
  }

  data.bestStreak = Math.max(data.bestStreak || 0, data.streak);
  days.push(todayKey);
  days.sort();
  data.days = days.slice(-365);
  return data;
}

export function applyQuizCompletionRewards(data, session, now = new Date()) {
  const previousBadgeIds = new Set(
    Array.isArray(session.initialBadgeIds)
      ? session.initialBadgeIds
      : getUnlockedBadges(data, now).map((badge) => badge.id)
  );
  const levelBefore =
    typeof session.initialLevel === 'number'
      ? session.initialLevel
      : getLevel(Math.max(0, data.xp - session.xp));

  recordQuizCompletionDay(data, now);

  let dailyBonusAwarded = 0;
  if (session.modeId === 'daily' && !isDailyCompletedToday(data, now)) {
    dailyBonusAwarded = DAILY_BONUS_XP;
    data.xp += DAILY_BONUS_XP;
    data.dailyCompletedDate = toLocalDateKey(now);
    data.dailyCompletions = (data.dailyCompletions || 0) + 1;
  }

  let worksheetBonusAwarded = 0;
  if (session.worksheetBlockId) {
    const { firstTime } = recordWorksheetBlockCompletion(
      data,
      session.worksheetBlockId,
      session.correct,
      session.questions.length,
      now
    );
    if (firstTime) {
      worksheetBonusAwarded = WORKSHEET_COMPLETION_BONUS_XP;
      data.xp += WORKSHEET_COMPLETION_BONUS_XP;
    }
  }

  if (session.questions.length > 0 && session.correct === session.questions.length) {
    data.perfectQuizzes = (data.perfectQuizzes || 0) + 1;
  }

  const levelAfter = getLevel(data.xp);
  const leveledUp = levelAfter > levelBefore;
  const newBadges = getUnlockedBadges(data, now).filter(
    (badge) => !previousBadgeIds.has(badge.id)
  );

  return {
    dailyBonusAwarded,
    worksheetBonusAwarded,
    leveledUp,
    newLevel: levelAfter,
    newBadges,
  };
}

export function getSubjectMastery(subject, byTopic = {}) {
  let total = 0;
  let correct = 0;
  for (const topic of subject.topics) {
    const stats = byTopic[topic];
    if (!stats) continue;
    total += stats.a || 0;
    correct += stats.c || 0;
  }
  return {
    total,
    correct,
    pct: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function getAllBadges(data, now = new Date()) {
  const effectiveStreak = getEffectiveStreak(data, now);
  const topStreak = Math.max(effectiveStreak, data.bestStreak || 0);
  const u1 = getSubjectById('u1');
  const u2 = getSubjectById('u2');
  const u3 = getSubjectById('u3');
  const u1Mastery = u1 ? getSubjectMastery(u1, data.byTopic) : { total: 0, pct: 0 };
  const u2Mastery = u2 ? getSubjectMastery(u2, data.byTopic) : { total: 0, pct: 0 };
  const u3Mastery = u3 ? getSubjectMastery(u3, data.byTopic) : { total: 0, pct: 0 };

  return [
    {
      id: 'first-step',
      icon: '🌱',
      label: 'Primer paso',
      unlocked: data.answered >= 1,
      hint: 'Responde 1 pregunta',
    },
    {
      id: 'ten-correct',
      icon: '🎯',
      label: '10 aciertos',
      unlocked: data.correct >= 10,
      hint: `${Math.min(data.correct, 10)}/10 aciertos`,
    },
    {
      id: 'xp-100',
      icon: '⚡',
      label: '100 XP',
      unlocked: data.xp >= 100,
      hint: `${Math.min(data.xp, 100)}/100 XP`,
    },
    {
      id: 'xp-500',
      icon: '💎',
      label: '500 XP',
      unlocked: data.xp >= 500,
      hint: `${Math.min(data.xp, 500)}/500 XP`,
    },
    {
      id: 'xp-1000',
      icon: '🏆',
      label: '1000 XP',
      unlocked: data.xp >= 1000,
      hint: `${Math.min(data.xp, 1000)}/1000 XP`,
    },
    {
      id: 'streak-3',
      icon: '🔥',
      label: '3 días seguidos',
      unlocked: topStreak >= 3,
      hint: `${Math.min(topStreak, 3)}/3 días`,
    },
    {
      id: 'streak-7',
      icon: '☄️',
      label: '7 días seguidos',
      unlocked: topStreak >= 7,
      hint: `${Math.min(topStreak, 7)}/7 días`,
    },
    {
      id: 'perfect-round',
      icon: '💯',
      label: 'Ronda perfecta',
      unlocked: (data.perfectQuizzes || 0) >= 1,
      hint: 'Logra 10/10 en un reto',
    },
    {
      id: 'u1-master',
      icon: '🔢',
      label: 'Maestro Unidad 1',
      unlocked: u1Mastery.total >= 12 && u1Mastery.pct >= 80,
      hint:
        u1Mastery.total < 12
          ? `${u1Mastery.total}/12 preguntas en U1`
          : `${u1Mastery.pct}% (meta 80%)`,
    },
    {
      id: 'u2-master',
      icon: '🧩',
      label: 'Maestro Unidad 2',
      unlocked: u2Mastery.total >= 12 && u2Mastery.pct >= 80,
      hint:
        u2Mastery.total < 12
          ? `${u2Mastery.total}/12 preguntas en U2`
          : `${u2Mastery.pct}% (meta 80%)`,
    },
    {
      id: 'u3-master',
      icon: '🍕',
      label: 'Maestro Unidad 3',
      unlocked: u3Mastery.total >= 12 && u3Mastery.pct >= 80,
      hint:
        u3Mastery.total < 12
          ? `${u3Mastery.total}/12 preguntas en U3`
          : `${u3Mastery.pct}% (meta 80%)`,
    },
  ];
}

export function getUnlockedBadges(data, now = new Date()) {
  return getAllBadges(data, now).filter((badge) => badge.unlocked);
}
