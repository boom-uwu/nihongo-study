import test from 'node:test';
import assert from 'node:assert/strict';
import { kana } from '../src/kana.js';
import { readCache, writeCache, isAuthorized, cloudFields, acceptSnapshot } from '../src/progress.js';
import { createQuiz, answerQuiz, quizSummary, recordAttempt, mistakes, progressSummary, nextQuestion } from '../src/core.js';

test('fresh cache-only snapshots never erase account backup or unlock cloud writes', () => {
  assert.equal(acceptSnapshot(false, {fromCache:true}), false);
  assert.equal(acceptSnapshot(false, {fromCache:false}), true);
  assert.equal(acceptSnapshot(true, {fromCache:true,hasPendingWrites:true}), true);
});

test('complete quiz includes final answer in score, cannot skip and supports a single mistake', () => {
  const pool = kana.filter(k => k.script === 'hiragana');
  let q = createQuiz(pool, 3, () => 0.6);
  assert.equal(nextQuestion(q), q);
  q = nextQuestion(answerQuiz(q, q.questions[0].romaji));
  q = nextQuestion(answerQuiz(q, q.questions[1].options.find(r => r !== q.questions[1].romaji)));
  q = nextQuestion(answerQuiz(q, q.questions[2].romaji));
  assert.equal(q.index, 3);
  assert.deepEqual(quizSummary(q), {answered:3,correct:2,total:3,percent:67});
  assert.equal(nextQuestion(q), q);
  const one = createQuiz([pool[0]], 10, () => 0.1, pool);
  assert.equal(one.questions.length, 1);
  assert.equal(one.questions[0].options.length, 4);
  assert.equal(answerQuiz(one, 'not-a-reading'), one);
});

test('cache is isolated per uid, validates persisted records and handles damaged JSON', () => {
  const map = new Map();
  const storage = {getItem:key => map.get(key), setItem:(key,v) => map.set(key,v)};
  const progress = recordAttempt({}, 'hiragana-a', true, 100);
  writeCache(storage, null, progress);
  assert.deepEqual(readCache(storage, 'owner'), {});
  writeCache(storage, 'owner', progress);
  assert.deepEqual(readCache(storage, 'owner'), progress);
  assert.deepEqual(readCache(storage, 'other'), {});
  storage.setItem('nihongo:v1:owner', '{bad json');
  assert.deepEqual(readCache(storage, 'owner'), {});
  writeCache(storage, 'bad', {'hiragana-a': {attempts:-1,correct:4}});
  assert.deepEqual(readCache(storage, 'bad'), {});
  assert.equal(isAuthorized({email:'cscscs62066206@gmail.com',emailVerified:true}), true);
  assert.equal(isAuthorized({email:'cscscs62066206@gmail.com',emailVerified:false}), false);
  assert.equal(isAuthorized({email:'someone@example.com',emailVerified:true}), false);
  const fields = cloudFields(false, n => ({increment:n}), () => 'timestamp');
  assert.deepEqual(fields, {attempts:{increment:1},correct:{increment:0},lastCorrect:false,lastReviewed:'timestamp'});
});

test('per-character counters are immutable, accurate and latest correction resolves review', () => {
  const initial = {};
  const wrong = recordAttempt(initial, 'hiragana-a', false, 1000);
  assert.deepEqual(initial, {});
  assert.deepEqual(wrong['hiragana-a'], {attempts:1, correct:0, lastCorrect:false, lastReviewed:1000});
  assert.deepEqual(mistakes(wrong), ['hiragana-a']);
  const fixed = recordAttempt(wrong, 'hiragana-a', true, 2000);
  assert.deepEqual(fixed['hiragana-a'], {attempts:2, correct:1, lastCorrect:true, lastReviewed:2000});
  assert.deepEqual(mistakes(fixed), []);
  assert.deepEqual(progressSummary(fixed), {attempts:2, correct:1, practiced:1, accuracy:50});
  assert.deepEqual(progressSummary({}), {attempts:0, correct:0, practiced:0, accuracy:0});
});

test('quiz has unique shuffled readings and counts each answer exactly once', () => {
  const pool = kana.filter(k => k.script === 'hiragana' && k.group === 'basic');
  let quiz = createQuiz(pool, 3, () => 0.2);
  assert.equal(quiz.questions.length, 3);
  assert.equal(new Set(quiz.questions.map(q => q.id)).size, 3);
  for (const q of quiz.questions) {
    assert.equal(new Set(q.options).size, 4);
    assert.ok(q.options.includes(q.romaji));
  }
  const first = quiz.questions[0];
  quiz = answerQuiz(quiz, first.romaji);
  assert.deepEqual(quizSummary(quiz), {answered:1, correct:1, total:3, percent:100});
  assert.equal(answerQuiz(quiz, first.romaji), quiz, 'cannot submit twice before moving on');
  assert.throws(() => createQuiz([], 10), /沒有/);
});

test('both scripts include 25 voiced and 33 contracted combinations', () => {
  for (const script of ['hiragana', 'katakana']) {
    assert.equal(kana.filter(k => k.script === script && k.group === 'voiced').length, 25);
    assert.equal(kana.filter(k => k.script === script && k.group === 'contracted').length, 33);
  }
  assert.equal(kana.find(k => k.id === 'katakana-kya').symbol, 'キャ');
  assert.equal(kana.find(k => k.id === 'hiragana-ji-d').symbol, 'ぢ');
});

test('each script contains exactly 46 distinct basic kana with matching readings', () => {
  for (const script of ['hiragana', 'katakana']) {
    const basic = kana.filter(k => k.script === script && k.group === 'basic');
    assert.equal(basic.length, 46);
    assert.equal(new Set(basic.map(k => k.symbol)).size, 46);
    assert.equal(basic.find(k => k.romaji === 'shi').symbol, script === 'hiragana' ? 'し' : 'シ');
    assert.equal(basic.find(k => k.romaji === 'n').symbol, script === 'hiragana' ? 'ん' : 'ン');
  }
  assert.equal(new Set(kana.map(k => k.id)).size, kana.length);
});
