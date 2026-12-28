import test from 'node:test';
import assert from 'node:assert/strict';
import {teachingLessons,createTeachingRun,teachingAction} from '../src/teaching.js';
import {teachingView} from '../src/teaching-view.js';

test('answer positions are not a visible solution key and hints include prior patterns',()=>{
 const run=createTeachingRun(2,undefined,()=>0);
 assert.notDeepEqual(run.questions[2].options.map(t=>t.id),teachingLessons[2].questions[2].options.map(t=>t.id));
 const html=teachingView({...run,index:5},'');
 assert.match(html,/と.*to/);assert.match(html,/ください/);
});
test('bank grading rejects wrong order, can remove and clear, and rechecks only on retry',()=>{
 let run=createTeachingRun(0);run={...run,index:2,answers:[{correct:true},{correct:true}]};
 const q=run.questions[2];
 run=teachingAction(run,'select',q.answer[1]);run=teachingAction(run,'select',q.answer[0]);
 const wrong=teachingAction(run,'check');assert.equal(wrong.answers[2].correct,false);
 assert.equal(teachingAction(wrong,'clear'),wrong);
 run=teachingAction(run,'clear');assert.deepEqual(run.selected,[]);
 run=teachingAction(run,'select','invalid');assert.deepEqual(run.selected,[]);
 for(const id of q.answer)run=teachingAction(run,'select',id);
 assert.equal(teachingAction(run,'check').answers[2].correct,true);
});
