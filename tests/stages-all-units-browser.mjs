import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import {stageUnits,createStageQuiz,GUEST_STAGES} from '../src/stages.js';
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}});await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'local only'}));
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};window.spoken=[];const voice={lang:'ja-JP',name:'test Japanese',default:false};Object.defineProperty(speechSynthesis,'getVoices',{value:()=>[voice]});Object.defineProperty(speechSynthesis,'speak',{value:u=>window.spoken.push({text:u.text,lang:u.lang})});});
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175');await page.locator('.mobile-nav-toggle').click();await page.locator('.sidebar [data-tab=stages]').click();await page.locator('[data-stage-open]').click();
 let answered=0;for(let unit=0;unit<10;unit++){
  if(unit===0)await page.locator('[data-stage-practice="0"]').click();else{await page.locator(`[data-stage-next="${unit}"]`).click();assert.match(await page.locator('.stage-guide').textContent(),new RegExp(stageUnits[unit].title));await page.locator(`[data-stage-practice="${unit}"]`).click();}
  const questions=createStageQuiz(unit).questions;
  for(let i=0;i<10;i++){
   const q=questions[i],buttons=page.locator('[data-answer]'),options=await buttons.allTextContents();const wrong=options.find(o=>o!==q.answer),before=await page.evaluate(()=>spoken.length);
   await buttons.filter({hasText:wrong}).first().click();
   if(q.optionLanguage==='ja'){await page.waitForFunction(n=>spoken.length>n,before);assert.deepEqual(await page.evaluate(()=>spoken.at(-1)),{text:wrong,lang:'ja-JP'});}else{assert.equal(await page.evaluate(()=>spoken.length),before);assert.equal(await page.locator('[data-question-speak]').count(),1);await page.locator('[data-question-speak]').click();await page.waitForFunction(n=>spoken.length>n,before);assert.deepEqual(await page.evaluate(()=>spoken.at(-1)),{text:q.speech,lang:'ja-JP'});}
   assert.equal(await page.locator('.answer-correct').count(),0);assert.equal(await page.locator('.quiz-feedback strong').count(),0);await page.locator('[data-action=check]').click();assert.equal(await page.locator('.answer-wrong').count(),1);
   if(unit===0&&i===9){assert.equal(await page.evaluate(k=>localStorage.getItem(k),GUEST_STAGES),null);await page.evaluate(()=>{window.originalSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='nihongo-guest-stages-v1')throw Error('blocked');return originalSet.call(this,k,v);};});}
   await page.locator('[data-action=next]').click();answered++;
  }
  if(unit===0){assert.match(await page.locator('.stage-result').textContent(),/未確認儲存/);assert.equal(await page.locator('[data-stage-next]').count(),0);await page.evaluate(()=>Storage.prototype.setItem=originalSet);await page.locator('[data-action=stage-save]').click();}
  assert.equal((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),GUEST_STAGES)).completed,unit+1);assert.match(await page.locator('.stage-result').textContent(),/0 \/ 10/);
 }
 assert.equal(answered,100);assert.equal(await page.locator('[data-stage-next]').count(),0);await page.locator('[data-action=stage-return]').click();assert.equal(await page.locator('.stage-unit.done').count(),10);await page.locator('[data-action=stage-overview]').click();assert.equal(await page.locator('.stage-percent').textContent(),'100%');assert.equal(await page.locator('.stage-card:disabled').count(),7);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 console.log('PASS all 100 real checked answers, wrong answers still complete, next-unit flow, exact TTS selection/Chinese silence, local save rejection + retry, 100% and stages2-8 remain locked');
}finally{await browser.close();}
