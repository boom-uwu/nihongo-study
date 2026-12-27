import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {expandNavigation} from './navigation-helper.mjs';
import {answerLessonQuestion} from './lesson-browser-helper.mjs';
const evidence='/root/nihongo-tools/new-word-tooltip-evidence';await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
try{for(const width of [1440,390,320]){
 const p=await browser.newPage({viewport:{width,height:1000},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest UI'}));
 await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:5}));window.spoken=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(u){window.spoken.push(u.text);}}});});
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await expandNavigation(p);await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="5"]').click();
 const word=p.locator('.stage-word [data-word-id="s1-word-011"]').first(),tip=p.locator('[role=tooltip]');
 const hover=async()=>{await p.mouse.move(width-1,500);await word.hover();};
 await word.scrollIntoViewIfNeeded();await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await hover();await expect(tip).toHaveText('新字：大的');
 const bounds=async()=>{const b=await tip.boundingBox();assert.ok(b&&b.x>=8&&b.y>=8&&b.x+b.width<=width-8&&b.y+b.height<=1000-8,JSON.stringify(b));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);};await bounds();
 assert.equal(await word.getAttribute('title'),null);assert.equal(await p.locator('.stage-new-legend [title]').count(),0);assert.equal(await word.getAttribute('aria-describedby'),await tip.getAttribute('id'));
 assert.equal(await tip.evaluate(e=>getComputedStyle(e).borderRadius),'14px');assert.equal(await tip.evaluate(e=>getComputedStyle(e).padding),'8px 12px');
 await p.screenshot({path:`${evidence}/ookii-${width}.png`,animations:'disabled'});
 await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 // Reach the lexical span using actual Tab navigation, not a synthetic focus event.
 await p.mouse.move(0,0);await p.locator('[data-stage-guide="5"]').focus();let reached=false;for(let i=0;i<30;i++){await p.keyboard.press('Tab');if(await word.evaluate(e=>e===document.activeElement)){reached=true;break;}}assert.ok(reached);await expect(tip).toHaveText('新字：大的');
 await p.keyboard.press('Tab');assert.equal(await word.evaluate(e=>e===document.activeElement),false);await expect(tip).toHaveCount(1);await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 await word.tap();await expect(tip).toHaveText('新字：大的');await p.locator('.stage-guide h2').tap();await expect(tip).toHaveCount(0);
 await hover();await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await expect(tip).toHaveCount(0);
 await hover();await p.evaluate(()=>window.dispatchEvent(new Event('scroll')));await expect(tip).toBeVisible();await bounds();await p.keyboard.press('Escape');
 // Move the real lexical anchor to each viewport edge to exercise portal clamping.
 for(const [left,top] of [[0,0],[width-45,970]]){await word.evaluate((e,{left,top})=>{e.style.cssText=`position:fixed;left:${left}px;top:${top}px;z-index:9000;font-size:16px`;},{left,top});await hover();await expect(tip).toBeVisible();await bounds();await p.keyboard.press('Escape');}await word.evaluate(e=>e.removeAttribute('style'));
 await p.evaluate(()=>document.documentElement.dataset.theme='light');await hover();await expect(tip).toBeVisible();assert.equal(await word.evaluate(e=>getComputedStyle(e).color),'rgb(118, 54, 165)');assert.notEqual(await tip.evaluate(e=>getComputedStyle(e).color),await tip.evaluate(e=>getComputedStyle(e).backgroundColor));await p.screenshot({path:`${evidence}/ookii-light-${width}.png`,animations:'disabled'});
 await p.locator('[data-stage-practice="5"]').click();await expect(tip).toHaveCount(0);
 for(let i=0;i<2;i++){await answerLessonQuestion(p,5,i);await p.locator('[data-action=next]').click();}
 const choices=p.locator('.quiz-options button');assert.equal(await choices.locator('[data-new-word-tooltip]').count(),2);assert.equal(await choices.locator('[tabindex]').count(),0);assert.equal(await choices.locator('[title]').count(),0);
 await choices.first().focus();await p.keyboard.press('Tab');await expect(tip).toBeVisible();assert.equal(await tip.count(),1);await p.keyboard.press('Escape');
 const choice=choices.filter({has:p.locator('[data-word-id="s1-word-011"]')});await choice.locator('[data-word-id]').tap();assert.equal(await choice.getAttribute('aria-pressed'),'true');await expect(p.locator('[data-action=check]')).toBeEnabled();assert.equal(await p.locator('.quiz-feedback strong').count(),0);await expect(tip).toHaveText('新字：大的');assert.deepEqual(await p.evaluate(()=>spoken),['おおきい']);
 await p.locator('[data-action=check]').tap();await expect(tip).toHaveCount(0);await p.locator('[data-action=next]').tap();await expect(tip).toHaveCount(0);
 await answerLessonQuestion(p,5,3);await p.locator('[data-action=next]').click();await p.locator('[data-stage-teach]').click();
 const bankWord=p.locator('.stage-token-bank button:not(:disabled) [data-new-word-tooltip]').first();const bankId=await bankWord.getAttribute('data-word-id');const speechBefore=await p.evaluate(()=>spoken.length);await bankWord.tap();assert.equal(await p.locator('[data-bank-remove]').count(),1);await expect(tip).toBeVisible();assert.equal(await p.locator('.stage-bank-slots [tabindex]').count(),0);assert.equal(await p.locator('.stage-token-bank [tabindex]').count(),0);assert.equal(await p.evaluate(()=>spoken.length),speechBefore+1);assert.equal(await p.locator('.quiz-feedback strong').count(),0);
 await p.locator(`.stage-bank-slots [data-word-id="${bankId}"]`).tap();assert.equal(await p.locator('[data-bank-remove]').count(),0);await expect(tip).toBeVisible();await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 assert.deepEqual(errors,[]);await p.close();console.log(`PASS tooltip ${width}: hover/Tab/touch/theme/bounds/cleanup/single-tap choice+bank/TTS/check/continue`);
}}finally{await browser.close();}
