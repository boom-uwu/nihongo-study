import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--no-sandbox']});
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const key=uid=>`nihongo-last-page-v1:${uid?`uid:${uid}`:'guest'}`;
const owner=uid=>({uid,email:'cscscs62066206@gmail.com',emailVerified:true});
// SDK boundary only: production cloud.js lifecycle and stores execute unchanged.
const sdk={app:'export const initializeApp=()=>({});',auth:`export const getAuth=()=>({});export function onAuthStateChanged(a,cb){window.authTransition=cb;}export const signOut=()=>window.authTransition(null);`,firestore:`
export const getFirestore=()=>({});export const doc=(db,...p)=>p.join('/');export const collection=doc;
const empty={metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false,forEach:()=>{}};
export function onSnapshot(ref,opts,cb){let alive=true;if(ref.includes('/learning/')){window.stageCallbacks.push({ref,cb: s=>alive&&cb(s)});}else cb(empty);return ()=>alive=false;}
export const serverTimestamp=()=>0;export const increment=n=>n;export const setDoc=async()=>window.sdkWrites++;
export const runTransaction=async(db,cb)=>cb({get:async()=>({...empty,exists:()=>true}),set:()=>{window.sdkWrites++;}});`};
try{
 const context=await browser.newContext(),page=await context.newPage();page.setDefaultTimeout(5000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.stageCallbacks=[];window.sdkWrites=0;});
 await page.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'fixture',authDomain:'fixture.invalid',projectId:'fixture',appId:'fixture'}}));
 await page.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:sdk[r.request().url().match(/firebase_(app|auth|firestore)\.js/)[1]]}));
 await page.clock.install();await page.goto(base);await page.waitForFunction(()=>window.authTransition);
 await page.evaluate(({guest,a,b})=>{localStorage.setItem(guest,JSON.stringify({version:1,tab:'kana',script:'katakana'}));localStorage.setItem(a,JSON.stringify({version:1,tab:'stages',stagePage:'guide',stageLesson:5}));localStorage.setItem(b,JSON.stringify({version:1,tab:'profile'}));},{guest:key(null),a:key('a'),b:key('b')});
 await page.reload();await page.waitForFunction(()=>window.authTransition);
 assert.equal(await page.locator('#kana-chart').count(),0,'unknown identity stays neutral');await page.clock.fastForward(15001);await page.locator('[data-action=continue-guest]').click();assert.equal(await page.locator('#kana-chart[data-script=katakana]').count(),1);
 const aBefore=await page.evaluate(k=>localStorage.getItem(k),key('a'));
 await page.locator('[data-tab=exam]').click();assert.equal(await page.evaluate(k=>localStorage.getItem(k),key('a')),aBefore);
 await page.evaluate(u=>window.authTransition(u),owner('a'));
 assert.equal(await page.locator('.stage-guide').count(),0);assert.equal(await page.locator('.stage-path').count(),0);assert.equal(await page.locator('.stage-preparation').count(),0);assert.equal(await page.locator('#app h1,#app button').count(),0);assert.equal(await page.evaluate(k=>localStorage.getItem(k),key('a')),aBefore,'loading route must not overwrite saved guide');
 await page.evaluate(()=>{for(const {ref,cb} of window.stageCallbacks)cb({metadata:{fromCache:false,hasPendingWrites:false},exists:()=>ref.endsWith('-v2'),data:()=>({version:2,completedLessons:5,updatedAt:{toMillis:()=>1}})});});
 assert.equal(await page.locator('[data-stage-practice="5"]').count(),1);
 await page.reload();await page.waitForFunction(()=>window.authTransition);assert.equal(await page.locator('#kana-chart').count(),0,'preauth stays neutral, not a guessed guest or remembered owner');
 await page.evaluate(u=>window.authTransition(u),owner('a'));
 assert.equal(await page.locator('.stage-guide').count(),0);
 await page.evaluate(()=>{for(const {cb} of window.stageCallbacks)cb({metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false});});
 assert.equal(await page.locator('.stage-guide').count(),0,'locked lesson falls back to path');
 await page.evaluate(u=>window.authTransition(u),owner('b'));assert.equal(await page.locator('[data-tab=profile][aria-current=page]').count(),1);
 await page.evaluate(()=>window.authTransition(null));assert.equal(await page.locator('#kana-chart[data-script=katakana]').count(),1);
 assert.equal(await page.evaluate(()=>window.sdkWrites),0);assert.deepEqual(errors,[]);
 await context.close();console.log('Last-page real delayed Auth lifecycle / confirmed stage gating / isolation: passed (SDK-boundary fixture, not Google).');
}finally{await browser.close();}
