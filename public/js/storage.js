export const STORAGE_KEY = 'mqData';
export const CURRENT_SCHEMA_VERSION = 3;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const VALID_DIFFICULTIES = new Set(['auto', 1, 2, 3]);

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
    clean[topic] = { a: answered, c: correct };
  }
  return clean;
}

export function createDefaultData() {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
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
  };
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
