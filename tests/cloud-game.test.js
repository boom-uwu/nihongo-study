import test from 'node:test';
import assert from 'node:assert/strict';
import {gameDocument,placementDocument,validatePlacement,createGameStore} from '../src/cloud-game.js';
test('preferences save is owner-scoped and refuses invalid and offline writes',async()=>{
 let online=true;const writes=[];const store=createGameStore({uid:'u',db:{},fs:{doc:(_d,p)=>p,serverTimestamp:()=>99,setDoc:async(p,v)=>writes.push([p,v])},gameCore:{},today:()=> '2026-12-25',emit:()=>{},isOnline:()=>online});
 const preferences={version:1,soundEffects:true,animations:false,encouragement:true,theme:'dark',showReading:true,annotation:'romaji'};
 assert.equal((await store.savePreferences(preferences)).ok,true);assert.equal(writes[0][0],'users/u/meta/preferences');assert.equal(writes[0][1].updatedAt,99);
 assert.equal((await store.savePreferences({...preferences,theme:'no'})).ok,false);online=false;assert.equal((await store.savePreferences(preferences)).ok,false);assert.equal(writes.length,1);
});
test('placement is persisted with server timestamp and invalid result never writes',async()=>{
 const writes=[];const store=createGameStore({uid:'u',db:{},fs:{doc:(_d,p)=>p,serverTimestamp:()=>99,setDoc:async(p,v)=>writes.push([p,v])},gameCore:{},today:()=> '2026-12-25',emit:()=>{},isOnline:()=>true});
 assert.equal((await store.savePlacement({version:1,total:10,score:6,recommendation:'kana-strengthen'})).ok,true);
 assert.equal(writes[0][0],placementDocument('u'));assert.equal(writes[0][1].completedAt,99);
 assert.equal((await store.savePlacement({version:1,total:10,score:99,recommendation:'kana-start'})).ok,false);assert.equal(writes.length,1);
});
test('game store commits only through owner transaction and refuses offline and short practice',async()=>{
 const records=new Map(),listeners=new Map(),events=[];let online=true;
 const snapshot=ref=>({exists:()=>records.has(ref),data:()=>records.get(ref),metadata:{fromCache:false,hasPendingWrites:false}});
 const fs={doc:(_db,path)=>path,serverTimestamp:()=>123,onSnapshot:(ref,_opt,callback)=>{listeners.set(ref,callback);callback(snapshot(ref));return()=>listeners.delete(ref);},runTransaction:async(_db,fn)=>{const writes=[];const result=await fn({get:async ref=>snapshot(ref),set:(ref,value)=>writes.push([ref,value])});for(const [ref,v]of writes){records.set(ref,v);listeners.get(ref)?.(snapshot(ref));}return result;},setDoc:async(ref,value)=>{records.set(ref,value);listeners.get(ref)?.(snapshot(ref));}};
 const core={createGame:day=>({version:1,startDay:day,days:{},totalRewards:0,gems:0,makeupCount:0,lastMakeupDay:''}),completePractice:(game,{today,targetDay,answered})=>{if(answered<10)throw Error('尚未完成10題');if(game.days[targetDay])return{game,changed:false,reward:0,cost:0};return{game:{...game,days:{...game.days,[targetDay]:true}},changed:true,reward:0,cost:0};}};
 const store=createGameStore({fs,db:{},uid:'owner',gameCore:core,today:()=> '2026-12-25',emit:e=>events.push(e),isOnline:()=>online});
 await store.start();assert.equal(events.at(-1).gameReady,true);
 assert.equal((await store.completeDay('2026-12-25',9)).ok,false);
 assert.equal((await store.completeDay('2026-12-25',10)).changed,true);
 assert.equal((await store.completeDay('2026-12-25',10)).changed,false);
 assert.equal((await store.completeDay('2026-12-24',10)).ok,false); // default daily must never silently become a paid makeup
 online=false;assert.equal((await store.completeDay('2026-12-24',10)).ok,false);
 const count=events.length;store.stop();listeners.get(gameDocument('owner'))?.(snapshot(gameDocument('owner')));assert.equal(events.length,count);
});
test('placement accepts ten actual answers and strips any untrusted extra fields',()=>{
 const result=validatePlacement({version:1,total:10,score:7,recommendation:'kana-strengthen',gems:999});
 assert.deepEqual(result,{version:1,total:10,score:7,recommendation:'kana-strengthen'});
 for(const score of [-1,11,1.5,NaN])assert.throws(()=>validatePlacement({version:1,total:10,score,recommendation:'kana-start'}));
 assert.throws(()=>validatePlacement({version:1,total:9,score:7,recommendation:'kana-start'}));
 assert.throws(()=>validatePlacement({version:1,total:10,score:7,recommendation:'N1'}));
});
test('game and placement documents have isolated canonical owner paths',()=>{assert.equal(gameDocument('uid-1'),'users/uid-1/meta/game');assert.equal(placementDocument('uid-1'),'users/uid-1/meta/placement');assert.throws(()=>gameDocument('x/y'));});
