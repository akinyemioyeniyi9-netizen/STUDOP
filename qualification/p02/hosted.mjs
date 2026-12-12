import {chromium} from 'playwright';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const url='https://akinyemioyeniyi9-netizen.github.io/STUDOP/';
const expected='studop-p02-hosting-v1';
const report={url,fixtureCommit:'abcd6f9139b733038d5994f5b88e6bbaa54e04e7',status:'FAIL',checks:{},scope:'Public synthetic first-party hosting fixture only. No production or restricted-access claim.'};
await mkdir('evidence',{recursive:true});
let browser;
try{
 const root=await fetch(url,{signal:AbortSignal.timeout(20000),redirect:'follow'});
 report.checks.rootStatus=root.status;
 assert.equal(root.status,200);assert.ok(root.url.startsWith(url));assert.match(await root.text(),/Public synthetic hosting fixture only/);
 const rev=await fetch(url+'qualification/revision.json',{signal:AbortSignal.timeout(20000)});
 assert.equal(rev.status,200);assert.match(rev.headers.get('content-type')||'',/json/);
 assert.equal((await rev.json()).revision,expected);
 report.checks.cacheControl=rev.headers.get('cache-control');assert.ok(report.checks.cacheControl);
 const sw=await fetch(url+'qualification/sw.js',{signal:AbortSignal.timeout(20000)});assert.equal(sw.status,200);assert.match(sw.headers.get('content-type')||'',/javascript/);
 browser=await chromium.launch();const context=await browser.newContext();const page=await context.newPage();
 await page.goto(url+'qualification/');await page.waitForFunction(()=>document.querySelector('#state')?.textContent==='Ready');
 await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal(await page.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.scope)),url+'qualification/');
 await page.goto(url+'qualification/deep/');assert.match(await page.locator('main').innerText(),new RegExp(expected));
 await page.goto(url+'qualification/previous/');assert.match(await page.locator('main').innerText(),/studop-p02-hosting-v0/);
 await context.setOffline(true);await page.goto(url+'qualification/deep/');assert.match(await page.locator('main').innerText(),new RegExp(expected));
 await page.goto(url+'qualification/');await page.waitForFunction(()=>document.querySelector('#state')?.textContent==='Ready');
 await context.setOffline(false);await page.screenshot({path:'evidence/hosted-qualification.png'});
 report.checks.https=true;report.checks.deepRoute=true;report.checks.serviceWorkerScope=true;report.checks.offlineReload=true;report.checks.previousRevisionReachable=true;
 report.status='PASS';
}catch(e){report.error=String(e);process.exitCode=1;}finally{await browser?.close();await writeFile('evidence/hosted-qualification.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
