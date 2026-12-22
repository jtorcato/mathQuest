export const STORAGE_KEY = 'mqData';
export const CURRENT_SCHEMA_VERSION = 4;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_DIFFICULTIES = new Set(['auto', 1, 2, 3]);
const MAX_LOCAL_SESSIONS = 30;
const MAX_LOCAL_MISTAKES = 50;
const MAX_SEEN_BANK_IDS = 500;

export function toLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) {
    return null;
  }
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDateKey(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (ISO_DATE_RE.test(trimmed)) {
    const [y, m, d] = trimmed.split('-').map(Number);
    const check = new Date(y, m - 1, d);
    if (
      check.getFullYear() === y &&
      check.getMonth() === m - 1 &&
      check.getDate() === d
    ) {
      return trimmed;
    }
    return null;
  }
  const parsed = new Date(trimmed);
  return toLocalDateKey(parsed);
}

export function normalizeDays(rawDays) {
  if (!Array.isArray(rawDays)) return [];
  const unique = new Set();
  for (const entry of rawDays) {
    const key = parseDateKey(entry);
    if (key) unique.add(key);
  }
  return [...unique].sort();
}

export function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return EMAIL_RE.test(cleaned) ? cleaned : null;
}

function sanitizeNumber(value, fallback = 0) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? Math.floor(value)
    : fallback;
}

function sanitizeDifficulty(value) {
  if (VALID_DIFFICULTIES.has(value)) return value;
  const asNum = Number(value);
  if (VALID_DIFFICULTIES.has(asNum)) return asNum;
  return 'auto';
}

function sanitizeByTopic(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [topic, stats] of Object.entries(raw)) {
    if (!stats || typeof stats !== 'object') continue;
    const answered = sanitizeNumber(stats.a, 0);
    const correct = Math.min(sanitizeNumber(stats.c, 0), answered);
    const totalTimeMs = sanitizeNumber(stats.t, 0);
    clean[topic] = totalTimeMs > 0 ? { a: answered, c: correct, t: totalTimeMs } : { a: answered, c: correct };
  }
  return clean;
}

function sanitizeSessions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((s) => s && typeof s === 'object' && typeof s.id === 'string')
    .slice(0, MAX_LOCAL_SESSIONS);
}

function sanitizeMistakes(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((m) => m && typeof m === 'object' && typeof m.id === 'string')
    .slice(0, MAX_LOCAL_MISTAKES);
}

function sanitizeSeenBankIds(raw) {
  if (!Array.isArray(raw)) return [];
  const unique = new Set();
  for (const id of raw) {
    if (typeof id === 'string' && id.trim()) unique.add(id.trim());
  }
  return [...unique].slice(-MAX_SEEN_BANK_IDS);
}

function sanitizeWorksheetProgress(raw) {
  const clean = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return clean;
  for (const [blockId, entry] of Object.entries(raw)) {
    if (!entry || typeof entry !== 'object') continue;
    const total = sanitizeNumber(entry.total, 5) || 5;
    const bestCorrect = Math.min(total, sanitizeNumber(entry.bestCorrect, 0));
    const attempts = sanitizeNumber(entry.attempts, 1);
    const completedAt = typeof entry.completedAt === 'string' && entry.completedAt ? entry.completedAt : null;
    clean[blockId] = { completedAt, bestCorrect, total, attempts };
  }
  return clean;
}

function mergeWorksheetProgress(localMap, remoteMap) {
  const merged = {};
  const ids = new Set([...Object.keys(localMap || {}), ...Object.keys(remoteMap || {})]);
  for (const id of ids) {
    const l = localMap?.[id];
    const r = remoteMap?.[id];
    if (!l) {
      merged[id] = { ...r };
      continue;
    }
    if (!r) {
      merged[id] = { ...l };
      continue;
    }
    const total = Math.max(l.total || 5, r.total || 5);
    merged[id] = {
      completedAt: l.completedAt || r.completedAt || null,
      bestCorrect: Math.min(total, Math.max(l.bestCorrect || 0, r.bestCorrect || 0)),
      total,
      attempts: Math.max(l.attempts || 0, r.attempts || 0),
    };
  }
  return merged;
}

