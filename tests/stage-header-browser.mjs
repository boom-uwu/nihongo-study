import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

// Vite-only SDK-boundary contract: real cloud.js/stores/UI; no production Auth/data access.
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.STAGE_HEADER_EVIDENCE||'/root/nihongo-tools/stage-header-evidence';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const sdk={
 app:'export const initializeApp=()=>({});',
 auth:`export const getAuth=()=>({});
 export function onAuthStateChanged(auth,callback){window.authTransition=callback;Promise.resolve().then(()=>callback(null)).then(()=>window.authReady=true);}
 export const signOut=async()=>{window.signOutCalls++;await window.authTransition(null);};
 export class GoogleAuthProvider{setCustomParameters(value){window.loginParameters=value;}}
 export const signInWithPopup=async()=>{window.signInCalls++;};`,
 firestore:`import {dayKey} from '/src/game.js';
 export const getFirestore=()=>({});
 export const doc=(db,...path)=>path.join('/');export const collection=doc;
 const today=dayKey();const offset=n=>{const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 window.fixtureGame={version:1,startDay:offset(-8),days:Object.fromEntries([-7,-6,-5,-2,-1].map(n=>[offset(n),true])),gems:100,totalRewards:1,makeupCount:0,lastMakeupDay:''};
 const snapshot=(ref,metadata={fromCache:false,hasPendingWrites:false})=>({metadata,exists:()=>ref.endsWith('/game'),data:()=>({...window.fixtureGame}),forEach:()=>{}});
 export function onSnapshot(ref,options,callback,error){if(ref.endsWith('/progress')){window.progressFailure=()=>error({code:'permission-denied'});window.progressSnapshot=metadata=>callback(snapshot(ref,metadata));}callback(snapshot(ref));if(ref.endsWith('/game'))window.gameSnapshot=metadata=>callback(snapshot(ref,metadata));return ()=>{};}
 export const runTransaction=async(db,callback)=>{
   const value=await callback({get:async ref=>{if(ref.includes('/vocabulary/')&&window.rejectVocabulary)throw Error('isolated rejected vocabulary');return snapshot(ref);},set:(...args)=>window.sdkWrites.push(args)});
   if(window.holdGameTransaction){await new Promise(resolve=>window.releaseGameTransaction=resolve);}
   return value;
 };
 export const setDoc=async(...args)=>{window.sdkWrites.push(args);if(window.holdProgress)await new Promise(resolve=>window.releaseProgress=resolve);};
 export const serverTimestamp=()=>0;export const increment=n=>n;`
};
async function fixture({account=true}={}){
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage();
 page.setDefaultTimeout(5000);const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.sdkWrites=[];window.signOutCalls=0;window.signInCalls=0;});
 await page.route('**/cloud-config.json',r=>r.fulfill({json:{apiKey:'isolated-sdk-boundary',authDomain:'isolated.invalid',projectId:'isolated-ui',appId:'isolated'}}));
 await page.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:sdk[r.request().url().match(/firebase_(app|auth|firestore)\.js/)[1]]}));
 await page.goto(base);await page.waitForFunction(()=>window.authReady);
 if(account){await page.evaluate(()=>window.authTransition({uid:'logout-fixture',email:'cscscs62066206@gmail.com',emailVerified:true,displayName:'隔離測試帳號'}));await page.waitForFunction(()=>document.querySelector('.rail-gems strong')?.textContent==='100');}
 return {page,async close(){assert.deepEqual(errors,[]);await context.close();}};
}
const evidence=[];
try {
 for(const width of [320,390,1440]){
  const h=await fixture(),p=h.page;
  try{
   await p.setViewportSize({width,height:1000});
   if(width<=760)await p.locator('.mobile-nav-toggle').click();
   await p.locator('[data-tab=stages]').click();
   assert.equal(await p.locator('main [data-action=stage-overview],main [data-action=stage-path]').count(),0);
   await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="0"]').click();
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/${process.env.CAPTURE_BEFORE?'before':'after'}-account-${width}.png`,fullPage:true,animations:'disabled'});
   if(process.env.CAPTURE_BEFORE)continue;
   assert.equal(await p.locator('.status-message').isVisible(),false,'normal confirmed duplicate main band absent');
   assert.equal(await p.locator('.stage-storage').count(),0,'ordinary confirmed stage line omitted');
   assert.equal(await p.locator('.cloud-state').count(),1);assert.ok(await p.locator('.account-area > .cloud-state.saved').isVisible());assert.equal(await p.locator('.cloud-state').innerText(),'已同步');
   assert.equal(await p.locator('.cloud-state .status-dot').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(184, 237, 73)');
   assert.doesNotMatch(await p.locator('main').innerText(),/選擇 → 檢查 → 繼續。十題全部檢查並確認儲存才完成；不要求全對、不計每日任務、不發寶石。/);
   assert.ok(await p.locator('.stage-new-legend').isVisible());assert.ok(await p.locator('.stage-primer .stage-reading').first().isVisible());
   const geometry=async action=>p.evaluate(action=>{const b=document.querySelector(`main [data-action="${action}"]`).getBoundingClientRect(),h=document.querySelector('main h1').getBoundingClientRect();return {back:{x:b.x,y:b.y,width:b.width,height:b.height},heading:{x:h.x,y:h.y,width:h.width,height:h.height}}},action);
   const guide=await geometry('stage-path');assert.ok(guide.back.y+guide.back.height<=guide.heading.y,'guide back above h1');assert.equal(await p.locator('main [data-action=stage-path]').count(),1);
   await p.reload();await p.waitForFunction(()=>window.authReady);await p.evaluate(()=>window.authTransition({uid:'logout-fixture',email:'cscscs62066206@gmail.com',emailVerified:true,displayName:'隔離測試帳號'}));await p.locator('.stage-guide').waitFor();
   await p.locator('main [data-action=stage-path]').click();await p.locator('.stage-path').waitFor();
   const path=await geometry('stage-overview');assert.ok(path.back.y+path.back.height<=path.heading.y,'path back above h1');
   await p.locator('main [data-action=stage-overview]').click();await p.locator('.stage-overview').waitFor();assert.equal(await p.locator('main [data-action=stage-overview],main [data-action=stage-path]').count(),0);
   await p.context().setOffline(true);await p.waitForFunction(()=>document.querySelector('.status-message')?.textContent.includes('離線模式'));assert.ok(await p.locator('.status-message').isVisible());assert.match(await p.locator('.status-message').innerText(),/離線模式/);await p.context().setOffline(false);await p.evaluate(()=>window.progressSnapshot({fromCache:false,hasPendingWrites:false}));
   if(width<=760)await p.locator('.mobile-nav-toggle').click();
   await p.locator('[data-tab=basic]').click();await p.evaluate(()=>window.holdProgress=true);await p.locator('[data-action=course-practice]').click();await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();assert.ok(await p.locator('.status-message').isVisible());assert.match(await p.locator('.status-message').innerText(),/儲存中/);await p.evaluate(()=>window.releaseProgress());
   await p.evaluate(()=>window.progressSnapshot({fromCache:true,hasPendingWrites:false}));assert.ok(await p.locator('.status-message').isVisible());assert.ok(await p.locator('.cloud-state.loading').isVisible());
   await p.evaluate(()=>window.progressFailure());assert.ok(await p.locator('.status-message.error-message').isVisible());assert.match(await p.locator('.status-message').innerText(),/雲端存取被拒絕/);
   evidence.push({width,guide,path});
  }finally{await h.close();}
 }
 await writeFile(`${dir}/geometry.json`,JSON.stringify(evidence,null,2));console.log('PASS stage header account SDK boundary/back geometry+navigation+reload/safety 320/390/1440');
}finally{await browser.close();}
