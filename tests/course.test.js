import test from 'node:test';
import assert from 'node:assert/strict';
import { answerQuiz, nextQuestion } from '../src/core.js';
import * as course from '../src/course.js';

test('beginner course covers 46 hiragana in ordered rows without mnemonic vocabulary',()=>{
 assert.equal(course.hiraganaRows.length,10);
 const cards=course.hiraganaRows.flatMap(r=>r.cards);
 assert.equal(cards.length,46);
 assert.equal(new Set(cards.map(k=>k.id)).size,46);
 assert.equal(course.hiraganaRows[0].cards.map(k=>k.symbol).join(''),'あいうえお');
 assert.equal(course.hiraganaRows[1].cards.map(k=>k.symbol).join(''),'かきくけこ');
 for(const k of cards){assert.equal(k.script,'hiragana');assert.ok(k.romaji);for(const field of ['word','wordRomaji','meaning'])assert.equal(field in k,false);}
});

test('course progress ignores placement and requires every kana latest practiced correctly',()=>{
 assert.equal(course.currentRow({}, {recommendation:'travel-start'}),0);
 let progress={};
 for(const k of course.hiraganaRows[0].cards)progress[k.id]={attempts:1,correct:1,lastCorrect:true};
 assert.equal(course.currentRow(progress),1);
 progress['hiragana-a'].lastCorrect=false;assert.equal(course.currentRow(progress),0);
 assert.equal(course.rowComplete(progress,0),false);
 for(const k of course.hiraganaRows.flatMap(r=>r.cards))progress[k.id]={attempts:1,correct:1,lastCorrect:true};
 assert.equal(course.currentRow(progress),9);
});

test('row quizzes ask each kana once then fill ten actual answers with Chinese vocabulary',()=>{
 for(const row of course.hiraganaRows){
 let q=course.createRowQuiz(row.index,()=>.42);
 assert.equal(q.questions.length,10);assert.equal(q.answers.length,0);
 const readings=row.cards.map(k=>k.romaji);
 assert.deepEqual(new Set(q.questions.filter(k=>k.kind==='kana').map(k=>k.id)),new Set(row.cards.map(k=>k.id)));
 for(let i=0;i<10;i++){
 const k=q.questions[i];if(k.kind==='kana'){assert.equal(k.row,row.index);assert.equal(k.script,'hiragana');
 assert.equal(k.options.length,Math.min(4,row.cards.length));assert.equal(new Set(k.options).size,k.options.length);
 assert.ok(k.options.every(o=>readings.includes(o)));}else{assert.equal(k.kind,'vocabulary');assert.ok(k.options.includes(k.meaning));}
 assert.equal(nextQuestion(q),q);
 q=answerQuiz(q,k.kind==='vocabulary'?k.meaning:k.romaji);assert.equal(q.answers.length,i+1);q=nextQuestion(q);
 }
 assert.equal(q.index,10);assert.equal(q.answers.length,10);
 }
});
