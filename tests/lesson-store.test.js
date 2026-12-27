import test from 'node:test';import assert from 'node:assert/strict';
import * as module from '../src/cloud-stages.js';
import {ackStageTeaching,pickStageToken} from '../src/stage-bank.js';
import {createLessonQuiz} from '../src/stages.js';import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
const finished=id=>{let q=createLessonQuiz(id);for(let i=0;i<10;i++){const x=q.questions[i];if(x.type==='bank'){q=ackStageTeaching(q);for(const id of x.answerTokens)q=pickStageToken(q,id);}else q=selectQuiz(q,x.answer);q=nextQuestion(checkQuiz(q));}return q;};
const snapshot=data=>({metadata:{fromCache:false,hasPendingWrites:false},exists:()=>!!data,data:()=>data});
function fixture(old,newer){const callbacks={},writes=[],events=[];let alive=true,release;const docs={stage1:old,'stage1-lessons-v2':newer};const fs={doc:(db,...p)=>p.at(-1),serverTimestamp:()=>({toMillis:()=>123}),onSnapshot:(ref,opts,next)=>{callbacks[ref]=next;return()=>{};},runTransaction:async(db,fn)=>{const result=await fn({get:async ref=>snapshot(docs[ref]),set:(ref,d)=>writes.push([ref,d])});await new Promise(r=>release=r);return result;}};const store=module.createLessonStore({fs,db:{},uid:'a',emit:e=>events.push(e),isOnline:()=>alive});return {store,writes,events,start(){store.start();callbacks.stage1(snapshot(old));callbacks['stage1-lessons-v2'](snapshot(newer));},release:()=>release(),offline:()=>alive=false,next:(ref,d)=>callbacks[ref](snapshot(d)),deliver:(ref,s)=>callbacks[ref](s)};}
test('new store waits for both confirmed docs, preserves legacy and only acknowledges granular transaction',async()=>{
 assert.equal(typeof module.createLessonStore,'function');
 const stamp={toMillis:()=>1},old={version:1,completed:2,updatedAt:stamp},h=fixture(old);h.start();assert.equal(h.events.at(-1).stages.completedLessons,10);assert.equal(h.writes.length,0);let resolved=false;const saving=h.store.save(finished(10)).then(r=>{resolved=true;return r;});await new Promise(r=>setImmediate(r));assert.equal(resolved,false);assert.equal(h.writes[0][0],'stage1-lessons-v2');assert.equal(h.writes[0][1].completedLessons,11);h.release();assert.equal((await saving).ok,true);assert.deepEqual(old,{version:1,completed:2,updatedAt:stamp});h.store.stop();
});
test('both new store listeners require server-confirmed metadata and stopped callbacks cannot emit',async()=>{
 const h=fixture();h.store.start();h.deliver('stage1',{...snapshot(),metadata:{fromCache:true,hasPendingWrites:false}});h.deliver('stage1-lessons-v2',snapshot());assert.equal(h.events.length,0);h.deliver('stage1',{...snapshot(),metadata:{fromCache:false,hasPendingWrites:true}});assert.equal(h.events.length,0);assert.equal((await h.store.save(finished(0))).ok,false);h.deliver('stage1',snapshot());assert.equal(h.events.at(-1).stagesReady,true);h.store.stop();const n=h.events.length;h.deliver('stage1',snapshot());h.deliver('stage1-lessons-v2',snapshot());assert.equal(h.events.length,n);
});
test('new-store held acknowledgement cannot confirm after stop/offline; no-op leaves timestamps untouched',async()=>{
 for(const stop of [true,false]){const h=fixture();h.start();const saving=h.store.save(finished(0));await new Promise(r=>setImmediate(r));if(stop)h.store.stop();else h.offline();h.release();assert.equal((await saving).ok,false);h.store.stop();}
 const ts={toMillis:()=>1},h=fixture({version:1,completed:2,updatedAt:ts},{version:2,completedLessons:11,updatedAt:ts});h.start();const saving=h.store.save(finished(0));await new Promise(r=>setImmediate(r));h.release();assert.equal((await saving).changed,false);assert.deepEqual(h.writes,[]);h.store.stop();
});
test('malformed new/legacy never silently falls back or overwrites; offline and stop fences',async()=>{
 const ts={toMillis:()=>1};for(const [old,n] of [[{version:1,completed:11,updatedAt:ts},undefined],[undefined,{version:1,completed:2,updatedAt:ts}],[undefined,{version:2,completedLessons:0,updatedAt:ts}]]){const h=fixture(old,n);h.start();assert.equal(h.events.at(-1).stagesReady,false);assert.equal((await h.store.save(finished(0))).ok,false);assert.equal(h.writes.length,0);h.store.stop();}
 const h=fixture();h.start();h.offline();assert.equal((await h.store.save(finished(0))).ok,false);h.store.stop();
});
