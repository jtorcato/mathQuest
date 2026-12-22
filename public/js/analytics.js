import { TOPIC_NAMES, getUnitIdForTopic, getSubjectById } from './curriculum.js';
import { getWorksheetBlockById } from './banks/ficha-repaso.js';

export function getUnresolvedMistakes(mistakes = []) {
  if (!Array.isArray(mistakes)) return [];
  return mistakes
    .filter((m) => m && !m.resolved && typeof m.prompt === 'string')
    .sort((a, b) => {
      const countDiff = (b.missCount || 1) - (a.missCount || 1);
      if (countDiff !== 0) return countDiff;
      return String(b.lastMissedAt || '').localeCompare(String(a.lastMissedAt || ''));
    });
}

export function computeTopicDifficulties(byTopic = {}, recentSessions = [], mistakes = []) {
  const recentByTopic = {};
  for (const session of recentSessions || []) {
    for (const item of session.items || []) {
      if (!item || !item.topic) continue;
      if (!recentByTopic[item.topic]) {
        recentByTopic[item.topic] = [];
      }
      if (recentByTopic[item.topic].length < 20) {
        recentByTopic[item.topic].push(item);
      }
    }
  }

  const mistakesByTopic = {};
  for (const m of getUnresolvedMistakes(mistakes)) {
    mistakesByTopic[m.topic] = (mistakesByTopic[m.topic] || 0) + (m.missCount || 1);
  }

  const allTopics = new Set([
    ...Object.keys(byTopic || {}),
    ...Object.keys(recentByTopic),
    ...Object.keys(mistakesByTopic),
  ]);

  const results = [];

  for (const topic of allTopics) {
    const overall = byTopic?.[topic] || { a: 0, c: 0, t: 0 };
    const recentItems = recentByTopic[topic] || [];
    const answered = Math.max(overall.a || 0, recentItems.length);
    if (answered === 0 && !mistakesByTopic[topic]) continue;

    const correct = overall.a > 0
      ? Math.min(overall.c || 0, overall.a)
      : recentItems.filter((i) => i.isCorrect).length;
    const accuracyPct = answered > 0 ? Math.round((correct / answered) * 100) : 0;

    let recentAccuracyPct = accuracyPct;
    if (recentItems.length >= 3) {
      const recentCorrect = recentItems.filter((i) => i.isCorrect).length;
      recentAccuracyPct = Math.round((recentCorrect / recentItems.length) * 100);
    }

    let avgTimeSec = null;
    if (overall.a > 0 && overall.t > 0) {
      avgTimeSec = Math.round((overall.t / overall.a / 1000) * 10) / 10;
    } else if (recentItems.length > 0) {
      const timed = recentItems.filter((i) => typeof i.responseTimeMs === 'number' && i.responseTimeMs > 0);
      if (timed.length > 0) {
        const sumMs = timed.reduce((acc, i) => acc + i.responseTimeMs, 0);
        avgTimeSec = Math.round((sumMs / timed.length / 1000) * 10) / 10;
      }
    }

    const unresolvedMistakes = mistakesByTopic[topic] || 0;
    const effectiveAccuracy = Math.round(accuracyPct * 0.4 + recentAccuracyPct * 0.6);
    const slowPenalty = avgTimeSec !== null && avgTimeSec > 10 ? Math.min(15, (avgTimeSec - 10) * 1.5) : 0;
    const mistakePenalty = Math.min(30, unresolvedMistakes * 7);
    const struggleScore = Math.round((100 - effectiveAccuracy) + mistakePenalty + slowPenalty);

    let level = 'mastered';
    let statusLabel = 'Dominado';
    if (effectiveAccuracy < 65 || unresolvedMistakes >= 3) {
      level = 'needs-work';
      statusLabel = 'Necesita refuerzo';
    } else if (effectiveAccuracy < 85 || unresolvedMistakes >= 1) {
      level = 'in-progress';
      statusLabel = 'En progreso';
    }

    const unitId = getUnitIdForTopic(topic);
    const subject = getSubjectById(unitId);

    results.push({
      topic,
      topicName: TOPIC_NAMES[topic] || topic,
      unitId,
      unitName: subject ? subject.name : '',
      answered,
      correct,
      accuracyPct,
      recentAccuracyPct,
      avgTimeSec,
      unresolvedMistakes,
      struggleScore,
      level,
      statusLabel,
    });
  }

  return results.sort((a, b) => b.struggleScore - a.struggleScore || a.accuracyPct - b.accuracyPct);
}

export function getWeakTopics(difficulties = [], maxCount = 3) {
  const priority = difficulties.filter(
    (d) => d.level === 'needs-work' || d.level === 'in-progress'
  );
  const source = priority.length > 0 ? priority : difficulties;
  return source.slice(0, maxCount).map((d) => d.topic);
}

export function formatDurationEs(totalSeconds) {
  const sec = Math.max(0, Math.round(totalSeconds || 0));
  if (sec < 60) return `${sec} s`;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return rem > 0 ? `${mins} min ${rem} s` : `${mins} min`;
}

export function formatDateTimeEs(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  const months = [
    'ene', 'feb', 'mar', 'abr', 'may', 'jun',
    'jul', 'ago', 'sep', 'oct', 'nov', 'dic',
  ];
  const day = date.getDate();
  const month = months[date.getMonth()];
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} · ${hh}:${mm}`;
}

export function formatModeNameEs(modeId) {
  if (modeId === 'daily') return '🚀 Despegue diario';
  if (modeId === 'review') return '🔁 Repaso de fallos';
  const block = getWorksheetBlockById(modeId);
  if (block) return `📋 Día ${block.day} · ${block.title}`;
  const subject = getSubjectById(modeId);
  return subject ? `${subject.emoji} ${subject.name}` : modeId;
}
