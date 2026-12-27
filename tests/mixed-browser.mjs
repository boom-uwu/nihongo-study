import {displayRomaji} from '../src/romaji-display.js';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
import {kana} from '../src/kana.js';import {vocabulary} from '../src/vocabulary.js';
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify({version:1,soundEffects:false,animations:false,encouragement:true,showReading:false,theme:'dark',annotation:'kana'}));
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};window.spoken=[];Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP',name:'test'}],cancel(){},speak(u){window.spoken.push(u.text);},addEventListener(){},removeEventListener(){}}});
 });
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'test'}));
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 await page.locator('[data-action=course-practice]').click();
 await mkdir('evidence',{recursive:true});
 const words=[];
 for(let i=0;i<10;i++){
  const jp=await page.locator('.quiz-symbol').textContent();const word=vocabulary.find(w=>w.symbol===jp);
  if(i<5){assert.equal(word,undefined);assert.equal(await page.locator('[data-question-speak], [data-speak]').count(),0);}
  else{
   assert.ok(word,'last five questions are real vocabulary');words.push(word.id);
   assert.equal(await page.locator('.vocabulary-romaji').textContent(),displayRomaji(word.romaji));
   assert.equal(await page.locator('.new-word').textContent(),'新單字');
   assert.ok((await page.locator('.quiz-symbol').boundingBox()).height<=120,'compact vocabulary prompt');
   assert.ok(await page.locator('.new-word').evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=12),'readable new-word badge');
   if(i===5)await page.screenshot({path:'evidence/mixed-word-mobile.png',fullPage:true,animations:'disabled'});
   await page.locator('[data-question-speak]').click();assert.equal((await page.evaluate(()=>window.spoken)).at(-1),jp);
  }
  const correct=word?.meaning||kana.find(k=>k.symbol===jp).romaji;
  const chosen=i===5?(await page.locator('[data-answer]').allTextContents()).find(o=>o!==correct):correct;
  await page.locator(`[data-answer="${chosen}"]`).click();await page.locator('[data-action=check]').click();assert.equal(await page.locator('[data-answer]:enabled').count(),0);
  if(word){assert.match(await page.locator('.quiz-feedback').textContent(),new RegExp(displayRomaji(word.romaji)));assert.ok((await page.locator('.quiz-feedback').textContent()).includes(word.meaning));}
  await page.locator('[data-action=next]').click();
 }
 assert.equal(await page.locator('.result-score strong').textContent(),'9 / 10');
 await page.screenshot({path:'evidence/mixed-result-mobile.png',fullPage:true,animations:'disabled'});
 assert.match(await page.locator('.mixed-result').textContent(),/假名 5 \/ 5.*單字 4 \/ 5/);
 assert.equal(await page.locator('[data-action=course-next]').count(),1);
 assert.equal(await page.locator('.result-mistakes [data-kana]').count(),0);
 await page.locator('[data-action=finish]').click();
 assert.match(await page.locator('#stats').textContent(),/累積作答\s*5/);
 let ledger=await page.evaluate(()=>JSON.parse(localStorage.getItem('nihongo-guest-vocabulary-v1')));assert.deepEqual(Object.keys(ledger).sort(),words.sort());
 await page.reload();await page.locator('[data-course-row="0"]').click();await page.locator('[data-action=course-practice]').click();
 const second=[];
 for(let i=0;i<10;i++){
  const jp=await page.locator('.quiz-symbol').textContent(),w=vocabulary.find(w=>w.symbol===jp);
  if(w){second.push(w.id);assert.equal(await page.locator('.new-word').count(),ledger[w.id]?0:1);}
  const correct=w?.meaning||kana.find(k=>k.symbol===jp).romaji;
  const chosen=i===0?(await page.locator('[data-answer]').allTextContents()).find(o=>o!==correct):correct;
  await page.locator(`[data-answer="${chosen}"]`).click();await page.locator('[data-action=check]').click();await page.locator('[data-action=next]').click();
 }
 assert.notDeepEqual(second.sort(),words.sort());assert.equal(await page.locator('[data-action=course-next]').count(),0);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await writeFile('evidence/mixed-browser-results.json',JSON.stringify({passed:true,scope:'isolated guest with speech dispatch spy; not actual audible speech or Google login',checks:['reading off: vocabulary romaji still visible','new word badge before actual answer','answer-only guest ledger survives reload','different consecutive sets','9/10 total split 5/5 kana and 4/5 words','wrong kana blocks next even with correct words','no vocabulary IDs in kana progress','Japanese prompt voice allowed; kana preanswer voice absent'],pageErrors:errors},null,2));
 assert.deepEqual(errors,[]);console.log('PASS mixed10 real UI: visible ROMAJI reading off, new ledger/reload, variety, kana-only attempts/unlock, real speech dispatch, per-kind results');
}finally{await browser.close();}
