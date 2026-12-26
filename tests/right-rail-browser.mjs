import {expandNavigation} from './navigation-helper.mjs';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.APP_URL||'http://127.0.0.1:5175/';
const dir=process.env.RAIL_EVIDENCE||'/root/nihongo-tools/right-rail-evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 await page.addInitScript(()=>{localStorage.setItem('nihongo-onboarding-dismissed-v1','1');localStorage.setItem('nihongo-guest-avatar-v1',JSON.stringify({version:1,kind:'preset',value:'rabbit'}));});
 await page.goto(base);await page.locator('.right-rail').waitFor({timeout:4000});
 assert.equal(await page.locator('.sidebar [data-tab=daily]').count(),0);
 assert.equal(await page.locator('.sidebar-profile [data-tab=profile]').count(),1);
 assert.equal(await page.locator('.rail-profile [data-avatar-kind=rabbit]').count(),1);
 assert.equal(await page.locator('.rail-streak strong').textContent(),'—');assert.equal(await page.locator('.rail-gems strong').textContent(),'—');
 assert.match((await page.locator('.rail-totals').innerText()).replace(/\s/g,''),/^——$/,'totals show only numbers, no visible labels/units');
 assert.match(await page.locator('.rail-gems').getAttribute('aria-label'),/雲端尚未確認/,'guest accessible description must not claim cloud confirmation');
 assert.equal(await page.locator('.rail-totals > div > svg[aria-hidden="true"]').count(),2,'original inline flame and gem SVGs');
 for(const [selector,label] of [['.rail-streak','連續學習'],['.rail-gems','寶石']]){
  assert.match(await page.locator(selector).getAttribute('aria-label'),new RegExp(label));
  const geometry=await page.locator(selector).evaluate(el=>{const a=el.querySelector('svg').getBoundingClientRect(),b=el.querySelector('strong').getBoundingClientRect();return {right:a.right,left:b.left,dy:Math.abs(a.y+a.height/2-b.y-b.height/2),color:getComputedStyle(el.querySelector('strong')).color};});
  assert.ok(geometry.right<=geometry.left&&geometry.dy<=2,'icon immediately left of vertically centered number');
  assert.equal(geometry.color,selector==='.rail-streak'?'rgb(255, 184, 76)':'rgb(113, 216, 255)');
 }
 assert.equal(await page.locator('.daily-progress-label').textContent(),'0 / 10');assert.ok(await page.locator('.right-rail [data-action=daily]').isDisabled());
 assert.equal(await page.locator('main .daily-board').count(),0);
 await page.setViewportSize({width:1440,height:1000});await expandNavigation(page);await page.locator('.sidebar [data-tab=more]').click();
 const menuGeometry=await page.evaluate(()=>{const a=document.querySelector('.sidebar [data-tab=more]').getBoundingClientRect(),b=document.querySelector('.more-popover [data-tab=settings]').getBoundingClientRect();return {more:a.y+a.height/2,settings:b.y+b.height/2,left:b.x,right:a.right};});
 assert.ok(Math.abs(menuGeometry.more-menuGeometry.settings)<=1,'Settings first-row center aligns with More');assert.ok(menuGeometry.left>menuGeometry.right);
 assert.deepEqual(await page.locator('.more-popover button').allTextContents(),['設置','幫助','匯出學習進度 JSON ↗','Google 登入']);
 await page.screenshot({path:`${dir}/more-aligned-desktop.png`,animations:'disabled'});
 await page.keyboard.press('Escape');assert.equal(await page.locator('.more-popover').count(),0);
 await expandNavigation(page);await page.locator('.sidebar [data-tab=more]').click();await page.locator('h1').first().click();assert.equal(await page.locator('.more-popover').count(),0);
 const geometry=[];
 for(const width of [320,390,768,1024,1280,1440]){
  await page.setViewportSize({width,height:900});
  await expandNavigation(page);
  for(const tab of ['basic','kana','exam','shop']){
   await page.locator(`.sidebar [data-tab=${tab}]`).click();
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${tab} fits ${width}`);
   const ids=await page.locator('[id]').evaluateAll(es=>es.map(e=>e.id));assert.equal(ids.length,new Set(ids).size,'IDs stay unique');
  }
  await page.locator('.sidebar [data-tab=basic]').click();await page.evaluate(()=>scrollTo(0,0));
  const g=await page.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height}};return {width:innerWidth,main:rect('main'),rail:rect('.right-rail'),layout:rect('.learning-layout')};});geometry.push(g);
  if(width>=1100){assert.ok(g.rail.x>=g.main.x+g.main.width);assert.ok(g.rail.width>=280&&g.rail.width<=320);}
  else assert.ok(g.rail.y+g.rail.height<=g.main.y+1,'compact rail precedes main');
  if(width<=390){assert.ok(g.rail.height<=320,'phone rail stays compact');assert.equal(await page.locator('#stats').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length),2);}
  await page.screenshot({path:`${dir}/learning-${width}.png`,animations:'disabled',fullPage:true});
  if(width<=390){await expandNavigation(page);await page.locator('.sidebar [data-tab=more]').click();assert.ok(await page.locator('.more-popover').evaluate(el=>el.getBoundingClientRect().right<=innerWidth));await page.screenshot({path:`${dir}/more-mobile-${width}.png`,animations:'disabled',fullPage:true});const download=page.waitForEvent('download');await page.locator('.more-popover [data-action=export]').click();assert.match((await download).suggestedFilename(),/^nihongo-progress-.*\.json$/);await page.keyboard.press('Escape');}
 }
 await page.locator('[data-action=view-profile]').click();await page.getByRole('heading',{name:'我的學習小檔案'}).waitFor();assert.equal(await page.locator('main .daily-board').count(),0);
 await page.locator('.right-rail [data-tab=daily]').click();assert.equal(await page.locator('#makeup-date').count(),1);await page.locator('.makeup summary').click();assert.ok(await page.locator('#makeup-date').isVisible());
 await page.locator('.sidebar [data-tab=basic]').click();await page.locator('[data-action=course-practice]').click();await page.locator('[data-answer]').first().click();await page.locator('[data-action=check]').click();
 assert.equal(await page.locator('.daily-progress-label').textContent(),'0 / 10','ordinary row answer cannot count daily');
 for(const selector of ['[data-action=view-profile]','.right-rail [data-tab=daily]','.right-rail [data-action=daily]'])assert.ok(await page.locator(selector).isDisabled());
 assert.match(await page.locator('.quiz-top').textContent(),/第 1/);assert.equal(await page.locator('.quiz-feedback [data-action=next]').count(),1);
 page.once('dialog',d=>d.accept());await page.locator('[data-action=quit]').click();
 await page.setViewportSize({width:1280,height:480});await page.evaluate(()=>scrollTo(0,0));
 assert.ok(await page.locator('.right-rail').evaluate(el=>el.getBoundingClientRect().height<=innerHeight-40));
 await page.locator('.right-rail [data-tab=daily]').click();await expandNavigation(page);await page.locator('.sidebar [data-tab=more]').click();
 const shortMenu=await page.locator('.more-popover').boundingBox();assert.ok(shortMenu.y>=0&&shortMenu.y+shortMenu.height<=480);assert.ok(shortMenu.x+shortMenu.width<=1280,'short desktop menu remains inside horizontal viewport');
 await page.screenshot({path:`${dir}/short-desktop.png`,animations:'disabled'});
 await page.keyboard.press('Escape');
 assert.deepEqual(errors,[]);await writeFile(`${dir}/geometry.json`,JSON.stringify({geometry,menuGeometry,shortMenu,errors},null,2));console.log('PASS right rail guest/avatar/routes/quiz safety/7 viewport geometries');
}finally{await browser.close();}