export function createDefaultData() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    ownerUid: null,
    xp: 0,
    answered: 0,
    correct: 0,
    streak: 0,
    bestStreak: 0,
    byTopic: {},
    days: [],
    name: '',
    difficulty: 'auto',
    perfectQuizzes: 0,
    dailyCompletedDate: null,
    dailyCompletions: 0,
    parentEmail: null,
    seenBankIds: [],
    worksheetProgress: {},
    recentSessions: [],
    mistakes: [],
  };
}

export function migrateData(raw) {
  const base = createDefaultData();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return base;
  }

  const answered = sanitizeNumber(raw.answered, 0);
  const correct = Math.min(sanitizeNumber(raw.correct, 0), answered);
  const streak = sanitizeNumber(raw.streak, 0);
  const bestStreak = Math.max(sanitizeNumber(raw.bestStreak, 0), streak);
  const dailyCompletedDate = parseDateKey(raw.dailyCompletedDate);

  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    ownerUid: typeof raw.ownerUid === 'string' && raw.ownerUid.trim() ? raw.ownerUid.trim() : null,
    xp: sanitizeNumber(raw.xp, 0),
    answered,
    correct,
    streak,
    bestStreak,
    byTopic: sanitizeByTopic(raw.byTopic),
    days: normalizeDays(raw.days),
    name: typeof raw.name === 'string' ? raw.name.trim().slice(0, 20) : '',
    difficulty: sanitizeDifficulty(raw.difficulty),
    perfectQuizzes: sanitizeNumber(raw.perfectQuizzes, 0),
    dailyCompletedDate,
    dailyCompletions: sanitizeNumber(raw.dailyCompletions, 0),
    parentEmail: normalizeEmail(raw.parentEmail),
    seenBankIds: sanitizeSeenBankIds(raw.seenBankIds),
    worksheetProgress: sanitizeWorksheetProgress(raw.worksheetProgress),
    recentSessions: sanitizeSessions(raw.recentSessions),
    mistakes: sanitizeMistakes(raw.mistakes),
  };
}

function mergeByTopic(localMap, remoteMap) {
  const merged = {};
  const topics = new Set([...Object.keys(localMap || {}), ...Object.keys(remoteMap || {})]);
  for (const topic of topics) {
    const l = localMap?.[topic] || { a: 0, c: 0, t: 0 };
    const r = remoteMap?.[topic] || { a: 0, c: 0, t: 0 };
    const a = Math.max(l.a || 0, r.a || 0);
    const c = Math.min(a, Math.max(l.c || 0, r.c || 0));
    const t = Math.max(l.t || 0, r.t || 0);
    merged[topic] = t > 0 ? { a, c, t } : { a, c };
  }
  return merged;
}

function mergeSessions(localSessions = [], remoteSessions = []) {
  const byId = new Map();
  for (const s of [...remoteSessions, ...localSessions]) {
    if (s && typeof s.id === 'string') {
      byId.set(s.id, s);
    }
  }
  return [...byId.values()]
    .sort((a, b) => String(b.finishedAt || '').localeCompare(String(a.finishedAt || '')))
    .slice(0, MAX_LOCAL_SESSIONS);
}

function mergeMistakes(localMistakes = [], remoteMistakes = []) {
  const byId = new Map();
  for (const m of [...remoteMistakes, ...localMistakes]) {
    if (!m || typeof m.id !== 'string') continue;
    const prev = byId.get(m.id);
    if (!prev || String(m.lastMissedAt || '') >= String(prev.lastMissedAt || '')) {
      byId.set(m.id, m);
    }
  }
  return [...byId.values()]
    .sort((a, b) => String(b.lastMissedAt || '').localeCompare(String(a.lastMissedAt || '')))
    .slice(0, MAX_LOCAL_MISTAKES);
}

/**
 * Safely merges local and remote player profiles for the same user (or first-time cloud migration).
 * If localData belongs to a different signed-in user (localData.ownerUid !== targetUid),
 * returns remoteData cleanly so two users on a shared device never mix progress.
 */
