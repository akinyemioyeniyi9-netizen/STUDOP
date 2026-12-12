import {chromium,firefox,webkit} from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import assert from 'node:assert/strict';
const base='/STUDOP/',root=resolve('dist'),mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.woff':'font/woff','.woff2':'font/woff2','.wasm':'application/wasm'};
const server=createServer(async(req,res)=>{try{const path=new URL(req.url,'http://localhost').pathname;if(!path.startsWith(base))throw Error('outside base');const p=resolve(root,path.slice(base.length)||'index.html');if(!p.startsWith(root+'/'))throw Error('outside root');const data=await readFile(p);res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(data);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+base;
const report=[];await mkdir('evidence',{recursive:true});
for(const [name,kind] of Object.entries({chromium,firefox,webkit})){
  let browser;
  try{
    browser=await kind.launch(name==='chromium'?{args:['--enable-unsafe-webgpu','--use-angle=swiftshader','--enable-unsafe-swiftshader','--enable-features=Vulkan','--disable-vulkan-surface']}:{});
    const context=await browser.newContext();
    for(const backend of ['webgl2','webgpu']){
      try {
      const page=await context.newPage();page.on('console',m=>{if(m.type()==='warning'||m.type()==='error')console.log(name+' '+backend+' '+m.text().slice(0,500));});await page.goto(url);await page.waitForFunction(()=>!!window.probe);await page.locator('#width').fill('4');
      const r=await page.evaluate(b=>window.probe.graphics(b),backend);
      if(r.status==='PASS'){assert.equal(r.backend,backend);assert.deepEqual(r.size,[4,3,2]);assert.equal(r.volume,24);assert.ok(r.vertices>0&&r.activeMeshes>0);await page.screenshot({path:'evidence/'+name+'-'+backend+'.png'});}
      if(backend==='webgl2'&&r.status==='PASS'){
        const evidence=await page.evaluate(()=>window.probe.webglEvidence());
        assert.deepEqual(evidence.initial.size,[2,3,2]);assert.equal(evidence.initial.volume,12);
        assert.deepEqual(evidence.resized.size,[4,3,2]);assert.equal(evidence.resized.volume,24);
        assert.ok(evidence.initial.nonBackground>100&&evidence.resized.nonBackground>100);
        if(evidence.recovery.status==='PASS'){assert.equal(evidence.recovery.actualLossObserved,true);assert.ok(['native-context-restoration','fresh-canvas-recovery'].includes(evidence.recovery.mode));assert.deepEqual(evidence.recovery.after.size,[4,3,2]);assert.equal(evidence.recovery.after.volume,24);assert.ok(evidence.recovery.after.nonBackground>100);}
        r.evidence=evidence;
      }
      report.push({browser:name,case:backend,...r});
      await page.evaluate(()=>window.probe.dispose());await page.close();
      }catch(e){report.push({browser:name,case:backend,status:'FAIL',reason:String(e)});}
    }

    let page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
    await page.goto(url);await page.waitForFunction(()=>!!window.probe,{},{timeout:60000});
    await page.locator('#compute').click();await page.waitForFunction(()=>document.querySelector('#answer').textContent==='5');
    await page.locator('#notation mjx-container').waitFor();const mathJSON=await page.evaluate(()=>window.probe.mathJSON());assert.ok(mathJSON!==undefined&&mathJSON!==null&&mathJSON!=='');
    await page.locator('#input').evaluate(el=>el.value='\\frac{1}{0}');await page.locator('#compute').click();await page.waitForFunction(()=>document.querySelector('#answer').textContent==='Unsupported');
    await page.locator('#width').fill('4');assert.equal(await page.locator('#volume').textContent(),'24');
    const fallback=await page.evaluate(()=>window.probe.graphics('semantic'));assert.equal(fallback.volume,24);
    await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#saved').textContent==='Saved');
    await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
    await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await context.setOffline(true);await page.reload();await page.waitForFunction(()=>!!window.probe);
    assert.deepEqual(await page.evaluate(()=>window.probe.load()),{width:4,volume:24});
    await page.locator('#compute').click();await page.waitForFunction(()=>document.querySelector('#answer').textContent==='5');
    await page.locator('#notation mjx-container').waitFor();
    await page.locator('#width').fill('6');assert.equal(await page.locator('#volume').textContent(),'36');
    await page.locator('#save').click();await page.waitForFunction(()=>document.querySelector('#saved').textContent==='Saved');
    await page.reload();await page.waitForFunction(()=>!!window.probe);
    assert.deepEqual(await page.evaluate(()=>window.probe.load()),{width:6,volume:36});
    await context.setOffline(false);
    const axe=await new AxeBuilder({page}).analyze();
    assert.equal(axe.violations.length,0,'Accessibility violations');assert.equal(errors.length,0,'Unhandled page errors');report.push({browser:name,case:'math input/notation, malformed input, fallback, persistence and offline reload',status:'PASS',mathJSON,axeViolations:axe.violations.map(v=>v.id),errors});
    await page.screenshot({path:'evidence/'+name+'-semantic.png'});
    await context.close();
  }catch(e){report.push({browser:name,status:'FAIL',reason:String(e)});}
  finally{await browser?.close();}
}
server.close();await writeFile('evidence/browser.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
if(report.some(x=>x.status==='FAIL')||!['webgl2','webgpu'].every(b=>report.some(x=>x.case===b&&x.status==='PASS'))||!report.some(x=>x.case==='webgl2'&&x.status==='PASS'&&x.evidence?.recovery.status==='PASS'))process.exitCode=1;
