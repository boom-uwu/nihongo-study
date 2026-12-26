import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const evidence='/root/nihongo-backups/daily20-ui-evidence/';await mkdir(evidence,{recursive:true});
const results=[];
try{
 const page=await browser.newPage();await page.addInitScript(()=>localStorage.setItem('nihongo-onboarding-dismissed-v1','1'));
 await page.route('**/cloud-config.json',r=>r.fulfill({status:404,body:'isolated guest'}));
 for(const width of [1440,390,320]){
  await page.setViewportSize({width,height:900});await page.goto(process.env.APP_URL||'http://127.0.0.1:5175/');
  const label=page.locator('.rail-reward');await label.waitFor({state:'attached'});
  assert.equal(await label.textContent(),'每日完成20寶石・每連續3天另100寶石');assert.equal(await label.isVisible(),true,`reward must be readable at ${width}px`);
  const geometry=await label.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return {left:r.left,right:r.right,width:r.width,height:r.height,fontSize:parseFloat(s.fontSize),lineHeight:parseFloat(s.lineHeight),overflow:document.documentElement.scrollWidth>innerWidth};});
  assert.ok(geometry.fontSize>=12);assert.ok(geometry.left>=0&&geometry.right<=width);assert.equal(geometry.overflow,false);
  await page.screenshot({path:evidence+width+'.png',animations:'disabled',fullPage:true});results.push({width,...geometry});
 }
 await writeFile(evidence+'results.json',JSON.stringify(results,null,2));console.log('PASS daily20 visible readable reward label at 1440/390/320px, no overflow');
}finally{await browser.close();}
