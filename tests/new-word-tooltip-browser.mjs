import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {expandNavigation} from './navigation-helper.mjs';
import {answerLessonQuestion} from './lesson-browser-helper.mjs';
const evidence=process.env.UI_EVIDENCE||'/root/nihongo-tools/quiz-new-word-evidence';await mkdir(evidence,{recursive:true});
// Measure actual text nodes: lexical span boxes include a 22px sparkle gutter.
async function assertQuizContained(page, label) {
 const result=await page.locator('.quiz-panel').evaluate(panel=>{
  const p=panel.getBoundingClientRect(),nodes=[...panel.querySelectorAll('button,.quiz-symbol,.stage-reading,.stage-bank-slots,.stage-token-bank')];
  return {overflow:document.documentElement.scrollWidth>innerWidth,bad:nodes.filter(e=>{const b=e.getBoundingClientRect();return b.left<p.left||b.right>p.right||e.scrollWidth>e.clientWidth+1;}).map(e=>e.outerHTML)};
 });
 assert.deepEqual(result,{overflow:false,bad:[]},`${label}: controls/text contained`);
}
async function assertQuestionCenter(page, label) {
 const geometry=await page.locator('.stage-question-prompt').evaluate(row=>{
  const symbol=row.querySelector('.quiz-symbol'),panel=row.closest('.stage-speech-bubble'),audio=row.querySelector('button');
  const walker=document.createTreeWalker(symbol,NodeFilter.SHOW_TEXT),rects=[];
  while(walker.nextNode()){if(!walker.currentNode.textContent.trim())continue;const range=document.createRange();range.selectNodeContents(walker.currentNode);rects.push(...Array.from(range.getClientRects(),r=>({x:r.x,right:r.right,y:r.y,bottom:r.bottom})));}
  const left=Math.min(...rects.map(r=>r.x)),right=Math.max(...rects.map(r=>r.right)),box=panel.getBoundingClientRect(),style=getComputedStyle(panel),a=audio.getBoundingClientRect(),s=symbol.getBoundingClientRect();
  const contentLeft=box.x+parseFloat(style.borderLeftWidth)+parseFloat(style.paddingLeft),contentRight=box.right-parseFloat(style.borderRightWidth)-parseFloat(style.paddingRight);
  return {left,right,center:(left+right)/2,panelCenter:(contentLeft+contentRight)/2,contentLeft,contentRight,a:{x:a.x,right:a.right,width:a.width,height:a.height,centerY:(a.top+a.bottom)/2},symbolCenterY:(s.top+s.bottom)/2,rects,overflow:document.documentElement.scrollWidth>innerWidth};
 });
 assert.ok(Math.abs(geometry.center-geometry.panelCenter)<=1,`${label}: glyph center ${JSON.stringify(geometry)}`);
 assert.ok(geometry.a.width>=44&&geometry.a.height>=44,`${label}: 44px target`);
 assert.ok(geometry.a.right+24<=geometry.left,`${label}: speaker left + gap`);
 assert.ok(geometry.a.x>=geometry.contentLeft&&geometry.right<=geometry.contentRight,`${label}: content bounds`);
 assert.ok(Math.abs(geometry.a.centerY-geometry.symbolCenterY)<=2,`${label}: vertical alignment`);
 assert.equal(geometry.overflow,false,`${label}: no page overflow`);
 await assertQuizContained(page,label);
 console.log('GLYPH',label,JSON.stringify(geometry));
}
const browser=await chromium.launch({args:['--no-sandbox']});
try{for(const width of [1440,390,320]){
 const p=await browser.newPage({viewport:{width,height:1000},hasTouch:true});const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest UI'}));
 await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:5}));window.spoken=[];window.speechLanguages=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(u){window.spoken.push(u.text);window.speechLanguages.push(u.lang);}}});});
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await expandNavigation(p);await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await p.locator('[data-stage-guide="5"]').click();
 const word=p.locator('.stage-word [data-word-id="s1-word-011"]').first(),tip=p.locator('[role=tooltip]');
 const hover=async()=>{await p.mouse.move(width-1,500);await word.hover();};
 await word.scrollIntoViewIfNeeded();await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await hover();await expect(tip).toHaveText('新字：大的');
 const bounds=async()=>{const b=await tip.boundingBox();assert.ok(b&&b.x>=8&&b.y>=8&&b.x+b.width<=width-8&&b.y+b.height<=1000-8,JSON.stringify(b));assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);};await bounds();
 assert.equal(await word.getAttribute('title'),null);assert.equal(await p.locator('.stage-new-legend [title]').count(),0);assert.equal(await word.getAttribute('aria-describedby'),await tip.getAttribute('id'));
 assert.equal(await tip.evaluate(e=>getComputedStyle(e).borderRadius),'14px');assert.equal(await tip.evaluate(e=>getComputedStyle(e).padding),'8px 12px');
 await p.screenshot({path:`${evidence}/ookii-${width}.png`,animations:'disabled'});
 await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 // Reach the lexical span using actual Tab navigation, not a synthetic focus event.
 await p.mouse.move(0,0);await p.locator('[data-stage-guide="5"]').focus();let reached=false;for(let i=0;i<30;i++){await p.keyboard.press('Tab');if(await word.evaluate(e=>e===document.activeElement)){reached=true;break;}}assert.ok(reached);await expect(tip).toHaveText('新字：大的');
 await p.keyboard.press('Tab');assert.equal(await word.evaluate(e=>e===document.activeElement),false);await expect(tip).toHaveCount(1);await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 await word.tap();await expect(tip).toHaveText('新字：大的');await p.locator('.stage-guide h2').tap();await expect(tip).toHaveCount(0);
 await hover();await p.evaluate(()=>window.dispatchEvent(new Event('resize')));await expect(tip).toHaveCount(0);
 await hover();await p.evaluate(()=>window.dispatchEvent(new Event('scroll')));await expect(tip).toBeVisible();await bounds();await p.keyboard.press('Escape');
 // Move the real lexical anchor to each viewport edge to exercise portal clamping.
 for(const [left,top] of [[0,0],[width-45,970]]){await word.evaluate((e,{left,top})=>{e.style.cssText=`position:fixed;left:${left}px;top:${top}px;z-index:9000;font-size:16px`;},{left,top});await hover();await expect(tip).toBeVisible();await bounds();await p.keyboard.press('Escape');}await word.evaluate(e=>e.removeAttribute('style'));
 await p.evaluate(()=>document.documentElement.dataset.theme='light');await hover();await expect(tip).toBeVisible();assert.equal(await word.evaluate(e=>getComputedStyle(e).color),'rgb(118, 54, 165)');assert.notEqual(await tip.evaluate(e=>getComputedStyle(e).color),await tip.evaluate(e=>getComputedStyle(e).backgroundColor));await p.screenshot({path:`${evidence}/ookii-light-${width}.png`,animations:'disabled'});
 await p.locator('[data-stage-practice="5"]').click();await expect(tip).toHaveCount(0);
 const noLeak=async()=>{const spans=p.locator('.stage-quiz [data-word-id]');assert.ok(await spans.count());for(const span of await spans.all()){await expect(span).toHaveAttribute('data-new-word-tooltip','新字');await expect(span).toHaveAttribute('aria-label','新字');assert.equal(await span.getAttribute('title'),null);const attrs=await span.evaluate(e=>[...e.attributes].map(a=>[a.name,a.value]));for(const [name,value] of attrs)if(name==='title'||name.startsWith('aria-')||name==='data-new-word-tooltip')assert.doesNotMatch(value,/大的|小的/);}};
 const questionWord=p.locator('.quiz-symbol [data-word-id="s1-word-011"]');
 await noLeak();await questionWord.hover();await expect(tip).toHaveText('新字');await p.keyboard.press('Escape');
 await p.locator('[data-action=quit]').focus();let questionFocused=false;for(let i=0;i<12;i++){await p.keyboard.press('Tab');if(await questionWord.evaluate(e=>e===document.activeElement)){questionFocused=true;break;}}assert.ok(questionFocused);await expect(tip).toHaveText('新字');await p.keyboard.press('Escape');
 await questionWord.tap();await expect(tip).toHaveText('新字');await p.screenshot({path:`${evidence}/quiz-ookii-${width}.png`,animations:'disabled'});await p.keyboard.press('Escape');
 const speaker=p.getByRole('button',{name:'聽題目日語',exact:true});await expect(speaker).toHaveCount(1);assert.equal(await speaker.textContent(),'');await expect(speaker.locator('svg')).toHaveAttribute('aria-hidden','true');
 await assertQuestionCenter(p,`adjective-${width}`);const audioBounds=await speaker.boundingBox(),wordBounds=await questionWord.boundingBox();assert.ok(audioBounds.width>=44&&audioBounds.height>=44);assert.ok(audioBounds.x+audioBounds.width<=wordBounds.x);assert.ok(Math.abs(audioBounds.y+audioBounds.height/2-wordBounds.y-wordBounds.height/2)<=2);
 assert.ok((await p.evaluate(()=>spoken)).every(t=>t==='おおきい'),'automatic entry and explicit prompt interactions read only the visible word');await p.evaluate(()=>{spoken=[];speechLanguages=[];});await speaker.click();assert.deepEqual(await p.evaluate(()=>spoken),['おおきい']);assert.deepEqual(await p.evaluate(()=>speechLanguages),['ja-JP']);await p.locator('[data-action=quit]').focus();await p.keyboard.press('Tab');await expect(speaker).toBeFocused();await p.keyboard.press('Enter');assert.deepEqual(await p.evaluate(()=>spoken),['おおきい','おおきい']);await p.evaluate(()=>{spoken=[];});
 for(let i=0;i<2;i++){await answerLessonQuestion(p,5,i);await p.locator('[data-action=next]').click();}
 await expect(p.locator('.stage-question-prompt,.stage-question-audio')).toHaveCount(0);await assertQuizContained(p,`no-speech-${width}`);await p.evaluate(()=>{spoken=[];});
 const choices=p.locator('.quiz-options button');assert.equal(await choices.locator('[data-new-word-tooltip]').count(),0);assert.equal(await choices.locator('[tabindex]').count(),0);assert.equal(await choices.locator('[title]').count(),0);
 await choices.first().focus();await p.keyboard.press('Tab');await expect(tip).toHaveCount(0);
 const choice=choices.filter({hasText:'おおきい'});await choice.tap();assert.equal(await choice.getAttribute('aria-pressed'),'true');await expect(p.locator('[data-action=check]')).toBeEnabled();assert.equal(await p.locator('.quiz-feedback strong').count(),0);await expect(tip).toHaveCount(0);assert.deepEqual(await p.evaluate(()=>spoken),['おおきい']);
 await p.locator('[data-action=check]').tap();await expect(tip).toHaveCount(0);assert.equal(await p.locator('.quiz-feedback [data-word-id]').count(),0);await p.locator('[data-action=next]').tap();await expect(tip).toHaveCount(0);
 await answerLessonQuestion(p,5,3);await p.locator('[data-action=next]').click();const teaching=p.locator('.stage-teaching [data-new-word-tooltip]').first();await expect(teaching).toHaveAttribute('data-new-word-tooltip',/^新字：/);await teaching.hover();await expect(tip).toHaveText(/^新字：/);await p.keyboard.press('Escape');await p.locator('[data-stage-teach]').click();assert.equal(await p.locator('.stage-quiz [data-word-id]').count(),0);
 await expect(p.locator('.stage-question-prompt,.stage-question-audio')).toHaveCount(0);await assertQuizContained(p,`bank-${width}`);
 const bankWord=p.locator('.stage-token-bank button:not(:disabled)').first(),bankId=await bankWord.getAttribute('data-bank-pick'),speechBefore=await p.evaluate(()=>spoken.length);await bankWord.hover();await expect(tip).toHaveCount(0);await bankWord.focus();await expect(tip).toHaveCount(0);await bankWord.tap();assert.equal(await p.locator('[data-bank-remove]').count(),1);await expect(tip).toHaveCount(0);assert.equal(await p.locator('.stage-quiz [data-word-id]').count(),0);await p.screenshot({path:`${evidence}/quiz-bank-${width}.png`,animations:'disabled'});const filled=p.locator('[data-bank-remove]').first();await filled.focus();await expect(tip).toHaveCount(0);assert.equal(await p.locator('.stage-bank-slots [tabindex]').count(),0);assert.equal(await p.locator('.stage-token-bank [tabindex]').count(),0);assert.equal(await p.evaluate(()=>spoken.length),speechBefore+1);assert.equal(await p.locator('.quiz-feedback strong').count(),0);
 await p.locator(`[data-bank-remove="${bankId}"]`).tap();assert.equal(await p.locator('[data-bank-remove]').count(),0);await expect(tip).toHaveCount(0);assert.equal(await p.locator('.stage-quiz [data-word-id]').count(),0);await p.keyboard.press('Escape');await expect(tip).toHaveCount(0);
 assert.deepEqual(errors,[]);await p.close();
 const long=await browser.newPage({viewport:{width,height:1000},hasTouch:true});
 await long.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest UI'}));
 await long.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:10}));window.spoken=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},addEventListener(){},removeEventListener(){},speak(u){spoken.push({text:u.text,lang:u.lang});}}});});
 await long.goto(process.env.APP_URL||'http://127.0.0.1:5175');await expandNavigation(long);await long.locator('.sidebar [data-tab=stages]').click();await long.locator('[data-stage-open]').click();await long.locator('[data-stage-guide="10"]').click();await long.locator('[data-stage-practice="10"]').click();
 const longSpeaker=long.getByRole('button',{name:'聽題目日語',exact:true}),longWord=long.locator('.quiz-symbol');await expect(longWord).toHaveText('おはようございます');
 for(const theme of ['dark','light']){await long.evaluate(t=>document.documentElement.dataset.theme=t,theme);await assertQuestionCenter(long,`greeting-${theme}-${width}`);const b=await longSpeaker.boundingBox(),w=await longWord.boundingBox(),reading=await long.locator('.stage-reading').boundingBox();assert.ok(b.width>=44&&b.height>=44&&b.x+b.width<=w.x);assert.ok(w.x+w.width<=width&&reading.y+reading.height<=w.y);assert.equal(await long.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await long.screenshot({path:`${evidence}/quiz-long-${theme}-${width}.png`,animations:'disabled'});}
 assert.deepEqual(await long.evaluate(()=>spoken),[{text:'おはようございます',lang:'ja-JP'}],'first entry reads visible Japanese once');await long.evaluate(()=>{spoken=[];});await longSpeaker.click();assert.deepEqual(await long.evaluate(()=>spoken),[{text:'おはようございます',lang:'ja-JP'}]);
 await long.evaluate(()=>{spoken=[];speechSynthesis.getVoices=()=>[{lang:'en-US'}];});await longSpeaker.click();assert.deepEqual(await long.evaluate(()=>spoken),[]);await expect(long.locator('[role=status]').filter({hasText:'裝置尚無日語語音'})).toBeVisible();await long.close();
 console.log(`PASS tooltip+audio ${width}: generic first-question hover/Tab/touch/attributes, study meanings, plain later choice+bank, icon geometry/click/keyboard/ja-JP, long prompt and missing voice`);
}}finally{await browser.close();}