export function mergePlayerData(localRaw, remoteRaw, targetUid = null) {
  const local = migrateData(localRaw);
  const remote = remoteRaw ? migrateData(remoteRaw) : null;

  if (targetUid && local.ownerUid && local.ownerUid !== targetUid) {
    const clean = remote || createDefaultData();
    clean.ownerUid = targetUid;
    return clean;
  }

  if (!remote) {
    return { ...local, ownerUid: targetUid || local.ownerUid };
  }

  const days = normalizeDays([...(remote.days || []), ...(local.days || [])]).slice(-365);
  const latestDaily = [local.dailyCompletedDate, remote.dailyCompletedDate]
    .filter(Boolean)
    .sort()
    .pop() || null;

  const answered = Math.max(local.answered, remote.answered);
  const correct = Math.min(answered, Math.max(local.correct, remote.correct));

  return migrateData({
    ownerUid: targetUid || remote.ownerUid || local.ownerUid,
    xp: Math.max(local.xp, remote.xp),
    answered,
    correct,
    streak: Math.max(local.streak, remote.streak),
    bestStreak: Math.max(local.bestStreak, remote.bestStreak, local.streak, remote.streak),
    byTopic: mergeByTopic(local.byTopic, remote.byTopic),
    days,
    name: remote.name || local.name,
    difficulty: remote.difficulty !== 'auto' ? remote.difficulty : local.difficulty,
    perfectQuizzes: Math.max(local.perfectQuizzes, remote.perfectQuizzes),
    dailyCompletedDate: latestDaily,
    dailyCompletions: Math.max(local.dailyCompletions, remote.dailyCompletions),
    parentEmail: remote.parentEmail || local.parentEmail,
    seenBankIds: sanitizeSeenBankIds([...(remote.seenBankIds || []), ...(local.seenBankIds || [])]),
    worksheetProgress: mergeWorksheetProgress(local.worksheetProgress, remote.worksheetProgress),
    recentSessions: mergeSessions(local.recentSessions, remote.recentSessions),
    mistakes: mergeMistakes(local.mistakes, remote.mistakes),
  });
}

export function recordSeenBankIds(data, ids = []) {
  if (!Array.isArray(ids) || ids.length === 0) return data;
  data.seenBankIds = sanitizeSeenBankIds([...(data.seenBankIds || []), ...ids]);
  return data;
}

export function recordWorksheetBlockCompletion(
  data,
  blockId,
  correctCount,
  totalQuestions,
  now = new Date()
) {
  if (!blockId) return { firstTime: false };
  if (!data.worksheetProgress || typeof data.worksheetProgress !== 'object') {
    data.worksheetProgress = {};
  }
  const prev = data.worksheetProgress[blockId];
  const firstTime = !prev || !prev.completedAt;
  const isoNow = now instanceof Date ? now.toISOString() : new Date(now).toISOString();

  data.worksheetProgress[blockId] = {
    completedAt: prev?.completedAt || isoNow,
    bestCorrect: Math.max(prev?.bestCorrect || 0, correctCount || 0),
    total: totalQuestions || prev?.total || 5,
    attempts: (prev?.attempts || 0) + 1,
  };
  return { firstTime };
}

export function appendLocalSession(data, sessionRecord, newMistakes = []) {
  data.recentSessions = mergeSessions([sessionRecord], data.recentSessions || []);
  if (newMistakes.length > 0) {
    data.mistakes = mergeMistakes(newMistakes, data.mistakes || []);
  }
  return data;
}

export function markLocalMistakesResolved(data, mistakeIds = []) {
  if (!Array.isArray(mistakeIds) || mistakeIds.length === 0 || !Array.isArray(data.mistakes)) {
    return data;
  }
  const idSet = new Set(mistakeIds);
  data.mistakes = data.mistakes.map((m) =>
    m && idSet.has(m.id) ? { ...m, resolved: true, resolvedAt: new Date().toISOString() } : m
  );
  return data;
}

export function loadData(storage = globalThis.localStorage) {
  if (!storage) return createDefaultData();
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultData();
    const parsed = JSON.parse(raw);
    return migrateData(parsed);
  } catch {
    return createDefaultData();
  }
}

export function saveData(data, storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    const normalized = migrateData(data);
    storage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    return true;
  } catch {
    return false;
  }
}

export function clearData(storage = globalThis.localStorage) {
  if (!storage) return false;
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
