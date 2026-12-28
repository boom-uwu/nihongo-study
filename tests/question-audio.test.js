import test from 'node:test';
import assert from 'node:assert/strict';
const audio=await import('../src/question-audio.js').catch(()=>({}));
import {stageQuizView} from '../src/stages-view.js';
import {createLessonQuiz} from '../src/stages.js';
test('question entry speaks once per stable run/index, including first and next; stale requests invalidated',()=>{
 assert.equal(typeof audio.createQuestionAudio,'function');
 const calls=[],cancel=[];const c=audio.createQuestionAudio((...args)=>calls.push(args),()=>cancel.push(1));
 const questions=[{kind:'stage',speech:'おおきい',symbol:'おおきい'},{kind:'stage',speech:'ちいさい',symbol:'ちいさい'},{kind:'stage',type:'bank',symbol:'中文題目',speech:'ひみつ'}];
 let q={context:'stage',questions,index:0,answers:[]};c.update(q);assert.equal(calls.length,1);assert.equal(calls[0][0],'おおきい');
 for(let i=0;i<4;i++)c.update({...q,selected:'a'});assert.equal(calls.length,1);assert.equal(calls[0][1](),true);
 c.update({...q,answers:[{}]});assert.equal(calls[0][1](),false);assert.equal(calls.length,1);
 q={...q,index:1};c.update(q);assert.equal(calls.length,2);assert.equal(calls[1][1](),true);
 c.update({...q,index:2});assert.equal(calls.length,2);assert.equal(calls[1][1](),false);
 c.update(null);c.update({...q,questions:[...questions],index:0});assert.equal(calls.length,3);
 c.dispose();assert.equal(calls[2][1](),false);assert.ok(cancel.length);
});
test('kana, hidden solutions and teaching never qualify for automatic Japanese speech',()=>{
 assert.equal(typeof audio.createQuestionAudio,'function');const calls=[];const c=audio.createQuestionAudio(s=>calls.push(s),()=>{});
 for(const q of [{kind:'kana',symbol:'あ'},{kind:'stage',symbol:'大的',speech:'おおきい'},{kind:'stage',symbol:'選出日文',solution:{jp:'おおきい'}},{kind:'phrase',symbol:'こんにちは'}])c.update({context:'stage',questions:[q],index:0,answers:[]});
 assert.deepEqual(calls,[]);
});
test('visible stage Japanese is presented in original mascot speech bubble without changing the exact prompt',()=>{
 const quiz=createLessonQuiz(5,()=>.5,0),html=stageQuizView(quiz,'<i class="original-riceball"></i>');
 assert.match(html,/stage-prompt-mascot/);assert.match(html,/stage-speech-bubble/);assert.match(html,/original-riceball/);assert.match(html,/data-question-speak/);assert.ok(html.includes(quiz.questions[0].symbol));
});

test('persisted suspension cancels queued auto speech but retains entered question identity',()=>{
 const calls=[];const c=audio.createQuestionAudio((...args)=>calls.push(args),()=>{});
 const quiz={context:'stage',questions:[{kind:'stage',symbol:'がくせい',speech:'がくせい'},{kind:'stage',symbol:'せんせい',speech:'せんせい'}],index:0,answers:[]};
 c.update(quiz);const valid=calls[0][1];
 for(let i=0;i<3;i++){c.suspend();assert.equal(valid(),false);c.update(quiz);c.resume();c.update(quiz);assert.equal(calls.length,1);}
 c.update({...quiz,index:1});c.update({...quiz,index:1});assert.equal(calls.length,2);
 c.dispose();assert.equal(calls[1][1](),false);
});
