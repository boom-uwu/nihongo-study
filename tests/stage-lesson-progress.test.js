import test from 'node:test';import assert from 'node:assert/strict';
import * as p from '../src/stage-lesson-progress.js';
import {ackStageTeaching,pickStageToken} from '../src/stage-bank.js';
import {createLessonQuiz} from '../src/stages.js';import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
const finished=i=>{let q=createLessonQuiz(i);for(let n=0;n<10;n++){const x=q.questions[n];if(x.type==='bank'){q=ackStageTeaching(q);for(const id of x.answerTokens)q=pickStageToken(q,id);}else q=selectQuiz(q,x.options[0]);q=nextQuestion(checkQuiz(q));}return q;};
test('legacy counts remain exact, read-only and mapped to five lessons; invalid fails closed',()=>{
 for(const [old,lessons] of [[0,0],[2,10],[10,50]]){const raw=JSON.stringify({version:1,completed:old}),writes=[];const store={getItem:k=>k===p.LEGACY_STAGES?raw:null,setItem:(...a)=>writes.push(a)};assert.equal(p.readGuestLessonProgress(store).completedLessons,lessons);assert.deepEqual(writes,[]);}
 for(const v of [{version:1,completed:11},{version:2,completed:2},{version:1,completed:2,extra:1}])assert.throws(()=>p.legacyLessons(v));
 assert.throws(()=>p.validLessonProgress({version:2,completed:2}));
});
test('only ten checked answers plus final continue advances one lesson; replay and future guards',()=>{
 assert.throws(()=>p.completeStageLesson(0,createLessonQuiz(0)));
 const q=finished(0);assert.equal(p.completeStageLesson(0,q),1);assert.equal(p.completeStageLesson(2,q),2);assert.throws(()=>p.completeStageLesson(0,finished(1)));assert.throws(()=>p.completeStageLesson(0,{...q,index:9}));assert.throws(()=>p.completeStageLesson(0,{...q,lessonId:1}));
});
test('token-safe renderer highlights both options, escapes input and respects longer old words',()=>{
 assert.match(p.renderLessonText('みずを ください。',0,true),/class="stage-new-word"[^>]*data-new-word-tooltip="新字：水"[^>]*aria-label="みず，新字"/);
 assert.match(p.renderLessonText('ごはんを ください。',0,true),/stage-new-word/);
 assert.doesNotMatch(p.renderLessonText('みず',0,false),/stage-new-word/);
 assert.match(p.renderLessonText('ご飯',0,true),/data-word-id="s1-word-002"/);
 assert.equal(p.renderLessonText('<img src=x onerror=alert(1)>',0,true),'&lt;img src=x onerror=alert(1)&gt;');
 assert.doesNotMatch(p.renderLessonText('せんせい',37,true),/stage-new-word/);
 assert.match(p.renderLessonText('にほんじん',20,true),/data-word-id="s1-word-042"/);
});


test('quiz new-word attributes never contain meanings across all 50 lessons; teaching retains them',async()=>{
 const {stageQuizView,stagesView}=await import('../src/stages-view.js');
 const {stageLessons}=await import('../src/stages.js');
 const spans=html=>[...html.matchAll(/<span class="stage-new-word" data-word-id="[^"]+"[^>]*>/g)].map(m=>m[0]);
 let count=0;
 for(const l of stageLessons){
  const quiz=createLessonQuiz(l.index,()=>.5);
  for(let index=0;index<10;index++){
   const q={...quiz,index,taught:[index]};
   const html=stageQuizView(q,'');
   for(const span of spans(html)){count++;assert.match(span,/data-new-word-tooltip="新字"/);assert.match(span,/aria-label="新字"/);assert.doesNotMatch(span,/\stitle=/);for(const w of l.words)assert.ok(!span.includes(w.meaning));}
   if(quiz.questions[index].type==='bank'){
    const filled=stageQuizView({...q,selectedTokens:quiz.questions[index].answerTokens},'');
    for(const span of spans(filled)){assert.match(span,/data-new-word-tooltip="新字"/);assert.match(span,/aria-label="新字"/);}
    if(quiz.questions[index].teaching){const teaching=stageQuizView({...q,taught:[]},'');assert.ok(spans(teaching).some(s=>s.includes('新字：')));}
   }
  }
  const guide=stagesView({stages:{completedLessons:l.index},stagePage:'guide',stageLesson:l.index},'');
  assert.ok(spans(guide).some(s=>s.includes('新字：')));
 }
 assert.equal(count,100,'exactly two first-question words per lesson');
});

test('existing stage prompt audio is one accessible icon left of the Japanese word, never in bank',async()=>{
 const {stageQuizView}=await import('../src/stages-view.js');const quiz=createLessonQuiz(5,()=>.5);
 const html=stageQuizView(quiz,'');
 assert.match(html,/<div class="stage-question-prompt"><button[^>]*data-question-speak[^>]*aria-label="聽題目日語"[^>]*><svg[^>]*aria-hidden="true"/);
 assert.equal((html.match(/data-question-speak/g)||[]).length,1);
 assert.ok(html.indexOf('data-question-speak')<html.indexOf('class="quiz-symbol'));
 assert.doesNotMatch(html,/>聽題目日語<\/button>/);
 assert.doesNotMatch(stageQuizView({...quiz,index:4,taught:[4]},''),/data-question-speak/);
});
