import test from 'node:test';
import assert from 'node:assert/strict';
import * as course from '../src/course.js';
import {answerQuiz,nextQuestion,recordAttempt,quizSummary} from '../src/core.js';

test('all rows use one answer per kana followed by unique eligible Chinese meaning questions',()=>{
 for(const row of course.hiraganaRows){
  let quiz=course.createRowQuiz(row.index,()=>.42);
  const n=row.cards.length;
  assert.deepEqual(new Set(quiz.questions.slice(0,n).map(q=>q.id)),new Set(row.cards.map(k=>k.id)));
  assert.ok(quiz.questions.slice(n).every(q=>q.kind==='vocabulary'));
  assert.equal(quiz.questions.length,10);
  assert.equal(new Set(quiz.questions.map(q=>q.id)).size,10);
  let progress={};
  for(let i=0;i<10;i++){
   const q=quiz.questions[i];
   if(q.kind==='vocabulary'){
    assert.ok(q.options.includes(q.meaning));
    assert.ok(q.romaji);assert.equal(new Set(q.options).size,4);
    const learned=course.hiraganaRows.slice(0,row.index+1).flatMap(r=>r.cards.map(k=>k.symbol)).join('');
    assert.ok([...q.symbol.replaceAll(' ','')].every(k=>learned.includes(k)),q.symbol);
   }
   const selected=q.kind==='vocabulary'?q.options.find(o=>o!==q.meaning):q.romaji;
   quiz=answerQuiz(quiz,selected);
   const a=quiz.answers.at(-1);
   assert.equal(answerQuiz(quiz,selected),quiz);
   if(a.kind!=='vocabulary')progress=recordAttempt(progress,a.id,a.correct);
   quiz=nextQuestion(quiz);
  }
  assert.equal(quiz.index,10);assert.equal(quizSummary(quiz).answered,10);
  assert.equal(quizSummary(quiz).kana.correct,n);
  assert.equal(quizSummary(quiz).vocabulary.correct,0);
  assert.equal(Object.values(progress).reduce((s,p)=>s+p.attempts,0),n);
  assert.equal(course.rowComplete(progress,row.index),true);
 }
});
