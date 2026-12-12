import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
const prefix=process.env.STUDOP_TEST_BASE_PATH||'';
const root=resolve('../../apps/web/out'),evidence=resolve('../../evidence-ci/'+(prefix?'shell-project-path':'shell'));
await mkdir(evidence,{recursive:true});
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.ttf':'font/ttf','.txt':'text/plain','.json':'application/json','.webp':'image/webp'};
const server=createServer(async(req,res)=>{try{const requestPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(prefix&&!requestPath.startsWith(prefix+'/'))throw Error('outside project path');const path=requestPath.slice(prefix.length);let file=resolve(root,'.'+(path.endsWith('/')?path+'index.html':path));if(!file.startsWith(root+'/'))throw Error('outside root');if((await stat(file)).isDirectory())file=resolve(file,'index.html');const b=await readFile(file);res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'});res.end(b);}catch{res.writeHead(404,{'Content-Type':'text/html'});res.end(await readFile(resolve(root,'404.html')));}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+prefix;
const routes=['/','/curriculum/','/help/','/privacy/','/accessibility/','/about/','/workspace/','/workspace/dashboard/','/workspace/learn/','/workspace/practise/','/workspace/challenges/','/workspace/progress/','/workspace/resources/'];
const results=[];
try{
for(const [name,engine] of Object.entries({chromium,firefox,webkit})){
 const browser=await engine.launch();
 try{for(const viewport of [{width:320,height:900},{width:768,height:1024},{width:1440,height:1000}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce',colorScheme:'dark'});const page=await context.newPage();const errors=[],missingAssets=[];page.on('response',r=>{if(r.status()>=400&&['image','font','stylesheet','script'].includes(r.request().resourceType()))missingAssets.push({url:r.url(),status:r.status()});});page.on('pageerror',e=>errors.push(String(e)));
  for(const theme of ['light','dark','system']){
   await page.goto(url+'/');await page.getByLabel('Appearance').selectOption(theme);await page.waitForFunction(t=>document.documentElement.dataset.theme===t,theme);
   for(const route of routes){const response=await page.goto(url+route);assert.equal(response.status(),200,route);await page.waitForFunction(t=>document.documentElement.dataset.theme===t,theme);await page.evaluate(()=>document.fonts.ready);const loaded=await page.evaluate(async()=>{const faces=await Promise.all(['400 16px Lato','700 16px Lato','700 32px "Playfair Display"'].map(x=>document.fonts.load(x)));return faces.every(x=>x.length>0&&x.every(f=>f.status==='loaded'));});assert.ok(loaded,route+' font load');for(const img of await page.locator('.brand-link img:visible').all()){await img.evaluate(el=>el.decode());assert.ok(await img.evaluate(el=>el.naturalWidth>0),route+' logo');}assert.equal(await page.locator('main h1').count(),1,route);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow');assert.equal(await page.getByRole('link',{name:/sign in|sign up|register/i}).count(),0);const axe=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();assert.deepEqual(axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[],name+' '+theme+' '+route);if(['/','/curriculum/','/workspace/dashboard/','/workspace/learn/'].includes(route))await page.screenshot({path:evidence+'/'+name+'-'+viewport.width+'-'+theme+'-'+(route.replaceAll('/','-')||'home')+'.png',fullPage:true});}
   results.push({browser:name,width:viewport.width,theme,routes:routes.length,axeScans:routes.length,status:'PASS'});
  }
  // Reproduce delayed hydration deterministically, without retrying a lost user action.
  let release;const held=new Promise(r=>{release=r;});let blocked=0;const chunks='**/_next/static/chunks/**';
  const hold=async route=>{if(route.request().resourceType()==='script'){blocked++;await held;}await route.continue();};
  await page.route(chunks,hold);
  try{
   await page.goto(url+'/',{waitUntil:'commit'});const slider=page.getByLabel('Change the outline width'),reset=page.getByRole('button',{name:'Reset preview'});
   await slider.waitFor({state:'visible'});await reset.waitFor({state:'visible'});
   assert.equal(await slider.isDisabled(),true,'Preview must not accept input before hydration');
   assert.equal(await reset.isDisabled(),true,'Reset must not accept input before hydration');
   assert.equal(await slider.inputValue(),'3');await page.getByText('Preview setting: 3 of 8').waitFor();
   await page.waitForFunction(()=>document.querySelector('script[src*="/_next/static/chunks/"]')!==null);
  }finally{release();}
  await page.waitForLoadState('load');await page.unroute(chunks,hold);assert.ok(blocked>0,'Delayed hydration probe must intercept a real browser script');
  const slider=page.getByLabel('Change the outline width'),reset=page.getByRole('button',{name:'Reset preview'});
  await page.waitForFunction(()=>!document.querySelector('#preview-width').disabled);
  assert.equal(await reset.isEnabled(),true);
  await slider.fill('7');await page.getByText('Preview setting: 7 of 8').waitFor();assert.equal(await slider.inputValue(),'7');
  await reset.click();await page.getByText('Preview setting: 3 of 8').waitFor();assert.equal(await slider.inputValue(),'3');
  if(viewport.width<=980){const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');assert.ok(await menu.evaluate(el=>document.activeElement===el));await menu.click();await page.getByRole('dialog').getByRole('link',{name:'Curriculum'}).click();await page.waitForURL('**/curriculum/');}else{await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Curriculum'}).click();await page.waitForURL('**/curriculum/');}
  const search=page.getByRole('searchbox',{name:'Search proposed topics',exact:true});const termControl=page.getByRole('combobox',{name:'Term',exact:true});assert.equal(await termControl.count(),1,'Term selector must have its own accessible name');await search.fill('fraction arithmetic');await page.getByText('1 of 9 proposed core units shown.').waitFor();await search.fill('zzzzzz');await page.getByRole('heading',{name:'No matching topics'}).waitFor();await page.getByRole('button',{name:'Show all units'}).click();await page.getByText('9 of 9 proposed core units shown.').waitFor();await termControl.selectOption('Spring');await page.getByText('3 of 9 proposed core units shown.').waitFor();await page.waitForFunction(()=>JSON.parse(localStorage.getItem('studop-catalogue-filter')||'{}').term==='Spring');await page.reload();await page.getByText('3 of 9 proposed core units shown.').waitFor();await page.getByRole('link',{name:'Explore in the workspace'}).click();await page.waitForURL('**/workspace/learn/');await page.getByText('3 of 9 proposed core units shown.').waitFor();
  if(viewport.width<=980){const menu=page.getByRole('button',{name:'Sections'});await menu.click();await page.getByRole('dialog').waitFor();await page.keyboard.press('Escape');assert.ok(await menu.evaluate(el=>document.activeElement===el));await menu.click();await page.getByRole('dialog').getByRole('link',{name:'Progress'}).click();}else{await page.getByRole('navigation',{name:'Learner navigation'}).getByRole('link',{name:'Progress'}).click();}
  await page.waitForURL('**/workspace/progress/');await page.getByRole('heading',{name:'Not available yet'}).waitFor();await page.goBack();await page.waitForURL('**/workspace/learn/');await page.getByText('3 of 9 proposed core units shown.').waitFor();await page.goto(url+'/workspace/progress/');await page.waitForFunction(()=>localStorage.getItem('studop-last-section')==='progress');await page.goto(url+'/');await page.getByRole('link',{name:'Return to progress'}).waitFor();
  const bad=await page.goto(url+'/workspace/year-8/');assert.equal(bad.status(),404);await page.getByRole('heading',{name:'Page not available'}).waitFor();
  assert.deepEqual(errors,[],name+' page errors');assert.deepEqual(missingAssets,[],name+' missing assets');
  results.push({browser:name,width:viewport.width,case:'navigation, anonymous entry, deep routes, filter and resume persistence, invalid route, preview and keyboard',status:'PASS'});
  await context.close();
 }}finally{await browser.close();}
}
}finally{server.close();await writeFile(evidence+'/results.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));}
