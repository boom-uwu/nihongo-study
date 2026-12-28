import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {teachingLessons} from '../src/teaching.js';
import {expandNavigation} from './navigation-helper.mjs';
const dir=process.env.TEACHING_EVIDENCE||'/root/nihongo-tools/teaching-revision-evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});const results=[];
try{for(const width of [320,390,1440]){
 const p=await browser.newPage({viewport:{width,height:1000}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.teachingSpeech=[];window.teachingFx=0;const NativeAudio=window.AudioContext;window.AudioContext=class extends NativeAudio{createBufferSource(){window.teachingFx++;return super.createBufferSource();}};window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};window.speechSynthesis.getVoices=()=>[{lang:'ja-JP',name:'test Japanese'}];window.speechSynthesis.speak=u=>window.teachingSpeech.push({text:u.text,lang:u.lang});});
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5193/');await expandNavigation(p);
 await p.locator('.sidebar [data-tab=teaching]').click();
 assert.equal(await p.locator('[data-teaching-start]').count(),3);
 const snapshot=()=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('nihongo-last-page')))));
 const before=await snapshot();
 for(const w of teachingLessons.flatMap(l=>l.words)){
  const card=p.locator('.teaching-encounters>div').filter({has:p.locator(`strong:text-is("${w.jp}")`)});
  assert.ok((await card.textContent()).includes(w.meaning));assert.ok((await card.textContent()).includes(w.romaji));
  await card.locator('[data-pronounce]').click();
  await p.waitForFunction(jp=>teachingSpeech.some(u=>u.text===jp&&u.lang==='ja-JP'),w.jp);
 }
 assert.equal(await p.locator('.teaching-recap').count(),2);
 assert.equal(await p.locator('.teaching-recap[open]').count(),0);
 assert.equal(await p.locator('[data-teaching-select]').count(),0);
 await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/introductions-${width}.png`,fullPage:true,animations:'disabled'});
 assert.equal(await snapshot(),before);
 const checkWidth=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 for(let lesson=0;lesson<3;lesson++){
  await p.locator(`[data-teaching-start="${lesson}"]`).click();
  assert.equal(await p.locator('[data-teaching-action=check]').isDisabled(),true);
  assert.equal(await p.locator('.quiz-symbol').evaluate(el=>{const r=document.createRange();r.selectNodeContents(el);return r.getClientRects().length;}),1,'whole word must not break into kana lines');
  // Real back/cancel and restart: cancelling preserves this question.
  p.once('dialog',d=>d.dismiss());await p.locator('[data-teaching-action=back]').click();
  assert.equal(await p.locator('.teaching-quiz').count(),1);
  let checks=0;const missed=[];
  for(const [i,q] of teachingLessons[lesson].questions.entries()){
   assert.equal(await p.locator('[data-teaching-action=check]').isDisabled(),true);
   assert.equal(await p.locator('.teaching-model').count(),q.model?1:0);
   assert.equal(await p.locator('.teaching-hint[open]').count(),0);
   await checkWidth();
   if(q.model){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/model-${width}-${lesson}.png`,fullPage:true,animations:'disabled'});}
   if(q.model){assert.notEqual(q.model.jp,q.solution);await p.locator('.teaching-model [data-pronounce]').click();await p.waitForFunction(jp=>teachingSpeech.some(u=>u.text===jp&&u.lang==='ja-JP'),q.model.jp);}
   if(q.kind==='word'){
    const choice=i===0?q.options.find(o=>o!==q.answer):q.answer;
    const fx=await p.evaluate(()=>teachingFx);
    await p.getByRole('button',{name:choice,exact:true}).click();
    assert.equal(await p.evaluate(()=>teachingFx),fx,'selection has no grading or click sound');
   }else{
    await p.locator(`[data-teaching-select="${q.answer[0]}"]`).click();
    await p.locator('[data-teaching-action=clear]').click();
    const drink=q.options.find(t=>['みず','おちゃ'].includes(t.jp)&&q.answer.includes(t.id));
    const other=q.options.find(t=>['みず','おちゃ'].includes(t.jp)&&!q.answer.includes(t.id));
    const chosen=i===2?[...q.answer].reverse():lesson>0&&i===5?q.answer.map(id=>id===drink.id?other.id:id):q.answer;
    for(const id of chosen)await p.locator(`.teaching-options [data-teaching-select="${id}"]`).click();
   }
   assert.equal(await p.locator('.teaching-feedback strong').count(),0);
   await p.locator('[data-teaching-action=check]').click();checks++;
   const wrong=i===0||i===2||lesson>0&&i===5;
   if(wrong)missed.push(q);
   assert.match(await p.locator('.teaching-feedback strong').getAttribute('class'),wrong?/wrong-text/:/correct-text/);
   if(i===2)assert.match(await p.locator('.teaching-feedback').textContent(),/順序/);
   if(lesson>0&&i===5)assert.match(await p.locator('.teaching-feedback').textContent(),/單字選錯/);
   if(i===0){await checkWidth();await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/wrong-${width}-${lesson}.png`,fullPage:true,animations:'disabled'});}
   await p.locator('[data-teaching-action=next]').click();
  }
  assert.ok((await p.locator('.teaching-result').textContent()).includes(`${6-missed.length} / 6`));
  assert.match(await p.locator('.teaching-result').textContent(),/不儲存/);
  await p.locator('[data-teaching-action=retry]').click();
  for(const q of missed){
   assert.equal(await p.locator('.teaching-model').count(),0,'retry fades worked solution');
   if(q.kind==='word')await p.getByRole('button',{name:q.answer,exact:true}).click();
   else for(const id of q.answer)await p.locator(`.teaching-options [data-teaching-select="${id}"]`).click();
   await p.locator('[data-teaching-action=check]').click();await p.locator('[data-teaching-action=next]').click();
  }
  assert.ok((await p.locator('.teaching-result').textContent()).includes(`${missed.length} / ${missed.length}`));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/result-${width}-${lesson}.png`,fullPage:true,animations:'disabled'});await checkWidth();
  assert.equal(await snapshot(),before,'no learning/reward/completion writes');
  await p.locator('[data-teaching-action=back]').click();results.push({width,lesson,checks:checks+missed.length});
 }
 // A real in-progress reload restores only the category, never draft or completion.
 await p.locator('[data-teaching-start="0"]').click();await p.reload();await p.locator('[data-teaching-start="0"]').waitFor();assert.equal(await p.locator('.teaching-quiz').count(),0);
 await expandNavigation(p);await p.locator('.sidebar [data-tab=basic]').click();assert.equal(await p.locator('#hiragana-course').count(),1);
 await p.locator('.sidebar [data-tab=kana]').click();assert.equal(await p.locator('[data-chart-kana]').count()>0,true);
 await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();assert.equal(await p.locator('.lesson-node').count(),50);
 assert.deepEqual(errors,[]);await p.close();
}await writeFile(`${dir}/browser-results.json`,JSON.stringify(results,null,2));console.log('PASS teaching 3 lessons × 3 widths; 78 checks, incorrect/correct/retry/back/reload/storage/original routes');
}finally{await browser.close();}
