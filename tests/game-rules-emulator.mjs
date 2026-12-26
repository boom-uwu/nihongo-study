import {initializeTestEnvironment,assertSucceeds,assertFails} from '/root/nihongo-tools/node_modules/@firebase/rules-unit-testing/dist/esm/index.esm.js';
import {doc,setDoc,getDoc,deleteDoc,serverTimestamp} from '/root/nihongo-tools/node_modules/firebase/firestore/dist/index.mjs';import fs from 'node:fs';
const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const day=n=>new Date(Date.parse(today+'T00:00:00Z')+n*86400000).toISOString().slice(0,10);
const env=await initializeTestEnvironment({projectId:'demo-nihongo-rules',firestore:{host:'127.0.0.1',port:18087,rules:fs.readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});
const owner=env.authenticatedContext('owner',{email:'cscscs62066206@gmail.com',email_verified:true}).firestore();const stranger=env.authenticatedContext('other',{email:'x@example.com',email_verified:true}).firestore();
const path='users/owner/meta/game';const ref=doc(owner,path);
const initial={version:1,startDay:today,days:{},totalRewards:0,gems:0,makeupCount:0,lastMakeupDay:'',lastCompletedDay:'',updatedAt:serverTimestamp()};
const seed=async value=>env.withSecurityRulesDisabled(async ctx=>setDoc(doc(ctx.firestore(),path),value));
try{
 await env.withSecurityRulesDisabled(async ctx=>deleteDoc(doc(ctx.firestore(),path)));
 await assertSucceeds(setDoc(ref,initial));
 const daily={...initial,days:{[today]:true},lastCompletedDay:today,dailyRewards:1,gems:20};await assertSucceeds(setDoc(ref,daily));
 await assertFails(setDoc(ref,daily));await assertFails(deleteDoc(ref));await assertFails(getDoc(doc(stranger,path)));
 await assertFails(setDoc(ref,{...daily,gems:9999}));
 const two={...initial,startDay:day(-2),days:{[day(-2)]:true,[day(-1)]:true}};await seed(two);
 await assertSucceeds(setDoc(ref,{...two,days:{...two.days,[today]:true},lastCompletedDay:today,totalRewards:1,dailyRewards:1,gems:120}));
 const earned={...initial,startDay:day(-5),days:{[day(-5)]:true,[day(-4)]:true,[day(-3)]:true},totalRewards:1,gems:100};await seed(earned);
 const repaired={...earned,days:{...earned.days,[day(-1)]:true},makeupCount:1,lastMakeupDay:today,lastCompletedDay:day(-1),gems:50};
 await assertSucceeds(setDoc(ref,repaired));
 await assertFails(setDoc(ref,{...repaired,days:{...repaired.days,[day(-2)]:true},makeupCount:2,gems:0,lastCompletedDay:day(-2)}));
 await assertSucceeds(setDoc(ref,{...repaired,days:{...repaired.days,[today]:true},lastCompletedDay:today,dailyRewards:1,gems:70}));
 await seed(initial);await assertFails(setDoc(ref,{...initial,days:{[day(1)]:true},lastCompletedDay:day(1)}));
 const prefs={version:1,soundEffects:true,animations:true,encouragement:true,showReading:true,theme:'dark',annotation:'romaji',updatedAt:serverTimestamp()};
 await assertSucceeds(setDoc(doc(owner,'users/owner/meta/preferences'),prefs));await assertFails(setDoc(doc(owner,'users/owner/meta/preferences'),{...prefs,theme:'fake'}));
 const placement={version:1,total:10,score:8,recommendation:'travel-start',completedAt:serverTimestamp()};
 await assertSucceeds(setDoc(doc(owner,'users/owner/meta/placement'),placement));await assertFails(setDoc(doc(owner,'users/owner/meta/placement'),{...placement,score:11}));
 console.log('PASS game rules: owner init/daily20/third-day120,50-gem repair once,Taiwan server date,future/replay/forgery/delete denied; preferences/placement validation');
}finally{await env.cleanup()}
