import test from 'node:test';
import assert from 'node:assert/strict';
import * as gameCore from '../src/game.js';
import {createGameStore} from '../src/cloud-game.js';
const legacy={version:1,startDay:'2026-01-01',days:{'2026-01-01':true,'2026-01-02':true,'2026-01-03':true},totalRewards:1,gems:100,makeupCount:0,lastMakeupDay:'',lastCompletedDay:'2026-01-03',updatedAt:1};
function fixture(initial=legacy){
 let record=structuredClone(initial),callback,day='2026-01-04',retries=0,denials=0;const events=[],writes=[];
 const snap=()=>({exists:()=>true,data:()=>structuredClone(record),metadata:{fromCache:false,hasPendingWrites:false}});
 const fs={doc:(_,path)=>path,serverTimestamp:()=>2,onSnapshot:(ref,_,cb)=>{if(ref.endsWith('/game')){callback=cb;cb(snap());}return()=>{};},runTransaction:async(_,fn)=>{
  let result,pending;const tx={get:async()=>snap(),set:(_,data)=>{pending=data;}};
  result=await fn(tx);
  if(pending&&denials){denials--;record=structuredClone(pending);throw Object.assign(Error('concurrent update rejected'),{code:'permission-denied'});}
  if(pending&&retries){retries--;record=structuredClone(pending);pending=null;result=await fn(tx);}
  if(pending){record=structuredClone(pending);writes.push(record);callback?.(snap());}return result;
 }};
 const store=createGameStore({fs,db:{},uid:'owner',gameCore,today:()=>day,emit:e=>events.push(e),isOnline:()=>true});
 return {store,fs,events,writes,get record(){return record;},push:value=>{record=structuredClone(value);callback(snap());},retry:()=>retries++,raceDenied:()=>denials++,day:value=>day=value};
}
test('legacy snapshot and load preserve existing100, next daily20 survives snapshot/reload without retroactive20',async()=>{
 const f=fixture();await f.store.start();assert.equal(f.events.at(-1).gameReady,true);assert.equal(f.events.at(-1).game.gems,100);assert.equal(f.writes.length,0);assert.equal(Object.hasOwn(f.record,'dailyRewards'),false);
 const r=await f.store.completeDay('2026-01-04',10);assert.equal(r.reward,20);assert.equal(f.record.gems,120);assert.equal(f.events.at(-1).game.dailyRewards,1);
 const reloaded=fixture(f.record);await reloaded.store.start();assert.equal(reloaded.events.at(-1).game.gems,120);assert.equal((await reloaded.store.completeDay('2026-01-04',10)).changed,false);assert.equal(reloaded.writes.length,0);
});
test('transaction retries against latest snapshot do not duplicate20, historical duplicate no retroactive20',async()=>{
 const f=fixture();await f.store.start();f.retry();const r=await f.store.completeDay('2026-01-04',10);assert.equal(r.changed,false);assert.equal(r.reward,0);assert.equal(f.record.gems,120);assert.equal(f.record.dailyRewards,1);
 assert.equal((await f.store.completeDay('2026-01-02',10,'makeup')).changed,false);assert.equal(f.record.gems,120);
});
test('raced rules denial retries a fresh transaction and returns confirmed duplicate without another reward',async()=>{
 const f=fixture();await f.store.start();f.raceDenied();const r=await f.store.completeDay('2026-01-04',10);
 assert.equal(r.ok,true);assert.equal(r.changed,false);assert.equal(r.reward,0);assert.equal(f.record.gems,120);assert.equal(f.record.dailyRewards,1);assert.equal(f.writes.length,0);
});
test('midnight cancelled daily and invalid snapshots fail closed without writes/resets',async()=>{
 const f=fixture();await f.store.start();f.day('2026-01-05');assert.equal((await f.store.completeDay('2026-01-04',10)).ok,false);assert.equal(f.writes.length,0);
 for(const value of [{...legacy,dailyRewards:null},{...legacy,dailyRewards:1},{...legacy,extra:1},{...legacy,gems:999}]){
  f.push(value);assert.equal(f.events.at(-1).gameReady,false);assert.match(f.events.at(-1).gameError,/紀錄|格式|餘額/);assert.equal((await f.store.completeDay('2026-01-05',10)).ok,false);assert.equal(f.writes.length,0);assert.deepEqual(f.record,value);
 }
});
test('persistent permission denial is bounded and never masquerades as successful reward',async()=>{
 const f=fixture();await f.store.start();let calls=0;
 f.fs.runTransaction=async()=>{calls++;throw Object.assign(Error('denied'),{code:'permission-denied'});};
 const result=await f.store.completeDay('2026-01-04',10);assert.equal(result.ok,false);assert.equal(calls,2);assert.equal(f.record.gems,100);assert.equal(f.writes.length,0);
});
