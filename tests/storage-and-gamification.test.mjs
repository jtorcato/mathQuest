import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STORAGE_KEY,
  CURRENT_SCHEMA_VERSION,
  loadData,
  saveData,
  migrateData,
  mergePlayerData,
  normalizeEmail,
  parseDateKey,
  toLocalDateKey,
} from '../public/js/storage.js';
import {
  DAILY_BONUS_XP,
  getLevel,
  getLevelProgress,
  getAccuracy,
  getTopicDifficulty,
  getEffectiveStreak,
  isDailyCompletedToday,
  recordQuizCompletionDay,
  applyQuizCompletionRewards,
  getSubjectMastery,
  getAllBadges,
  getUnlockedBadges,
} from '../public/js/gamification.js';
import { getSubjectById } from '../public/js/curriculum.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

test('migrates legacy v2 mqData preserving XP, stats, name, bestStreak, and legacy toDateString days', () => {
  const legacyPayload = {
    xp: 240,
    answered: 30,
    correct: 24,
    streak: 4,
    byTopic: {
      multiplication: { a: 15, c: 12 },
      multiples: { a: 15, c: 12 },
    },
    days: ['Mon Dec 14 2026', 'Tue Dec 15 2026'],
    name: '  Sofía  ',
  };

  const storage = createMemoryStorage({
    [STORAGE_KEY]: JSON.stringify(legacyPayload),
  });

  const loaded = loadData(storage);
  assert.equal(loaded.schemaVersion, CURRENT_SCHEMA_VERSION);
  assert.equal(loaded.xp, 240);
  assert.equal(loaded.answered, 30);
  assert.equal(loaded.correct, 24);
  assert.equal(loaded.streak, 4);
  assert.equal(loaded.bestStreak, 4);
  assert.equal(loaded.difficulty, 'auto');
  assert.equal(loaded.perfectQuizzes, 0);
  assert.equal(loaded.dailyCompletedDate, null);
  assert.equal(loaded.name, 'Sofía');
  assert.deepEqual(loaded.days, ['2026-12-14', '2026-12-15']);
  assert.deepEqual(loaded.byTopic.multiplication, { a: 15, c: 12 });
});

test('recovers safely from corrupted localStorage JSON', () => {
  const storage = createMemoryStorage({ [STORAGE_KEY]: '{broken-json' });
  const loaded = loadData(storage);
  assert.equal(loaded.xp, 0);
  assert.equal(loaded.answered, 0);
  assert.equal(loaded.difficulty, 'auto');
  assert.deepEqual(loaded.days, []);
});

test('saveData round-trips new v3 fields cleanly', () => {
  const storage = createMemoryStorage();
  const data = migrateData({
    xp: 150,
    answered: 15,
    correct: 15,
    name: 'Leo',
    difficulty: 3,
    perfectQuizzes: 2,
    dailyCompletedDate: '2026-12-16',
    dailyCompletions: 4,
  });
  assert.equal(saveData(data, storage), true);
  const reloaded = loadData(storage);
  assert.equal(reloaded.xp, 150);
  assert.equal(reloaded.name, 'Leo');
  assert.equal(reloaded.difficulty, 3);
  assert.equal(reloaded.perfectQuizzes, 2);
  assert.equal(reloaded.dailyCompletedDate, '2026-12-16');
  assert.equal(reloaded.dailyCompletions, 4);
});

test('parseDateKey handles valid ISO dates, legacy Date strings, and rejects invalid dates', () => {
  assert.equal(parseDateKey('2026-12-16'), '2026-12-16');
  assert.equal(parseDateKey('Wed Dec 16 2026'), '2026-12-16');
  assert.equal(parseDateKey('2026-02-30'), null);
  assert.equal(parseDateKey('not-a-date'), null);
  assert.equal(toLocalDateKey(new Date(2026, 11, 16)), '2026-12-16');
});

test('streak increments on consecutive days, stays idempotent same day, resets on missed days, tracks bestStreak, and has no 30-day cap', () => {
  const data = migrateData({});
  const day1 = new Date(2026, 11, 10, 10, 0);
  const day1Evening = new Date(2026, 11, 10, 20, 0);
  const day2 = new Date(2026, 11, 11, 11, 0);
  const day5 = new Date(2026, 11, 14, 11, 0);

  recordQuizCompletionDay(data, day1);
  assert.equal(data.streak, 1);
  assert.equal(data.bestStreak, 1);

  recordQuizCompletionDay(data, day1Evening);
  assert.equal(data.streak, 1);
  assert.deepEqual(data.days, ['2026-12-10']);

  recordQuizCompletionDay(data, day2);
  assert.equal(data.streak, 2);
  assert.equal(data.bestStreak, 2);

  assert.equal(getEffectiveStreak(data, day5), 0);
  recordQuizCompletionDay(data, day5);
  assert.equal(data.streak, 1);
  assert.equal(data.bestStreak, 2);

  const longRun = migrateData({});
  for (let i = 0; i < 35; i++) {
    recordQuizCompletionDay(longRun, new Date(2026, 0, 1 + i, 12, 0));
  }
  assert.equal(longRun.streak, 35);
  assert.equal(longRun.bestStreak, 35);
});

test('adaptive difficulty progresses from 1 -> 2 -> 3 by topic mastery and respects manual override', () => {
  const data = migrateData({
    difficulty: 'auto',
    byTopic: {
      multiples: { a: 3, c: 3 },
      divisors: { a: 6, c: 5 },
      lcm: { a: 14, c: 13 },
      gcd: { a: 14, c: 9 },
    },
  });

  assert.equal(getTopicDifficulty('multiplication', data), 1);
  assert.equal(getTopicDifficulty('multiples', data), 1); // < 5 attempts
  assert.equal(getTopicDifficulty('divisors', data), 2); // >= 5 attempts & >= 75%
  assert.equal(getTopicDifficulty('lcm', data), 3); // >= 12 attempts & >= 85%
  assert.equal(getTopicDifficulty('gcd', data), 1); // < 75%

  data.difficulty = 3;
  assert.equal(getTopicDifficulty('multiplication', data), 3);
  data.difficulty = 1;
  assert.equal(getTopicDifficulty('lcm', data), 1);
});

