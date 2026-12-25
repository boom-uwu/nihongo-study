import test from 'node:test';
import assert from 'node:assert/strict';
import { answerQuiz, nextQuestion } from '../src/core.js';
import * as course from '../src/course.js';

test('beginner course covers 46 hiragana in ordered mnemonic rows including honest を/ん notes',()=>{
 assert.equal(course.hiraganaRows.length,10);
 const cards=course.hiraganaRows.flatMap(r=>r.cards);
 assert.equal(cards.length,46);
 assert.equal(new Set(cards.map(k=>k.id)).size,46);
 assert.equal(course.hiraganaRows[0].cards.map(k=>k.symbol).join(''),'あいうえお');
 assert.equal(course.hiraganaRows[1].cards.map(k=>k.symbol).join(''),'かきくけこ');
 for(const k of cards){assert.equal(k.script,'hiragana');assert.ok(k.word&&k.meaning&&k.note);if(!['を','ん'].includes(k.symbol))assert.ok(k.word.startsWith(k.symbol));}
 assert.equal(cards[0].word,'あめ');assert.equal(cards[0].meaning,'雨');
 assert.deepEqual(cards.slice(0,5).map(k=>k.wordRomaji),['ame','inu','umi','eki','oni']);
 assert.ok(cards.every(k=>typeof k.wordRomaji==='string'&&/^[a-z ]+$/.test(k.wordRomaji)));
 assert.equal(cards.find(k=>k.symbol==='を').wordRomaji,'mizu o nomu');
 assert.equal(cards.find(k=>k.symbol==='ん').wordRomaji,'hon');
 assert.match(cards.find(k=>k.symbol==='を').note,/助詞.*o/);
 assert.match(cards.find(k=>k.symbol==='ん').note,/開頭/);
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

test('row quizzes repeat only current row into ten real answer slots including three-item rows',()=>{
 for(const row of course.hiraganaRows){
 let q=course.createRowQuiz(row.index,()=>.42);
 assert.equal(q.questions.length,10);assert.equal(q.answers.length,0);
 const readings=row.cards.map(k=>k.romaji);
 assert.deepEqual(new Set(q.questions.map(k=>k.id)),new Set(row.cards.map(k=>k.id)));
 for(let i=0;i<10;i++){
 const k=q.questions[i];assert.equal(k.row,row.index);assert.equal(k.script,'hiragana');
 assert.equal(k.options.length,Math.min(4,row.cards.length));assert.equal(new Set(k.options).size,k.options.length);
 assert.ok(k.options.every(o=>readings.includes(o)));
 assert.equal(nextQuestion(q),q);
 q=answerQuiz(q,k.romaji);assert.equal(q.answers.length,i+1);q=nextQuestion(q);
 }
 assert.equal(q.index,10);assert.equal(q.answers.length,10);
 }
});
