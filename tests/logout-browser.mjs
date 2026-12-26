import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {test,after} from 'node:test';
import {mkdir,writeFile} from 'node:fs/promises';

// Vite-only SDK-boundary contract: real cloud.js/stores/UI; no production Auth/data access.
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.LOGOUT_EVIDENCE||'/root/nihongo-tools/compact-logout-evidence';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
after(()=>browser.close());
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
 export function onSnapshot(ref,options,callback){callback(snapshot(ref));if(ref.endsWith('/game'))window.gameSnapshot=metadata=>callback(snapshot(ref,metadata));return ()=>{};}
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
const selectors={topbar:'.topbar [data-action=logout]',more:'.more-popover [data-action=logout]'};
async function entry(page,where){if(where==='more'&&!(await page.locator('.more-popover').count()))await page.locator('.sidebar [data-tab=more]').click();return page.locator(selectors[where]);}
async function dialogs(page,click,accept=false){
 const messages=[];const handler=async d=>{messages.push({type:d.type(),message:d.message()});if(accept)await d.accept();else await d.dismiss();};
 page.on('dialog',handler);try{await click();}finally{page.off('dialog',handler);}return messages;
}
for(const where of ['topbar','more'])test(`${where} logout cancel preserves avatar draft; confirm reaches Auth SDK once`,async()=>{
 const h=await fixture(),p=h.page;try{
  await p.locator('.sidebar-profile [data-tab=profile]').click();await p.locator('[data-avatar-action=edit]').click();await p.locator('[data-avatar-preset=fox]').click();
  const button=await entry(p,where),before=await p.locator('main').innerHTML();
  const messages=await dialogs(p,()=>button.click());
  assert.deepEqual(messages,[{type:'confirm',message:'確定要登出嗎？'}],'every logout entry asks exactly one native basic confirmation');
  assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.locator('main').innerHTML(),before,'cancel must not navigate/reset draft');
  assert.equal(await p.locator('[data-avatar-preset=fox]').getAttribute('aria-pressed'),'true');
  if(where==='more')assert.ok(await p.locator('.more-popover').isVisible(),'cancel leaves More intact');
  await p.screenshot({path:`${dir}/logout-${where}-cancelled-draft.png`,animations:'disabled'});
  assert.deepEqual(await dialogs(p,()=>button.click(),true),[{type:'confirm',message:'確定要登出嗎？'}]);
  assert.equal(await p.evaluate(()=>window.signOutCalls),1);await p.locator('.topbar [data-action=login]').waitFor();assert.equal(await p.locator('#avatar-upload').count(),0);
  await writeFile(`${dir}/logout-${where}-dialogs.json`,JSON.stringify({messages,confirmed:true,sdkSignOutCalls:1},null,2));
 }finally{await h.close();}
});

test('server-confirmed real game counters survive compact rendering; unconfirmed remains —',async()=>{
 const h=await fixture(),p=h.page;try{
  assert.equal((await p.locator('.rail-totals').innerText()).replace(/\s/g,''),'2100');
  assert.equal(await p.locator('.rail-totals svg').count(),2);
  await p.evaluate(()=>{window.fixtureGame={...window.fixtureGame,days:{...window.fixtureGame.days,[new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())]:true},gems:200,totalRewards:2};window.gameSnapshot({fromCache:true,hasPendingWrites:false});});
  assert.equal(await p.locator('.rail-gems strong').textContent(),'100','cache snapshot does not replace confirmed balance');
  await p.evaluate(()=>window.gameSnapshot({fromCache:false,hasPendingWrites:false}));
  assert.equal(await p.locator('.rail-streak strong').textContent(),'3');assert.equal(await p.locator('.rail-gems strong').textContent(),'200');
  await p.screenshot({path:`${dir}/compact-account-desktop.png`,animations:'disabled'});
  await p.setViewportSize({width:390,height:844});await p.screenshot({path:`${dir}/compact-account-mobile.png`,animations:'disabled',fullPage:true});
  await p.context().setOffline(true);assert.equal((await p.locator('.rail-totals').innerText()).replace(/\s/g,''),'——');await p.context().setOffline(false);
 }finally{await h.close();}
});