test('daily mission bonus awards once per day and tracks level-ups, perfect rounds, and badges', () => {
  const now = new Date(2026, 11, 16, 15, 0);
  const data = migrateData({ xp: 0, answered: 0, correct: 0 });

  assert.equal(isDailyCompletedToday(data, now), false);

  // Simulate answering 10/10 questions during a daily quiz
  data.answered = 10;
  data.correct = 10;
  data.xp = 100;

  const session = {
    modeId: 'daily',
    questions: new Array(10).fill({}),
    correct: 10,
    xp: 100,
    initialLevel: 1,
    initialBadgeIds: [],
  };

  const rewards1 = applyQuizCompletionRewards(data, session, now);
  assert.equal(rewards1.dailyBonusAwarded, DAILY_BONUS_XP);
  assert.equal(data.xp, 100 + DAILY_BONUS_XP);
  assert.equal(data.perfectQuizzes, 1);
  assert.equal(isDailyCompletedToday(data, now), true);
  assert.equal(rewards1.leveledUp, true);
  assert.equal(rewards1.newLevel, 2);
  const unlockedIds = rewards1.newBadges.map((b) => b.id);
  assert.ok(unlockedIds.includes('first-step'));
  assert.ok(unlockedIds.includes('ten-correct'));
  assert.ok(unlockedIds.includes('xp-100'));
  assert.ok(unlockedIds.includes('perfect-round'));

  // Replaying daily on the same day does NOT award bonus twice
  const rewards2 = applyQuizCompletionRewards(
    data,
    {
      ...session,
      initialLevel: getLevel(data.xp),
      initialBadgeIds: getUnlockedBadges(data, now).map((b) => b.id),
    },
    now
  );
  assert.equal(rewards2.dailyBonusAwarded, 0);
});

test('subject mastery, level progress, accuracy, and full badge catalog compute accurately', () => {
  const basics = getSubjectById('basics');
  const mastery = getSubjectMastery(basics, {
    multiplication: { a: 1, c: 1 },
    division: { a: 9, c: 0 },
  });
  assert.deepEqual(mastery, { total: 10, correct: 1, pct: 10 });

  assert.deepEqual(getLevelProgress(240), {
    level: 3,
    current: 40,
    target: 100,
    remaining: 60,
    pct: 40,
  });
  assert.equal(getAccuracy(0, 0), null);
  assert.equal(getAccuracy(7, 10), 70);

  const now = new Date(2026, 11, 16, 12, 0);
  const fullData = migrateData({
    xp: 1050,
    answered: 120,
    correct: 105,
    streak: 7,
    bestStreak: 7,
    perfectQuizzes: 2,
    byTopic: {
      powers: { a: 12, c: 11 },
      multiples: { a: 12, c: 10 },
      fractionsAddSub: { a: 12, c: 10 },
    },
    days: [
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
      '2026-12-14',
      '2026-12-15',
      '2026-12-16',
    ],
  });
  const allBadges = getAllBadges(fullData, now);
  assert.equal(allBadges.length, 11);
  assert.equal(getUnlockedBadges(fullData, now).length, 11);
});

test('mergePlayerData preserves pre-cloud local progress and isolates distinct users on shared devices', () => {
  // First-time sign-in with local pre-cloud progress (ownerUid: null) merges into cloud
  const localGuest = migrateData({
    xp: 180,
    answered: 20,
    correct: 18,
    name: 'Tomás',
    days: ['2026-12-16'],
    byTopic: { multiples: { a: 10, c: 9 } },
  });
  const mergedFirst = mergePlayerData(localGuest, null, 'uid-tomas');
  assert.equal(mergedFirst.ownerUid, 'uid-tomas');
  assert.equal(mergedFirst.xp, 180);
  assert.equal(mergedFirst.name, 'Tomás');

  // Same user syncing offline + cloud unions days and preserves higher stats
  const remoteTomas = migrateData({
    ownerUid: 'uid-tomas',
    xp: 250,
    answered: 30,
    correct: 25,
    days: ['2026-12-15'],
    parentEmail: 'padre@example.com',
    byTopic: { multiples: { a: 15, c: 12 }, powers: { a: 10, c: 8 } },
  });
  const mergedSame = mergePlayerData(mergedFirst, remoteTomas, 'uid-tomas');
  assert.equal(mergedSame.xp, 250);
  assert.deepEqual(mergedSame.days, ['2026-12-15', '2026-12-16']);
  assert.equal(mergedSame.parentEmail, 'padre@example.com');
  assert.equal(mergedSame.byTopic.powers.a, 10);

  // Different user (parent) signing in on Tomas's device does NOT absorb Tomas's XP
  const remoteParent = migrateData({
    ownerUid: 'uid-parent',
    xp: 0,
    answered: 0,
    correct: 0,
    name: 'Papá',
  });
  const mergedDifferent = mergePlayerData(mergedSame, remoteParent, 'uid-parent');
  assert.equal(mergedDifferent.ownerUid, 'uid-parent');
  assert.equal(mergedDifferent.xp, 0);
  assert.equal(mergedDifferent.name, 'Papá');

  assert.equal(normalizeEmail('  Padre@Example.COM '), 'padre@example.com');
  assert.equal(normalizeEmail('invalid-email'), null);
});
