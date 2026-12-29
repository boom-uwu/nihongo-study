// Execute the compiled/dev application unchanged; only Firebase SDK transport and
// native WebAudio resume scheduling are controlled. Not a real Google login.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createGame,dayKey} from '../src/game.js';
import {teachingLessons} from '../src/teaching.js';
import {runtimeLessonQuiz} from './lesson-browser-helper.mjs';
import {expandNavigation} from './navigation-helper.mjs';
const base=process.env.APP_URL||'http://127.0.0.1:5191/';
const dir=process.env.FEEDBACK_EVIDENCE||'/root/nihongo-tools/feedback-payment-evidence/approved-race-fix';await mkdir(dir,{recursive:true});
const prefs={version:1,soundEffects:true,animations:false,encouragement:true,theme:'dark',showReading:true,annotation:'romaji'};
const sdk={app:'export const initializeApp=()=>({});',auth:'export const getAuth=()=>({});export function onAuthStateChanged(a,cb){window.authTransition=cb;}export const signOut=()=>window.authTransition(null);',firestore:`
 export const getFirestore=()=>({});export const doc=(db,...p)=>p.join('/');export const collection=doc;
 const empty={metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false,forEach:()=>{}};
 const game=${JSON.stringify(createGame(dayKey()))};
 const snapshot=ref=>ref.endsWith('/meta/game')?{...empty,exists:()=>true,data:()=>game}:empty;
 export function onSnapshot(ref,opts,cb){cb(snapshot(ref));if(ref.endsWith('/meta/preferences'))window.muteEffects=()=>cb({...empty,exists:()=>true,data:()=>(${JSON.stringify({...prefs,soundEffects:false})})});return ()=>{};}
 export const serverTimestamp=()=>0;export const increment=n=>n;export const setDoc=async()=>window.sdkWrites++;
 export const runTransaction=async(db,cb)=>cb({get:async ref=>snapshot(ref),set:()=>window.sdkWrites++});`};
const browser=await chromium.launch({args:['--no-sandbox']});const results=[];
async function setup(route,heldClip){
 const p=await browser.newPage({viewport:{width:390,height:1000}}),errors=[],requests=[];let release;
 const hold=new Promise(r=>release=r);
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>requests.push(r.url()));
 if(heldClip)await p.route('**/audio/correct-approved-v1.wav',async r=>{await hold;await r.continue();});
 await p.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'isolated-audio-sdk',authDomain:'fixture.invalid',projectId:'isolated-audio',appId:'isolated-audio'}}));
 await p.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:sdk[r.request().url().match(/firebase_(app|auth|firestore)\.js/)[1]]}));
 await p.route(/\/assets\/index\.esm-[^/]+\.js$/,async r=>{const response=await r.fetch(),body=await response.text();const type=body.includes('as onAuthStateChanged')?'auth':body.includes('as getFirestore')?'firestore':body.includes('as initializeApp')?'app':null;await r.fulfill(type?{contentType:'text/javascript',body:sdk[type]}:{response});});
 await p.addInitScript(prefs=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify(prefs));
  window.fx=[];window.sdkWrites=0;window.resumeWaiters=[];window.holdResume=false;
  const Native=window.AudioContext;window.AudioContext=class extends Native{
   constructor(...args){super(...args);window.fxContext=this;}
   resume(){if(!holdResume)return super.resume();return new Promise(resolve=>resumeWaiters.push(()=>super.resume().then(resolve)));}
   createBufferSource(){const s=super.createBufferSource(),start=s.start.bind(s);s.start=(...args)=>{fx.push({rate:s.buffer.sampleRate,length:s.buffer.length,channels:s.buffer.numberOfChannels});return start(...args);};return s;}
  };
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(){}}});
 },prefs);
 await p.goto(base);await p.waitForFunction(()=>window.authTransition);
 await p.evaluate(()=>authTransition({uid:'audio-a',email:'cscscs62066206@gmail.com',emailVerified:true}));
 await p.waitForFunction(()=>window.muteEffects);
 await expandNavigation(p);await p.locator(`.sidebar [data-tab=${route==='stage'?'stages':'teaching'}]`).click();
 if(route==='stage'){await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="0"]').click();await p.locator('[data-stage-practice="0"]').click();}else await p.locator('[data-teaching-start="0"]').click();
 await p.waitForTimeout(150);return {p,errors,requests,release};
}
try{
 for(const route of ['stage','teaching'])for(const kind of ['auth-reset','confirmed-leave','replacement','pup','mute-correct','mute-wrong'])for(const heldResume of [false,true]){
  const heldClip=kind!=='mute-wrong';const {p,errors,requests,release}=await setup(route,heldClip);
  const q=route==='stage'?(await runtimeLessonQuiz(p,0)).questions[0]:teachingLessons[0].questions[0];
  const answer=kind==='mute-wrong'?q.options.find(o=>o!==q.answer):q.answer;
  if(route==='stage')await p.locator(`[data-answer=${JSON.stringify(answer)}]`).click();else await p.getByRole('button',{name:answer,exact:true}).click();
  if(heldResume)await p.evaluate(async()=>{await fxContext.suspend();holdResume=true;});
  const before=await p.evaluate(()=>fx.length);
  await p.locator(route==='stage'?'[data-action=check]':'[data-teaching-action=check]').click();
  // wrong is synchronous when not suspended; its dedicated race requires resume.
  if(kind==='mute-wrong'&&!heldResume){release();await p.close();continue;}
  if(heldResume)await p.waitForFunction(()=>resumeWaiters.length>0);
  assert.equal(await p.evaluate(()=>fx.length),before,'held first CHECK has no early source');
  if(kind==='auth-reset')await p.evaluate(()=>authTransition({uid:'audio-b',email:'cscscs62066206@gmail.com',emailVerified:true}));
  if(kind==='confirmed-leave'){p.once('dialog',d=>d.accept());await expandNavigation(p);await p.locator('.sidebar [data-tab=kana]').click();await p.locator('#kana-chart').waitFor();}
  if(kind==='replacement')await p.evaluate(()=>{const b=document.createElement('button');b.dataset.teachingStart='1';document.body.append(b);b.click();b.remove();});
  if(kind==='pup')await p.locator(route==='stage'?'[data-action=next]':'[data-teaching-action=next]').click();
  if(kind.startsWith('mute-'))await p.evaluate(()=>muteEffects());
  await p.evaluate(()=>{holdResume=false;resumeWaiters.splice(0).forEach(r=>r());});release();
  await p.waitForTimeout(180);
  const after=await p.evaluate(()=>fx.slice());
  assert.equal(after.length,before+(kind==='pup'?1:0),`${route} ${kind} resume=${heldResume}: no stale/pup source`);
  if(kind==='pup')assert.deepEqual(after.at(-1),{rate:44100,length:77175,channels:2},'first correct retained exactly once');
  assert.equal(await p.evaluate(()=>sdkWrites),0,'audio lifecycle cannot write progress/rewards');assert.deepEqual(errors,[]);
  if(base.includes('/nihongo-study/'))assert.equal(requests.filter(u=>new URL(u).pathname.includes('/src/')).length,0);
  results.push({route,kind,heldResume,heldClip,passed:true});await p.close();
 }
 await writeFile(`${dir}/owner-browser-results.json`,JSON.stringify(results,null,2));console.log('PASS actual application owner/run + held resume/clip, mute all CHECK branches, pup ownership',JSON.stringify(results));
}finally{await browser.close();}
