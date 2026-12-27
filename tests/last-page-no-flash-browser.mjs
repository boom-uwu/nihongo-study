import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const evidence=process.env.UI_EVIDENCE||'/root/nihongo-tools/normal-refresh-evidence';
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
const key=uid=>`nihongo-last-page-v1:${uid?`uid:${encodeURIComponent(uid)}`:'guest'}`;
const owner=uid=>({uid,email:'cscscs62066206@gmail.com',emailVerified:true});
const sdk={app:'export const initializeApp=()=>({});',auth:`export const getAuth=()=>({});export function onAuthStateChanged(a,cb,err){window.authTransition=cb;window.authError=err;}export const signOut=()=>window.authTransition(null);`,firestore:`
import {createGame,dayKey} from '/src/game.js';
export const getFirestore=()=>({});export const doc=(db,...p)=>p.join('/');export const collection=doc;
const empty={metadata:{fromCache:false,hasPendingWrites:false},exists:()=>false,forEach:()=>{}};
export function onSnapshot(ref,opts,cb,err){let alive=true;if(ref.includes('/learning/'))window.stageCallbacks.push({ref,cb:s=>alive&&cb(s),err:()=>alive&&err()});else cb(ref.endsWith('/meta/game')?{...empty,exists:()=>true,data:()=>createGame(dayKey())}:empty);return ()=>alive=false;}
export const serverTimestamp=()=>0;export const increment=n=>n;export const setDoc=async()=>window.sdkWrites++;
export const runTransaction=async(db,cb)=>cb({get:async()=>({...empty,exists:()=>true}),set:()=>{window.sdkWrites++;}});`};
function gate(){let release,seen;return {wait:new Promise(r=>release=r),seen:new Promise(r=>seen=r),release:()=>release(),mark:()=>seen()};}
async function fixture(width,{guest={version:1,tab:'basic'},config='ok',storage=false,slowAssets=false,dismissed=true,bRoute={version:1,tab:'shop'}}={}){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();page.setDefaultTimeout(6000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({guest,storage,dismissed,bRoute})=>{
  if(dismissed)localStorage.setItem('nihongo-onboarding-dismissed-v1','1');
  localStorage.setItem('nihongo-last-page-v1:guest',JSON.stringify(guest));
  if(guest.tab==='stages')localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:5}));
  localStorage.setItem('nihongo-last-page-v1:uid:a',JSON.stringify({version:1,tab:'stages',stagePage:'guide',stageLesson:5}));
  localStorage.setItem('nihongo-last-page-v1:uid:b',JSON.stringify(bRoute));
  window.stageCallbacks=[];window.sdkWrites=0;window.framesLog=[];window.storageReads=[];
  const get=Storage.prototype.getItem;Storage.prototype.getItem=function(k){window.storageReads.push(k);if(storage)throw new DOMException('blocked','SecurityError');return get.call(this,k);};
  if(storage)Storage.prototype.setItem=()=>{throw new DOMException('blocked','SecurityError');};
  let previous='';
  function sample(source){const app=document.querySelector('#app');if(!app||!app.getClientRects().length)return;const main=app.querySelector('#main');const entry={source,phase:window.testPhase||'bootstrap',main:main?.textContent?.trim()||app.textContent.trim(),basic:!!app.querySelector('#hiragana-course,.onboarding-overlay'),guide:app.querySelector('[data-stage-practice]')?.getAttribute('data-stage-practice')??null,kana:!!app.querySelector('#kana-chart'),interstitial:!!app.querySelector('.route-bootstrap,.stage-preparation,.startup-error'),heading:app.querySelector('h1')?.textContent||'',nav:[...app.querySelectorAll('[aria-current="page"][data-tab]')].map(x=>x.dataset.tab),at:Math.round(performance.now())};const signature=JSON.stringify({...entry,source:'',at:0});if(signature!==previous){window.framesLog.push(entry);previous=signature;}}
  new MutationObserver(()=>sample('mutation')).observe(document,{subtree:true,childList:true,attributes:true,characterData:true});
  function frame(){sample('paint');requestAnimationFrame(frame);}requestAnimationFrame(frame);
 },{guest,storage,dismissed,bRoute});
 let configGate=gate();const assetGate=gate();
 await page.route('**/cloud-config.json',async r=>{configGate.mark();await configGate.wait;if(config==='404')return r.fulfill({status:404,body:'missing'});if(config==='offline')return r.abort('internetdisconnected');return r.fulfill({json:{apiKey:'fixture',authDomain:'fixture.invalid',projectId:'fixture',appId:'fixture'}});});
 await page.route(/\/node_modules\/\.vite\/deps\/firebase_(app|auth|firestore)\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:sdk[r.request().url().match(/firebase_(app|auth|firestore)\.js/)[1]]}));
 if(slowAssets)await page.route(/\/src\/(main\.js|style\.css)(?:\?.*)?$/,async r=>{await assetGate.wait;return r.continue();});
 await page.clock.install();
 await page.goto(base,{waitUntil:'commit'});
 return {context,page,errors,get configGate(){return configGate;},assetGate,async refresh(){configGate=gate();await page.reload({waitUntil:'commit'});},async tick(){await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));},async phase(s){await page.evaluate(s=>window.testPhase=s,s);},async save(name){await this.tick();await writeFile(`${evidence}/${name}.json`,JSON.stringify(await page.evaluate(()=>window.framesLog),null,2));await page.screenshot({path:`${evidence}/${name}.png`});},async close(){configGate.release();assetGate.release();await context.close();}};
}
async function auth(h,user){await h.page.evaluate(u=>{window.testPhase=u?`account-${u.uid}`:'guest';window.authTransition(u);},user);await h.tick();}
async function stages(h,completed=5){await h.page.evaluate(n=>{for(const {ref,cb} of window.stageCallbacks)cb({metadata:{fromCache:false,hasPendingWrites:false},exists:()=>ref.endsWith('-v2'),data:()=>({version:2,completedLessons:n,updatedAt:{toMillis:()=>1}})});},completed);await h.tick();}
try{
 for(const width of [320,390,1440]){
  const h=await fixture(width,width===390?{guest:{version:1,tab:'kana',script:'katakana'}}:{});
  try{
   // Establish a real remembered account page, then measure an actual refresh.
   await h.configGate.seen;h.configGate.release();await h.page.waitForFunction(()=>window.authTransition);await auth(h,owner('a'));await stages(h);await h.refresh();
   await h.configGate.seen;await h.tick();await h.save(`account-${width}-before-auth`);
   // Exact RED seam: real UI has painted while config/Auth is still pending.
   assert.equal(await h.page.locator('#hiragana-course,.onboarding-overlay,#kana-chart').count(),0,'refresh must not paint default/foreign learning before actual Auth');
   assert.equal(await h.page.locator('#app h1,#app button,#app a').count(),0,'normal refresh has only background, not a restoration page');
   assert.equal(await h.page.locator('[aria-current="page"]').count(),0,'no guessed guest or account nav while restoring identity');
   assert.equal(await h.page.evaluate(()=>window.storageReads.some(k=>k.includes(':uid:'))),false);
   h.configGate.release();await h.page.waitForFunction(()=>window.authTransition);await auth(h,owner('a'));await h.save(`account-${width}-stage-pending`);
   assert.equal(await h.page.locator('.stage-guide,.stage-path,#hiragana-course').count(),0,'confirmed owner waiting for progress must not show wrong route/lesson');
   assert.equal(await h.page.locator('#app h1,#app button,#app a').count(),0,'waiting for confirmed stage guide paints no different page');
   assert.equal(await h.page.evaluate(k=>JSON.parse(localStorage.getItem(k)).stageLesson,key('a')),5);
   await stages(h);assert.equal(await h.page.locator('[data-stage-practice="5"]').count(),1);await h.save(`account-${width}-resolved`);
   const log=await h.page.evaluate(()=>window.framesLog);assert.equal(log.some(x=>x.basic||x.kana||x.interstitial),false,'every observed main/nav state must exclude default or foreign page');
   await auth(h,owner('b'));await stages(h,49);assert.equal(await h.page.locator('[data-tab=shop][aria-current=page]').count(),1);assert.equal(await h.page.locator('.stage-guide').count(),0);
   await auth(h,null);assert.equal(await h.page.locator(width===390?'#kana-chart[data-script=katakana]':'#hiragana-course').count(),1);assert.equal(await h.page.locator('.stage-guide,.shop-card').count(),0);
   const all=await h.page.evaluate(()=>window.framesLog);assert.equal(all.some(x=>x.phase==='account-b'&&(x.guide!==null||x.basic||x.kana)),false,'B must never render A/guest route');assert.equal(all.some(x=>x.phase==='guest'&&x.guide!==null),false,'guest must never render A guide');
   assert.equal(await h.page.evaluate(()=>window.sdkWrites),0);assert.deepEqual(h.errors,[]);await h.save(`account-${width}-all-transitions`);
  }finally{await h.close();}
 }
 // Guest route also waits for real null, then appears once and remains stable.
 const first=await fixture(390,{dismissed:false});
 try{await first.configGate.seen;first.configGate.release();await first.page.waitForFunction(()=>window.authTransition);await auth(first,owner('b'));assert.equal(await first.page.locator('.onboarding-overlay').count(),0,'remembered account route must not show initial learning prompt');await first.save('account-without-guest-dismissal');}finally{await first.close();}
 const g=await fixture(390,{guest:{version:1,tab:'kana',script:'katakana'}});
 try{await g.configGate.seen;g.configGate.release();await g.page.waitForFunction(()=>window.authTransition);await auth(g,null);assert.equal(await g.page.locator('#kana-chart[data-script=katakana]').count(),1);assert.equal((await g.page.evaluate(()=>window.framesLog)).some(x=>x.basic),false);await g.save('guest-remembered');}finally{await g.close();}
 // Delayed assets paint only the site background, not a substitute page.
 const s=await fixture(320,{slowAssets:true});
 try{await s.page.waitForSelector('#app',{state:'attached'});assert.equal(await s.page.locator('#app h1,#app button,#app a').count(),0,'static first paint is ordinary background, not recovery content');await s.save('static-assets-delayed');s.assetGate.release();await s.configGate.seen;s.configGate.release();await s.page.waitForFunction(()=>window.authTransition);await auth(s,null);assert.equal(await s.page.locator('#hiragana-course').count(),1);}finally{await s.close();}
 for(const config of ['404','offline','auth-error','blocked']){
  const h=await fixture(390,{config,storage:config==='blocked',guest:{version:1,tab:'help'}});
  try{await h.configGate.seen;h.configGate.release();if(config==='auth-error'||config==='blocked'){await h.page.waitForFunction(()=>window.authTransition);if(config==='auth-error')await h.page.evaluate(()=>window.authError({code:'auth/network-request-failed'}));else await auth(h,null);}
   await h.page.waitForSelector('.sidebar');if(await h.page.locator('.onboarding-overlay').count())await h.page.locator('[data-action=onboarding-skip]').first().click();assert.equal(await h.page.locator('#main').isVisible(),true);assert.ok((await h.page.locator('#main').textContent()).trim().length>30);await h.page.locator('[data-tab=basic]').click();assert.equal(await h.page.locator('#hiragana-course').count(),1);await h.save(`fallback-${config}`);assert.deepEqual(h.errors,[]);
  }finally{await h.close();}
 }
 const o=await fixture(390,{guest:{version:1,tab:'help'}});
 try{await o.configGate.seen;await o.context.setOffline(true);await o.page.waitForSelector('.sidebar');assert.match(await o.page.locator('.status-message').textContent(),/離線/);await o.context.setOffline(false);await o.tick();assert.equal(await o.page.locator('.sidebar').count(),1,'offline guest fallback must not disappear again before Auth');await o.save('offline-to-online-unresolved');}finally{await o.close();}
 const fresh=await fixture(390,{dismissed:false});
 try{await fresh.configGate.seen;fresh.configGate.release();await fresh.page.waitForFunction(()=>window.authTransition);await auth(fresh,null);assert.equal(await fresh.page.locator('.onboarding-overlay').count(),1,'fresh confirmed guest gets normal prompt without timer');await fresh.save('fresh-guest-prompt');}finally{await fresh.close();}
 const q=await fixture(390);
 try{await q.configGate.seen;q.configGate.release();await q.page.waitForFunction(()=>window.authTransition);await auth(q,owner('a'));await q.page.clock.fastForward(15001);await q.page.locator('[data-action=daily]:enabled').waitFor();await q.page.locator('[data-action=daily]').click();assert.equal(await q.page.locator('.quiz-panel').count(),1,'an explicit daily start must not remain hidden behind pending stage restore');const symbol=await q.page.locator('.quiz-symbol').textContent();await stages(q);assert.equal(await q.page.locator('.quiz-symbol').textContent(),symbol,'late stage confirmation cannot replace user-started quiz');assert.equal(await q.page.locator('.stage-guide').count(),0);assert.equal(await q.page.evaluate(()=>window.sdkWrites),0);await q.save('stage-pending-explicit-daily-preserved');}finally{await q.close();}
 const f=await fixture(390);
 try{await f.configGate.seen;f.configGate.release();await f.page.waitForFunction(()=>window.authTransition);await auth(f,owner('a'));await f.context.setOffline(true);await f.tick();assert.match(await f.page.locator('.stage-preparation').textContent(),/目前離線/);await f.context.setOffline(false);await f.tick();await f.page.evaluate(()=>{for(const x of window.stageCallbacks)x.err();});await f.tick();assert.match(await f.page.locator('#main').textContent(),/未確認|離線/);await f.page.locator('[data-action=stage-path]').click();assert.equal(await f.page.locator('.stage-path').count(),1);await stages(f);assert.equal(await f.page.locator('.stage-guide').count(),0,'explicit fallback cancels pending restore');await f.save('stage-error-explicit-fallback');}finally{await f.close();}
 // Actual guest/account kana/shop refreshes: every sampled frame is background or the exact destination.
 for(const width of [320,390,1440])for(const identity of ['guest','account'])for(const tab of ['kana','shop','stages']){
  const route={version:1,tab,...(tab==='kana'?{script:'katakana'}:tab==='stages'?{stagePage:'guide',stageLesson:5}:{})};
  const h=await fixture(width,{guest:route,bRoute:route});
  try{
   await h.configGate.seen;h.configGate.release();await h.page.waitForFunction(()=>window.authTransition);
   await auth(h,identity==='guest'?null:owner('b'));if(tab==='stages'&&identity==='account')await stages(h);
   await h.refresh();await h.configGate.seen;await h.tick();
   assert.equal(await h.page.locator('#app h1,#app button,#app a').count(),0);
   assert.equal(await h.page.evaluate(()=>window.storageReads.some(k=>k.includes(':uid:'))),false);
   h.configGate.release();await h.page.waitForFunction(()=>window.authTransition);
   await auth(h,identity==='guest'?null:owner('b'));if(tab==='stages'&&identity==='account')await stages(h);
   assert.equal(await h.page.locator(`[data-tab=${tab}][aria-current=page]`).count(),1);
   if(tab==='kana')assert.equal(await h.page.locator('#kana-chart[data-script=katakana]').count(),1);
   if(tab==='stages')assert.equal(await h.page.locator('[data-stage-practice="5"]').count(),1);
   const frames=await h.page.evaluate(()=>window.framesLog);
   assert.ok(frames.length>0);
   assert.equal(frames.some(x=>x.basic||x.interstitial||(x.guide!==null&&(tab!=='stages'||x.guide!=='5'))||x.nav.some(t=>t!==tab)),false);
   assert.equal(await h.page.evaluate(()=>window.sdkWrites),0);assert.deepEqual(h.errors,[]);
   await h.save(`${identity}-${tab}-${width}-refresh`);
  }finally{await h.close();}
 }
 // Never-resolving configuration gets explicit actions only after the availability bound.
 const stalled=await fixture(320,{guest:{version:1,tab:'help'}});
 try{
  await stalled.configGate.seen;await stalled.page.clock.fastForward(1000);
  assert.equal(await stalled.page.locator('[data-action=continue-guest]').count(),0,'no one-second interstitial');
  await stalled.page.clock.fastForward(14001);
  await stalled.page.locator('[data-action=continue-guest]').click();
  assert.equal(await stalled.page.locator('#main h1').textContent(),'幫助');
  await stalled.save('stalled-config-explicit-guest');
 }finally{await stalled.close();}
 // No module execution at all: static watchdog still supplies a compact reload link.
 const nojs=await fixture(320,{slowAssets:true});
 try{
  await nojs.page.waitForSelector('#app',{state:'attached'});
  assert.equal(await nojs.page.locator('#startup-error').isVisible(),false);
  await nojs.page.clock.fastForward(15001);
  assert.equal(await nojs.page.locator('#startup-error').isVisible(),true);
  assert.equal(await nojs.page.locator('#startup-error a').getAttribute('href'),'./');
  assert.ok((await nojs.page.locator('#startup-error').boundingBox()).height<180);
  await nojs.save('stalled-module-reload');
 }finally{await nojs.close();}
 console.log('No-flash early paint: 320/390/1440, actual delayed Auth/stage gates, identity isolation, static delayed assets, null guest, storage/config/Auth/network failures passed (SDK-boundary, not Google).');
}finally{await browser.close();}
