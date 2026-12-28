// Only isolated localhost demo project; no production access.
import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';import fs from 'node:fs';import assert from 'node:assert/strict';
import * as core from '../src/game.js';import {createGameStore} from '../src/cloud-game.js';import {createLessonQuiz} from '../src/stage-lessons.js';import {ackStageTeaching,pickStageToken} from '../src/stage-bank.js';import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
const finished=(id=0,score=10)=>{let q=createLessonQuiz(id,()=>.5,0);for(let i=0;i<10;i++){const x=q.questions[i];if(x.type==='bank'){q=ackStageTeaching(q);let ids=[...x.answerTokens];if(i>=score)ids.reverse();for(const id of ids)q=pickStageToken(q,id);}else q=selectQuiz(q,i<score?x.answer:x.options.find(o=>o!==x.answer));q=nextQuestion(checkQuiz(q));}return q;};
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}}),claims={email:'cscscs62066206@gmail.com',email_verified:true},uid='perfect20-owner';
const a=env.authenticatedContext(uid,claims).firestore(),b=env.authenticatedContext(uid,claims).firestore(),today=core.dayKey(),path=`users/${uid}/meta/game`,receipt=`users/${uid}/stagePerfect/lesson-0`,progress=`users/${uid}/learning/stage1-lessons-v2`,stamp=d=>({...d,updatedAt:sdk.serverTimestamp()}),ref=sdk.doc(a,path);
const wait=async fn=>{const end=Date.now()+20000;while(!fn()){if(Date.now()>end)throw Error('snapshot timeout');await new Promise(r=>setTimeout(r,25));}};
const seed=async(p,d)=>env.withSecurityRulesDisabled(c=>d?sdk.setDoc(sdk.doc(c.firestore(),p),stamp(d)):sdk.deleteDoc(sdk.doc(c.firestore(),p)));
let one,two,reload;
try{
 await seed(receipt,null);await seed(progress,null);for(let id=1;id<50;id++)await seed(`users/${uid}/stagePerfect/lesson-${id}`,null);
 const ago=n=>new Date(Date.parse(today+'T00:00:00Z')-n*86400000).toISOString().slice(0,10);
 const legacy={...core.createGame(ago(10)),lastCompletedDay:''};delete legacy.dailyRewards;await seed(path,legacy);
 const ea=[],eb=[];let online=true;const setup=(db,events)=>createGameStore({fs:sdk,db,uid,gameCore:core,today:()=>today,emit:e=>events.push(e),isOnline:()=>online});one=setup(a,ea);two=setup(b,eb);await Promise.all([one.start(),two.start()]);await wait(()=>ea.at(-1)?.gameReady&&eb.at(-1)?.gameReady);
 assert.equal(Object.hasOwn((await sdk.getDoc(ref)).data(),'stagePerfectRewards'),false);
 assert.equal((await one.claimStagePerfect(finished())).ok,false,'must complete before claiming');
 await seed(progress,{version:2,completedLessons:1});
 assert.equal((await one.claimStagePerfect(finished(0,8))).ok,false);assert.equal((await sdk.getDoc(sdk.doc(a,receipt))).exists(),false);
 online=false;assert.equal((await one.claimStagePerfect(finished())).ok,false);online=true;
 const r=await Promise.all([one.claimStagePerfect(finished()),two.claimStagePerfect(finished())]);assert.ok(r.every(x=>x.ok),JSON.stringify(r));assert.equal(r.filter(x=>x.changed).length,1);assert.equal(r.filter(x=>x.changed===false).length,1);assert.equal(r.reduce((s,x)=>s+x.reward,0),20);
 await wait(()=>ea.at(-1)?.game?.gems===20&&eb.at(-1)?.game?.gems===20);assert.equal((await one.claimStagePerfect(finished())).changed,false);
 const saved=(await sdk.getDoc(ref)).data();assert.equal(saved.stagePerfectRewards,1);assert.equal(saved.stagePerfectLastLesson,0);assert.equal(Object.hasOwn(saved,'dailyRewards'),false);
 const rc=(await sdk.getDoc(sdk.doc(a,receipt))).data();assert.equal(rc.correct,10);
 await assertFails(sdk.setDoc(sdk.doc(a,receipt),stamp({...rc})));await assertFails(sdk.deleteDoc(sdk.doc(a,receipt)));await assertFails(sdk.getDocs(sdk.collection(a,`users/${uid}/stagePerfect`)));
 for(const ctx of [env.unauthenticatedContext(),env.authenticatedContext('other',claims),env.authenticatedContext(uid,{...claims,email_verified:false})]){await assertFails(sdk.getDoc(sdk.doc(ctx.firestore(),receipt)));await assertFails(sdk.setDoc(sdk.doc(ctx.firestore(),receipt),stamp({...rc})));}
 for(const bad of [{...saved,gems:40,stagePerfectRewards:2},{...saved,gems:1000,stagePerfectRewards:50},{...saved,gems:40},{...saved,stagePerfectRewards:0,gems:0},{...saved,stagePerfectLastLesson:1},{...saved,stagePerfectRewards:null}])await assertFails(sdk.setDoc(ref,stamp(bad)));
 // A receipt alone, wrong score, mismatched path/id, overflow, or same receipt reused cannot mint.
 const attempt=async(id,patch={},counter=2)=>{const batch=sdk.writeBatch(a);batch.set(sdk.doc(a,`users/${uid}/stagePerfect/lesson-${id}`),stamp({version:1,lessonId:id,total:10,correct:10,...patch}));batch.set(ref,stamp({...saved,stagePerfectRewards:counter,stagePerfectLastLesson:id,gems:counter*20}));return batch.commit();};
 await assertFails(sdk.setDoc(sdk.doc(a,`users/${uid}/stagePerfect/lesson-1`),stamp({version:1,lessonId:1,total:10,correct:10})));
 await assertFails(attempt(1));await seed(progress,{version:2,completedLessons:50});
 for(const [id,p,c] of [[1,{correct:8},2],[1,{lessonId:2},2],[1,{extra:1},2],[50,{},2],[1,{},3],[0,{},2]])await assertFails(attempt(id,p,c));
 await assertSucceeds(attempt(1));await wait(()=>eb.at(-1)?.game?.gems===40);
 // Daily reward and original makeup preserve stage fields and strict formula.
 const daily=await one.completeDay(today,10);assert.equal(daily.reward,20);await wait(()=>ea.at(-1)?.game?.gems===60);assert.equal(ea.at(-1).game.stagePerfectRewards,2);
 const er=[];reload=setup(b,er);await reload.start();await wait(()=>er.at(-1)?.gameReady);assert.equal(er.at(-1).game.gems,60);assert.equal((await reload.claimStagePerfect(finished())).changed,false);
 const makeup=await one.completeDay(ago(1),10,'makeup');assert.equal(makeup.ok,true);assert.equal(makeup.cost,50);assert.equal(makeup.reward,0);await wait(()=>eb.at(-1)?.game?.gems===10);assert.equal(eb.at(-1).game.stagePerfectRewards,2);assert.equal((await one.completeDay(ago(1),10,'makeup')).changed,false);
 // Fail closed server permission failure, then explicit retry. Completion remains durable.
 await env.withSecurityRulesDisabled(c=>sdk.deleteDoc(sdk.doc(c.firestore(),`users/${uid}/stagePerfect/lesson-2`)));
 const deny={...sdk,runTransaction:async()=>{throw Object.assign(Error('blocked'),{code:'permission-denied'});}};const failed=createGameStore({fs:deny,db:a,uid,gameCore:core,today:()=>today,emit:()=>{},isOnline:()=>true});await failed.start();await new Promise(r=>setTimeout(r,100));assert.equal((await failed.claimStagePerfect(finished(2))).ok,false);failed.stop();assert.equal((await sdk.getDoc(sdk.doc(a,progress))).data().completedLessons,50);
 assert.equal((await one.claimStagePerfect(finished(2))).reward,20);assert.equal((await sdk.getDoc(ref)).data().gems,30);
 for(let id=3;id<50;id++){const r=await one.claimStagePerfect(finished(id));assert.equal(r.ok,true,JSON.stringify(r));assert.equal(r.reward,20);}
 assert.equal((await sdk.getDoc(ref)).data().stagePerfectRewards,50);assert.equal((await sdk.getDoc(ref)).data().gems,970);assert.equal((await one.claimStagePerfect(finished(49))).changed,false);assert.equal((await one.claimStagePerfect(finished(0))).changed,false);
 console.log('PASS stage perfect20: legacy no migration, nonperfect/replay, two real SDK transactions exactly one award and one already, confirmed listeners/reload, immutable private exact receipts, crossowner/list/delete/forged balance/counter/path/score/completion checks, offline/failure/retry, daily preservation.');
}finally{one?.stop();two?.stop();reload?.stop();await env.cleanup();}
