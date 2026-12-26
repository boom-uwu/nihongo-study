// Isolated localhost emulator only; never production credentials or writes.
import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';
import fs from 'node:fs';import assert from 'node:assert/strict';
import * as gameCore from '../src/game.js';import {createGameStore} from '../src/cloud-game.js';
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const claims={email:'cscscs62066206@gmail.com',email_verified:true};
const a=env.authenticatedContext('daily20-owner',claims).firestore(),b=env.authenticatedContext('daily20-owner',claims).firestore();
const today=gameCore.dayKey(),ago=n=>new Date(Date.parse(today+'T00:00:00Z')-n*86400000).toISOString().slice(0,10),path='users/daily20-owner/meta/game',ref=sdk.doc(a,path);
const stamp=value=>({...value,updatedAt:sdk.serverTimestamp()});
const initial={...gameCore.createGame(today),lastCompletedDay:''};
const old={version:1,startDay:ago(8),days:Object.fromEntries([7,6,5,2,1].map(n=>[ago(n),true])),totalRewards:1,gems:100,makeupCount:0,lastMakeupDay:'',lastCompletedDay:ago(1)};
const seed=value=>env.withSecurityRulesDisabled(ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),path),stamp(value)));
const wait=async fn=>{const end=Date.now()+15000;while(!fn()){if(Date.now()>end)throw Error('listener timeout');await new Promise(r=>setTimeout(r,25));}};
let one,two,reload;
try{
 await env.withSecurityRulesDisabled(ctx=>sdk.deleteDoc(sdk.doc(ctx.firestore(),path)));
 await assertSucceeds(sdk.setDoc(ref,stamp(initial)));
 const first={...initial,days:{[today]:true},dailyRewards:1,gems:20,lastCompletedDay:today};
 await assertSucceeds(sdk.setDoc(ref,stamp(first)));
 await assertFails(sdk.setDoc(ref,stamp(first)));await assertFails(sdk.deleteDoc(ref));
 for(const ctx of [env.unauthenticatedContext(),env.authenticatedContext('other',claims),env.authenticatedContext('daily20-owner',{...claims,email_verified:false}),env.authenticatedContext('daily20-owner',{email:'x@example.com',email_verified:true})]){
  await assertFails(sdk.getDoc(sdk.doc(ctx.firestore(),path)));await assertFails(sdk.setDoc(sdk.doc(ctx.firestore(),path),stamp(first)));
 }
 await seed(old);assert.equal((await sdk.getDoc(ref)).data().gems,100);
 const daily={...old,days:{...old.days,[today]:true},totalRewards:2,dailyRewards:1,gems:220,lastCompletedDay:today};
 for(const bad of [{...daily,gems:200},{...daily,dailyRewards:0,gems:200},{...daily,dailyRewards:2,gems:240},{...daily,dailyRewards:null},{...daily,dailyRewards:1.5},{...daily,dailyRewards:-1},{...daily,dailyRewards:7,gems:340},{...daily,extra:1},{...old,dailyRewards:5,gems:200},{...daily,days:{...old.days,[ago(-1)]:true},lastCompletedDay:ago(-1)}])await assertFails(sdk.setDoc(ref,stamp(bad)));
 await assertSucceeds(sdk.setDoc(ref,stamp(daily)));
 const makeup={...daily,days:{...daily.days,[ago(4)]:true},gems:170,makeupCount:1,lastMakeupDay:today,lastCompletedDay:ago(4)};
 await assertFails(sdk.setDoc(ref,stamp({...makeup,dailyRewards:2,gems:190})));
 await assertFails(sdk.setDoc(ref,stamp({...makeup,dailyRewards:0,gems:150})));
 await assertSucceeds(sdk.setDoc(ref,stamp(makeup)));
 await assertFails(sdk.setDoc(ref,stamp({...makeup,days:{...makeup.days,[ago(3)]:true},makeupCount:2,gems:120,lastCompletedDay:ago(3)})));
 const poor={...initial,startDay:ago(3),days:{[ago(3)]:true,[ago(1)]:true},dailyRewards:2,gems:40,lastCompletedDay:ago(1)};await seed(poor);
 await assertFails(sdk.setDoc(ref,stamp({...poor,days:{...poor.days,[ago(2)]:true},totalRewards:1,makeupCount:1,lastMakeupDay:today,lastCompletedDay:ago(2),gems:90})));
 const bridge={...old,days:Object.fromEntries([7,6,5,3,2].map(n=>[ago(n),true]))};await seed(bridge);
 await assertSucceeds(sdk.setDoc(ref,stamp({...bridge,days:{...bridge.days,[ago(4)]:true},dailyRewards:0,totalRewards:2,gems:150,makeupCount:1,lastMakeupDay:today,lastCompletedDay:ago(4)})));
 // Actual cloud stores + independent SDK contexts race, transaction retry, snapshots and reload.
 await seed(old);const ea=[],eb=[];const setup=(db,events)=>createGameStore({fs:sdk,db,uid:'daily20-owner',gameCore,today:()=>today,emit:e=>events.push(e),isOnline:()=>true});
 one=setup(a,ea);two=setup(b,eb);await Promise.all([one.start(),two.start()]);await wait(()=>ea.at(-1)?.gameReady&&eb.at(-1)?.gameReady);
 assert.equal(ea.at(-1).game.gems,100);assert.equal(Object.hasOwn((await sdk.getDoc(ref)).data(),'dailyRewards'),false);
 const results=await Promise.all([one.completeDay(today,10),two.completeDay(today,10)]);
 assert.equal(results.every(r=>r.ok),true,JSON.stringify(results));assert.equal(results.filter(r=>r.changed===false).length,1);
 assert.equal(results.filter(r=>r.ok&&r.changed).length,1);assert.equal(results.reduce((sum,r)=>sum+(r.reward||0),0),120);
 await wait(()=>eb.at(-1)?.game?.gems===220&&eb.at(-1).game.dailyRewards===1);
 assert.equal((await two.completeDay(today,10)).changed,false);
 assert.equal((await two.completeDay(ago(1),10,'makeup')).changed,false);assert.equal((await sdk.getDoc(ref)).data().gems,220);
 assert.equal((await one.completeDay(ago(4),9,'makeup')).ok,false);const repair=await one.completeDay(ago(4),10,'makeup');assert.equal(repair.cost,50);assert.equal(repair.reward,0);
 await wait(()=>eb.at(-1)?.game?.gems===170);assert.equal(eb.at(-1).game.dailyRewards,1);
 assert.equal((await two.completeDay(ago(4),10,'makeup')).changed,false);assert.equal((await two.completeDay(ago(3),10,'makeup')).ok,false);
 const er=[];reload=setup(a,er);await reload.start();await wait(()=>er.at(-1)?.gameReady);assert.equal(er.at(-1).game.gems,170);assert.equal((await reload.completeDay(today,10)).changed,false);
 await seed({...old,dailyRewards:null});await wait(()=>ea.at(-1)?.gameReady===false);assert.equal((await one.completeDay(today,10)).ok,false);assert.equal((await sdk.getDoc(ref)).data().dailyRewards,null);
 console.log('PASS daily20 real Firestore rules + two SDK/store contexts: legacy100 unchanged, daily120 once=>220, makeup50/no20=>170, reload/duplicate/retroactive/null/fraction/overflow/extra/owner/future/replay/delete denied; bridge100, poor40 cannot self-fund.');
}finally{one?.stop();two?.stop();reload?.stop();await env.cleanup();}
