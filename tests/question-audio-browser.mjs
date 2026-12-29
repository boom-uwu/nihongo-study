import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {expandNavigation} from './navigation-helper.mjs';
import {runtimeLessonQuiz,answerLessonQuestion} from './lesson-browser-helper.mjs';
const url=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.UI_EVIDENCE||'/root/nihongo-tools/auto-speech-feedback-evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});const results=[];
async function setup(width,{lesson=26,mute=false,voice='ready'}={}){
 const p=await browser.newPage({viewport:{width,height:1100},hasTouch:true,reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest, no account writes'}));
 await p.addInitScript(({lesson,mute,voice})=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:lesson}));
  localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify({version:1,soundEffects:!mute,animations:false,encouragement:false,showReading:false,theme:'dark',annotation:'romaji'}));
  window.spoken=[];window.cancelCount=0;window.fx=[];window.contexts=0;window.voiceMode=voice;window.voiceListeners=0;
  const events=new EventTarget();window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>['ready','blocked'].includes(window.voiceMode)?[{lang:'ja-JP'}]:[{lang:'en-US'}],cancel(){cancelCount++;},speak(u){spoken.push({text:u.text,lang:u.lang});if(window.voiceMode==='blocked')u.onerror?.({error:'not-allowed'});},addEventListener(...args){voiceListeners++;events.addEventListener(...args);},removeEventListener(...args){voiceListeners--;events.removeEventListener(...args);}}});
  window.readyVoice=()=>{window.voiceMode='ready';events.dispatchEvent(new Event('voiceschanged'));};
  const Audio=window.AudioContext;window.AudioContext=class extends Audio{constructor(...args){super(...args);contexts++;}createBufferSource(){const s=super.createBufferSource(),start=s.start.bind(s);s.start=(...args)=>{fx.push({duration:s.buffer.duration,peak:Math.max(...s.buffer.getChannelData(0).map(Math.abs))});return start(...args);};return s;}};
 },{lesson,mute,voice});
 await p.goto(url);await p.locator('.cloud-state.unavailable').waitFor();return {p,errors};
}
async function stage(p,lesson){await expandNavigation(p);await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await p.locator(`[data-stage-guide="${lesson}"]`).click();await p.locator(`[data-stage-practice="${lesson}"]`).click();}
const spoken=p=>p.evaluate(()=>spoken);
try{
 // Deterministic persisted PageTransitionEvents in a real browser. This is NOT
 // evidence that Chromium actually placed this document in the BFCache.
 const restored=await setup(390,{mute:true});const p=restored.p;await stage(p,26);
 await expect.poll(async()=> (await spoken(p)).length).toBe(1);
 const word=p.locator('.stage-question-prompt [data-prompt-speech]');
 for(let cycle=0;cycle<3;cycle++){
  await p.mouse.move(0,0);await word.focus();
  const before=(await spoken(p)).length;
  await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await p.waitForTimeout(200);assert.equal((await spoken(p)).length,before,'pending focus canceled at suspension');
  await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
  await p.waitForTimeout(200);assert.equal((await spoken(p)).length,before,'restore never replays same question');
  await word.hover();await expect.poll(async()=> (await spoken(p)).length).toBe(before+1);
  await p.mouse.move(0,0);await word.evaluate(el=>el.blur());await word.focus();await expect.poll(async()=> (await spoken(p)).length).toBe(before+2);
  await p.keyboard.press('Enter');await expect.poll(async()=> (await spoken(p)).length).toBe(before+3);
  await p.keyboard.press('Space');await expect.poll(async()=> (await spoken(p)).length).toBe(before+4);
  await word.tap();await expect.poll(async()=> (await spoken(p)).length).toBe(before+5);
  await p.locator('[data-question-speak]').click();await expect.poll(async()=> (await spoken(p)).length).toBe(before+6);
  await p.waitForTimeout(200);assert.equal((await spoken(p)).length,before+6,'no duplicate listener dispatch');
 }
 const beforeNext=(await spoken(p)).length;await answerLessonQuestion(p,26,0);await p.locator('[data-action=next]').click();
 await expect.poll(async()=> (await spoken(p)).length).toBe(beforeNext+1);await p.waitForTimeout(200);assert.equal((await spoken(p)).length,beforeNext+1);
 await p.mouse.move(0,0);await word.focus();const beforeDispose=(await spoken(p)).length;
 await p.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:false})));
 await p.waitForTimeout(200);await word.tap();await p.waitForTimeout(200);assert.equal((await spoken(p)).length,beforeDispose,'nonpersisted leave cancels pending hover and removes listeners');
 assert.deepEqual(restored.errors,[]);await p.close();
 const suspended=await setup(390,{mute:true,voice:'missing'});await stage(suspended.p,26);
 await suspended.p.locator('.stage-question-prompt [data-prompt-speech]').tap();
 await suspended.p.evaluate(()=>{window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));readyVoice();});
 await suspended.p.waitForTimeout(250);assert.deepEqual(await spoken(suspended.p),[],'no stale queued auto or explicit touch speech after restore');
 await suspended.p.locator('.stage-question-prompt [data-prompt-speech]').tap();await expect.poll(async()=> (await spoken(suspended.p)).length).toBe(1);await suspended.p.close();
 console.log('PASS synthetic persisted pagehide/pageshow ×3 in real Chromium: no replay/stale requests, hover/focus/Enter/Space/touch/manual/next once, nonpersisted cleanup (not actual BFCache navigation)');
 for(const width of [320,390,1440]){
  const {p,errors}=await setup(width);await stage(p,26);
  await expect.poll(()=>spoken(p)).toEqual([{text:'がくせい',lang:'ja-JP'}]);
  await p.waitForTimeout(250);assert.equal((await spoken(p)).length,1,'no automatic loop');
  assert.equal(await p.locator('.stage-prompt-mascot .riceball').count(),1);
  assert.equal(await p.locator('.stage-speech-bubble .stage-reading').count(),1,'romanization belongs above Japanese inside bubble');
  const layout=await p.locator('.stage-prompt-scene').evaluate(scene=>{const m=scene.querySelector('.stage-prompt-mascot').getBoundingClientRect(),b=scene.querySelector('.stage-speech-bubble').getBoundingClientRect(),r=scene.querySelector('.stage-reading').getBoundingClientRect(),j=scene.querySelector('.quiz-symbol').getBoundingClientRect();return {left:m.right<=b.left,above:r.bottom<=j.top};});assert.deepEqual(layout,{left:true,above:true});
  const word=p.locator('.stage-question-prompt [data-prompt-speech]');assert.equal(await word.count(),1);assert.equal(await word.textContent(),'がくせい');assert.equal(await word.getAttribute('data-new-word-tooltip'),'新字');
  await word.evaluate(el=>{window.firstRenderedWord=el.cloneNode(true);});
  const before=await p.evaluate(()=>JSON.stringify(localStorage));
  await word.hover();await expect.poll(async()=> (await spoken(p)).length).toBe(2);assert.equal((await spoken(p)).at(-1).text,'がくせい');
  const b=await word.boundingBox();await p.mouse.move(b.x+b.width*.55,b.y+b.height/2);await p.waitForTimeout(200);assert.equal((await spoken(p)).length,2,'within lexical word does not repeat');
  // Rerender under a stationary pointer: neither auto sentence nor hover repeats.
  await p.locator('[data-answer]').first().dispatchEvent('click');await p.waitForTimeout(250);assert.equal((await spoken(p)).length,2);assert.equal(await p.evaluate(()=>JSON.stringify(localStorage)),before);
  await word.focus();await expect.poll(async()=> (await spoken(p)).length).toBe(3);
  await word.tap();await expect.poll(async()=> (await spoken(p)).length).toBe(4);await p.waitForTimeout(200);assert.equal((await spoken(p)).length,4,'touch dispatch once');
  const fxBefore=await p.evaluate(()=>fx.length);assert.equal(fxBefore,0,'selection/hover made no effect context in reduced-motion fixture');
  const model=await runtimeLessonQuiz(p,26);await p.locator(`[data-answer=${JSON.stringify(model.questions[0].answer)}]`).click();assert.equal(await p.evaluate(()=>fx.length),fxBefore);
  await p.locator('[data-action=check]').click();await expect.poll(()=>p.evaluate(()=>fx.length)).toBe(fxBefore+1);assert.ok(Math.abs((await p.evaluate(()=>fx.at(-1).duration))-1.75)<.001);
  const graded=await spoken(p);await p.evaluate(()=>{const b=document.createElement('button');b.dataset.action='check';document.body.append(b);b.click();b.remove();window.dispatchEvent(new Event('resize'));window.dispatchEvent(new Event('online'));});await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>fx.length),fxBefore+1);assert.deepEqual(await spoken(p),graded);
  await p.locator('[data-action=next]').click();await expect.poll(async()=> (await spoken(p)).length).toBe(graded.length+1);assert.equal((await spoken(p)).at(-1).text,'せんせい');
  // Two actually rendered authored lexical nodes form an isolated hover fixture.
  // Hop faster than debounce: only the final whole word may enter the TTS queue.
  await p.locator('.quiz-symbol').evaluate(el=>{el.append(window.firstRenderedWord);el.lastElementChild.dataset.hoverFixture='true';});
  const hoverStart=(await spoken(p)).length,oldFixture=p.locator('[data-hover-fixture]'),currentWord=p.locator('[data-prompt-speech]').first();
  await oldFixture.hover();await currentWord.hover();await expect.poll(async()=> (await spoken(p)).length).toBe(hoverStart+1);assert.equal((await spoken(p)).at(-1).text,'せんせい');await p.waitForTimeout(200);assert.equal((await spoken(p)).length,hoverStart+1);await oldFixture.evaluate(el=>el.remove());
  await currentWord.focus();await p.keyboard.press('Enter');await expect.poll(async()=> (await spoken(p)).length).toBe(hoverStart+2);await p.waitForTimeout(200);assert.equal((await spoken(p)).length,hoverStart+2,'Enter cancels pending focus debounce');
  const choices=p.locator('[data-answer]');const wrong=(await runtimeLessonQuiz(p,26)).questions[1].options.find(o=>o!==model.questions[1].answer);await p.locator(`[data-answer=${JSON.stringify(wrong)}]`).click();await p.locator('[data-action=check]').click();await expect.poll(()=>p.evaluate(()=>fx.filter(f=>Math.abs(f.duration-.38)<.001).length)).toBe(1);
  for(let i=2;i<4;i++){await p.locator('[data-action=next]').click();const count=(await spoken(p)).length;await p.waitForTimeout(180);assert.equal((await spoken(p)).length,count,'Chinese prompt has no automatic hidden answer');await answerLessonQuestion(p,26,i);}
  await p.locator('[data-action=next]').click();const bankCount=(await spoken(p)).length;assert.equal(await p.locator('[data-stage-teach],.stage-teaching').count(),0);await p.waitForTimeout(250);assert.equal((await spoken(p)).length,bankCount,'Chinese bank never auto reads answer or teaching');assert.equal(await p.locator('[data-prompt-speech]').count(),0);assert.equal(await p.locator('.stage-bank-slots [tabindex],.stage-token-bank [tabindex]').count(),0);
  assert.deepEqual(errors,[]);await p.close();
  // Long Japanese prompt still centers real text, keeps original 44px left speaker.
  const long=await setup(width,{lesson:10,mute:true});await stage(long.p,10);await expect.poll(()=>spoken(long.p)).toEqual([{text:'おはようございます',lang:'ja-JP'}]);
  const geometry=await long.p.locator('.stage-question-prompt').evaluate(row=>{const symbol=row.querySelector('.quiz-symbol'),panel=row.closest('.stage-speech-bubble'),r=document.createRange();r.selectNodeContents(symbol);const text=r.getBoundingClientRect(),p=panel.getBoundingClientRect(),audio=row.querySelector('button').getBoundingClientRect();return {error:Math.abs((text.left+text.right-p.left-p.right)/2),speakerWidth:audio.width,speakerHeight:audio.height,left:audio.right<=text.left,overflow:document.documentElement.scrollWidth>innerWidth,text:symbol.textContent};});
  assert.ok(geometry.error<=1);assert.ok(geometry.speakerWidth>=44&&geometry.speakerHeight>=44&&geometry.left&&!geometry.overflow);assert.equal(geometry.text,'おはようございます');
  await long.p.locator('[data-answer]').first().click();await long.p.locator('[data-action=check]').click();assert.equal(await long.p.evaluate(()=>contexts),0,'mute creates no AudioContext');await long.p.locator('[data-question-speak]').click();assert.equal((await spoken(long.p)).at(-1).text,'おはようございます','TTS independent of effect setting');
  await long.p.evaluate(()=>scrollTo(0,0));await long.p.screenshot({path:`${dir}/bubble-${width}.png`,fullPage:true,animations:'disabled'});results.push({width,geometry,passed:true});await long.p.close();
 }
 // Bounded voice readiness, no English fallback, no stale callback after leaving.
 const missing=await setup(390,{voice:'missing'});await stage(missing.p,26);await missing.p.waitForTimeout(1700);assert.deepEqual(await spoken(missing.p),[]);assert.equal(await missing.p.evaluate(()=>voiceListeners),0);await missing.p.locator('[data-question-speak]').click();await expect(missing.p.locator('#toast')).toContainText('裝置尚無日語語音');assert.deepEqual(await spoken(missing.p),[]);await missing.p.close();
 const delayed=await setup(390,{voice:'missing'});await stage(delayed.p,26);await delayed.p.locator('[data-action=quit]').click();await delayed.p.evaluate(()=>readyVoice());await delayed.p.waitForTimeout(200);assert.deepEqual(await spoken(delayed.p),[],'no stale auto on later page');assert.equal(await delayed.p.evaluate(()=>voiceListeners),0);await delayed.p.close();
 const ready=await setup(390,{voice:'missing'});await stage(ready.p,26);await ready.p.evaluate(()=>readyVoice());await expect.poll(()=>spoken(ready.p)).toEqual([{text:'がくせい',lang:'ja-JP'}]);assert.equal(await ready.p.evaluate(()=>voiceListeners),0);await ready.p.close();
 const blocked=await setup(390,{voice:'blocked'});await stage(blocked.p,26);await expect.poll(async()=> (await spoken(blocked.p)).length).toBe(1);await blocked.p.waitForTimeout(300);assert.equal((await spoken(blocked.p)).length,1,'blocked playback does not retry forever');assert.equal(await blocked.p.locator('[data-question-speak]').isEnabled(),true);await blocked.p.locator('[data-question-speak]').click();await expect(blocked.p.locator('#toast')).toContainText('無法播放');await blocked.p.close();
 const replay=await setup(390,{lesson:27,mute:true});await stage(replay.p,26);assert.equal(await replay.p.locator('.stage-question-prompt [data-word-id]').count(),0,'old word stays plain');const old=replay.p.locator('[data-prompt-speech]');await old.hover();await expect.poll(async()=> (await spoken(replay.p)).length).toBe(2);assert.equal((await spoken(replay.p)).at(-1).text,'がくせい');await replay.p.reload();await replay.p.locator('.stage-guide').waitFor();await replay.p.waitForTimeout(200);assert.deepEqual(await spoken(replay.p),[],'refresh restores guide without stale automatic speech');await replay.p.close();
 const kana=await setup(390,{mute:true});await kana.p.locator('[data-action=course-practice]').click();await kana.p.waitForTimeout(250);assert.deepEqual(await spoken(kana.p),[]);await kana.p.locator('[data-answer]').first().click();assert.equal((await spoken(kana.p)).length,1);await kana.p.locator('[data-action=check]').click();assert.equal(await kana.p.evaluate(()=>contexts),0);await kana.p.close();
 console.log('PASS real browser: stage entry/continue once, lexical hover/focus/touch, render duplicate guards, CHECK feedback, mute independent TTS, no hidden bank/kana answer, bounded voice readiness and leave cleanup; 320/390/1440');
}finally{await writeFile(`${dir}/results${process.env.BASELINE?' baseline':''}.json`,JSON.stringify({results,scope:'Speech dispatch spy and actual Chromium AudioContext buffer starts, not listening; guest fixtures, not Google/cloud verification.'},null,2));await browser.close();}
