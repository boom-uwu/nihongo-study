import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
import {finishLesson,openPrimer,answerLessonQuestion} from './lesson-browser-helper.mjs';
const browser=await chromium.launch({args:['--no-sandbox']});
// Isolated cloud boundary for deliberately held/rejected/late responses; real UI/core.
const mock=`export function createCloud(emit){
 window.stageOnly=change=>emit(change);
 window.changeIdentity=(uid='stage-fixture')=>emit({reset:true,user:uid?{uid,email:'cscscs62066206@gmail.com',displayName:'隔離帳號'}:null,status:uid?'saved':'local',ready:true,authResolved:true,...(uid?{stages:{version:2,legacyCompletedUnits:0,completedLessons:0}}:{}),stagesReady:!!uid,stagesError:'',progress:{},vocabulary:{},vocabularyReady:true});
 return {init(){window.changeIdentity();},login(){},logout(){window.changeIdentity(null);},networkChanged(){},saveStage(quiz){window.stageCalls=(window.stageCalls||0)+1;return new Promise(resolve=>window.resolveStage=resolve);}};
}`;
try{
 const p=await browser.newPage({viewport:{width:390,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stages-v1',JSON.stringify({version:1,completed:4}));});await p.route(/\/src\/cloud\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:mock}));await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await p.locator('.mobile-nav-toggle').click();await p.locator('.sidebar [data-tab=stages]').click();
 // Loading/error snapshots may carry a previous confirmed count but cannot unlock.
 await p.evaluate(()=>stageOnly({stagesReady:false,stagesError:'隔離讀取拒絕'}));assert.equal(await p.locator('.stage-percent').textContent(),'—');await p.locator('[data-stage-open]').click();assert.equal(await p.locator('.lesson-node:not(:disabled)').count(),0);assert.match(await p.locator('.stage-storage').textContent(),/讀取拒絕/);await p.locator('[data-action=stage-overview]').click();
 await p.evaluate(()=>changeIdentity('account-a'));await p.evaluate(()=>{window.changeIdentity('account-a');});await p.locator('.sidebar [data-tab=stages]').click();assert.equal(await p.locator('.stage-percent').textContent(),'0%');await p.locator('[data-stage-open]').click();await openPrimer(p,0);
 await p.locator('[data-answer]').first().click();p.once('dialog',d=>d.dismiss());await p.locator('.sidebar [data-tab=kana]').click();assert.equal(await p.locator('.stage-quiz').count(),1);assert.equal(await p.locator('.answer-selected').count(),1);
 await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();for(let i=1;i<10;i++){await answerLessonQuestion(p,0,i);await p.locator('[data-action=next]').click();}
 assert.equal(await p.evaluate(()=>stageCalls),1);assert.match(await p.locator('.stage-result').textContent(),/等待完成紀錄確認/);assert.equal(await p.locator('[data-stage-next]').count(),0);assert.equal(await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented;}),true);
 for(const selector of ['.sidebar [data-tab=kana]','.account-button','[data-action=stage-return]']){await p.locator(selector).dispatchEvent('click');assert.equal(await p.locator('.stage-result').count(),1);}assert.equal(await p.evaluate(()=>stageCalls),1);
 await p.evaluate(()=>resolveStage({ok:false,message:'隔離拒絕：尚未確認。'}));await p.locator('[data-action=stage-save]').waitFor();assert.equal(await p.locator('[data-stage-next]').count(),0);await p.locator('[data-action=stage-save]').click();assert.equal(await p.evaluate(()=>stageCalls),2);
 // An actual Auth reset removes the old quiz. A late old-account success must not unlock new account.
 await p.evaluate(()=>changeIdentity('account-b'));await p.evaluate(()=>resolveStage({ok:true,stages:{version:2,legacyCompletedUnits:0,completedLessons:1},message:'late account-a success'}));await p.locator('.sidebar [data-tab=stages]').click();await p.locator('.stage-percent').waitFor();assert.equal(await p.locator('.stage-percent').textContent(),'0%');assert.equal(await p.locator('.stage-result').count(),0);
 await p.locator('[data-stage-open]').click();assert.equal(await p.locator('.lesson-node:not(:disabled)').count(),1);await p.evaluate(()=>changeIdentity(null));await p.locator('.sidebar [data-tab=stages]').click();assert.equal(await p.locator('.stage-percent').textContent(),'40%');assert.deepEqual(errors,[]);
 // Same-account newer confirmed snapshot must win over an older save promise result.
 await p.evaluate(()=>changeIdentity('account-c'));await p.locator('.sidebar [data-tab=stages]').click();await p.locator('[data-stage-open]').click();await openPrimer(p,0);
 await finishLesson(p,0);
 await p.evaluate(()=>stageOnly({stages:{version:2,legacyCompletedUnits:0,completedLessons:2},stagesReady:true,stagesError:''}));
 await p.evaluate(()=>resolveStage({ok:true,stages:{version:2,legacyCompletedUnits:0,completedLessons:1},message:'older confirmed save'}));
 await p.locator('[data-action=stage-return]').click();
 assert.match(await p.locator('.stage-path-heading').textContent(),/2 \/ 50/,'older save cannot regress newer same-account confirmed progress');
 assert.equal(await p.locator('.lesson-node:not(:disabled)').count(),3);
 // An equal-count older completion must not erase a newer legacy mapping either.
 await p.locator('[data-stage-guide="0"]').click();await p.locator('[data-stage-practice="0"]').click();await finishLesson(p,0);
 await p.evaluate(()=>stageOnly({stages:{version:2,completedLessons:15,legacyCompletedUnits:3},stagesReady:true,stagesError:''}));
 await p.evaluate(()=>resolveStage({ok:true,stages:{version:2,completedLessons:15,legacyCompletedUnits:2},message:'equal-count older legacy mapping'}));
 await p.locator('[data-action=stage-return]').click();assert.match(await p.locator('.lesson-note').first().textContent(),/舊版已通過 3 個單元/);
 console.log('PASS isolated UI cloud boundary: cancel/pending/retry/account isolation plus newer same-account snapshot preserved');
}finally{await browser.close();}
