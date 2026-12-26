import {initializeTestEnvironment} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';import * as sdk from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';import assert from 'node:assert/strict';import fs from 'node:fs';
import * as gameCore from '../src/game.js';import {createGameStore} from '../src/cloud-game.js';import {defaultPreferences} from '../src/preferences.js';
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const today=gameCore.dayKey();const ago=n=>new Date(Date.parse(today+'T00:00:00Z')-n*86400000).toISOString().slice(0,10);
const make=()=>{let latest;const waits=[];return{emit:s=>{latest=s;for(const w of [...waits])if(w.fn(s)){clearTimeout(w.timer);waits.splice(waits.indexOf(w),1);w.resolve(s);}},wait:fn=>{if(latest&&fn(latest))return Promise.resolve(latest);return new Promise((resolve,reject)=>{const w={fn,resolve,timer:setTimeout(()=>reject(Error('realtime state timeout')),10000)};waits.push(w);});}}};
const db1=env.authenticatedContext('owner',{email:'cscscs62066206@gmail.com',email_verified:true}).firestore();const db2=env.authenticatedContext('owner',{email:'cscscs62066206@gmail.com',email_verified:true}).firestore();const a=make(),b=make();
const setup=(db,watch)=>createGameStore({fs:sdk,db,uid:'owner',gameCore,today:()=>today,emit:watch.emit,isOnline:()=>true});const s1=setup(db1,a),s2=setup(db2,b);
try{
 const initial={...gameCore.createGame(ago(6)),days:{[ago(2)]:true,[ago(1)]:true},lastCompletedDay:ago(1),updatedAt:sdk.serverTimestamp()};
 await env.withSecurityRulesDisabled(async ctx=>sdk.setDoc(sdk.doc(ctx.firestore(),'users/owner/meta/game'),initial));
 await Promise.all([s1.start(),s2.start()]);await Promise.all([a.wait(s=>s.gameReady),b.wait(s=>s.gameReady)]);
 const results=await Promise.all([s1.completeDay(today,10),s2.completeDay(today,10)]);assert.equal(results.filter(r=>r.ok&&r.changed).length,1);assert.equal(results.reduce((sum,r)=>sum+(r.reward||0),0),120);
 await b.wait(s=>s.game.gems===120&&s.game.days[today]);
 assert.equal((await s1.completeDay(ago(5),9,'makeup')).ok,false);
 const repair=await s1.completeDay(ago(5),10,'makeup');assert.equal(repair.ok,true);assert.equal(repair.cost,50);
 await b.wait(s=>s.game.gems===70&&s.game.days[ago(5)]);
 assert.equal((await s2.completeDay(ago(4),10,'makeup')).ok,false);assert.equal((await s2.completeDay(ago(5),10,'makeup')).changed,false);
 assert.equal((await s1.savePreferences({...defaultPreferences(),animations:false,theme:'system'})).ok,true);await b.wait(s=>s.preferencesReady&&s.preferences?.animations===false&&s.preferences.theme==='system');
 assert.equal((await s1.savePlacement({version:1,total:10,score:8,recommendation:'travel-start'})).ok,true);await b.wait(s=>s.placement?.score===8);
 console.log('PASS real emulator SDK/store integration: two independent devices, concurrent day completion rewarded once120,10-answer makeup charged50 once/day, repeat no charge, synchronized settings/assessment');
}finally{s1.stop();s2.stop();await env.cleanup()}
