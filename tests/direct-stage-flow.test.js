import test from 'node:test';
import assert from 'node:assert/strict';
import {createLessonQuiz,stageLessons} from '../src/stage-lessons.js';
import {pickStageToken} from '../src/stage-bank.js';
import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
import {completeStageLesson} from '../src/stage-lesson-progress.js';
import {stageQuizView} from '../src/stages-view.js';
import {perfectLesson} from '../src/stage-perfect.js';
test('all 200 runs directly check ten real questions without teaching acknowledgements; canonical perfect and tamper guards remain',()=>{
 for(const l of stageLessons)for(let key=0;key<4;key++){
  let q=createLessonQuiz(l.index,()=>.5,key);assert.ok(!('taught' in q));
  for(let i=0;i<10;i++){
   const x=q.questions[i],html=stageQuizView(q,'');
   assert.doesNotMatch(html,/先學句型，再填詞|認識了，開始填詞|data-stage-teach|class="stage-teaching"|新字：/);
   assert.match(html,/data-action="check"/);assert.equal(checkQuiz(q),q);
   if(x.type==='bank')for(const id of x.answerTokens)q=pickStageToken(q,id);
   else q=selectQuiz(q,x.answer);
   assert.equal(q.answers.length,i);q=checkQuiz(q);assert.equal(q.answers.length,i+1);assert.equal(checkQuiz(q),q);
   if(i===9)assert.throws(()=>completeStageLesson(l.index,q));q=nextQuestion(q);
  }
  assert.equal(completeStageLesson(l.index,q),l.index+1);assert.equal(q.answers.filter(a=>a.correct).length,10);
  assert.doesNotThrow(()=>perfectLesson(q));
  const tamper=structuredClone(q);tamper.questions[4].bank[0].wordId='fake';assert.throws(()=>completeStageLesson(l.index,tamper));
 }
});
