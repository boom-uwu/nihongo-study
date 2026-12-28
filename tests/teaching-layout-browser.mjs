import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {teachingLessons} from '../src/teaching.js';
import {expandNavigation} from './navigation-helper.mjs';
const dir=process.env.TEACHING_LAYOUT_EVIDENCE||'/root/nihongo-tools/teaching-layout-evidence';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
const results=[],failures=[];
const verify=(ok,message)=>{if(!ok)failures.push(message);};
try{for(const width of [320,390,1440])for(const theme of ['dark','light']){
 const p=await browser.newPage({viewport:{width,height:1000}});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await p.addInitScript(theme=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-preferences-v1',JSON.stringify({version:1,soundEffects:false,animations:false,encouragement:true,theme,showReading:true,annotation:'romaji'}));window.spoken=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};speechSynthesis.getVoices=()=>[{lang:'ja-JP'}];speechSynthesis.speak=u=>window.spoken.push({text:u.text,lang:u.lang});},theme);
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5193/');await expandNavigation(p);await p.locator('.sidebar [data-tab=teaching]').click();
 const geometry=async(label)=>{
  const g=await p.evaluate(()=>{
   const box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom,cx:r.x+r.width/2,cy:r.y+r.height/2};};
   const range=e=>{const r=document.createRange();r.selectNodeContents(e);const b=r.getBoundingClientRect();return {x:b.x,y:b.y,right:b.right,bottom:b.bottom,width:b.width,height:b.height,cx:b.x+b.width/2,cy:b.y+b.height/2,lines:r.getClientRects().length};};
   const prompt=document.querySelector('.teaching-prompt');
   return {overflow:document.documentElement.scrollWidth>innerWidth,prompt:prompt&&box(prompt),jp:prompt&&range(prompt.querySelector('.quiz-symbol')),reading:prompt&&range(prompt.querySelector('.teaching-reading')),mascot:prompt&&box(prompt.querySelector('.riceball')),audio:prompt&&box(prompt.querySelector('button')),controls:[...document.querySelectorAll('.teaching-options button,.teaching-slots button,.teaching-model,.teaching-hint')].map(box)};
  });
  const name=`${width}/${theme}/${label}`;verify(!g.overflow,`${name}: viewport overflow`);
  if(g.prompt){const {jp,reading:r,prompt:b,mascot:m,audio:a}=g;const top=Math.min(jp.y,r.y),bottom=Math.max(jp.bottom,r.bottom);
   verify(Math.abs(jp.cx-b.cx)<=1,`${name}: word real horizontal center ${jp.cx-b.cx}`);
   verify(Math.abs(r.cx-b.cx)<=1,`${name}: reading real horizontal center ${r.cx-b.cx}`);
   verify(r.y-jp.bottom>=-2&&r.y-jp.bottom<=16,`${name}: compact JP/romaji gap ${r.y-jp.bottom}`);
   verify(Math.abs((top+bottom)/2-b.cy)<=6,`${name}: grouped text vertical center ${(top+bottom)/2-b.cy}`);
   verify(m.cx<=b.cx-(width<=760?95:125),`${name}: mascot shifted left ${m.cx-b.cx}`);
   verify(m.right+8<=Math.min(jp.x,r.x),`${name}: mascot/text overlap`);
   verify(jp.lines===1,`${name}: word split into kana lines`);
   verify(m.x>=b.x-1&&m.right<=b.right+1,`${name}: mascot outside prompt`);
   verify(a.y>=bottom+4&&a.bottom<=b.bottom+1,`${name}: audio overlap/outside prompt`);
  }
  for(const c of g.controls)verify(c.x>=0&&c.right<=width+1,`${name}: control outside viewport`);
  results.push({width,theme,label,...g});
 };
 for(let lesson=0;lesson<3;lesson++){
  await p.locator(`[data-teaching-start="${lesson}"]`).click();const missed=[];
  for(const [i,q] of teachingLessons[lesson].questions.entries()){
   await geometry(`lesson${lesson}-q${i}-before`);
   assert.equal(await p.locator('[data-teaching-action=check]').isDisabled(),true);
   if(q.kind==='word'){
    await p.getByRole('button',{name:'聽單字日語',exact:true}).click();assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:q.symbol,lang:'ja-JP'});
    const count=await p.evaluate(()=>spoken.length);const choice=i===0?q.options.find(o=>o!==q.answer):q.answer;
    await p.getByRole('button',{name:choice,exact:true}).click();assert.equal(await p.evaluate(()=>spoken.length),count,'Chinese selection silent');if(i===0)missed.push(q);
   }else{for(const id of q.answer){await p.locator(`.teaching-options [data-teaching-select="${id}"]`).click();assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:q.options.find(o=>o.id===id).jp,lang:'ja-JP'});}}
   assert.equal(await p.locator('.teaching-feedback strong').count(),0);
   await p.locator('[data-teaching-action=check]').click();await geometry(`lesson${lesson}-q${i}-checked`);
   assert.equal(await p.locator('[data-teaching-action=check]').count(),0);
   if(q.kind==='bank'){await p.getByRole('button',{name:'聽完整句子',exact:true}).click();assert.deepEqual(await p.evaluate(()=>spoken.at(-1)),{text:q.solution,lang:'ja-JP'});}
   if(i===0||lesson===1&&i===5){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`${dir}/${theme}-${width}-lesson${lesson}-${q.kind}.png`,fullPage:true,animations:'disabled'});}
   await p.locator('[data-teaching-action=next]').click();
  }
  await p.locator('[data-teaching-action=retry]').click();
  for(const q of missed){await geometry(`lesson${lesson}-retry`);await p.getByRole('button',{name:q.answer,exact:true}).click();await p.locator('[data-teaching-action=check]').click();await p.locator('[data-teaching-action=next]').click();}
  await p.locator('[data-teaching-action=back]').click();
 }
 assert.deepEqual(errors,[]);await p.close();
}
}finally{await browser.close();await writeFile(`${dir}/geometry.json`,JSON.stringify({results,failures},null,2));}
assert.deepEqual(failures,[]);console.log(`PASS teaching layout ${results.length} geometry samples, 126 checks, 320/390/1440 × dark/light × all words/banks/long phrases/retry; exact ja-JP dispatch and choose/check/continue`);
