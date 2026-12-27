import {checkStageBank} from './stage-bank.js';
export function recordAttempt(progress, id, correct, now = Date.now()) {
  const previous = progress[id] || {attempts:0, correct:0};
  return {...progress, [id]: {attempts:previous.attempts+1, correct:previous.correct + (correct ? 1 : 0), lastCorrect:correct, lastReviewed:now}};
}
export function mistakes(progress) {
  return Object.keys(progress).filter(id => progress[id].lastCorrect === false);
}
export function progressSummary(progress) {
  const values = Object.values(progress);
  const attempts = values.reduce((s,p) => s+p.attempts, 0);
  const correct = values.reduce((s,p) => s+p.correct, 0);
  return {attempts, correct, practiced:values.filter(p => p.attempts > 0).length, accuracy:attempts ? Math.round(correct/attempts*100) : 0};
}
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export function createQuiz(pool, count = 10, random = Math.random, distractors = pool) {
  if (!pool.length) throw new Error('沒有可以練習的假名');
  const questions = shuffle(pool, random).slice(0, count).map(k => {
    const wrong = [...new Set(distractors.map(c => c.romaji))].filter(r => r !== k.romaji);
    return {...k, options:shuffle([k.romaji, ...shuffle(wrong, random).slice(0,3)], random)};
  });
  return {questions, index:0, answers:[]};
}
export function answerQuiz(quiz, selected) {
  if (quiz.answers.length > quiz.index || quiz.index >= quiz.questions.length) return quiz;
  const q = quiz.questions[quiz.index];
  if(q.type==='bank')return checkStageBank(quiz);
  if (!q.options.includes(selected)) return quiz;
  return {...quiz, answers:[...quiz.answers, {id:q.id, kind:q.kind||'kana', selected, correct:selected === (q.kind==='stage'?q.answer:q.kind==='vocabulary'?q.meaning:q.romaji)}]};
}
export function selectQuiz(quiz, selected) {
  if (!quiz || quiz.answers.length > quiz.index || quiz.index >= quiz.questions.length || !quiz.questions[quiz.index].options.includes(selected)) return quiz;
  return {...quiz, selected};
}
export function checkQuiz(quiz) {
  return quiz ? answerQuiz(quiz, quiz.selected) : quiz;
}
export function nextQuestion(quiz) {
  return quiz.index < quiz.questions.length && quiz.answers.length > quiz.index ? {...quiz, index:quiz.index+1, selected:undefined,selectedTokens:[]} : quiz;
}
export function quizSummary(quiz) {
  const answered = quiz.answers.length;
  const correct = quiz.answers.filter(a => a.correct).length;
  const byKind=kind=>{const answers=quiz.answers.filter(a=>(a.kind||'kana')===kind);return {answered:answers.length,correct:answers.filter(a=>a.correct).length,total:quiz.questions.filter(q=>(q.kind||'kana')===kind).length};};
  return {answered, correct, total:quiz.questions.length, percent:answered ? Math.round(correct/answered*100) : 0,...(quiz.courseRow!=null?{kana:byKind('kana'),vocabulary:byKind('vocabulary')}: {})};
}
