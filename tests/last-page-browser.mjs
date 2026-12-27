import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
import {expandNavigation} from './navigation-helper.mjs';
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const evidence=process.env.UI_EVIDENCE||'/root/nihongo-tools/last-page-evidence';mkdirSync(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
const key=uid=>`nihongo-last-page-v1:${uid?`uid:${encodeURIComponent(uid)}`:'guest'}`;
try{
 for(const width of [1440,390,320]){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage();
 await page.route('**/cloud-config.json',r=>r.abort());
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.speechCalls=[];speechSynthesis.speak=u=>window.speechCalls.push(u.text);});
 await page.goto(base);await page.waitForFunction(()=>document.querySelector('.cloud-state.unavailable'));
 for(const tab of ['kana','stages','shop','daily','exam','profile','settings','help','basic']){
 await expandNavigation(page);
 if(['settings','help'].includes(tab))await page.locator('[data-tab=more]').click();
 await page.locator(`[data-tab=${tab}]`).first().click();
 const before=await page.locator('#main').innerText();await page.reload();await page.waitForFunction(()=>document.querySelector('.cloud-state.unavailable'));
 assert.equal(await page.locator('#main').innerText(),before,`${width} ${tab} refresh`);
 if(width<=390)assert.equal(await page.locator('#learning-navigation > button:visible').count(),3);
 assert.equal(await page.locator('.more-popover').count(),0);
 }
 await page.evaluate(()=>localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:5})));await page.reload();
 await expandNavigation(page);await page.locator('[data-tab=stages]').click();await page.locator('[data-stage-open]').click();await page.locator('[data-stage-guide="5"]').click();
 await page.screenshot({path:`${evidence}/stage-${width}-before.png`});await page.reload();await page.locator('.stage-guide').waitFor();
 assert.match(await page.locator('.stage-guide .count-label').innerText(),/單元 2/);assert.equal(await page.locator('[data-stage-practice="5"]').count(),1);await page.screenshot({path:`${evidence}/stage-${width}-after.png`});
 const progress=await page.evaluate(()=>localStorage.getItem('nihongo-guest-stage1-lessons-v2'));
 await page.locator('[data-stage-practice="5"]').click();
 page.once('dialog',d=>d.dismiss());await page.locator('[data-tab=exam]').click();assert.equal(await page.locator('.stage-quiz').count(),1);assert.equal((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key(null))).tab,'stages');
 page.once('dialog',d=>d.accept());await page.reload();await page.locator('.stage-guide').waitFor();assert.equal(await page.locator('.stage-quiz').count(),0);assert.equal(await page.evaluate(()=>localStorage.getItem('nihongo-guest-stage1-lessons-v2')),progress);
 await expandNavigation(page);await page.locator('[data-tab=kana]').click();await page.locator('button[data-script=katakana]').click();await page.screenshot({path:`${evidence}/kana-${width}-before.png`});await page.reload();await page.locator('#kana-chart[data-script=katakana]').waitFor();await page.screenshot({path:`${evidence}/kana-${width}-after.png`});
 await expandNavigation(page);await page.locator('[data-tab=more]').click();await page.reload();assert.equal(await page.locator('.more-popover').count(),0);assert.equal(await page.locator('#kana-chart[data-script=katakana]').count(),1);
 assert.deepEqual(await page.evaluate(()=>window.speechCalls),[]);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await context.close();
 }
 console.log('Last-page UI: 3 widths, all destinations, stage unit 2, quiz cancel/reload, kana and More passed.');
}finally{await browser.close();}
