import {expandNavigation} from './navigation-helper.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { kana } from '../src/kana.js';
import { writeFile } from 'node:fs/promises';
const browser=await chromium.launch({args:['--no-sandbox']});
try {
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated local test'}));
 // Deliberately isolated spy: verifies requests to SpeechSynthesis, NOT audible quality.
 await page.addInitScript(()=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');
  window.voiceCalls=[];
  window.SpeechSynthesisUtterance=class {constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'en-US',name:'English'},{lang:'ja-JP',name:'Japanese spy'}],cancel(){},speak(u){window.voiceCalls.push({text:u.text,lang:u.lang,voice:u.voice.lang});}},configurable:true});
 });
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 assert.equal(await page.locator('.course-word, .course-word-reading, [data-word]').count(),0);
 assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),[...'あいうえお']);
 await page.locator('.course-kana button').first().click();
 await page.waitForFunction(()=>window.voiceCalls.length===1);
 assert.equal(await page.locator('dialog[open]').count(),0);
 await page.locator('[data-tab=kana]').first().click();
 for(const script of ['hiragana','katakana']){
  await page.locator(`button[data-script=${script}]`).click();
  assert.equal(await page.locator('#kana-chart').getAttribute('data-script'),script);
  assert.equal(await page.locator('.chart-kana').count(),104);
  assert.deepEqual(await page.locator('.chart-section').evaluateAll(es=>es.map(e=>e.dataset.section)),['basic','voiced','contracted','sokuon','long-vowels']);
  for(const [section,count] of [['basic',46],['voiced',25],['contracted',33]])assert.equal(await page.locator(`[data-section=${section}] .chart-kana`).count(),count);
  assert.equal(await page.locator('#kana-chart [data-group]').count(),0);
  const cells=await page.locator('[data-section=basic] .chart-grid').evaluate(el=>[...el.children].map(c=>c.dataset.chartKana||null));
  assert.equal(cells.length,55);
  const id=r=>`${script}-${r}`;
  assert.deepEqual(cells.slice(35,40),[id('ya'),null,id('yu'),null,id('yo')]);
  assert.deepEqual(cells.slice(45,50),[id('wa'),null,null,null,id('wo')]);
  assert.deepEqual(cells.slice(50),[id('n'),null,null,null,null]);
  assert.equal(await page.locator('.chart-gap button, .chart-gap[tabindex], button.chart-gap').count(),0);
  assert.equal(await page.locator('[data-section=basic] .chart-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),5);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  const before=await page.evaluate(()=>window.voiceCalls.length);
  await page.locator(`[data-chart-kana="${script}-wo"]`).click();
  await page.waitForFunction(n=>window.voiceCalls.length===n+1,before);
  assert.deepEqual(await page.evaluate(()=>window.voiceCalls.at(-1)),{text:script==='hiragana'?'お':'オ',lang:'ja-JP',voice:'ja-JP'});
  assert.equal(kana.find(k=>k.id===id('wo')).romaji,'wo');
  assert.equal(await page.locator('dialog[open]').count(),0);
  for(const section of ['sokuon','long-vowels']){
   const buttons=page.locator(`[data-section=${section}] [data-pronounce]`);
   assert.ok(await buttons.count()>1);
   assert.equal(await buttons.evaluateAll(bs=>bs.some(b=>b.hasAttribute('data-chart-kana')||b.hasAttribute('data-kana'))),false);
   const expected=section==='sokuon'?4:7;assert.equal(await buttons.count(),expected);
   for(let i=0;i<expected;i++){
    const button=buttons.nth(i),text=await button.getAttribute('data-pronounce');assert.ok(text.length>1);assert.doesNotMatch(text,/[a-z+]/i);
    assert.match(await button.getAttribute('aria-label'),/完整發音示例/);
    const before=await page.evaluate(()=>({calls:window.voiceCalls.length,storage:JSON.stringify(localStorage)}));
    await button.click();await page.waitForFunction(n=>window.voiceCalls.length===n+1,before.calls);
    assert.deepEqual(await page.evaluate(()=>window.voiceCalls.at(-1)),{text,lang:'ja-JP',voice:'ja-JP'});
    assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),before.storage);
    assert.equal(await page.locator('dialog[open], [role=dialog]').count(),0);
   }
   const grid=page.locator(`[data-section=${section}] .pronunciation-patterns`);
   assert.equal(await grid.evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),section==='sokuon'?4:5);
   if(section==='long-vowels')assert.deepEqual(await grid.evaluate(el=>[...el.children].map(c=>c.querySelector('.pattern-reading')?.textContent||null)),['aa','ii','uu','ee','oo',null,null,null,'ei','ou']);
  }
  assert.match(await page.locator('[data-section=sokuon]').textContent(),/一拍.*阻塞/);
  assert.match(await page.locator('[data-section=long-vowels]').textContent(),/發音示例/);
  assert.equal(await page.locator('#kana-chart .kana-romaji').count(),104);
 }
 await page.locator('button[data-script=hiragana]').click();
 assert.match(await page.locator('[data-section=long-vowels]').textContent(),/えい/);
 assert.match(await page.locator('[data-section=long-vowels]').textContent(),/おお/);
 assert.match(await page.locator('[data-section=long-vowels]').textContent(),/並非|不一定/);
 await page.locator('[data-action=romaji]').click();assert.equal(await page.locator('.chart-kana .kana-romaji').count(),0);
 await page.locator('[data-action=romaji]').click();
 const beforeQuiz=await page.evaluate(()=>window.voiceCalls.length);
 await page.locator('#kana-chart [data-action=practice]').click();
 assert.ok('あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん'.includes(await page.locator('.quiz-symbol').textContent()));
 assert.equal(await page.evaluate(()=>window.voiceCalls.length),beforeQuiz);
 page.once('dialog',d=>d.accept());await page.locator('[data-action=quit]').click();
 await page.locator('[data-tab=basic]').click();
 assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),[...'あいうえお']);
 assert.match(await page.locator('#stats').textContent(),/累積作答\s*0/);
 await expandNavigation(page);await page.locator('[data-tab=more]').click();await page.locator('[data-tab=settings]').click();
 await page.locator('[data-annotation=kana]').click();await page.locator('[data-tab=kana]').first().click();await page.locator('button[data-script=katakana]').click();
 assert.equal(await page.locator('[data-chart-kana=katakana-a] .kana-romaji').textContent(),'あ');
 await page.setViewportSize({width:320,height:720});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.setViewportSize({width:1440,height:1000});assert.equal(await page.locator('[data-section=basic] .chart-grid').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),5);
 // A real wrong answer enters the existing review path; sidebar 文字 explicitly returns to chart.
 await page.locator('#kana-chart [data-action=practice]').click();
 const qSymbol=await page.locator('.quiz-symbol').textContent();
 const right=kana.find(k=>k.symbol===qSymbol).romaji;
 const wrong=(await page.locator('[data-answer]').allTextContents()).find(o=>o!==right);
 await page.locator(`[data-answer="${wrong}"]`).click();await page.locator('[data-action=check]').click();
 page.once('dialog',d=>d.accept());await page.locator('[data-action=quit]').click();
 await page.locator('[data-action=review]').click();
 assert.equal(await page.locator('[data-kana]').count(),1);
 const legacy=page.locator('[data-kana]').first();
 const legacyId=await legacy.getAttribute('data-kana');
 const legacyKana=kana.find(k=>k.id===legacyId);
 const legacyBefore=await page.evaluate(()=>({calls:window.voiceCalls.length,storage:JSON.stringify(localStorage),stats:document.querySelector('#stats').textContent}));
 await legacy.click();
 assert.equal(await page.locator('dialog[open], [role=dialog]').count(),0,'legacy library tiles must not open detail/history modal');
 await page.waitForFunction(n=>window.voiceCalls.length===n+1,legacyBefore.calls);
 assert.deepEqual(await page.evaluate(()=>window.voiceCalls.at(-1)),{text:legacyKana.romaji==='wo'?(legacyKana.script==='hiragana'?'お':'オ'):legacyKana.symbol,lang:'ja-JP',voice:'ja-JP'});
 assert.deepEqual(await page.evaluate(()=>({storage:JSON.stringify(localStorage),stats:document.querySelector('#stats').textContent})),{storage:legacyBefore.storage,stats:legacyBefore.stats});
 await page.locator('[data-action=all]').click();assert.equal(await page.locator('.chart-kana').count(),104);
 await page.locator('[data-action=review]').click();assert.equal(await page.locator('[data-kana]').count(),1);
 await page.locator('[data-group=contracted]').click();
 await page.locator('[data-tab=kana]').first().click();assert.equal(await page.locator('.chart-kana').count(),104);
 // Header ignores the old review subgroup; section buttons use only their own real IDs.
 for(const group of ['basic','voiced','contracted']){
  await page.locator(group==='basic'?'#kana-chart [data-action=practice]':`[data-chart-practice=${group}]`).click();
  const allowed=kana.filter(k=>k.script==='katakana'&&k.group===group).map(k=>k.symbol);
  assert.ok(allowed.includes(await page.locator('.quiz-symbol').textContent()));
  assert.equal(await page.locator('[data-speak], [data-question-speak]').count(),0);
  page.once('dialog',d=>d.accept());await page.locator('[data-action=quit]').click();
 }
 assert.deepEqual(errors,[]);
 await writeFile(new URL('../evidence/kana-chart-results.json',import.meta.url),JSON.stringify({passed:true,scope:'local isolated SpeechSynthesis spy; verifies requested ja-JP text, not actual device audio',checks:['course compact direct speech','104 original IDs per script','46/25/33 sections simultaneous','55 basic cells aligned with inert holes','supplemental samples separate from progress','wo display and o pronunciation separate','no modal or progress for listening','basic-only practice no pre-answer speech','manual script does not switch course','reading preferences','320/390/1440px layout'],pageErrors:errors},null,2));
 console.log('PASS kana chart: counts, alignment, direct ja-JP speech requests (isolated spy), supplements, progress, preferences, mobile');
} finally {await browser.close();}
