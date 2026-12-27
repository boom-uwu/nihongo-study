import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {finishLesson} from './lesson-browser-helper.mjs';
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const p=await browser.newPage({viewport:{width:390,height:950}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'guest verification'}));
 await p.addInitScript(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 await p.locator('.mobile-nav-toggle').click();
 await p.locator('.sidebar [data-tab=stages]').click();
 await p.locator('[data-stage-open]').click();
 for(let lesson=0;lesson<50;lesson++){
  await p.locator(lesson===0?'[data-stage-guide="0"]':`[data-stage-next="${lesson}"]`).click();
  await p.locator(`[data-stage-practice="${lesson}"]`).click();
  await finishLesson(p,lesson,false);
  assert.match(await p.locator('.stage-result').textContent(),/10 \/ 10/);
  assert.equal((await p.evaluate(()=>JSON.parse(localStorage.getItem('nihongo-guest-stage1-lessons-v2')))).completedLessons,lesson+1);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS correct-path: 50 lessons, 500 genuinely selected/checked/continued answers, every lesson 10/10 and confirmed sequential progress. Guest UI only.');
}finally{await browser.close();}
