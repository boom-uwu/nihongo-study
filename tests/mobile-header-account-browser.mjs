import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';

// Vite-only SDK-boundary contract: real cloud.js/stores/UI; no production Auth/data access.
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.HEADER_EVIDENCE||'/root/nihongo-tools/mobile-header-evidence';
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
try {
 for(const width of [320,390,760]){
  const h=await fixture(),p=h.page;
  try {
   await p.setViewportSize({width,height:900});await p.locator('.brand-row .account-button').waitFor();
   assert.equal(await p.locator('.cloud-state').count(),1,'one sync badge, never duplicated');
   assert.ok(await p.locator('.brand-row .account-area > .cloud-state.saved').isVisible(),'saved badge remains visible in mobile brand/account row');
   assert.equal(await p.locator('.cloud-state').innerText(),'已同步');
   assert.equal(await p.locator('.status-message .cloud-state').count(),0,'lower band never owns the badge');
   assert.equal(await p.locator('.status-message').isVisible(),false,'normal confirmed cloud band is hidden on mobile');
   const order=await p.locator('.account-area').evaluate(el=>[...el.children].map(e=>e.className));
   assert.match(order[0],/cloud-state/);assert.match(order[1],/avatar/);assert.match(order[2],/account-button/);
   const badge=await p.locator('.cloud-state').boundingBox(),brand=await p.locator('.brand').boundingBox(),avatar=await p.locator('.brand-row .avatar').boundingBox(),logout=await p.locator('.account-button').boundingBox();
   assert.ok(brand.x+brand.width<=badge.x,'brand does not overlap sync badge');
   assert.ok(badge.x+badge.width<=avatar.x,'sync badge precedes avatar without overlap');
   assert.ok(Math.abs(badge.y+badge.height/2-brand.y-brand.height/2)<=2,'badge shares brand row');
   assert.ok(logout.x+logout.width<=width,'logout stays within viewport');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   const geometry=await p.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};return {brand:rect('.brand'),account:rect('.account-button'),avatar:rect('.brand-row .avatar')};});
   assert.ok(Math.abs(geometry.brand.y+geometry.brand.height/2-geometry.account.y-geometry.account.height/2)<=2);
   assert.ok(geometry.brand.x+geometry.brand.width<=geometry.avatar.x);
   assert.ok(geometry.avatar.x+geometry.avatar.width<=geometry.account.x);
   const green=await p.locator('.cloud-state .status-dot').evaluate(el=>getComputedStyle(el).backgroundColor);
   assert.equal(green,'rgb(184, 237, 73)','saved badge retains green dot');
   for(const desktopWidth of [761,1440]){
    await p.setViewportSize({width:desktopWidth,height:900});
    await p.locator('.topbar .account-button').waitFor();
    assert.ok(await p.locator('.topbar .account-area > .cloud-state.saved').isVisible(),'desktop keeps badge in account');
    assert.equal(await p.locator('.cloud-state').count(),1);
    assert.equal(await p.locator('.status-message').isVisible(),false,'desktop normal confirmed duplicate band is hidden; account badge remains');
    assert.equal(await p.locator('.account-area').evaluate(el=>el.firstElementChild.matches('.cloud-state')&&el.children[1].matches('.avatar')&&el.lastElementChild.matches('[data-action=logout]')),true);
   }
   await p.setViewportSize({width,height:900});await p.locator('.brand-row .account-button').waitFor();
   assert.ok(await p.locator('.brand-row .cloud-state.saved').isVisible(),'resize restores the whole account group');
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/account-collapsed-${width}.png`,animations:'disabled'});
   await p.locator('.mobile-nav-toggle').click();await p.locator('.sidebar [data-tab=more]').click();
   assert.deepEqual(await p.locator('.more-popover button').allTextContents(),['設置','幫助','匯出學習進度 JSON ↗','登出']);
   const download=p.waitForEvent('download');await p.locator('.more-popover [data-action=export]').click();assert.match((await download).suggestedFilename(),/^nihongo-progress-.*\.json$/);
   for(const selector of ['.account-area [data-action=logout]','.more-popover [data-action=logout]']){
    const before=await p.locator('main').innerHTML(),messages=[];
    const handler=async d=>{messages.push(d.message());await d.dismiss();};p.on('dialog',handler);await p.locator(selector).click();p.off('dialog',handler);
    assert.deepEqual(messages,['確定要登出嗎？']);assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.locator('main').innerHTML(),before);
    if(selector.startsWith('.account-area'))await p.locator('.sidebar [data-tab=more]').click();
   }
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/account-expanded-${width}.png`,animations:'disabled'});
   await p.keyboard.press('Escape');
   await p.context().setOffline(true);await p.waitForFunction(()=>document.querySelector('.status-message')?.textContent.includes('離線模式')&&!document.querySelector('.status-message')?.classList.contains('mobile-confirmed'));assert.ok(await p.locator('.status-message').isVisible());assert.match(await p.locator('.status-message').textContent(),/離線模式/);await p.context().setOffline(false);
   await p.evaluate(()=>window.progressSnapshot({fromCache:false,hasPendingWrites:false}));
   await p.evaluate(()=>window.holdProgress=true);await p.locator('[data-action=course-practice]').click();await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();
   assert.ok(await p.locator('.brand-row .account-area > .cloud-state.saving').isVisible(),'saving badge stays next to account');
   assert.ok(await p.locator('.status-message').isVisible(),'pending unsaved cloud acknowledgement is retained');assert.match(await p.locator('.status-message').textContent(),/儲存中/);
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/account-saving-${width}.png`,animations:'disabled'});await p.evaluate(()=>window.releaseProgress());await p.waitForFunction(()=>document.querySelector('.status-message')?.classList.contains('mobile-confirmed'));
   await p.evaluate(()=>window.progressSnapshot({fromCache:true,hasPendingWrites:false}));
   assert.ok(await p.locator('.brand-row .account-area > .cloud-state.loading').isVisible(),'loading badge stays next to account');
   assert.ok(await p.locator('.status-message').isVisible(),'unconfirmed loading is retained');
   await p.evaluate(()=>window.progressFailure());
   assert.ok(await p.locator('.brand-row .account-area > .cloud-state.error').isVisible(),'error badge stays visible next to account');
   assert.ok(await p.locator('.status-message.error-message').isVisible());assert.match(await p.locator('.status-message').textContent(),/雲端存取被拒絕/);
   await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/account-error-${width}.png`,animations:'disabled'});
  }finally{await h.close();}
 }
 console.log('PASS mobile account/confirmed/loading/error/More export/logout-cancel at 320/390/760 (isolated SDK boundary)');
}finally{await browser.close();}
