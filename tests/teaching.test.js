import test from 'node:test';
import assert from 'node:assert/strict';
import {teachingLessons,createTeachingRun,teachingAction} from '../src/teaching.js';
import {validateNavigation} from '../src/navigation.js';
test('teaching is an optional allowlisted route without serialized draft',()=>assert.deepEqual(validateNavigation({version:1,tab:'teaching',answers:['x']}),{version:1,tab:'teaching'}));
test('three original short lessons recognize two words before combining and retrieve older words',()=>{
 assert.equal(teachingLessons.length,3);
 for(const [i,l] of teachingLessons.entries()){
  assert.equal(l.words.length,2);assert.equal(new Set(l.words.map(w=>w.jp)).size,2);
  assert.ok(l.words.every(w=>w.romaji&&w.meaning));
  assert.deepEqual(l.questions.slice(0,2).map(q=>q.kind),['word','word']);
  assert.ok(l.questions.filter(q=>q.kind==='bank').length>=2);
  assert.ok(l.questions.every(q=>q.explanation&&q.options.length>=2));
  if(i)assert.ok(l.questions.some(q=>q.review&&teachingLessons.slice(0,i).flatMap(l=>l.words).some(w=>q.solution.includes(w.jp))));
 }
 assert.throws(()=>createTeachingRun(50));
});

test('session-only run checks once, locks feedback, advances explicitly and retries only errors',()=>{
 let run=createTeachingRun(0);assert.equal(teachingAction(run,'check'),run);
 assert.equal(teachingAction(run,'next'),run);
 for(const q of run.questions){
  const before=run;
  if(q.kind==='word')run=teachingAction(run,'select',q.options.find(x=>x!==q.answer));
  else for(const id of q.answer)run=teachingAction(run,'select',id);
  assert.equal(run.answers.length,before.answers.length);
  run=teachingAction(run,'check');assert.equal(teachingAction(run,'check'),run);
  assert.equal(teachingAction(run,'select',q.kind==='word'?q.answer:q.answer[0]),run);
  run=teachingAction(run,'next');
 }
 assert.equal(run.answers.filter(a=>a.correct).length,3);
 const retry=teachingAction(run,'retry');assert.equal(retry.questions.length,3);assert.ok(retry.retry);
 assert.equal(createTeachingRun(0).answers.length,0);
});
