import test from 'node:test';
import assert from 'node:assert/strict';
import * as core from '../src/game.js';

test('dayKey uses Taiwan calendar midnight, not host timezone', () => {
  assert.equal(core.dayKey(new Date('2026-12-31T15:59:59.999Z')), '2026-12-31');
  assert.equal(core.dayKey(new Date('2026-12-31T16:00:00.000Z')), '2027-01-01');
  assert.equal(core.dayKey(new Date('2024-02-28T16:00:00Z')), '2024-02-29');
  assert.match(core.dayKey(), /^\d{4}-\d{2}-\d{2}$/);
});

const practice = (game, today, targetDay = today, answered = 10) =>
  core.completePractice(game, { today, targetDay, answered, mode: targetDay < today ? 'makeup' : 'daily' });

test('daily practice is immutable, idempotent, and awards at 3/6/9 days', () => {
  let game = core.createGame('2026-01-01');
  for (let i = 1; i <= 9; i++) {
    const date = `2026-01-0${i}`;
    const before = structuredClone(game);
    const result = practice(game, date);
    assert.deepEqual(game, before);
    assert.equal(result.changed, true);
    assert.equal(result.reward, i % 3 === 0 ? 120 : 20);
    assert.equal(result.cost, 0);
    game = result.game;
    assert.equal(game.totalRewards, Math.floor(i / 3));
    assert.equal(game.gems, 100 * Math.floor(i / 3) + 20 * i);
    const duplicate = practice(game, date);
    assert.deepEqual(duplicate, { game, changed: false, reward: 0, cost: 0 });
  }
});

const chineseError = error => error instanceof Error && /[\u3400-\u9fff]/.test(error.message);

function completed(dates, startDay = dates[0]) {
  return dates.reduce((game, date) => practice(game, date).game, core.createGame(startDay));
}

