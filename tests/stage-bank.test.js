import test from 'node:test';import assert from 'node:assert/strict';
import * as bank from '../src/stage-bank.js';
import {createLessonQuiz} from '../src/stages.js';import {checkQuiz,nextQuestion,selectQuiz} from '../src/core.js';
test('ordered bank fills next slot, undo/reorder stable duplicates, clear, check once and explicit continue',()=>{
 assert.equal(typeof bank.pickStageToken,'function');
 let q=createLessonQuiz(0,()=>.4);assert.ok(q.questions.slice(0,4).every(x=>x.type!=='bank'));assert.ok(q.questions.slice(4).every(x=>x.type==='bank'));
 for(let i=0;i<4;i++)q=nextQuestion(checkQuiz(selectQuiz(q,q.questions[i].answer)));
 assert.equal(q.index,4);assert.equal(checkQuiz(q),q);
 q=bank.ackStageTeaching(q);const x=q.questions[4];
 for(const id of x.answerTokens)q=bank.pickStageToken(q,id);
 assert.equal(q.answers.length,4);assert.equal(q.selectedTokens.length,x.answerTokens.length);
 const first=q.selectedTokens[0];q=bank.removeStageToken(q,first);assert.ok(!q.selectedTokens.includes(first));q=bank.pickStageToken(q,first);
 q=checkQuiz(q);assert.equal(q.answers.length,5);assert.equal(q.answers[4].correct,false);assert.equal(checkQuiz(q),q);q=nextQuestion(q);assert.equal(q.index,5);assert.deepEqual(q.selectedTokens,[]);
});
test('two-token banks allow both random orders instead of giving a fixed reverse-answer cue',()=>{
 const same=createLessonQuiz(10,()=>.99999).questions[4],reversed=createLessonQuiz(10,()=>0).questions[4];assert.deepEqual(same.bank.map(t=>t.id),same.answerTokens);assert.deepEqual(reversed.bank.map(t=>t.id),[...reversed.answerTokens].reverse());
});
test('bank duplicate occurrences retain separate IDs and accept interchangeable identical words',()=>{
 const q={context:'stage',index:0,answers:[],selectedTokens:[],questions:[{id:'duplicates',type:'bank',bank:[{id:'one',jp:'の'},{id:'two',jp:'の'}],answerTokens:['one','two']}]};let x=bank.pickStageToken(q,'one');assert.equal(bank.pickStageToken(x,'one'),x);x=bank.pickStageToken(x,'two');assert.equal(checkQuiz(x).answers[0].correct,true);x=bank.removeStageToken(x,'one');assert.deepEqual(x.selectedTokens,['two']);x=bank.pickStageToken(x,'one');assert.equal(checkQuiz(x).answers[0].correct,true);assert.deepEqual(bank.clearStageTokens(x).selectedTokens,[]);
});
test('bank canonical order succeeds; incomplete no grading and full romaji not in prompt',()=>{
 let q=createLessonQuiz(0);for(let i=0;i<4;i++)q=nextQuestion(checkQuiz(selectQuiz(q,q.questions[i].answer)));
 q=bank.ackStageTeaching(q);const x=q.questions[q.index];for(const id of x.answerTokens)q=bank.pickStageToken(q,id);assert.equal(checkQuiz(q).answers[4].correct,true);assert.equal(x.reading,'');assert.ok(x.bank.every(t=>t.id&&t.jp&&t.romaji&&t.speech));
});
