import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {kana} from '../src/kana.js';
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const page=await browser.newPage();
 await page.addInitScript(()=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.spoken=[];
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(u){window.spoken.push({text:u.text,lang:u.lang});}}});
 });
 await page.route('**/cloud-config.json',route=>route.abort());
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175/');
 await page.locator('.cloud-state.unavailable').waitFor();
 await page.locator('[data-action=course-practice]').click();
 const storage=await page.evaluate(()=>JSON.stringify(localStorage));
 for(const option of await page.locator('[data-answer]').all()){
  const value=await option.getAttribute('data-answer');
  const count=await page.evaluate(()=>window.spoken.length);
  await option.click();
  await page.waitForFunction(n=>window.spoken.length===n,count+1,{timeout:1500});
  const expected=kana.find(k=>k.script==='hiragana'&&k.romaji===value);
  assert.ok(expected);
  assert.deepEqual((await page.evaluate(()=>window.spoken)).at(-1),{text:expected.romaji==='wo'?'お':expected.symbol,lang:'ja-JP'});
  assert.equal(await page.locator('[data-action=next]').count(),0);
  assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),storage);
 }
 await page.locator('[data-action=check]').click();
 const count=await page.evaluate(()=>window.spoken.length);
 await page.locator('[data-answer]').first().dispatchEvent('click');
 assert.equal(await page.evaluate(()=>window.spoken.length),count);
 for(let i=1;i<5;i++){await page.locator('[data-action=next]').click();await page.locator('[data-answer]').first().click();await page.locator('[data-action=check]').click();}
 await page.locator('[data-action=next]').click();
 assert.equal(await page.locator('.vocabulary-quiz').count(),1);
 const before=await page.evaluate(()=>window.spoken.length);
 await page.locator('[data-answer]').first().click();
 assert.equal(await page.evaluate(()=>window.spoken.length),before,'Chinese meaning options are silent');
 console.log('PASS option speech: clicked romanization, no grading/writes, locked answer and Chinese silence');
 const missing=await browser.newPage();
 await missing.addInitScript(()=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.spoken=[];
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'en-US'}],cancel(){},speak(u){window.spoken.push(u.text);},addEventListener(){},removeEventListener(){}}});
 });
 await missing.goto(process.env.APP_URL||'http://127.0.0.1:5175/');
 await missing.locator('[data-action=course-practice]').click();
 await missing.locator('[data-answer]').first().click();
 await missing.waitForFunction(()=>document.querySelector('#toast').textContent.includes('裝置尚無日語語音'));
 assert.deepEqual(await missing.evaluate(()=>window.spoken),[],'never fall back to English voice');
 assert.equal(await missing.locator('[data-action=check]').isEnabled(),true);
 assert.equal(await missing.locator('[data-action=next]').count(),0);
 console.log('PASS missing Japanese voice reminder and selection preserved');
}finally{await browser.close();}