for(const where of ['topbar','more'])test(`${where} logout combines unsaved vocabulary warning; cancel retains quiz`,async()=>{
 const h=await fixture(),p=h.page;try{
  await p.evaluate(()=>window.rejectVocabulary=true);await p.locator('[data-action=course-practice]').click();
  for(let i=0;i<5;i++){await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();}
  await p.locator('.vocabulary-quiz').waitFor();await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();await p.getByText('單字紀錄未確認儲存，請連線後重試。',{exact:false}).first().waitFor();
  const button=await entry(p,where),before=await p.locator('main').innerHTML();
  const messages=await dialogs(p,()=>button.click());assert.equal(messages.length,1,'unsaved warning replaces rather than duplicates basic confirmation');assert.match(messages[0].message,/單字紀錄尚未確認儲存/);assert.match(messages[0].message,/匯出備份/);
  assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.locator('main').innerHTML(),before);assert.ok(await p.locator('[data-action=next]').isVisible());
  const accepted=await dialogs(p,()=>button.click(),true);assert.equal(accepted.length,1);assert.equal(await p.evaluate(()=>window.signOutCalls),1);
  await writeFile(`${dir}/unsaved-${where}-dialogs.json`,JSON.stringify(messages,null,2));
 }finally{await h.close();}
});

test('pending cloud warning remains a stricter second confirmation and cancel keeps answered quiz',async()=>{
 const h=await fixture(),p=h.page;try{
  await p.evaluate(()=>window.holdProgress=true);await p.locator('[data-action=course-practice]').click();await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();
  const before=await p.locator('main').innerHTML(),messages=[];
  const handler=async d=>{messages.push(d.message());if(messages.length===1)await d.accept();else await d.dismiss();};p.on('dialog',handler);
  await p.locator(selectors.topbar).click();p.off('dialog',handler);
  assert.equal(messages[0],'確定要登出嗎？');assert.match(messages[1],/尚有作答等待雲端確認/);assert.equal(messages.length,2);assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.locator('main').innerHTML(),before);
  const confirmed=await dialogs(p,()=>p.locator(selectors.topbar).click(),true);assert.equal(confirmed.length,2);assert.match(confirmed[1].message,/尚有作答等待雲端確認/);assert.equal(await p.evaluate(()=>window.signOutCalls),1);
  await p.evaluate(()=>window.releaseProgress());
 }finally{await h.close();}
});

test('completing daily quiz guard still prevents logout or More navigation',async()=>{
 const h=await fixture(),p=h.page;try{
  await p.locator('.right-rail [data-action=daily]').click();
  for(let i=0;i<10;i++){
   await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();
   if(i===9)await p.evaluate(()=>window.holdGameTransaction=true);
   await p.locator('[data-action=next]').click();
  }
  await p.waitForFunction(()=>typeof window.releaseGameTransaction==='function');
  const before=await p.locator('main').innerHTML();
  assert.deepEqual(await dialogs(p,()=>p.locator(selectors.topbar).click()),[],'completion guard runs before logout confirmation');
  await p.locator('.sidebar [data-tab=more]').click();assert.equal(await p.locator('.more-popover').count(),0);assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.locator('main').innerHTML(),before);
  await p.evaluate(()=>window.releaseGameTransaction());
 }finally{await h.close();}
});

for(const where of ['topbar','more'])test(`${where} login has no logout confirmation and uses existing Google provider`,async()=>{
 const h=await fixture({account:false}),p=h.page;try{
  if(where==='more')await p.locator('.sidebar [data-tab=more]').click();
  const messages=await dialogs(p,()=>p.locator(`${where==='more'?'.more-popover':'.topbar'} [data-action=login]`).click());
  assert.deepEqual(messages,[]);assert.equal(await p.evaluate(()=>window.signInCalls),1);assert.equal(await p.evaluate(()=>window.signOutCalls),0);assert.equal(await p.evaluate(()=>window.loginParameters.prompt),'select_account');
 }finally{await h.close();}
});
