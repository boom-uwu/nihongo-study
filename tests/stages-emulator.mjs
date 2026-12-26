import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';
import {createStageStore} from '../src/cloud-stages.js';
import {createStageQuiz} from '../src/stages.js';import {selectQuiz,checkQuiz,nextQuestion} from '../src/core.js';
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const claims={email:'cscscs62066206@gmail.com',email_verified:true},uid='stages-owner',path=`users/${uid}/learning/stage1`;
const a=env.authenticatedContext(uid,claims).firestore(),b=env.authenticatedContext(uid,claims).firestore();
const value=n=>({version:1,completed:n,updatedAt:sdk.serverTimestamp()});
const wait=async fn=>{const end=Date.now()+12000;while(!fn()){if(Date.now()>end)throw Error('listener timeout');await new Promise(r=>setTimeout(r,20));}};
const finished=i=>{let q=createStageQuiz(i);for(let n=0;n<10;n++){q=checkQuiz(selectQuiz(q,q.questions[n].options[0]));q=nextQuestion(q);}return q;};
try{
 await env.clearFirestore();await assertSucceeds(sdk.getDoc(sdk.doc(a,path)));
 for(const c of [env.unauthenticatedContext(),env.authenticatedContext('other',claims),env.authenticatedContext(uid,{...claims,email_verified:false}),env.authenticatedContext(uid,{email:'x@example.com',email_verified:true})]){await assertFails(sdk.getDoc(sdk.doc(c.firestore(),path)));await assertFails(sdk.setDoc(sdk.doc(c.firestore(),path),value(1)));}
 for(const bad of [value(0),value(2),{...value(1),extra:true},{...value(1),version:'1'},{...value(1),completed:1.5},{...value(1),updatedAt:new Date(0)}])await assertFails(sdk.setDoc(sdk.doc(a,path),bad));
 await assertFails(sdk.setDoc(sdk.doc(a,path.replace('stage1','stage2')),value(1)));
 const ea=[],eb=[],one=createStageStore({fs:sdk,db:a,uid,emit:e=>ea.push(e),isOnline:()=>true}),two=createStageStore({fs:sdk,db:b,uid,emit:e=>eb.push(e),isOnline:()=>true});one.start();two.start();await wait(()=>ea.at(-1)?.stagesReady&&eb.at(-1)?.stagesReady);
 assert.equal((await one.save(createStageQuiz(0))).ok,false);assert.equal((await one.save(finished(1))).ok,false);
 const r=await Promise.all([one.save(finished(0)),two.save(finished(0))]);assert.ok(r.every(x=>x.ok));assert.equal(r.filter(x=>x.changed).length,1);
 await wait(()=>ea.at(-1)?.stages.completed===1&&eb.at(-1)?.stages.completed===1);
 const before=(await sdk.getDoc(sdk.doc(a,path))).data().updatedAt;assert.equal((await one.save(finished(0))).changed,false);assert.ok((await sdk.getDoc(sdk.doc(a,path))).data().updatedAt.isEqual(before));
 for(const bad of [value(0),value(1),value(3),value(11),{...value(2),version:2}])await assertFails(sdk.setDoc(sdk.doc(a,path),bad));await assertFails(sdk.deleteDoc(sdk.doc(a,path)));
 assert.equal((await one.save(finished(1))).ok,true);await wait(()=>eb.at(-1)?.stages.completed===2);
 for(const collection of ['progress','vocabulary'])assert.equal((await sdk.getDocs(sdk.collection(a,`users/${uid}/${collection}`))).size,0);assert.equal((await sdk.getDoc(sdk.doc(a,`users/${uid}/meta/game`))).exists(),false);
 for(let i=2;i<10;i++){const r=await one.save(finished(i));assert.equal(r.ok,true);assert.equal(r.stages.completed,i+1);}await wait(()=>eb.at(-1)?.stages.completed===10);
 await assertFails(sdk.getDocs(sdk.collection(a,`users/${uid}/learning`)));await assertFails(sdk.setDoc(sdk.doc(a,path),value(11)));
 one.stop();assert.equal((await one.save(finished(2))).ok,false);two.stop();console.log('PASS stages real emulator owner/schema/linear/no-op/two SDK realtime/isolation/stop fence');
}finally{await env.cleanup();}
