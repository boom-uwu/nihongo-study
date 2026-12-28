import test from 'node:test';
import assert from 'node:assert/strict';
import {createLessonQuiz,stageLessons,sentenceTokens,validateLessonContent} from '../src/stage-lessons.js';
const normalize=s=>s.replace(/[\s\p{P}]/gu,'');
const sourceUnits=(l,q)=>[...new Set(sentenceTokens(stageLessons[49],{jp:q.answerTokens.map(id=>q.bank.find(t=>t.id===id).jp).join(' ')}).filter(t=>!t.grammar).map(t=>stageLessons.find(x=>x.words.some(w=>w.id===t.id)).unitIndex).filter(u=>u<l.unitIndex))];
export function reviewCoverage(){return stageLessons.flatMap(l=>[0,1,2,3].map(variantKey=>{const qs=createLessonQuiz(l.index,()=>.5,variantKey).questions.slice(4);return {lessonId:l.index,unitIndex:l.unitIndex,variantKey,uniqueAnswerCount:new Set(qs.map(q=>normalize(q.solution.jp))).size,crossUnitQuestionIndexes:qs.flatMap((q,i)=>sourceUnits(l,q).length?[i+4]:[]),actualSourceUnitIDs:[...new Set(qs.flatMap(q=>sourceUnits(l,q)))].sort((a,b)=>a-b),answers:qs.map((q,i)=>({questionIndex:i+4,jp:q.solution.jp,romaji:q.solution.romaji,zh:q.solution.meaning,sourceUnitIDs:sourceUnits(l,q),requiredAnswerWords:q.answerTokens.map(id=>q.bank.find(t=>t.id===id)).filter(t=>!t.grammar).map(t=>{const source=stageLessons.find(s=>s.words.some(w=>w.jp===t.jp));return {jp:t.jp,wordId:t.wordId,sourceLessonIndex:source.index,sourceUnitIndex:source.unitIndex};})}))};}));}
test('all 200 bounded runs have six different bank answers and guaranteed prior UNIT retrieval',()=>{
 const rows=reviewCoverage();assert.equal(rows.length,200);
 const duplicate=rows.filter(r=>r.uniqueAnswerCount!==6),missing=rows.filter(r=>r.unitIndex>0&&r.crossUnitQuestionIndexes.length<2);
 assert.deepEqual({duplicateRuns:duplicate.map(r=>[r.lessonId,r.variantKey,r.uniqueAnswerCount]),missingPriorUnitRuns:missing.map(r=>[r.lessonId,r.variantKey,r.crossUnitQuestionIndexes])},{duplicateRuns:[],missingPriorUnitRuns:[]});
 for(let unit=1;unit<10;unit++){const actual=[...new Set(rows.filter(r=>r.unitIndex===unit).flatMap(r=>r.actualSourceUnitIDs))].sort((a,b)=>a-b);assert.deepEqual(actual,Array.from({length:unit},(_,u)=>u),`all earlier units represented across unit ${unit}`);}
});
test('lesson 8 all four variants ask naturally about spicy soup, never spicy tea',()=>{
 const soup=stageLessons.flatMap(l=>l.words).find(w=>w.jp==='スープ'),spicy=stageLessons[8].words.find(w=>w.jp==='からい');
 for(const key of [0,1,2,3]){
  const quiz=createLessonQuiz(8,()=>.5,key),q=quiz.questions[7];
  assert.deepEqual(q.solution,{jp:'スープは からいですか。',romaji:'suupu wa karai desu ka',meaning:'湯是辣的嗎？'},`lesson 8 key ${key}: natural existing-food question`);
  assert.deepEqual(sentenceTokens(stageLessons[8],{jp:q.solution.jp}).filter(t=>!t.grammar).map(t=>t.id),[soup.id,spicy.id]);
  for(const bank of quiz.questions.slice(4))assert.doesNotMatch(bank.solution.jp,/からい\s*おちゃ|おちゃは\s*からい/);
  assert.equal(new Set(quiz.questions.slice(4).map(q=>normalize(q.solution.jp))).size,6);
  assert.ok(quiz.questions.slice(4).filter(q=>sourceUnits(stageLessons[8],q).length).length>=2);
 }
});
test('pure validator rejects duplicate solutions and fabricated metadata-only cross-unit review',()=>{
 const duplicate=(id,r,key)=>{const q=createLessonQuiz(id,r,key);if(id===6&&key===2)q.questions[9]=structuredClone(q.questions[8]);return q;};
 assert.ok(validateLessonContent(duplicate).some(e=>/duplicate bank/.test(e)));
 const fakeReview=(id,r,key)=>{const q=createLessonQuiz(id,r,key);if(id===45)for(const x of q.questions.slice(4)){const w=stageLessons[id].words[0];x.bank=x.answerTokens.map((token,i)=>({id:token,jp:i?w.jp:'です',grammar:!i,wordId:w.id}));x.solution.jp=w.jp+'です。';x.wordIds=['s1-word-001',w.id];}return q;};
 assert.ok(validateLessonContent(fakeReview).some(e=>/prior unit retrieval/.test(e)));
});
