import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import {createLessonQuiz,stageLessons} from '../src/stages.js';import {GUEST_LESSONS} from '../src/stage-lesson-progress.js';import {openPrimer,runtimeLessonQuiz} from './lesson-browser-helper.mjs';
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const p=await browser.newPage({viewport:{width:390,height:950}});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'local only'}));await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};window.spoken=[];const voice={lang:'ja-JP',name:'test Japanese',default:false};Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[voice]});Object.defineProperty(speechSynthesis,'speak',{value:u=>window.spoken.push({text:u.text,lang:u.lang})});});await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await p.locator('.mobile-nav-toggle').click();await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();
 let checked=0,choice=0,bank=0;
 for(let lesson=0;lesson<50;lesson++){
  if(lesson===0)await p.locator('[data-stage-guide="0"]').click();else await p.locator(`[data-stage-next="${lesson}"]`).click();
  assert.equal(await p.locator('.stage-word').count(),2);const newIds=await p.locator('.stage-primer [data-word-id]').evaluateAll(es=>[...new Set(es.map(e=>e.dataset.wordId))]);assert.deepEqual(newIds,stageLessons[lesson].words.map(w=>w.id));
  await p.locator('.stage-primer [data-pronounce]').first().click();assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:stageLessons[lesson].words[0].jp,lang:'ja-JP'});await p.locator(`[data-stage-practice="${lesson}"]`).click();
  const questions=(await runtimeLessonQuiz(p,lesson)).questions;
  for(let i=0;i<10;i++){
   const q=questions[i];if(q.teaching){assert.equal(await p.locator('.stage-teaching').count(),1);assert.equal(await p.locator('[data-action=check]').count(),0);await p.locator('[data-stage-teach]').click();}
   const before=await p.evaluate(()=>spoken.length);
   if(q.type==='bank'){
    bank++;if(q.fixedPrefix){assert.equal(await p.locator('.stage-fixed-prefix').textContent(),q.fixedPrefix);assert.match(await p.locator('.stage-bank .muted').first().textContent(),/開頭已給定/);}assert.equal(await p.locator('.stage-reading:visible').count(),0,'no whole ordered romaji answer above blanks');
    const tokens=[...q.answerTokens];if(tokens.length>1)tokens.reverse();else{const wrong=q.bank.find(t=>!tokens.includes(t.id));if(wrong)tokens[0]=wrong.id;}
    for(const id of tokens){const t=q.bank.find(t=>t.id===id);await p.locator(`[data-bank-pick="${id}"]`).click();assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:t.speech,lang:'ja-JP'});}
    assert.equal(await p.locator('.quiz-feedback strong').count(),0);
   }else{choice++;const wrong=q.options.find(o=>o!==q.answer);await p.locator(`[data-answer=${JSON.stringify(wrong)}]`).click();if(q.optionLanguage==='ja'){assert.equal(await p.locator('.quiz-options [data-word-id]').count(),0);assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:wrong,lang:'ja-JP'});}else assert.equal(await p.evaluate(()=>spoken.length),before);}
   assert.equal(await p.locator('.quiz-feedback strong').count(),0);await p.locator('[data-action=check]').click();assert.equal(await p.locator('.quiz-feedback strong.wrong-text').count(),1);assert.equal(await p.locator('[data-action=check]').count(),0);
   if(lesson===0&&i===9){assert.equal(await p.evaluate(k=>localStorage.getItem(k),GUEST_LESSONS),null);await p.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='nihongo-guest-stage1-lessons-v2')throw Error('blocked');return originalSet.call(this,k,v);};});}
   await p.locator('[data-action=next]').click();checked++;
  }
  if(lesson===0){assert.match(await p.locator('.stage-result').textContent(),/未確認儲存/);assert.equal(await p.locator('[data-stage-next]').count(),0);await p.evaluate(()=>Storage.prototype.setItem=originalSet);await p.locator('[data-action=stage-save]').click();}
  assert.equal((await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),GUEST_LESSONS)).completedLessons,lesson+1);assert.match(await p.locator('.stage-result').textContent(),/0 \/ 10/);
 }
 assert.equal(checked,500);assert.equal(choice,200);assert.equal(bank,300);assert.equal(await p.locator('[data-stage-next]').count(),0);await p.locator('[data-action=stage-return]').click();assert.equal(await p.locator('.stage-unit.done').count(),10);assert.equal(await p.locator('.lesson-node.done').count(),50);await p.locator('[data-action=stage-overview]').click();assert.equal(await p.locator('.stage-percent').textContent(),'100%');assert.equal(await p.locator('.stage-card:disabled').count(),7);assert.deepEqual(errors,[]);
 console.log('PASS 50 lessons / 500 real checked answers: 200 lexical MC + 300 token-bank paths; all intentionally wrong still complete. Two-word primers, TTS exact tokens/Chinese silence, first-question-only markers, teaching gates, guest denied-write retry and stages2–8 locked. Template-derived, NOT 500 authored sentences.');
}finally{await browser.close();}
