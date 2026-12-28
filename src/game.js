const taipei = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function dayKey(date = new Date()) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) throw new Error('請提供有效的日期時間。');
  const parts = Object.fromEntries(taipei.formatToParts(date).map(p => [p.type, p.value]));
  const result = `${parts.year.padStart(4, '0')}-${parts.month}-${parts.day}`;
  checkDay(result);
  return result;
}

const ordinal = day => Date.parse(`${day}T00:00:00Z`) / 86400000;

function runs(days) {
  const dates = Object.keys(days).sort();
  const lengths = [];
  let previous = -Infinity;
  for (const day of dates) {
    const current = ordinal(day);
    if (current === previous + 1) lengths[lengths.length - 1]++;
    else lengths.push(1);
    previous = current;
  }
  return { dates, lengths };
}

export function completePractice(game, options) {
  if (!plain(options)) throw new Error('請提供完整的練習資料。');
  const { today, targetDay, answered, mode = 'daily' } = options;
  checkDay(today);
  checkDay(targetDay);
  validateGame(game, today);
  if (!['daily', 'makeup'].includes(mode)) throw new Error('練習類型不正確。');
  if (mode === 'daily' && targetDay !== today) throw new Error('日期已切換，這次不會扣寶石。請重新開始今日練習，或自行選擇補簽。');
  if (mode === 'makeup' && targetDay >= today) throw new Error('補簽只能選擇過去漏簽的日期。');
  if (!Number.isSafeInteger(answered) || answered < 10) throw new Error('請先完成至少 10 題練習，才能簽到或補簽。');
  if (targetDay > today) throw new Error('不能簽到未來的日期。');
  if (targetDay < game.startDay) throw new Error('不能補簽首次使用之前的日期。');
  if (game.days[targetDay]) return { game, changed: false, reward: 0, cost: 0 };
  const makeup = targetDay < today;
  const cost = makeup ? 50 : 0;
  if (makeup && game.lastMakeupDay === today) throw new Error('今天已經補簽過，請明天再試。');
  if (makeup && game.gems < cost) throw new Error('寶石不足，補簽需要 50 顆寶石。');
  const days = { ...game.days, [targetDay]: true };
  const totalRewards = runs(days).lengths.reduce((sum, length) => sum + Math.floor(length / 3), 0);
  const dailyRewards = ('dailyRewards' in game ? game.dailyRewards : 0) + Number(!makeup);
  const reward = 100 * (totalRewards - game.totalRewards) + (makeup ? 0 : 20);
  return {
    game: { ...game, days, totalRewards, dailyRewards, gems: game.gems + reward - cost,
      makeupCount: game.makeupCount + Number(makeup),
      lastMakeupDay: makeup ? today : game.lastMakeupDay },
    changed: true, reward, cost,
  };
}

const plain = value => value !== null && typeof value === 'object'
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const natural = value => Number.isSafeInteger(value) && value >= 0;

function checkDay(day) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)
      || day < '0001-01-01' || !Number.isFinite(ordinal(day))
      || new Date(ordinal(day) * 86400000).toISOString().slice(0, 10) !== day) {
    throw new Error('日期格式錯誤，請使用有效的西元日期 YYYY-MM-DD。');
  }
}

function validateGame(game, today) {
  const invalid = () => { throw new Error('遊戲紀錄格式或寶石餘額不一致，請重新載入或聯絡管理員。'); };
  if (!plain(game) || game.version !== 1 || !plain(game.days)) invalid();
  const keys = ['version', 'startDay', 'days', 'totalRewards', 'gems', 'makeupCount', 'lastMakeupDay'];
  if (!keys.every(key => Object.hasOwn(game, key))
      || Object.keys(game).some(key => ![...keys, 'dailyRewards', 'stagePerfectRewards', 'stagePerfectLastLesson'].includes(key))) invalid();
  checkDay(game.startDay);
  if (game.startDay > today) invalid();
  const { dates, lengths } = runs(game.days);
  for (const day of dates) {
    checkDay(day);
    if (game.days[day] !== true || day < game.startDay || day > today) invalid();
  }
  const entitled = lengths.reduce((sum, length) => sum + Math.floor(length / 3), 0);
  const dailyRewards = 'dailyRewards' in game ? game.dailyRewards : 0;
  const stage = 'stagePerfectRewards' in game ? game.stagePerfectRewards : 0;
  if (!natural(stage) || stage > 50
      || ('stagePerfectLastLesson' in game) !== (stage > 0)
      || (stage > 0 && (!Number.isInteger(game.stagePerfectLastLesson) || game.stagePerfectLastLesson < 0 || game.stagePerfectLastLesson > 49))) invalid();
  if (!natural(game.totalRewards) || game.totalRewards !== entitled
      || !natural(game.makeupCount) || game.makeupCount > dates.length
      || !natural(dailyRewards) || dailyRewards > dates.length - game.makeupCount
      || !natural(game.gems) || game.gems !== 100 * entitled + 20 * dailyRewards + 20 * stage - 50 * game.makeupCount) invalid();
  if (game.makeupCount === 0) {
    if (game.lastMakeupDay !== '') invalid();
  } else {
    checkDay(game.lastMakeupDay);
    if (game.lastMakeupDay <= game.startDay || game.lastMakeupDay > today
        || game.makeupCount > ordinal(game.lastMakeupDay) - ordinal(game.startDay)) invalid();
  }
}

export function gameView(game, today) {
  checkDay(today);
  validateGame(game, today);
  const { dates, lengths } = runs(game.days);
  const lastDay = dates.at(-1);
  const streak = lastDay && ordinal(lastDay) >= ordinal(today) - 1 ? lengths.at(-1) : 0;
  return {
    streak, bestStreak: lengths.reduce((best, length) => Math.max(best, length), 0),
    completedToday: game.days[today] === true,
    nextRewardIn: 3 - (streak % 3), completedDays: dates.length,
  };
}

export function createGame(startDay) {
  checkDay(startDay);
  return { version: 1, startDay, days: {}, totalRewards: 0, gems: 0, makeupCount: 0, lastMakeupDay: '', dailyRewards: 0 };
}
