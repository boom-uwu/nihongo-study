import test from 'node:test';
import assert from 'node:assert/strict';
import {teachingLessons,createTeachingRun,teachingAction} from '../src/teaching.js';
import {teachingView} from '../src/teaching-view.js';
test('first construction has a contextual model, later transfer fades it and direct entry offers recap',()=>{
 const intro=teachingView(null,'');assert.equal((intro.match(/teaching-recap/g)||[]).length,2);
 for(const [lessonId,index] of [[0,2],[1,4],[2,2]]){
  const run=createTeachingRun(lessonId);
  const html=teachingView({...run,index},'');assert.match(html,/teaching-model/);assert.match(html,/data-pronounce/);
  assert.notEqual(teachingLessons[lessonId].questions[index].model?.jp,teachingLessons[lessonId].questions[index].solution);
  assert.doesNotMatch(teachingView({...run,index:index+1},''),/teaching-model/);
  assert.doesNotMatch(teachingView({...run,index,retry:true},''),/teaching-model/);
 }
 assert.doesNotMatch(teachingView({...createTeachingRun(2),index:2},''),/名詞をください/,'no concatenated irrelevant prior patterns');
});
test('later food and drink combinations require choosing between both old drinks; feedback diagnoses noun versus order',()=>{
 for(const [lessonId,index] of [[1,4],[1,5],[2,5]]){
  const q=teachingLessons[lessonId].questions[index];
  assert.ok(q.options.some(t=>t.jp==='みず'));assert.ok(q.options.some(t=>t.jp==='おちゃ'));
  const run={...createTeachingRun(lessonId),index,answers:Array(index).fill({correct:true})};
  const drink=q.options.find(t=>['みず','おちゃ'].includes(t.jp)&&q.answer.includes(t.id));
  const other=q.options.find(t=>['みず','おちゃ'].includes(t.jp)&&!q.answer.includes(t.id));
  const wrongNoun=teachingAction({...run,selected:q.answer.map(id=>id===drink.id?other.id:id)},'check');
  assert.equal(wrongNoun.answers[index].correct,false);
  assert.match(teachingView(wrongNoun,''),/單字選錯/);
  assert.ok(teachingView(wrongNoun,'').includes(other.meaning));
  const wrongOrder=teachingAction({...run,selected:[...q.answer].reverse()},'check');
  assert.match(teachingView(wrongOrder,''),/順序/);assert.doesNotMatch(teachingView(wrongOrder,''),/單字選錯/);
 }
});
test('coordination feedback separates connective placement from requested noun order without calling a reversed order ungrammatical',()=>{
 const index=4,run={...createTeachingRun(1),index,answers:Array(index).fill({correct:true})},q=run.questions[index];
 const swapped=[q.answer[2],q.answer[1],q.answer[0],q.answer[3]];
 const swapHtml=teachingView(teachingAction({...run,selected:swapped},'check'),'');
 assert.match(swapHtml,/也能表達/);assert.match(swapHtml,/本題指定/);
 const misplaced=[q.answer[0],q.answer[2],q.answer[1],q.answer[3]];
 const connectorHtml=teachingView(teachingAction({...run,selected:misplaced},'check'),'');
 assert.match(connectorHtml,/連接詞位置/);assert.match(connectorHtml,/兩個名詞中間/);
});
test('course introductions teach each noun without assessment or acknowledgement before start',()=>{
 const html=teachingView(null,'');
 assert.match(html,/在小店.*水.*茶/);assert.match(html,/ごはん在這裡指白飯/);
 for(const lesson of teachingLessons)for(const w of lesson.words){
  assert.ok(html.includes(`data-pronounce="${w.jp}"`),`manual playback for ${w.jp}`);
  assert.ok(html.includes(w.romaji));assert.ok(html.includes(w.meaning));
 }
 assert.doesNotMatch(html,/認識了|data-teaching-select|data-teaching-action="check"/);
 const result=teachingView({...createTeachingRun(0),index:6},'');
 assert.doesNotMatch(result,/data-teaching-start="1"/,'next lesson must return to its first encounters');
 assert.equal((result.match(/data-teaching-action="back"/g)||[]).length,1);
 const run=createTeachingRun(0);assert.equal(run.answers.length,0);assert.equal(run.index,0);
 assert.doesNotMatch(teachingView(run,''),/teaching-encounters/);
});
