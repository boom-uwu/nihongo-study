import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {stageLessons} from '../src/stages.js';
import {expandNavigation} from './navigation-helper.mjs';
import {answerLessonQuestion,runtimeLessonQuiz} from './lesson-browser-helper.mjs';
const evidence=process.env.UI_EVIDENCE||'/root/nihongo-tools/cumulative-evidence/ui';await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({args:['--no-sandbox']});
const snapshot=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).sort())));
async function contained(p,label){const r=await p.locator('.quiz-panel').evaluate(panel=>({overflow:document.documentElement.scrollWidth>innerWidth,bad:[...panel.querySelectorAll('button,.quiz-symbol,.stage-reading,.stage-bank-slots,.stage-token-bank')].filter(e=>{const b=e.getBoundingClientRect(),p=panel.getBoundingClientRect();return b.left<p.left-1||b.right>p.right+1||e.scrollWidth>e.clientWidth+1;}).map(e=>e.outerHTML)}));assert.deepEqual(r,{overflow:false,bad:[]},label);}
try{for(const width of [320,390,1440])for(const lesson of [1,7,31,49]){
 const p=await browser.newPage({viewport:{width,height:1000},hasTouch:true}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await p.addInitScript(id=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:id}));window.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};Object.defineProperty(window,'speechSynthesis',{value:{getVoices:()=>[{lang:'ja-JP'}],cancel(){},speak(){}}});},lesson);
 await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await expandNavigation(p);await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await p.locator(`[data-stage-guide="${lesson}"]`).click();
 await expect(p.locator('.stage-primer [data-new-word-tooltip]').first()).toHaveAttribute('data-new-word-tooltip',/^新字：/);
 await p.locator(`[data-stage-practice="${lesson}"]`).click();const quiz=await runtimeLessonQuiz(p,lesson),before=await snapshot(p);
 const banks=quiz.questions.slice(4),norm=s=>s.replace(/[\s\p{P}]/gu,'');assert.equal(new Set(banks.map(q=>norm(q.solution.jp))).size,6);
 const retrieved=banks.filter(q=>q.answerTokens.some(id=>{const token=q.bank.find(t=>t.id===id);return !token.grammar&&stageLessons.find(l=>l.words.some(w=>w.jp===token.jp))?.unitIndex<stageLessons[lesson].unitIndex;}));if(stageLessons[lesson].unitIndex>0)assert.ok(retrieved.length>=2,'actual required tokens retrieve prior UNIT');
 for(let i=0;i<10;i++){
  assert.equal(await p.locator('[data-stage-teach],.stage-teaching').count(),0);
  const ids=await p.locator('.stage-quiz [data-word-id]').evaluateAll(es=>[...new Set(es.map(e=>e.dataset.wordId))]);assert.deepEqual(ids,i<2?[stageLessons[lesson].words[i].id]:[]);
  for(const span of await p.locator('.stage-quiz [data-word-id]').all()){await expect(span).toHaveAttribute('data-new-word-tooltip','新字');await expect(span).toHaveAttribute('aria-label','新字');}
  if(quiz.questions[i].type==='bank'){
   const t=p.locator('[data-bank-pick]').first(),id=await t.getAttribute('data-bank-pick');await t.tap();assert.equal(await p.locator('.stage-bank-slots [data-word-id]').count(),0);await p.locator(`[data-bank-remove="${id}"]`).tap();assert.equal(await p.locator('[data-bank-remove]').count(),0);assert.equal(await snapshot(p),before);
   assert.equal(await p.locator('.stage-bank .stage-reading').count(),0);await contained(p,`${width}/${lesson}/${i} empty`);
  }
  await answerLessonQuestion(p,lesson,i,{verify:true});await expect(p.locator('.quiz-feedback strong')).toHaveClass('correct-text');assert.ok((await p.locator('.quiz-feedback strong').textContent()).includes(quiz.questions[i].solution.jp),'compiled UI displays actual canonical answer');assert.equal(await snapshot(p),before,'no seed, encounter ledger, progress or unrelated writes on select/check');
  assert.deepEqual(await p.locator('.stage-quiz [data-word-id]').evaluateAll(es=>[...new Set(es.map(e=>e.dataset.wordId))]),ids);
  if(i<2)assert.ok(await p.locator('.quiz-feedback [data-word-id]').count());
  await contained(p,`${width}/${lesson}/${i} checked`);
  if(i===8){await p.screenshot({path:`${evidence}/mixed-${lesson}-${width}.png`,animations:'disabled'});console.log('MIXED',width,lesson,quiz.variantKey,quiz.questions[i].solution.jp);}
  await p.locator('[data-action=next]').click();
 }
 await expect(p.locator('.result-score strong')).toHaveText('10 / 10');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('nihongo-guest-stage1-lessons-v2')).completedLessons),lesson+1);assert.deepEqual(errors,[]);await p.close();
}console.log('PASS cumulative compiled-compatible UI: 12 runs / 120 real checks, 320/390/1440, first-question/all-surface markers, study unaffected, bank moves, mixed phrase containment and no pre-completion storage writes.');}finally{await browser.close();}
