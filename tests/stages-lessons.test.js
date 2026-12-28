import test from 'node:test';
import assert from 'node:assert/strict';
import * as lessons from '../src/stages.js';
test('content validator rejects concealed future Japanese even with unchanged declared IDs',()=>{
 const l=lessons.stageLessons[0],before=l.examples[0].jp;
 try{l.examples[0].jp=before+'テスト';assert.ok(lessons.validateLessonContent().some(e=>e.includes('undeclared Japanese')));}finally{l.examples[0].jp=before;}
 const meaning=l.words[0].meaning;try{l.words[0].meaning=l.words[1].meaning;assert.ok(lessons.validateLessonContent().some(e=>e.includes('ambiguous')));}finally{l.words[0].meaning=meaning;}
 assert.deepEqual(lessons.validateLessonContent(),[]);
});
test('teaching explains actual grammatical tokens, never は inside ごはん as a particle',()=>{
 const q=lessons.createLessonQuiz(0).questions;assert.deepEqual(q[4].teaching.tokens.map(t=>t.jp),['です']);assert.deepEqual(q[6].teaching.tokens.map(t=>t.jp).sort(),['を','ください'].sort());assert.deepEqual(q[8].teaching.tokens.map(t=>t.jp).sort(),['これ','は','です','と','を','ください'].sort());assert.ok(!q[6].teaching.tokens.some(t=>t.jp==='は'));
});
test('identity/ownership banks fix the taught opening so natural alternate full-sentence topic orders are not falsely graded',()=>{
 for(const id of [20,30,35,45]){const q=lessons.createLessonQuiz(id).questions.find(x=>x.type==='bank'&&x.solution.jp.includes('は '));assert.equal(typeof q.fixedPrefix,'string','bank needs a real given opening');assert.ok(q.fixedPrefix.endsWith('は'));assert.ok(!q.bank.some(t=>t.jp==='は'||t.jp==='これ'||t.jp==='ここ'),'given topic is not reorderable in the bank');assert.ok(q.answerTokens.length>=2);}
 const q=lessons.createLessonQuiz(25).questions.find(q=>q.solution.jp.startsWith('はい'));assert.equal(q.fixedPrefix,'はい、');
});
test('greeting practice is a real two-slot contextual word bank, not whole-answer MC disguised as a blank',()=>{
 for(let id=10;id<15;id++)for(const key of [0,1,2,3]){const banks=lessons.createLessonQuiz(id,()=>.5,key).questions.slice(4),greetings=banks.filter(q=>q.contextLabels);assert.equal(greetings.length,1,'one honest current greeting pair; other banks retrieve older units');for(const q of greetings){assert.equal(q.answerTokens.length,2);assert.equal(q.contextLabels.length,2);assert.equal(q.bank.length,2);assert.ok(q.bank.every(t=>!t.grammar));}}
});
test('negative-sentence topic progresses through noun negation, questions and actual yes/no answers',()=>{
 for(let id=25;id<30;id++){const q=lessons.createLessonQuiz(id).questions;assert.match(q[4].solution.jp,/では ありません/);assert.match(q[5].solution.jp,/ですか/);assert.match(q[6].solution.jp,/^はい/);assert.match(q[7].solution.jp,/^いいえ/);assert.ok(q[8].solution.jp!==q[6].solution.jp,'last banks are earlier UNIT retrieval');}
});
test('Stage1 has five controlled lessons per unit and ten checked paths per lesson',()=>{
 assert.equal(typeof lessons.createLessonQuiz,'function','granular lesson factory required');
 assert.equal(lessons.stageLessons.length,50);
 const seen=new Set();
 for(const l of lessons.stageLessons){assert.equal(l.words.length,2);for(const w of l.words){assert.ok(!seen.has(w.id));seen.add(w.id);for(const k of ['jp','kana','romaji','meaning'])assert.ok(w[k]);}const q=lessons.createLessonQuiz(l.index);assert.equal(q.questions.length,10);assert.equal(new Set(q.questions.map(x=>x.id)).size,10);for(const x of q.questions){if(x.type==='bank'){assert.ok(x.bank.length>=x.answerTokens.length);}else{assert.equal(x.options.length,2);assert.equal(x.options.filter(o=>o===x.answer).length,1);}}}
 assert.equal(seen.size,100);assert.deepEqual(lessons.validateLessonContent(),[]);
});
