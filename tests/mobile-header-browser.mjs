import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.HEADER_EVIDENCE||'/root/nihongo-tools/mobile-header-evidence';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const geometry=[];
try {
 for(const width of [320,390,760,761,768,1024,1100,1440]){
 const page=await browser.newPage({viewport:{width,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await page.goto(base);await page.locator('.course-kana').first().waitFor();
 const visibleTabs=()=>page.locator('.sidebar .nav-item:visible').evaluateAll(es=>es.map(e=>e.dataset.tab));
 const measure=()=>page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};return {width:innerWidth,brand:rect('.brand'),account:rect('.account-button'),toggle:rect('.mobile-nav-toggle'),tabs:[...document.querySelectorAll('#learning-navigation>.nav-item')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})};});
 const g=await measure();geometry.push(g);
 assert.equal(await page.locator('.sidebar [data-tab=advanced]').count(),0,'travel navigation absent at every width');
 if(width<=760){
  assert.ok(Math.abs(g.brand.y+g.brand.height/2-g.account.y-g.account.height/2)<=2,'mobile brand/account share top row');
  assert.ok(g.brand.x+g.brand.width<=g.account.x,'brand and account do not overlap');
  assert.deepEqual(await visibleTabs(),['basic','kana','exam'],'collapsed exposes exactly three primary tabs');
  for(const tab of g.tabs){assert.ok(tab.height>=44);assert.ok(tab.x+tab.width<=g.toggle.x,'tabs never overlap hamburger');assert.ok(Math.abs(tab.y-g.toggle.y)<=2);}
  assert.ok(await page.locator('.status-message').isVisible(),'guest safety notice retained');
  await page.screenshot({path:`${dir}/guest-collapsed-${width}.png`,animations:'disabled'});
  const toggle=page.getByRole('button',{name:'展開導覽'});assert.equal(await toggle.getAttribute('aria-expanded'),'false');
  await toggle.focus();await page.keyboard.press('Enter');assert.equal(await page.locator('.mobile-nav-toggle').getAttribute('aria-expanded'),'true');
  for(const id of (await page.locator('.mobile-nav-toggle').getAttribute('aria-controls')).split(' '))assert.equal(await page.locator(`#${id}`).count(),1);
  assert.deepEqual(await visibleTabs(),['basic','kana','exam','stages','teaching','shop','more','profile']);
  await page.locator('.sidebar [data-tab=kana]').click();assert.equal(await page.locator('.mobile-nav-toggle').getAttribute('aria-expanded'),'true','state persists through rerender');
  await page.locator('.sidebar [data-tab=profile]').click();await page.getByRole('heading',{name:'我的學習小檔案'}).waitFor();
  for(const tab of ['settings','help']){
   await page.locator('.sidebar [data-tab=more]').click();assert.deepEqual(await page.locator('.more-popover button').allTextContents(),['設置','幫助','匯出學習進度 JSON ↗','Google 登入']);
   await page.locator(`.more-popover [data-tab=${tab}]`).click();await page.getByRole('heading',{name:tab==='settings'?'設置':'幫助',exact:true}).waitFor();
  }
  await page.locator('.sidebar [data-tab=more]').click();await page.screenshot({path:`${dir}/guest-expanded-${width}.png`,animations:'disabled'});
  const download=page.waitForEvent('download');await page.locator('.more-popover [data-action=export]').click();assert.match((await download).suggestedFilename(),/^nihongo-progress-.*\.json$/);
  await page.keyboard.press('Escape');assert.equal(await page.locator('.mobile-nav-toggle').getAttribute('aria-expanded'),'false');assert.equal(await page.locator('.mobile-nav-toggle').evaluate(el=>document.activeElement===el),true);assert.equal(await page.locator('.more-popover').count(),0);
  await page.locator('.sidebar [data-tab=basic]').click();await page.locator('[data-action=course-practice]').click();await page.locator('[data-answer]').first().click();
  const before=await page.locator('main').innerHTML();await page.locator('.mobile-nav-toggle').click();assert.equal(await page.locator('main').innerHTML(),before,'menu toggle preserves selected unanswered quiz');
  const messages=[];const handler=async d=>{messages.push(d.message());await d.dismiss();};page.on('dialog',handler);await page.locator('.sidebar [data-tab=shop]').click();page.off('dialog',handler);
  assert.deepEqual(messages,['離開會結束本次練習；已作答紀錄會保留。']);assert.equal(await page.locator('main').innerHTML(),before,'cancelled navigation preserves selection');
  await page.locator('[data-action=check]').click();assert.ok(await page.locator('[data-action=next]').isVisible());await page.locator('[data-action=next]').click();assert.match(await page.locator('.quiz-top').textContent(),/第 2/);
 }else{
  assert.equal(await page.locator('.mobile-nav-toggle').isVisible(),false);
  assert.deepEqual(await visibleTabs(),['basic','kana','exam','stages','teaching','shop','more','profile']);
  assert.ok(await page.locator('.topbar .account-button').isVisible());assert.ok(await page.locator('.topbar .cloud-state').isVisible());assert.ok(await page.locator('.status-message').isVisible());
  await page.screenshot({path:`${dir}/desktop-${width}.png`,animations:'disabled'});
 }
 const ids=await page.locator('[id]').evaluateAll(es=>es.map(e=>e.id));assert.equal(ids.length,new Set(ids).size);
 assert.equal(await page.locator('.cloud-state').count(),1);
 assert.ok(await page.locator(`${width<=760?'.brand-row':'.topbar'} .account-area > .cloud-state`).isVisible(),'single guest badge stays next to account');
 assert.equal(await page.locator('.status-message .cloud-state').count(),0);
 assert.equal(await page.locator('.account-area').count(),1);assert.equal(await page.locator('.account-button').count(),1);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.deepEqual(errors,[]);await page.close();
 }
 await writeFile(`${dir}/geometry.json`,JSON.stringify(geometry,null,2));
 console.log('PASS mobile header geometry/disclosure/More/settings/help/export/profile/quiz guard at 320/390/760; desktop/tablet 761/768/1024/1100/1440');
} finally {await browser.close();}
