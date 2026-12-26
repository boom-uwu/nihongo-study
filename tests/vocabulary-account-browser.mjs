import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
import {kana} from '../src/kana.js';import {vocabulary} from '../src/vocabulary.js';
import {readFile} from 'node:fs/promises';
const base=process.env.APP_URL||'http://127.0.0.1:5177/';const browser=await chromium.launch({args:['--no-sandbox']});const errors=[];
async function open(){const c=await browser.newContext(),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto(base);await p.evaluate(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));await p.reload();await p.waitForFunction(()=>document.querySelector('.status-message')?.textContent.includes('訪客模式'));return p;}
async function login(p){await p.evaluate(async()=>{await(await import('/tests/emulator-harness.js')).emulatorLogin('cscscs62066206@gmail.com','emulator-only-study-test-123');});await p.waitForFunction(()=>{const b=document.querySelector('[data-action=course-practice]');return b&&!b.disabled&&document.querySelector('.topbar [data-action=logout]');});}
async function skipKana(p){for(let i=0;i<5;i++){const jp=await p.locator('.quiz-symbol').textContent();await p.locator(`[data-answer="${kana.find(k=>k.symbol===jp).romaji}"]`).click();await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();}}
async function exported(p){const promise=p.waitForEvent('download');if(!await p.locator('.more-popover [data-action=export]').isVisible())await p.locator('[data-tab=more]').click();await p.locator('.more-popover [data-action=export]').click();const d=await promise;return JSON.parse(await readFile(await d.path(),'utf8'));}
try{
 // Reset only the explicitly seeded localhost fixture, never a connected/live project.
 assert.match(base,/^http:\/\/(127\.0\.0\.1|localhost):5177\/?$/);
 const {uid}=JSON.parse(await readFile('/root/nihongo-tools/ui-emulator-user.json','utf8'));
 const root='http://127.0.0.1:18087/v1/projects/demo-nihongo-rules/databases/(default)/documents';
 for(const collection of ['progress','vocabulary']){
  const response=await fetch(`${root}/users/${uid}/${collection}?pageSize=1000`,{headers:{Authorization:'Bearer owner'}});assert.ok(response.ok);
  const data=await response.json();assert.equal(data.nextPageToken,undefined);
  for(const doc of data.documents||[]){const r=await fetch('http://127.0.0.1:18087/v1/'+doc.name,{method:'DELETE',headers:{Authorization:'Bearer owner'}});assert.ok(r.ok);}
 }
 const p=await open(),q=await open();
 // Guest encounter must never merge into the account.
 await p.evaluate(()=>localStorage.setItem('nihongo-guest-vocabulary-v1',JSON.stringify({'vocab-001':true})));await p.reload();
 await login(p);await login(q);
 let data=await exported(p);assert.deepEqual(data.vocabulary.encountered,{});assert.equal(data.vocabulary.syncStatus,'server-confirmed');
 await p.locator('[data-action=course-practice]').click();await skipKana(p);
 const jp=await p.locator('.quiz-symbol').textContent(),word=vocabulary.find(w=>w.symbol===jp);assert.equal(await p.locator('.new-word').count(),1);
 await p.locator(`[data-answer="${word.meaning}"]`).click();await p.locator('[data-action=check]').click();
 await p.waitForFunction(()=>document.querySelector('.status-message')?.textContent.includes('已同步'));
 // Query a different browser's real UI export, not a synthetic store state.
 await q.waitForTimeout(100);data=await exported(q);assert.equal(data.vocabulary.encountered[word.id],true);assert.equal(Object.keys(data.progress).filter(id=>id.startsWith('vocab-')).length,0);assert.equal(Object.values(data.progress).reduce((s,v)=>s+v.attempts,0),5);
 await q.reload();data=await exported(q);assert.equal(data.vocabulary.encountered[word.id],true);
 // A real offline answer is encountered locally but never represented as server-confirmed.
 await p.locator('[data-action=next]').click();const offlineJP=await p.locator('.quiz-symbol').textContent(),offlineWord=vocabulary.find(w=>w.symbol===offlineJP);
 await p.context().setOffline(true);await p.locator(`[data-answer="${offlineWord.meaning}"]`).click();await p.locator('[data-action=check]').click();
 await p.waitForTimeout(100);data=await exported(p);assert.equal(data.vocabulary.encountered[offlineWord.id],true);assert.equal(data.vocabulary.syncStatus,'offline-cache');
 assert.equal(await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});window.dispatchEvent(e);return e.defaultPrevented;}),true,'failed vocabulary answers still warn before reload');
 data=await exported(q);assert.equal(data.vocabulary.encountered[offlineWord.id],undefined);
 await p.context().setOffline(false);p.on('dialog',d=>d.accept());await p.locator('.topbar [data-action=logout]').click();await p.waitForFunction(()=>!!document.querySelector('.topbar [data-action=login]'));
 data=await exported(p);assert.deepEqual(data.vocabulary.encountered,{'vocab-001':true});assert.equal(data.vocabulary.syncStatus,'guest-local');
 await p.locator('[data-tab=basic]').click();await login(p);data=await exported(p);assert.equal(data.vocabulary.encountered[word.id],true);assert.equal(data.vocabulary.encountered[offlineWord.id],undefined);
 assert.deepEqual(errors,[]);console.log('PASS vocabulary actual Auth/Firestore emulator UI: two browsers answer-only sync/reload, kana-only attempts, offline not fake saved, guest/account no merge and logout/relogin isolation; not real Google');
}finally{await browser.close();}
