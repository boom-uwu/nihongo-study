import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {test, after} from 'node:test';

// Run against Vite: APP_URL=http://127.0.0.1:5175/ node --test tests/initial-guest-auth-browser.mjs
// Only the Firebase SDK boundary is stubbed; cloud.js, stores and UI are real.
// This is a deterministic lifecycle contract, not production Google/Firestore acceptance.
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
after(()=>browser.close());
const sdk={
 app:`export const initializeApp=()=>({});`,
 auth:`export const getAuth=()=>({});
 export function onAuthStateChanged(auth,callback){
   window.authTransition=next=>callback(next);
   Promise.resolve().then(()=>callback(null)).then(()=>window.initialAuthResolved=true);
 }
 export const signOut=()=>window.authTransition(null);`,
 firestore:`export const getFirestore=()=>({});
 export const doc=(db,...path)=>path.join('/');
 export const collection=doc;
 const snapshot={metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false,forEach:()=>{}};
 export function onSnapshot(ref,options,callback){callback(snapshot);return ()=>{};}
 export const runTransaction=async(db,callback)=>callback({get:async()=>({...snapshot,exists:()=>true}),set:(...args)=>window.sdkWrites.push(args)});
 export const setDoc=async(...args)=>{window.sdkWrites.push(args);};
 export const serverTimestamp=()=>0;
 export const increment=n=>n;`
};
async function delayedGuest(){
 const context=await browser.newContext();
 const page=await context.newPage();
 page.setDefaultTimeout(4000);
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
   localStorage.setItem('nihongo-onboarding-dismissed-v1','1');
   window.sdkWrites=[];
 });
 let release,requested;
 const gate=new Promise(r=>release=r),seen=new Promise(r=>requested=r);
 await page.route('**/cloud-config.json',async route=>{
   requested();await gate;
   await route.fulfill({json:{apiKey:'lifecycle-test',authDomain:'localhost',projectId:'lifecycle-test',appId:'lifecycle-test'}});
 });
 await page.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,route=>{
   const name=route.request().url().match(/firebase_(app|auth|firestore)\.js/)[1];
   return route.fulfill({contentType:'text/javascript',body:sdk[name]});
 });
 await page.clock.install();
 await page.goto(base);
 await seen;
 // Explicit opt-in is required while identity is unknown; retain every draft/quiz guard below.
 await page.clock.fastForward(15001);
 await page.locator('[data-action=continue-guest]').click();
 return {page,errors,context,async resolve(){release();await page.waitForFunction(()=>window.initialAuthResolved===true);},async close(){release();await context.close();}};
}
async function edit(page,preset='cat'){
 await page.locator('[data-tab="profile"]').click();
 await page.locator('[data-avatar-action="edit"]').click();
 await page.locator(`[data-avatar-preset="${preset}"]`).click();
}
async function startQuiz(page){
 await page.locator('[data-tab="basic"]').click();
 await page.locator('[data-action="course-practice"]').click();
 await page.locator('[data-answer]').first().click();await page.locator('[data-action=check]').click();

}
const owner=uid=>({uid,email:'cscscs62066206@gmail.com',emailVerified:true});
async function transition(page,user){
 const before=await page.evaluate(()=>window.sdkWrites.length);
 await page.evaluate(user=>window.authTransition(user),user);
 assert.equal(await page.evaluate(()=>window.sdkWrites.length),before,'auth transition must not write or merge guest records');
}

test('initial unauthenticated resolution preserves an in-flight guest avatar draft',async()=>{
 const h=await delayedGuest();
 try{
   await edit(h.page,'rabbit');
   assert.equal(await h.page.locator('#avatar-upload').count(),1);
   await h.resolve();
   assert.equal(await h.page.locator('#avatar-upload').count(),1,'initial null auth must not close guest editor');
   assert.equal(await h.page.locator('[data-avatar-preset="rabbit"]').getAttribute('aria-pressed'),'true');
   await h.page.locator('[data-avatar-action="save"]').click();
   assert.equal(await h.page.evaluate(()=>JSON.parse(localStorage.getItem('nihongo-guest-avatar-v1')).value),'rabbit');
   assert.deepEqual(await h.page.evaluate(()=>window.sdkWrites),[]);
   assert.deepEqual(h.errors,[]);
 }finally{await h.close();}
});

test('initial unauthenticated resolution preserves an answered guest quiz',async()=>{
 const h=await delayedGuest();
 try{
   await startQuiz(h.page);
   const before=await h.page.locator('[data-answer]').allTextContents();
   const symbol=await h.page.locator('.quiz-symbol').textContent();
   assert.equal(await h.page.locator('[data-action="next"]').count(),1);
   await h.resolve();
   assert.equal(await h.page.locator('[data-action="next"]').count(),1,'initial null auth must not discard answered question');
   assert.equal(await h.page.locator('.quiz-symbol').textContent(),symbol);
   assert.deepEqual(await h.page.locator('[data-answer]').allTextContents(),before);
   assert.deepEqual(h.errors,[]);
 }finally{await h.close();}
});

test('guest/account, account switch and account/guest transitions still reset without merging guest data',async()=>{
 const h=await delayedGuest();
 try{
   await h.resolve();
   await edit(h.page,'rabbit');
   await h.page.locator('[data-avatar-action="save"]').click();
   await edit(h.page,'cat');
   await transition(h.page,owner('lifecycle-a'));
   assert.equal(await h.page.locator('#avatar-upload').count(),0,'guest/account must discard draft');
   assert.equal(await h.page.locator('.sidebar-profile [data-avatar-kind="riceball"]').count(),1,'guest avatar must not merge to account');
   await startQuiz(h.page);
   await transition(h.page,owner('lifecycle-b'));
   assert.equal(await h.page.locator('.quiz-symbol').count(),0,'account switch must discard quiz');
   await edit(h.page,'fox');
   await transition(h.page,null);
   assert.equal(await h.page.locator('#avatar-upload').count(),0,'account/guest must discard account draft');
   assert.equal(await h.page.locator('.sidebar-profile [data-avatar-kind="rabbit"]').count(),1,'returning guest restores only its saved avatar');
   await startQuiz(h.page);
   await transition(h.page,owner('lifecycle-a'));
   assert.equal(await h.page.locator('.quiz-symbol').count(),0,'guest/account must discard guest quiz');
   await startQuiz(h.page);
   await transition(h.page,null);
   assert.equal(await h.page.locator('.quiz-symbol').count(),0,'account/guest must discard account quiz');
   assert.deepEqual(h.errors,[]);
 }finally{await h.close();}
});
