import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import {mkdir,writeFile} from 'node:fs/promises';
const dir=process.env.RAIL_EVIDENCE||'/root/nihongo-tools/right-rail-evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const p=await browser.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated'}));
 await p.addInitScript(()=>{
  localStorage.setItem('nihongo-onboarding-dismissed-v1','1');window.fxCalls=[];window.voiceCalls=[];
  const Audio=window.AudioContext;window.AudioContext=class extends Audio{constructor(...args){super(...args);window.fxCalls.push('context');}createBufferSource(){const s=super.createBufferSource(),start=s.start.bind(s);s.start=(...args)=>{window.fxCalls.push({event:'start',duration:s.buffer?.duration,peak:Math.max(...s.buffer.getChannelData(0).map(Math.abs))});return start(...args);};return s;}};
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};
  Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP',name:'Japanese spy'}],cancel(){},speak(u){window.voiceCalls.push({text:u.text,lang:u.lang});}},configurable:true});
 });
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175/');await p.locator('.course-kana').first().waitFor();assert.deepEqual(await p.evaluate(()=>window.fxCalls),[],'render never plays');
 await p.locator('.course-kana button').first().click();await p.waitForFunction(()=>window.fxCalls.some(c=>c.event==='start'));assert.equal(await p.evaluate(()=>window.voiceCalls[0].lang),'ja-JP');
 await p.locator('[data-tab=more]').click();await p.locator('.more-popover [data-tab=settings]').click();await p.getByRole('switch',{name:'音效',exact:true}).click();
 const muted=await p.evaluate(()=>window.fxCalls.length);await p.locator('[data-tab=basic]').click();await p.locator('.course-kana button').first().click();assert.equal(await p.evaluate(()=>window.fxCalls.length),muted);assert.equal(await p.evaluate(()=>window.voiceCalls.length),2,'mute preserves Japanese TTS');
 await p.locator('[data-tab=more]').click();await p.locator('.more-popover [data-tab=settings]').click();await p.getByRole('switch',{name:'音效',exact:true}).click();assert.equal(await p.evaluate(()=>window.fxCalls.length),muted,'unmute action began while muted');
 await p.locator('[data-tab=basic]').click();await p.waitForFunction(n=>window.fxCalls.length>n,muted);
 const before=await p.evaluate(()=>window.fxCalls.length);await p.evaluate(()=>document.querySelector('[data-tab=kana]').click());assert.equal(await p.evaluate(()=>window.fxCalls.length),before,'synthetic action is not a gesture');
 const result=await p.evaluate(async()=>{
  const {clickSamples,CLICK_DURATION}=await import('/src/interaction-sound.js');const rate=48000,samples=clickSamples(rate),ctx=new OfflineAudioContext(1,samples.length,rate),buffer=ctx.createBuffer(1,samples.length,rate);buffer.copyToChannel(samples,0);const s=ctx.createBufferSource();s.buffer=buffer;s.connect(ctx.destination);s.start();const rendered=(await ctx.startRendering()).getChannelData(0);
  return {rate,duration:CLICK_DURATION,peak:Math.max(...rendered.map(Math.abs)),samples:[...rendered],identical:rendered.every((v,i)=>v===samples[i])};
 });
 assert.ok(result.identical);assert.ok(result.peak<.16);assert.equal(result.samples.length,5040);
 const wave=Buffer.alloc(44+result.samples.length*2);wave.write('RIFF');wave.writeUInt32LE(wave.length-8,4);wave.write('WAVEfmt ',8);wave.writeUInt32LE(16,16);wave.writeUInt16LE(1,20);wave.writeUInt16LE(1,22);wave.writeUInt32LE(result.rate,24);wave.writeUInt32LE(result.rate*2,28);wave.writeUInt16LE(2,32);wave.writeUInt16LE(16,34);wave.write('data',36);wave.writeUInt32LE(result.samples.length*2,40);result.samples.forEach((s,i)=>wave.writeInt16LE(Math.round(s*32767),44+i*2));await writeFile(`${dir}/click-pup-exact.wav`,wave);
 const {samples,...metrics}=result;assert.deepEqual(errors,[]);await writeFile(`${dir}/audio-results.json`,JSON.stringify({...metrics,webAudioCalls:await p.evaluate(()=>window.fxCalls),ttsCalls:await p.evaluate(()=>window.voiceCalls),errors,scope:'Real Chromium AudioContext calls + OfflineAudioContext render. Speech dispatch spy; no claim of listening.'},null,2));console.log('PASS AudioContext real gesture/mute/unmute/no auto playback, independent ja-JP TTS dispatch, exact offline render/WAV',metrics);
}finally{await browser.close();}