test('makeup costs 50, can select any historical gap, and is once per Taiwan day', () => {
  const initial = completed(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-10']);
  const first = practice(initial, '2026-01-20', '2026-01-08');
  assert.equal(first.cost, 50);
  assert.equal(first.game.gems, 130);
  assert.equal(first.game.makeupCount, 1);
  assert.equal(first.game.lastMakeupDay, '2026-01-20');
  assert.equal(first.game.days['2026-01-20'], undefined);
  assert.throws(() => practice(first.game, '2026-01-20', '2026-01-04'), chineseError);
  const normal = practice(first.game, '2026-01-20');
  assert.equal(normal.game.days['2026-01-20'], true);
  const next = practice(normal.game, '2026-01-21', '2026-01-04');
  assert.equal(next.game.gems, 100);
  assert.equal(next.game.makeupCount, 2);
  assert.deepEqual(practice(next.game, '2026-01-21', '2026-01-04'), {
    game: next.game, changed: false, reward: 0, cost: 0,
  });
});

test('makeup cannot fund itself with the reward it would create and never mutates failures', () => {
  const game = completed(['2026-01-01', '2026-01-03']);
  const before = structuredClone(game);
  assert.throws(() => practice(game, '2026-01-04', '2026-01-02'), chineseError);
  assert.deepEqual(game, before);
});

test('bridging rewarded historical runs does not double-award either segment', () => {
  const game = completed(['2026-01-01', '2026-01-02', '2026-01-03',
    '2026-01-05', '2026-01-06', '2026-01-07']);
  const result = practice(game, '2026-01-08', '2026-01-04');
  assert.equal(result.reward, 0);
  assert.equal(result.game.totalRewards, 2);
  assert.equal(result.game.gems, 270);
  const earns = practice(completed(['2026-01-01', '2026-01-02', '2026-01-03',
    '2026-01-05', '2026-01-06']), '2026-01-07', '2026-01-04');
  assert.equal(earns.reward, 100);
  assert.equal(earns.game.gems, 250);
});

test('Gregorian inputs and exercise size are validated before even duplicate requests', () => {
  for (const date of ['2023-02-29', '2024-02-30', '2026-04-31', '2026-00-01',
    '2026-13-01', '2026-1-01', '0000-01-01', '', null, 20260101]) {
    assert.throws(() => core.createGame(date), chineseError);
    assert.throws(() => practice(core.createGame('2026-01-01'), date), chineseError);
  }
  assert.throws(() => core.dayKey(new Date(NaN)), chineseError);
  assert.throws(() => core.dayKey('2026-01-01'), chineseError);
  const game = completed(['2026-01-01', '2026-01-02', '2026-01-03']);
  for (const answered of [0, 9, 10.5, '10', NaN, Infinity, null]) {
    assert.throws(() => practice(game, '2026-01-04', '2026-01-04', answered), chineseError);
    assert.throws(() => practice(game, '2026-01-04', '2026-01-01', answered), chineseError);
  }
  assert.equal(practice(game, '2026-01-04', '2026-01-04', 11).changed, true);
  assert.throws(() => practice(game, '2026-01-04', '2026-01-05'), chineseError);
  assert.throws(() => practice(game, '2026-01-04', '2025-12-31'), chineseError);
  assert.throws(() => core.completePractice(game, null), chineseError);
  assert.throws(() => core.completePractice(game), chineseError);
});

test('malformed or inconsistent persisted games fail closed without repairing progress', () => {
  const valid = completed(['2026-01-01', '2026-01-02', '2026-01-03']);
  const malformed = [null, [], {}, { ...valid, version: 2 }, { ...valid, startDay: 'bad' },
    { ...valid, days: [] }, { ...valid, days: { '2026-01-01': false } },
    { ...valid, days: { '2026-02-30': true } }, { ...valid, days: { '2025-12-31': true } },
    { ...valid, totalRewards: 0 }, { ...valid, totalRewards: 2 },
    { ...valid, gems: 99 }, { ...valid, gems: -1 }, { ...valid, makeupCount: -1 },
    { ...valid, makeupCount: 0.5 }, { ...valid, lastMakeupDay: '2026-01-03' },
    { ...valid, makeupCount: 1, gems: 50, lastMakeupDay: '' },
    { ...valid, makeupCount: 1, gems: 50, lastMakeupDay: '2026-01-01' },
    { ...valid, makeupCount: 1, gems: 50, lastMakeupDay: '2026-01-05' }];
  for (const game of malformed) {
    const before = structuredClone(game);
    assert.throws(() => practice(game, '2026-01-04'), chineseError);
    assert.deepEqual(game, before);
  }
  assert.throws(() => practice(valid, '2026-01-02'), chineseError);
});

test('view keeps yesterday alive, resets after a gap, and tracks best independently', () => {
  const empty = core.createGame('2026-01-01');
  assert.deepEqual(core.gameView(empty, '2026-01-01'), {
    streak: 0, bestStreak: 0, completedToday: false, nextRewardIn: 3, completedDays: 0,
  });
  const game = completed(['2026-01-01', '2026-01-02', '2026-01-03', '2026-01-05']);
  const before = structuredClone(game);
  assert.deepEqual(core.gameView(game, '2026-01-05'), {
    streak: 1, bestStreak: 3, completedToday: true, nextRewardIn: 2, completedDays: 4,
  });
  assert.equal(core.gameView(game, '2026-01-06').streak, 1);
  assert.equal(core.gameView(game, '2026-01-07').streak, 0);
  const three = completed(['2026-01-01', '2026-01-02', '2026-01-03']);
  assert.equal(core.gameView(three, '2026-01-03').nextRewardIn, 3);
  assert.deepEqual(game, before);
  assert.throws(() => core.gameView(null, '2026-01-01'), chineseError);
  assert.throws(() => core.gameView(empty, 'bad'), chineseError);
});

test('month, year, Gregorian century leap rules, and DST boundaries retain contiguous dates', () => {
  for (const dates of [
    ['2024-02-28', '2024-02-29', '2024-03-01'],
    ['2026-12-31', '2027-01-01', '2027-01-02'],
    ['2026-04-30', '2026-05-01', '2026-05-02'],
    ['2026-03-07', '2026-03-08', '2026-03-09'],
    ['2000-02-28', '2000-02-29', '2000-03-01'],
    ['0099-12-31', '0100-01-01', '0100-01-02'],
  ]) {
    const game = completed(dates);
    assert.equal(game.totalRewards, 1);
    assert.equal(core.gameView(game, dates[2]).streak, 3);
  }
  assert.throws(() => core.createGame('1900-02-29'), chineseError);
  assert.throws(() => core.createGame('2100-02-29'), chineseError);
});

test('transaction retry re-evaluates latest state without duplicate reward or makeup charge', () => {
  const base = completed(['2026-01-01', '2026-01-02']);
  const firstAttempt = practice(base, '2026-01-03');
  assert.equal(practice(base, '2026-01-03').reward, 120);
  const retry = practice(firstAttempt.game, '2026-01-03');
  assert.equal(retry.reward, 0);
  assert.equal(retry.game.gems, 160);
  const normal = practice(firstAttempt.game, '2026-01-06');
  const makeup = practice(normal.game, '2026-01-06', '2026-01-04');
  assert.equal(makeup.game.days['2026-01-06'], true);
  assert.equal(makeup.game.gems, 130);
  const makeupRetry = practice(makeup.game, '2026-01-06', '2026-01-04');
  assert.equal(makeupRetry.changed, false);
  assert.equal(makeupRetry.cost, 0);
  assert.equal(makeupRetry.game.makeupCount, 1);
  assert.throws(() => practice(makeup.game, '2026-01-06', '2026-01-05'), chineseError);
});

test('makeup requires all ten answers even with sufficient gems and leaves frozen input untouched', () => {
  const game = completed(['2026-01-01', '2026-01-02', '2026-01-03']);
  Object.freeze(game.days);
  Object.freeze(game);
  for (const answered of [9, undefined, 10.1, '10']) {
    assert.throws(() => core.completePractice(game, {
      today: '2026-01-06', targetDay: '2026-01-04', answered, mode: 'makeup',
    }), chineseError);
  }
  const result = practice(game, '2026-01-06', '2026-01-04');
  assert.equal(game.gems, 160);
  assert.equal(result.game.gems, 110);
  assert.notEqual(result.game.days, game.days);
});

test('createGame creates the exact empty serializable contract', () => {
  assert.deepEqual(core.createGame('2024-02-29'), {
    version: 1, startDay: '2024-02-29', days: {}, totalRewards: 0,
    gems: 0, makeupCount: 0, lastMakeupDay: '', dailyRewards: 0,
  });
});
