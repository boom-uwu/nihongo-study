import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {createGame,dayKey} from '../src/game.js';
import {expandNavigation} from './navigation-helper.mjs';
const base=process.env.APP_URL||'http://127.0.0.1:5193/';
const owner=uid=>({uid,email:'cscscs62066206@gmail.com',emailVerified:true});
// Only the imported Firebase SDK boundary is replaced. Real cloud.js/reset/navigation execute.
const sdk={app:'export const initializeApp=()=>({});',auth:`export const getAuth=()=>({});export function onAuthStateChanged(a,cb){window.authTransition=cb;}export const signOut=()=>window.authTransition(null);`,firestore:`
export const getFirestore=()=>({});export const doc=(db,...p)=>p.join('/');export const collection=doc;
const empty={metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false,forEach:()=>{}};
const game=${JSON.stringify(createGame(dayKey()))};
const snapshot=ref=>ref.endsWith('/meta/game')?{...empty,exists:()=>true,data:()=>game}:empty;
export function onSnapshot(ref,opts,cb){cb(snapshot(ref));return ()=>{};}
export const serverTimestamp=()=>0;export const increment=n=>n;export const setDoc=async()=>window.sdkWrites++;
export const runTransaction=async(db,cb)=>cb({get:async ref=>snapshot(ref),set:()=>{window.sdkWrites++;}});`};
const browser=await chromium.launch({args:['--no-sandbox']});
try{for(const width of [320,390,1440]){
 const page=await browser.newPage({viewport:{width,height:1000}});const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.sdkWrites=0;});
 await page.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'isolated-teaching-fixture',projectId:'demo-teaching-boundary',authDomain:'localhost',appId:'isolated-teaching-app'}}));
 await page.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:sdk[r.request().url().match(/firebase_(app|auth|firestore)\.js/)[1]]}));
 // Compiled Vite dynamically imports named SDK entry exports. Fetch exact chunks,
 // replace only SDK entry modules, leave application/common chunks unchanged.
 await page.route(/\/assets\/index\.esm-[^/]+\.js$/,async r=>{
  const response=await r.fetch(),body=await response.text();
  const type=body.includes('as onAuthStateChanged')?'auth':body.includes('as getFirestore')?'firestore':body.includes('as initializeApp')?'app':null;
  await r.fulfill(type?{contentType:'text/javascript',body:sdk[type]}:{response});
 });
 await page.clock.install();await page.goto(base);await page.waitForFunction(()=>window.authTransition);
 await page.clock.fastForward(15001);await page.locator('[data-action=continue-guest]').click();
 await expandNavigation(page);await page.locator('.sidebar [data-tab=teaching]').click();
 const navKey='nihongo-last-page-v1:guest';
 let saved;
 await page.locator('[data-teaching-start="0"]').click();
 await page.getByRole('button',{name:'水',exact:true}).click();
 // Initial null confirms the guest; it must not destroy its ungraded draft.
 await page.evaluate(()=>window.authTransition(null));
 saved=await page.evaluate(k=>localStorage.getItem(k),navKey);
 assert.equal(await page.locator('[data-teaching-select="水"][aria-pressed=true]').count(),1);
 page.once('dialog',d=>d.dismiss());await expandNavigation(page);await page.locator('.sidebar [data-tab=kana]').click();
 assert.equal(await page.locator('[data-teaching-select="水"][aria-pressed=true]').count(),1);
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),navKey),saved,'cancel does not serialize proposed destination');
 await page.locator('[data-teaching-action=check]').click();
 page.once('dialog',d=>d.dismiss());await page.locator('.sidebar [data-tab=kana]').click();
 assert.equal(await page.locator('.teaching-feedback .correct-text').count(),1,'cancel preserves checked answer');
 // Guest -> actual UID clears answers, and does not copy the guest category preference.
 await page.evaluate(u=>window.authTransition(u),owner('teaching-a'));
 assert.equal(await page.locator('.teaching-quiz').count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem('nihongo-last-page-v1:uid:teaching-a')),JSON.stringify({version:1,tab:'basic'}));
 await expandNavigation(page);await page.locator('.sidebar [data-tab=teaching]').click();
 await page.locator('[data-teaching-start="1"]').click();
 await page.getByRole('button',{name:'麵包',exact:true}).click();
 await page.locator('[data-teaching-action=check]').click();
 assert.equal(await page.locator('.teaching-feedback .correct-text').count(),1);
 assert.equal(await page.evaluate(()=>window.sdkWrites),0,'account teaching check invokes no progress/reward writer');
 await page.evaluate(u=>window.authTransition(u),owner('teaching-b'));
 assert.equal(await page.locator('.teaching-quiz').count(),0,'actual account switch discards teaching draft');
 await page.evaluate(()=>window.authTransition(null));
 assert.equal(await page.locator('[data-teaching-start]').count(),3,'guest returns only to its category');
 assert.equal(await page.locator('.teaching-quiz,.teaching-result').count(),0);
 assert.equal(await page.evaluate(()=>window.sdkWrites),0,'teaching did not invoke SDK writes');
 assert.deepEqual(errors,[]);await page.close();
}console.log('PASS teaching actual Auth reset/initial-null/cancel/navigation/no SDK writes ×320/390/1440 (SDK boundary, not Google)');
}finally{await browser.close();}
