// Optional development check: Node + Playwright with Chromium installed.
// Set CHROMIUM_PATH to an installed executable, otherwise Playwright's browser is used.
// Browser APIs are stubbed; this is not Firefox extension or signing validation.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const src=path.resolve(__dirname,'../src');
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'};
(async()=>{
 const server=http.createServer(async(req,res)=>{
  try{const p=path.resolve(src,'.'+new URL(req.url,'http://localhost').pathname);if(!p.startsWith(src+path.sep))throw Error();
   const bytes=await fs.readFile(p);res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(bytes);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
  const page=await browser.newPage({viewport:{width:1280,height:800},locale:'en-US',acceptDownloads:true});
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
  await page.addInitScript(()=>{window.openedTabs=[];window.browser={tabs:{create:async({url})=>window.openedTabs.push(url)}};});
  page.on('dialog',d=>d.accept());
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.locator('main form:visible').first().waitFor();
  assert.equal(await page.locator('main form:visible').count(),6);
  assert.ok(!requests.some(r=>/command-palette\.mjs|workspace\.mjs|prompt-panel\.mjs/.test(r)));
  assert.equal(await page.locator('#commandPalette').innerHTML(),'');
  await page.click('#commandToggle');await page.locator('#cp-search').waitFor();
  await page.fill('#cp-search','appearance');assert.equal(await page.locator('.cp-option').count(),1);
  await page.press('#cp-search','Enter');await page.locator('#settings-appearance').waitFor();
  await page.click('#closeSettings');await page.locator('#settings').waitFor({state:'hidden'});
  await page.keyboard.press('Alt+k');await page.locator('#cp-search').waitFor();
  await page.fill('#cp-search','ChatGPT');await page.press('#cp-search','Enter');
  assert.match(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')),/ChatGPT/);
  await page.click('#customize');await page.click('[data-section=services]');
  await page.fill('#serviceFilter','chatgpt');assert.equal(await page.locator('#serviceSettings .setting-row').count(),1);
  assert.equal(await page.locator('#serviceSettings .setting-row').getAttribute('draggable'),'false');
  await page.fill('#serviceFilter','');assert.equal(await page.locator('#serviceSettings .setting-row').count(),20);
  await page.click('[data-section=general]');await page.click('#openWorkspace');await page.locator('#ws-profile-name').waitFor();
  await page.fill('#ws-profile-name','Work');await page.click('#ws-profile-save');
  await page.locator('#ws-profiles option').filter({hasText:'Work'}).waitFor({state:'attached'});
  const exportEvent=page.waitForEvent('download');await page.click('#ws-profile-export');const download=await exportEvent;
  const exported=await fs.readFile(await download.path());assert.equal(JSON.parse(exported).profile.name,'Work');
  await page.locator('#ws-profile-file').setInputFiles({name:'work.json',mimeType:'application/json',buffer:exported});
  await page.waitForFunction(()=>document.querySelector('#ws-profiles').options.length===3);
  assert.equal(await page.evaluate(()=>new Set(JSON.parse(localStorage.getItem('dual-search-settings')).workspace.profiles.map(p=>p.id)).size),2);
  await page.fill('#ws-link-name','Example');await page.fill('#ws-link-url','https://example.com/');await page.click('#ws-link-add');
  await page.click('#closeSettings');await page.locator('#settings').waitFor({state:'hidden'});
  await page.click('#commandToggle');await page.fill('#cp-search','Example');await page.press('#cp-search','Enter');
  await page.waitForFunction(()=>window.openedTabs.length===1);assert.deepEqual(await page.evaluate(()=>window.openedTabs),['https://example.com/']);
  await page.click('#commandToggle');await page.fill('#cp-search','not found xyz');assert.equal(await page.locator('.cp-option').count(),0);
  await page.keyboard.press('Escape');await page.locator('#commandPalette').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>document.activeElement.id),'commandToggle');
  await page.setViewportSize({width:390,height:844});await page.click('#commandToggle');await page.locator('#cp-search').waitFor();
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(process.env.SMOKE_SCREENSHOT)await page.screenshot({path:process.env.SMOKE_SCREENSHOT});
  assert.deepEqual(errors,[]);assert.ok(requests.every(r=>r.startsWith('http://127.0.0.1:')||r.startsWith('blob:')||r.startsWith('data:')));
  console.log('Chromium UI smoke: startup, lazy modules, palette, keyboard, service filter, profile creation/export/import, links, focus restoration, narrow viewport and no external requests passed.');
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(err=>{console.error(err);process.exitCode=1;});
