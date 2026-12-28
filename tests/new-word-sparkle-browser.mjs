import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {expandNavigation} from './navigation-helper.mjs';
import {answerLessonQuestion} from './lesson-browser-helper.mjs';
const evidence='/root/nihongo-tools/new-word-sparkle-evidence';await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});const measurements=[];
// Empty CSS generated content is decorative: no DOM/SVG nodes, spoken text or copy text.
async function geometry(page,selector,theme,width,label){
 const results=await page.locator(selector).evaluateAll(nodes=>nodes.map(e=>{
  const r=e.getBoundingClientRect(),s=getComputedStyle(e),range=document.createRange();range.selectNodeContents(e);const text=range.getBoundingClientRect();
  const shapes=['::before','::after'].map(p=>{const c=getComputedStyle(e,p),x=r.x+parseFloat(c.left),y=r.y+parseFloat(c.top);return {content:c.content,color:c.backgroundColor,pointer:c.pointerEvents,clip:c.clipPath,width:parseFloat(c.width),height:parseFloat(c.height),x,y,right:x+parseFloat(c.width),bottom:y+parseFloat(c.height)};});
  const ancestors=[];for(let a=e.parentElement;a;a=a.parentElement){const c=getComputedStyle(a),b=a.getBoundingClientRect();if(/hidden|clip|auto|scroll/.test(c.overflow+c.overflowX+c.overflowY))ancestors.push({x:b.x,y:b.y,right:b.right,bottom:b.bottom});}
  return {word:e.textContent,color:s.color,underline:s.textDecorationStyle,rect:{x:r.x,y:r.y,right:r.right,bottom:r.bottom},text:{x:text.x,y:text.y,right:text.right,bottom:text.bottom},shapes,ancestors,children:e.children.length};
 }));
 assert.ok(results.length,`${label}: actual new lexical word exists`);
 for(const r of results){assert.equal(r.children,0);assert.equal(r.underline,'dashed');assert.equal(r.color,theme==='light'?'rgb(118, 54, 165)':'rgb(207, 171, 255)');
  for(const [i,s] of r.shapes.entries()){
   assert.equal(s.content,'""',`${label}: missing decorative sparkle`);assert.equal(s.pointer,'none');assert.equal(s.color,r.color);assert.match(s.clip,/^polygon\(/);assert.equal(s.clip.split(',').length,8);
   assert.equal(s.width,i?6:14);assert.equal(s.height,i?7:16);assert.ok(s.right<=r.text.x-1,`${label}: marker collides with Japanese text`);assert.ok(s.x>=0&&s.right<=width,`${label}: clipped at viewport`);
   for(const a of r.ancestors)assert.ok(s.x>=a.x-1&&s.right<=a.right+1&&s.y>=a.y-1&&s.bottom<=a.bottom+1,`${label}: clipped by ancestor`);
  }
  assert.ok(r.shapes[1].x<r.shapes[0].x&&r.shapes[1].y>r.shapes[0].y,`${label}: companion must be lower-left`);
  for(const other of results.filter(o=>o!==r))for(const s of r.shapes)assert.ok(s.right<=other.text.x||s.x>=other.text.right||s.bottom<=other.text.y||s.y>=other.text.bottom,`${label}: marker overlaps adjacent word`);
 }
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);measurements.push({width,theme,label,results});
}
async function absent(page,selector){for(const pseudo of ['::before','::after'])assert.ok(await page.locator(selector).evaluateAll((es,p)=>es.every(e=>['none','normal'].includes(getComputedStyle(e,p).content)),pseudo));}
try{for(const width of [1440,390,320]){
 const p=await browser.newPage({viewport:{width,height:1000},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest fixture'}));
 await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:5}));window.spoken=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(u){spoken.push(u.text);}}});});
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await expandNavigation(p);await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="5"]').click();
 for(const theme of ['dark','light']){
  await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);
  await geometry(p,'.stage-primer .stage-word > p:first-child [data-word-id]',theme,width,'primer');
  await absent(p,'.stage-new-legend .stage-new-word, .stage-primer .stage-word > p:not(:first-child) .stage-new-word');
  const word=p.locator('.stage-primer .stage-word > p:first-child [data-word-id="s1-word-011"]');assert.equal(await word.textContent(),'おおきい');
  await word.scrollIntoViewIfNeeded();await word.tap();await expect(p.locator('[role=tooltip]')).toHaveText('新字：大的');await p.keyboard.press('Escape');
  if(width!==320)await p.screenshot({path:`${evidence}/primer-${theme}-${width}.png`,animations:'disabled'});
 }
 await p.evaluate(()=>{window.sparkleWords=[...document.querySelectorAll('.stage-primer .stage-word > p:first-child [data-word-id]')].map(e=>e.cloneNode(true));document.documentElement.dataset.theme='dark';});await p.locator('[data-stage-practice="5"]').click();
 for(let i=0;i<2;i++){
  for(const theme of ['dark','light']){await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);await geometry(p,'.quiz-symbol [data-word-id]',theme,width,'question');if(width!==320&&i===0)await p.screenshot({path:`${evidence}/question-${theme}-${width}.png`,animations:'disabled'});}
  await answerLessonQuestion(p,5,i);await p.locator('[data-action=next]').click();
 }
 await p.evaluate(()=>document.documentElement.dataset.theme='dark');assert.equal(await p.locator('.quiz-options [data-word-id]').count(),0);
 // Layout fixture: two actual rendered word-ID spans share one choice, then one bank token.
 // No source import or fabricated word/ID; restore immediately before real interactions.
 for(const hostSelector of ['.quiz-options button']){
  await p.locator(hostSelector).first().evaluate(host=>{window.sparkleOriginal=host.innerHTML;const words=window.sparkleWords.map(w=>w.cloneNode(true));host.replaceChildren(...words);host.dataset.sparkleFixture='1';});
  await geometry(p,'[data-sparkle-fixture] [data-word-id]','dark',width,'multiple-word-choice');
  await p.locator('[data-sparkle-fixture]').evaluate(host=>{host.innerHTML=window.sparkleOriginal;delete host.dataset.sparkleFixture;delete window.sparkleOriginal;});
 }
 const choice=p.locator('.quiz-options button').filter({hasText:'おおきい'});await p.evaluate(()=>{spoken=[];});await choice.tap();await expect(choice).toHaveAttribute('aria-pressed','true');assert.equal(await p.locator('.quiz-feedback strong').count(),0);await expect(p.locator('[role=tooltip]')).toHaveCount(0);assert.deepEqual(await p.evaluate(()=>spoken),['おおきい']);
 assert.equal(await choice.locator('[tabindex],svg').count(),0);await p.locator('[data-action=check]').tap();await p.locator('[data-action=next]').tap();await answerLessonQuestion(p,5,3);await p.locator('[data-action=next]').click();assert.equal(await p.locator('[data-stage-teach],.stage-teaching').count(),0);
 for(const theme of ['dark','light']){await p.evaluate(t=>document.documentElement.dataset.theme=t,theme);assert.equal(await p.locator('.stage-token-bank [data-word-id]').count(),0);if(width!==320)await p.screenshot({path:`${evidence}/bank-${theme}-${width}.png`,animations:'disabled'});}
 // A bank token containing both actual new-word spans must reserve each marker gutter.
 await p.locator('.stage-token-bank button:not(:disabled)').first().evaluate(host=>{window.sparkleOriginal=host.innerHTML;const line=host.querySelector('span[lang=ja]');line.replaceChildren(...window.sparkleWords.map(w=>w.cloneNode(true)));host.dataset.sparkleFixture='1';});
 await geometry(p,'[data-sparkle-fixture] [data-word-id]','light',width,'multiple-word-bank');
 await p.locator('[data-sparkle-fixture]').evaluate(host=>{host.innerHTML=window.sparkleOriginal;delete host.dataset.sparkleFixture;delete window.sparkleOriginal;});
 const bank=p.locator('.stage-token-bank button:not(:disabled)').first();const id=await bank.getAttribute('data-bank-pick');const speechBefore=await p.evaluate(()=>spoken.length);await bank.tap();assert.equal(await p.locator('[data-bank-remove]').count(),1);assert.equal(await p.evaluate(()=>spoken.length),speechBefore+1);await expect(p.locator('[role=tooltip]')).toHaveCount(0);await p.evaluate(()=>document.documentElement.dataset.theme='light');assert.equal(await p.locator('.stage-bank-slots [data-word-id]').count(),0);await p.locator(`[data-bank-remove="${id}"]`).tap();assert.equal(await p.locator('[data-bank-remove]').count(),0);
 p.once('dialog',d=>d.accept());await p.locator('[data-action=quit]').click();
 // Replay eligibility is exercised through the actual completed lesson UI.
 await p.locator('[data-stage-guide="0"]').click();assert.equal(await p.locator('.stage-primer [data-word-id]').count(),0);await absent(p,'.stage-new-word');await p.locator('[data-stage-practice="0"]').click();assert.equal(await p.locator('.stage-quiz [data-word-id]').count(),0);await absent(p,'.stage-new-word');
 assert.deepEqual(errors,[]);await p.close();console.log(`PASS sparkle ${width}: two four-point silhouettes, inherited theme color, geometry/clipping, primer/question markers, choice/bank layout fixtures and plain later encounters, no legend/small spelling/replay, touch tooltip/TTS/check/continue`);
}}finally{await writeFile(`${evidence}/geometry.json`,JSON.stringify(measurements,null,2));await browser.close();}
