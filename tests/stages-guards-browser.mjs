import {chromium} from '@playwright/test';import assert from 'node:assert/strict';
const browser=await chromium.launch({args:['--no-sandbox']});
// Isolated cloud boundary for deliberately held/rejected/late responses; real UI/core.
const mock=`export function createCloud(emit){
 window.stageOnly=change=>emit(change);
 window.changeIdentity=(uid='stage-fixture')=>emit({reset:true,user:uid?{uid,email:'cscscs62066206@gmail.com',displayName:'隔離帳號'}:null,status:uid?'saved':'local',ready:true,...(uid?{stages:{version:1,completed:0}}:{}),stagesReady:!!uid,stagesError:'',progress:{},vocabulary:{},vocabularyReady:true});
 return {init(){window.changeIdentity();},login(){},logout(){window.changeIdentity(null);},networkChanged(){},saveStage(quiz){window.stageCalls=(window.stageCalls||0)+1;return new Promise(resolve=>window.resolveStage=resolve);}};
}`;
try{
 const p=await browser.newPage({viewport:{width:390,height:900}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-stages-v1',JSON.stringify({version:1,completed:4}));});await p.route(/\/src\/cloud\.js(?:\?.*)?$/,r=>r.fulfill({contentType:'text/javascript',body:mock}));await p.goto(process.env.APP_URL||'http://127.0.0.1:5175');await p.locator('.mobile-nav-toggle').click();await p.locator('.sidebar [data-tab=stages]').click();
 // Loading/error snapshots may carry a previous confirmed count but cannot unlock.
 await p.evaluate(()=>stageOnly({stagesReady:false,stagesError:'隔離讀取拒絕'}));assert.equal(await p.locator('.stage-percent').textContent(),'—');await p.locator('[data-stage-open]').click();assert.equal(await p.locator('[data-stage-practice]:not(:disabled)').count(),0);assert.match(await p.locator('.stage-storage').textContent(),/讀取拒絕/);await p.locator('[data-action=stage-overview]').click();
 await p.evaluate(()=>changeIdentity('account-a'));await p.evaluate(()=>{window.changeIdentity('account-a');});assert.equal(await p.locator('.stage-percent').textContent(),'0%');await p.locator('[data-stage-open]').click();await p.locator('[data-stage-practice="0"]').click();
 await p.locator('[data-answer]').first().click();p.once('dialog',d=>d.dismiss());await p.locator('.sidebar [data-tab=kana]').click();assert.equal(await p.locator('.stage-quiz').count(),1);assert.equal(await p.locator('.answer-selected').count(),1);
 for(let i=0;i<10;i++){if(i)await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();}
 assert.equal(await p.evaluate(()=>stageCalls),1);assert.match(await p.locator('.stage-result').textContent(),/等待完成紀錄確認/);assert.equal(await p.locator('[data-stage-next]').count(),0);assert.equal(await p.evaluate(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented;}),true);
 for(const selector of ['.sidebar [data-tab=kana]','.account-button','[data-action=stage-return]']){await p.locator(selector).dispatchEvent('click');assert.equal(await p.locator('.stage-result').count(),1);}assert.equal(await p.evaluate(()=>stageCalls),1);
 await p.evaluate(()=>resolveStage({ok:false,message:'隔離拒絕：尚未確認。'}));await p.locator('[data-action=stage-save]').waitFor();assert.equal(await p.locator('[data-stage-next]').count(),0);await p.locator('[data-action=stage-save]').click();assert.equal(await p.evaluate(()=>stageCalls),2);
 // An actual Auth reset removes the old quiz. A late old-account success must not unlock new account.
 await p.evaluate(()=>changeIdentity('account-b'));await p.evaluate(()=>resolveStage({ok:true,stages:{version:1,completed:1},message:'late account-a success'}));await p.locator('.stage-percent').waitFor();assert.equal(await p.locator('.stage-percent').textContent(),'0%');assert.equal(await p.locator('.stage-result').count(),0);
 await p.locator('[data-stage-open]').click();assert.equal(await p.locator('[data-stage-practice]:not(:disabled)').count(),1);await p.evaluate(()=>changeIdentity(null));assert.equal(await p.locator('.stage-percent').textContent(),'40%');assert.deepEqual(errors,[]);
 // Same-account newer confirmed snapshot must win over an older save promise result.
 await p.evaluate(()=>changeIdentity('account-c'));await p.locator('[data-stage-open]').click();await p.locator('[data-stage-practice="0"]').click();
 for(let i=0;i<10;i++){await p.locator('[data-answer]').first().click();await p.locator('[data-action=check]').click();await p.locator('[data-action=next]').click();}
 await p.evaluate(()=>stageOnly({stages:{version:1,completed:2},stagesReady:true,stagesError:''}));
 await p.evaluate(()=>resolveStage({ok:true,stages:{version:1,completed:1},message:'older confirmed save'}));
 await p.locator('[data-action=stage-return]').click();
 assert.match(await p.locator('.stage-path-heading').textContent(),/2 \/ 10/,'older save cannot regress newer same-account confirmed progress');
 assert.equal(await p.locator('[data-stage-practice]:not(:disabled)').count(),3);
 console.log('PASS isolated UI cloud boundary: cancel/pending/retry/account isolation plus newer same-account snapshot preserved');
}finally{await browser.close();}
