import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {finishLesson} from './lesson-browser-helper.mjs';
const browser=await chromium.launch({args:['--no-sandbox']});const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const key='nihongo-last-page-v1:guest';
try{
 const page=await browser.newPage();await page.route('**/cloud-config.json',r=>r.abort());await page.goto(base);
 await page.evaluate(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 for(const route of [{version:1,tab:'advanced'},{version:1,tab:'kana',script:'katakana',group:'contracted',review:true},{version:1,tab:'stages',stagePage:'overview'},{version:1,tab:'stages',stagePage:'path'}]){
 await page.evaluate(({key,route})=>localStorage.setItem(key,JSON.stringify(route)),{key,route});await page.reload();await page.locator('#main').waitFor();
 if(route.tab==='advanced')assert.equal(await page.locator('.phrase-list').count(),1);
 if(route.review){assert.equal(await page.locator('[data-script=katakana][aria-pressed=true]').count(),1);assert.equal(await page.locator('[data-group=contracted][aria-pressed=true]').count(),1);}
 if(route.tab==='stages')assert.equal(await page.locator(`.stage-${route.stagePage}`).count(),1);
 }
 for(const value of ['{',JSON.stringify({version:999,tab:'shop'}),JSON.stringify({version:1,tab:'javascript:alert(1)'}),JSON.stringify({version:1,tab:'stages',stagePage:'guide',stageLesson:500})]){
 await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key,value});await page.reload();assert.equal(await page.locator('#hiragana-course,.stage-overview').count(),1);
 }
 await page.evaluate(key=>{localStorage.setItem(key,JSON.stringify({version:1,tab:'stages',stagePage:'guide',stageLesson:49}));localStorage.setItem('nihongo-guest-stage1-lessons-v2',JSON.stringify({version:2,completedLessons:49}));},key);await page.reload();await page.locator('[data-stage-practice="49"]').click();await finishLesson(page,49,true);assert.equal(await page.locator('.stage-result').count(),1);
 const progress=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('nihongo-last-page'))));await page.reload();assert.equal(await page.locator('[data-stage-practice="49"]').count(),1);assert.equal(await page.locator('.stage-result').count(),0);assert.deepEqual(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>!k.startsWith('nihongo-last-page')))),progress);
 await page.close();
 const denied=await browser.newPage(),errors=[];denied.on('pageerror',e=>errors.push(e.message));await denied.route('**/cloud-config.json',r=>r.abort());await denied.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');const get=Storage.prototype.getItem,set=Storage.prototype.setItem;Storage.prototype.getItem=function(k){if(k.startsWith('nihongo-last-page'))throw Error('blocked');return get.call(this,k);};Storage.prototype.setItem=function(k,v){if(k.startsWith('nihongo-last-page'))throw Error('quota');return set.call(this,k,v);};});await denied.goto(base);await denied.locator('[data-tab=shop]').click();assert.equal(await denied.locator('.shop-card').count(),1);await denied.reload();assert.equal(await denied.locator('#hiragana-course').count(),1);assert.deepEqual(errors,[]);await denied.close();
 console.log('Last-page edges: retained tools/review group, corrupt records, actual final stage result refresh preserve progress, denied storage passed.');
}finally{await browser.close();}
