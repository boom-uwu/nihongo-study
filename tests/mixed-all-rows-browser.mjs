import {displayRomaji} from '../src/romaji-display.js';
import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
import {hiraganaRows} from '../src/course.js';import {kana} from '../src/kana.js';import {vocabulary} from '../src/vocabulary.js';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({args:['--no-sandbox']});const results=[];
try{
 const page=await browser.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await page.goto(process.env.APP_URL||'http://127.0.0.1:5175');
 for(const row of hiraganaRows){
  await page.setViewportSize({width:row.index%2?320:1440,height:1000});
  assert.deepEqual(await page.locator('.course-kana .kana-character').allTextContents(),row.cards.map(k=>k.symbol));
  await page.locator('[data-action=course-practice]').click();const seenKana=[],seenWords=[];
  for(let i=0;i<10;i++){
   const jp=await page.locator('.quiz-symbol').textContent(),isWord=await page.locator('.vocabulary-quiz').count()===1,w=isWord?vocabulary.find(w=>w.symbol===jp):undefined;
   assert.equal(isWord,i>=row.cards.length);
   if(i<row.cards.length){assert.equal(w,undefined);seenKana.push(kana.find(k=>k.symbol===jp).id);assert.equal(await page.locator('[data-question-speak], [data-speak]').count(),0);}
   else{assert.ok(w);seenWords.push(w.id);assert.equal(await page.locator('.vocabulary-romaji').textContent(),displayRomaji(w.romaji));const learned=hiraganaRows.slice(0,row.index+1).flatMap(r=>r.cards.map(k=>k.symbol));assert.ok([...jp.replaceAll(' ','')].every(k=>learned.includes(k)));}
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   // Answer word questions incorrectly: they cannot taint kana mastery or block the next row.
   const correct=w?.meaning||kana.find(k=>k.symbol===jp).romaji;
   const answer=w?(await page.locator('[data-answer]').allTextContents()).find(o=>o!==correct):correct;
   await page.locator(`[data-answer="${answer}"]`).click();await page.locator('[data-action=check]').click();assert.equal(await page.locator('[data-answer]:enabled').count(),0);await page.locator('[data-action=next]').click();
  }
  assert.deepEqual(new Set(seenKana),new Set(row.cards.map(k=>k.id)));assert.equal(new Set(seenWords).size,10-row.cards.length);
  assert.equal(await page.locator('.result-score strong').textContent(),`${row.cards.length} / 10`);
  assert.match(await page.locator('.mixed-result').textContent(),new RegExp(`假名 ${row.cards.length} / ${row.cards.length}.*單字 0 / ${10-row.cards.length}`));
  results.push({row:row.index,kana:seenKana,vocabulary:seenWords,actualAnswers:10});
  if(row.index<9)await page.locator('[data-action=course-next]').click();
 }
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('nihongo:v1:guest')));
 assert.equal(Object.keys(progress).length,46);assert.ok(Object.values(progress).every(p=>p.attempts===1&&p.correct===1));
 assert.equal(await page.locator('[data-action=course-next]').count(),0);assert.deepEqual(errors,[]);
 await mkdir('evidence',{recursive:true});await writeFile('evidence/mixed-all-rows-results.json',JSON.stringify({passed:true,scope:'isolated guest browser, not Google auth',results,totalActualAnswers:results.reduce((n,r)=>n+r.actualAnswers,0),kanaAttempts:Object.values(progress).reduce((n,p)=>n+p.attempts,0)},null,2));
 console.log('PASS all 10 rows: 100 genuine mixed answers, exactly 46 kana attempts, 54 meaning answers, cumulative kana-only eligibility, wrong vocabulary never taints unlock, 320/1440 no overflow');
}finally{await browser.close();}
