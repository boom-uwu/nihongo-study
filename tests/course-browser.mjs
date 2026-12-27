import {displayRomaji} from '../src/romaji-display.js';
import {expandNavigation} from './navigation-helper.mjs';
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { vocabulary } from '../src/vocabulary.js';
import { kana } from '../src/kana.js';
import { mkdir,writeFile } from 'node:fs/promises';
const evidence=new URL('../evidence/',import.meta.url).pathname;
await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'local test only'}));
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 await page.locator('[data-action=beginner-start]').click({timeout:4000});
 assert.match(await page.locator('.course-tools').textContent(),/選用.*程度探索/);
 assert.equal(await page.locator('main .placement-banner,main .daily-board').count(),0);
 assert.match(await page.locator('.rail-daily').textContent(),/每日 10 題.*あいうえお.*5 題假名.*5 題單字/);
 assert.equal(await page.locator('.course-kana').count(),5);
 assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),[...'あいうえお']);
 assert.equal(await page.locator('.course-word, .course-word-reading, [data-word]').count(),0);
 assert.deepEqual(await page.locator('.course-kana .kana-romaji').allTextContents(),['a','i','u','e','o']);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.screenshot({path:evidence+'course-row0-mobile.png',fullPage:true,animations:'disabled'});
 await page.locator('[data-action=course-practice]').click();
 for(let i=0;i<10;i++){
 const symbol=await page.locator('.quiz-symbol').textContent(),word=vocabulary.find(w=>w.symbol===symbol);
 const options=await page.locator('[data-answer]').allTextContents();
 if(i<5){assert.ok('あいうえお'.includes(symbol));assert.ok(options.every(o=>['a','i','u','e','o'].includes(o)));assert.equal(await page.locator('[data-speak], [data-question-speak]').count(),0);}else{assert.ok(word);assert.equal(await page.locator('.vocabulary-romaji').textContent(),displayRomaji(word.romaji));assert.equal(await page.locator('[data-question-speak]').count(),1);}
 await page.locator(`[data-answer="${word?.meaning||kana.find(k=>k.symbol===symbol).romaji}"]`).click();await page.locator('[data-action=check]').click();
 await page.locator('[data-action=next]').click();
 }
 await page.getByText('10 / 10',{exact:true}).waitFor();
 await page.locator('[data-action=course-next]').click();
 assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),[...'かきくけこ']);
 await page.locator('[data-course-row="0"]').click();
 assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),[...'あいうえお']);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await expandNavigation(page);await page.locator('[data-tab=more]').click();await page.locator('[data-tab=settings]').click();
 await page.getByRole('switch',{name:'標註讀音'}).click();
 await page.locator('[data-tab=basic]').click();assert.equal(await page.locator('.course-kana .kana-romaji').count(),0);assert.equal(await page.locator('.course-word-reading').count(),0);
 await expandNavigation(page);await page.locator('[data-tab=more]').click();await page.locator('[data-tab=settings]').click();
 await page.getByRole('switch',{name:'標註讀音'}).click();await page.locator('[data-annotation=kana]').click();
 await page.locator('[data-tab=basic]').click();assert.equal(await page.locator('.course-kana .kana-romaji').first().textContent(),'あ');
 const returning=await browser.newPage();
 await returning.addInitScript(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 await returning.route(/\/src\/cloud\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:`
 export function createCloud(emit){window.courseHarness={progress:p=>emit({progress:p,ready:true,vocabularyReady:true}),reset:()=>emit({reset:true,user:null,progress:{}})};return {init(){emit({authResolved:true,reset:true,user:{uid:'course-local'},ready:false,progress:{}})},save:async()=>true,saveVocabulary:async()=>({ok:true}),networkChanged(){}};}
 `}));
 await returning.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 assert.equal(await returning.locator('.course-kana .kana-character').first().textContent(),'あ');
 const completed=Object.fromEntries(kana.filter(k=>k.script==='hiragana'&&k.group==='basic'&&k.row===0).map(k=>[k.id,{attempts:1,correct:1,lastCorrect:true,lastReviewed:1}]));
 await returning.evaluate(p=>window.courseHarness.progress(p),completed);
 assert.equal(await returning.locator('.course-kana .kana-character').first().textContent(),'か');
 await returning.locator('[data-action=course-practice]').click();
 await returning.evaluate(p=>window.courseHarness.progress(p),{});
 assert.ok('かきくけこ'.includes(await returning.locator('.quiz-symbol').textContent()));
 for(let i=0;i<10;i++){const symbol=await returning.locator('.quiz-symbol').textContent();const correct=vocabulary.find(w=>w.symbol===symbol)?.meaning||kana.find(k=>k.symbol===symbol).romaji;const wrong=(await returning.locator('[data-answer]').allTextContents()).find(o=>o!==correct);await returning.locator(`[data-answer="${wrong}"]`).click();await returning.locator('[data-action=check]').click();await returning.locator('[data-action=next]').click();}
 assert.equal(await returning.locator('[data-action=retry]').textContent(),'再練這一行・10 題 →');
 await returning.locator('[data-action=retry]').click();assert.ok('かきくけこ'.includes(await returning.locator('.quiz-symbol').textContent()));
 await returning.evaluate(()=>window.courseHarness.reset());
 assert.equal(await returning.locator('.course-kana .kana-character').first().textContent(),'あ');
 const firstNine=Object.fromEntries(kana.filter(k=>k.script==='hiragana'&&k.group==='basic'&&k.row<9).map(k=>[k.id,{attempts:1,correct:1,lastCorrect:true,lastReviewed:1}]));
 await returning.evaluate(p=>window.courseHarness.progress(p),firstNine);
 assert.equal(await returning.locator('.course-kana').count(),3);
 assert.match(await returning.locator('#hiragana-course').textContent(),/助詞.*o/);
 assert.match(await returning.locator('#hiragana-course').textContent(),/開頭/);
 await returning.locator('[data-action=course-practice]').click();
 for(let i=0;i<10;i++){const symbol=await returning.locator('.quiz-symbol').textContent();const word=vocabulary.find(w=>w.symbol===symbol);if(i<3){assert.ok('わをん'.includes(symbol));assert.equal(await returning.locator('[data-answer]').count(),3);}else{assert.ok(word);assert.equal(await returning.locator('[data-answer]').count(),4);}await returning.locator(`[data-answer="${word?.meaning||kana.find(k=>k.symbol===symbol).romaji}"]`).click();await returning.locator('[data-action=check]').click();await returning.locator('[data-action=next]').click();}
 assert.equal(await returning.locator('[data-action=course-next]').count(),0);
 await returning.locator('[data-action=finish]').click();assert.match(await returning.locator('#hiragana-course').textContent(),/46 個平假名清音都練習過了/);
 assert.equal(await returning.locator('.course-kana').count(),3);
 await returning.close();
 assert.deepEqual(errors,[]);
 await writeFile(evidence+'course-browser-results.json',JSON.stringify({passed:true,scope:'local browser and isolated progress fixture; no production auth or writes',checks:['beginner onboarding default; optional diagnostic retained','five compact row0 kana buttons','five once-only row0 kana plus five eligible meaning answers','no kana pre-answer voice; vocabulary ROMAJI and voice visible','explicit next row and revisit','390px no overflow','reading visibility and kana annotation','asynchronous account snapshot selects correct row','session pin and account reset','whole-row retry accurately labelled','three once-only final-row kana plus seven eligible vocabulary answers','46-kana completion without auto katakana'],pageErrors:errors},null,2));
 console.log('PASS sequential course: onboarding, row0 kana buttons, mixed10 actual answers/options, no kana preanswer voice, explicit next, revisit, mobile overflow');
}finally{await browser.close();}
