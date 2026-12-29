// Real UI/compiled-compatible acceptance. Source import is the local sample oracle,
// never a /src network import or replacement of the compiled application's engine.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile,copyFile} from 'node:fs/promises';
import {feedbackSamples,clickSamples,decodeApprovedWav} from '../src/interaction-sound.js';
import {runtimeLessonQuiz} from './lesson-browser-helper.mjs';
import {expandNavigation} from './navigation-helper.mjs';
import {teachingLessons} from '../src/teaching.js';
const dir=process.env.FEEDBACK_EVIDENCE||'/root/nihongo-tools/feedback-payment-evidence';await mkdir(dir,{recursive:true});
const approvedBytes=await readFile(new URL('../public/audio/correct-approved-v1.wav',import.meta.url));const approved=decodeApprovedWav(approvedBytes.buffer.slice(approvedBytes.byteOffset,approvedBytes.byteOffset+approvedBytes.byteLength));
const browser=await chromium.launch({args:['--no-sandbox']});const results=[];
async function setup(mute,hold=false){
 const p=await browser.newPage({viewport:{width:390,height:1000}});const errors=[],requests=[];p.on('request',r=>requests.push(r.url()));let release;const held=new Promise(r=>release=r);if(hold)await p.route('**/audio/correct-approved-v1.wav',async r=>{await held;await r.continue();});p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await p.addInitScript(mute=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify({version:1,soundEffects:!mute,animations:false,encouragement:true,theme:'dark',showReading:true,annotation:'romaji'}));
  window.fx=[];window.contextCount=0;window.spoken=[];
  const Audio=window.AudioContext;window.AudioContext=class extends Audio{
   constructor(...args){super(...args);contextCount++;}
   createBufferSource(){const s=super.createBufferSource(),start=s.start.bind(s);s.start=(...args)=>{fx.push({rate:s.buffer.sampleRate,samples:[...s.buffer.getChannelData(0)],channels:Array.from({length:s.buffer.numberOfChannels},(_,c)=>[...s.buffer.getChannelData(c)])});return start(...args);};return s;}
  };
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(u){spoken.push({text:u.text,lang:u.lang});}}});
 },mute);
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5191/');await p.locator('.cloud-state.unavailable').waitFor();assert.equal(await p.evaluate(()=>contextCount),0,'no auto context');return {p,errors,requests,release};
}
async function assertLast(p,correct){
 const last=await p.evaluate(()=>fx.at(-1));const expected=correct?approved.channels[0]:feedbackSamples(last.rate,false);
 if(correct){assert.equal(last.rate,44100);assert.equal(last.channels.length,2);for(let c=0;c<2;c++){assert.equal(last.channels[c].length,approved.channels[c].length);assert.equal(last.channels[c].findIndex((v,i)=>v!==approved.channels[c][i]),-1,'native approved stereo PCM exact');}}
 assert.equal(last.samples.length,expected.length);const mismatch=last.samples.findIndex((v,i)=>v!==expected[i]);assert.equal(mismatch,-1,`real CHECK renderer mismatch at ${mismatch}: ${last.samples[mismatch]} vs ${expected[mismatch]}`);
 return {correct,rate:last.rate,samples:last.samples.length,peak:expected.reduce((m,v)=>Math.max(m,Math.abs(v)),0)};
}
try{
 for(const route of ['stage','teaching'])for(const mute of [false,true]){
 console.log('START feedback route',route,{mute});
  const hold=route==='stage'&&!mute;const {p,errors,requests,release}=await setup(mute,hold);console.log('READY guest');
  await expandNavigation(p);await p.locator(`.sidebar [data-tab=${route==='stage'?'stages':'teaching'}]`).click();
  if(route==='stage'){await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="0"]').click();await p.locator('[data-stage-practice="0"]').click();}
  else await p.locator('[data-teaching-start="0"]').click();
  console.log('ENTERED quiz');await p.waitForTimeout(450);const entry=await p.evaluate(()=>fx);console.log('ENTRY buffers',entry.map(f=>f.samples.length));
  if(!mute){assert.ok(entry.length>0,'ordinary navigation still produces generic pup');for(const f of entry){const expected=clickSamples(f.rate);assert.equal(f.samples.length,expected.length,'ordinary navigation duration is generic pup');const mismatch=f.samples.findIndex((v,i)=>v!==expected[i]);assert.equal(mismatch,-1,`pup mismatch at ${mismatch}: ${f.samples[mismatch]} vs ${expected[mismatch]}`);}}
  else assert.equal(entry.length,0,'muted navigation must have no source buffers');
  const checks=[];
  for(const [index,correct] of [true,false].entries()){
   const check=route==='stage'?'[data-action=check]':'[data-teaching-action=check]';const next=route==='stage'?'[data-action=next]':'[data-teaching-action=next]';
   assert.equal(await p.locator(check).isDisabled(),true);const before=await p.evaluate(()=>fx.length);
   const q=route==='stage'?(await runtimeLessonQuiz(p,0)).questions[index]:teachingLessons[0].questions[index];
   const answer=correct?q.answer:q.options.find(o=>o!==q.answer);
   if(route==='stage')await p.locator(`[data-answer=${JSON.stringify(answer)}]`).click();else await p.getByRole('button',{name:answer,exact:true}).click();
   assert.equal(await p.evaluate(()=>fx.length),before,'selection never plays feedback or pup');
   await p.locator(check).click();if(hold&&index===0){await p.waitForTimeout(100);assert.equal(await p.evaluate(()=>fx.length),before,'cold first CHECK waits, without synthetic fallback or skipped playback');release();}await expect.poll(()=>p.evaluate(()=>fx.length)).toBe(before+(mute?0:1));
   if(!mute)checks.push(await assertLast(p,correct));
   await p.evaluate(route=>{const b=document.createElement('button');if(route==='stage')b.dataset.action='check';else b.dataset.teachingAction='check';document.body.append(b);b.click();b.remove();window.dispatchEvent(new Event('resize'));},route);
   await p.waitForTimeout(30);assert.equal(await p.evaluate(()=>fx.length),before+(mute?0:1),'duplicate check/rerender cannot replay');
   // A trusted ordinary control immediately after CHECK cannot layer a pup.
   await p.locator(next).click();await p.waitForTimeout(30);assert.equal(await p.evaluate(()=>fx.length),before+(mute?0:1),'generic pup suppressed during feedback');
   await p.waitForTimeout(450);
  }
  // Manual Japanese pronunciation stays independent from effect mute.
  if(mute){
   await expandNavigation(p);p.once('dialog',d=>d.accept());await p.locator('.sidebar [data-tab=basic]').click();
   const n=await p.evaluate(()=>spoken.length);await p.locator('.course-kana button').first().click();await expect.poll(()=>p.evaluate(()=>spoken.length)).toBe(n+1);assert.equal(await p.evaluate(()=>spoken.at(-1).lang),'ja-JP');assert.equal(await p.evaluate(()=>contextCount),0,'mute never creates context, TTS still dispatches');
  }
  assert.deepEqual(errors,[]);if((process.env.APP_URL||'').includes('/nihongo-study/'))assert.equal(requests.filter(u=>new URL(u).pathname.includes('/src/')).length,0,'compiled runtime must never import source');results.push({route,mute,checks,passed:true});await p.close();
 }
 const p=await browser.newPage();const rendered=[];
 for(const [name,correct] of [['correct-new',true],['wrong-previous-correct',false]]){
  const rate=correct?approved.rate:48000,samples=[...(correct?approved.channels[0]:feedbackSamples(rate,false))];
  const actual=await p.evaluate(async({samples,rate})=>{const ctx=new OfflineAudioContext(1,samples.length,rate),b=ctx.createBuffer(1,samples.length,rate);b.copyToChannel(new Float32Array(samples),0);const s=ctx.createBufferSource();s.buffer=b;s.connect(ctx.destination);s.start();return [...(await ctx.startRendering()).getChannelData(0)];},{samples,rate});
  assert.equal(actual.length,samples.length);assert.equal(actual.findIndex((v,i)=>v!==samples[i]),-1,'OfflineAudioContext renders every sample identically');
  // Standard PCM16 preview, no normalization/effects; sole conversion is WAV quantization.
  const wav=Buffer.alloc(44+actual.length*2);wav.write('RIFF');wav.writeUInt32LE(wav.length-8,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(rate,24);wav.writeUInt32LE(rate*2,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);wav.writeUInt32LE(actual.length*2,40);actual.forEach((v,i)=>wav.writeInt16LE(Math.round(v*32767),44+i*2));if(correct)await copyFile(new URL('../public/audio/correct-approved-v1.wav',import.meta.url),`${dir}/${name}.wav`);else await writeFile(`${dir}/${name}.wav`,wav);
  rendered.push({name,rate,length:actual.length,duration:actual.length/rate,peak:actual.reduce((m,v)=>Math.max(m,Math.abs(v)),0),identical:true});
 }
 await p.close();await writeFile(`${dir}/feedback-results.json`,JSON.stringify({results,rendered,scope:'Real Chromium source buffers + identical OfflineAudioContext render, PCM16 preview without postprocessing; dispatch spies not audible listening; guest fixtures not production account acceptance.'},null,2));console.log('PASS stage + teaching: correct/wrong exact real buffers, selection silent, CHECK once, pup isolation, muted no context, independent ja-JP; exact OfflineAudioContext WAV previews',JSON.stringify({results,rendered}));
}finally{await browser.close();}
