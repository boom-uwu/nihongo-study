import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {kana} from '../src/kana.js';
import {vocabulary} from '../src/vocabulary.js';
import {placementQuestions} from '../src/placement.js';
const browser=await chromium.launch({args:['--no-sandbox']});
const dir=process.env.QUIZ_EVIDENCE||'/root/nihongo-tools/quiz-selection-evidence';
await mkdir(dir,{recursive:true});
const results=[];
async function capture(page,path){
 // Reset scroll so full-page capture does not misplace fixed navigation/skip links.
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.screenshot({path,fullPage:true,animations:'disabled'});
}
const fixture=`
import {dayKey,createGame} from '/src/game.js';
import {defaultPreferences} from '/src/preferences.js';
export function createCloud(emit){
 const today=dayKey(),offset=n=>{const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 window.makeupDay=offset(-4);window.writes=[];
 const game={...createGame(offset(-4)),days:Object.fromEntries([-3,-2,-1].map(n=>[offset(n),true])),totalRewards:1,gems:100};
 return {init(){emit({authResolved:true,user:{uid:'quiz-selection-fixture',displayName:'Isolated UI fixture'},ready:true,status:'saved',message:'Isolated UI fixture, not Google login',progress:{},vocabulary:{},vocabularyReady:true,gameReady:true,game,preferencesReady:true,preferences:defaultPreferences()});},
 save(id,correct){window.writes.push(['kana',id,correct]);return Promise.resolve(true);},
 async saveVocabulary(id){window.writes.push(['word',id]);return {ok:true};},
 async savePlacement(result){window.writes.push(['placement',result]);return {ok:true};},
 async completeDay(day,answered,mode){window.writes.push(['complete',day,answered,mode]);return {ok:true,changed:false,message:'Fixture complete'};},
 login(){},logout(){},networkChanged(){}};
}`;
try {
 for(const width of [1440,390,320]) for(const scenario of ['course','kana','exam','review','placement','daily','makeup']) {
  const account=['daily','makeup'].includes(scenario);
  const context=await browser.newContext({viewport:{width,height:1000},reducedMotion:'no-preference'});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  await page.addInitScript(({review})=>{
   localStorage.setItem('nihongo-onboarding-dismissed-v1','1');
   localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify({version:1,soundEffects:true,animations:false,encouragement:false,showReading:false,theme:'dark',annotation:'romaji'}));
   if(review)localStorage.setItem('nihongo:v1:guest',JSON.stringify({'hiragana-a':{attempts:1,correct:0,lastCorrect:false,lastReviewed:1}}));
   window.writes=[];window.fx=0;window.spoken=[];
   const Audio=window.AudioContext;window.AudioContext=class extends Audio{createBufferSource(){window.fx++;return super.createBufferSource();}};
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
   Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP',name:'spy'}],cancel(){},speak(u){window.spoken.push(u.text);}}});
  },{review:scenario==='review'});
  await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
  if(account)await page.route(/\/src\/cloud\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:fixture}));
  await page.goto(process.env.APP_URL||'http://127.0.0.1:5175/');
  if(scenario==='course')await page.locator('[data-action=course-practice]').click();
  if(scenario==='kana'){await page.locator('.sidebar [data-tab=kana]').click();await page.locator('[data-action=practice]').click();}
  if(scenario==='exam'){await page.locator('.sidebar [data-tab=exam]').click();await page.locator('[data-action=exam]').click();}
  if(scenario==='review'){await page.locator('[data-action=review]').click();await page.locator('[data-action=practice]').click();}
  if(scenario==='placement'){await page.locator('[data-action=placement]').click();await page.locator('[data-action=placement-start]').click();}
  if(scenario==='daily')await page.locator('[data-action=daily]').click();
  if(scenario==='makeup'){await page.locator('.right-rail [data-tab=daily]').click();await page.locator('.makeup summary').click();await page.locator('#makeup-date').fill(await page.evaluate(()=>window.makeupDay));await page.locator('[data-action=makeup]').click();}
  const total=scenario==='exam'?20:scenario==='review'?1:10;
  const snapshot=()=>page.evaluate(()=>({storage:JSON.stringify(localStorage),writes:JSON.stringify(window.writes),progress:document.querySelector('.quiz-panel .progress-track')?.innerHTML,counters:document.querySelector('.quiz-top')?.textContent,daily:document.querySelector('.daily-progress-label')?.textContent,badge:document.querySelector('.new-word')?.textContent,fx:window.fx,spoken:JSON.stringify(window.spoken)}));
  for(let i=0;i<total;i++) {
   const symbol=await page.locator('.quiz-symbol').textContent(),isWord=await page.locator('.vocabulary-quiz').count();
   const kind=isWord?'vocabulary':scenario==='placement'?placementQuestions[i].kind:'kana';
   assert.equal(await page.locator('[data-action=check]').textContent(),'檢查');
   assert.equal(await page.locator('[data-action=check]').isDisabled(),true,'no selection cannot check');
   assert.equal(await page.locator('[data-action=next]').count(),0);
   if(kind==='kana')assert.equal(await page.locator('[data-speak],[data-question-speak]').count(),0,'no preanswer kana TTS');
   else{await page.locator('[data-question-speak]').click();assert.equal((await page.evaluate(()=>window.spoken)).at(-1),symbol);}
   const before=await snapshot();
   const options=page.locator('[data-answer]'),count=await options.count();
   const firstValue=await options.first().getAttribute('data-answer'),lastValue=await options.last().getAttribute('data-answer');
   await options.first().click();await options.last().click();
   const correct=isWord?vocabulary.find(w=>w.symbol===symbol).meaning:scenario==='placement'?placementQuestions[i].romaji:kana.find(k=>k.symbol===symbol).romaji;
   await page.locator('[data-answer]').filter({hasText:new RegExp('^'+correct.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();
   const expectedSpeech=JSON.parse(before.spoken);
   if(kind==='kana')for(const value of [firstValue,lastValue,correct]){const script=/[\u30a0-\u30ff]/u.test(symbol)?'katakana':'hiragana';const k=kana.find(k=>k.script===script&&k.romaji===value);expectedSpeech.push(value==='wo'?(script==='katakana'?'オ':'お'):k.symbol);}
   assert.deepEqual(await snapshot(),{...before,spoken:JSON.stringify(expectedSpeech)},'selection only adds chosen-option Japanese speech, with zero grading/storage/cloud/counter/new-word/FX changes');
   assert.equal(await page.locator('[data-answer]:enabled').count(),count);
   assert.equal(await page.locator('[data-answer][aria-pressed=true]').count(),1);
   assert.equal(await page.locator('.answer-selected').count(),1);
   assert.equal(await page.locator('.answer-correct,.answer-wrong,.quiz-feedback strong').count(),0,'no correctness revealed');
   assert.equal(await page.locator('[data-action=check]').isEnabled(),true);
   assert.equal(await page.locator('.result-panel').count(),0,'even final question waits for check');
   assert.equal(await page.locator('[data-action=finish]').count(),0);
   if(i===0||isWord&&i===5)await capture(page,`${dir}/${scenario}-${width}-${kind}-selected.png`);
   await page.locator('[data-action=check]').click();
   await expect.poll(()=>page.evaluate(()=>window.fx)).toBe(before.fx+1);
   assert.equal(await page.locator('.quiz-symbol').textContent(),symbol,'check does not advance');
   assert.equal(await page.locator('[data-answer]:enabled').count(),0);
   assert.equal(await page.locator('[data-action=next]').textContent(),'繼續');
   assert.equal(await page.locator('.result-panel').count(),0,'checked final still awaits continue');
   if(account){const calls=await page.evaluate(()=>window.writes);assert.equal(calls.filter(c=>c[0]==='kana'||c[0]==='word').length,i+1);assert.equal(calls.filter(c=>c[0]==='complete').length,0);}
   else {
    const stored=await page.evaluate(()=>({progress:JSON.parse(localStorage.getItem('nihongo:v1:guest')||'{}'),words:JSON.parse(localStorage.getItem('nihongo-guest-vocabulary-v1')||'{}')}));
    const previous=JSON.parse(before.storage),prior=JSON.parse(previous['nihongo:v1:guest']||'{}');
    if(scenario==='placement')assert.deepEqual(stored.progress,prior,'placement never records kana attempts');
    else if(kind==='kana'){const id=kana.find(k=>k.symbol===symbol).id;assert.equal(stored.progress[id].attempts,(prior[id]?.attempts||0)+1,'check adds exactly one attempt');}
    else{assert.deepEqual(stored.progress,prior,'word never records kana attempts');assert.ok(stored.words[vocabulary.find(w=>w.symbol===symbol).id],'check records encountered word');}
   }
   const after=await snapshot();
   // Retried/forged check and answer events must not write or grade twice.
   await page.evaluate(()=>{for(const data of [{action:'check'},{answer:document.querySelector('[data-answer]').dataset.answer}]){const b=document.createElement('button');Object.assign(b.dataset,data);document.body.append(b);b.click();b.remove();}});
   assert.deepEqual(await snapshot(),after,'duplicate events are no-op');
   if(i===0||isWord&&i===5)await capture(page,`${dir}/${scenario}-${width}-${kind}-graded.png`);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
   await page.locator('[data-action=next]').click();
  }
  await page.locator('.result-panel').waitFor();
  assert.equal(await page.locator('.result-score strong').textContent(),`${total} / ${total}`);
  if(account){const completions=await page.evaluate(()=>window.writes.filter(c=>c[0]==='complete'));assert.equal(completions.length,1);assert.equal(completions[0][2],10);assert.equal(completions[0][3],scenario);}
  assert.deepEqual(errors,[]);results.push({width,scenario,questions:total,passed:true});await context.close();
 }
 await writeFile(`${dir}/results.json`,JSON.stringify({scope:'Isolated guest + cloud boundary fixture; not Google authentication or audible speech verification',results},null,2));
 console.log(`PASS selection/check/continue: ${results.length} desktop/mobile scenarios; kana/vocabulary/phrase; cloud/guest writes, sound, TTS, final-check, duplicate guards`);
} finally {await browser.close();}
