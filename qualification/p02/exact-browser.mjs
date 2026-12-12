import {chromium,firefox,webkit} from 'playwright';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('../..'),source=await readFile(root+'/packages/math/exact.mjs');
const fixtures=JSON.parse(execFileSync('python3',[root+'/tests/oracles/p05.py'],{encoding:'utf8',maxBuffer:20*1024*1024}));
const evidence=resolve(root,'evidence-ci/p05');await mkdir(evidence,{recursive:true});
const server=createServer((req,res)=>{if(req.url==='/exact.mjs'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end(source);}else{res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><html lang="en"><title>SME runtime</title><body>Engineering-only oracle harness</body></html>');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const reports=[];
try{for(const [name,type] of Object.entries({chromium,firefox,webkit})){const browser=await type.launch();try{const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);const actual=await page.evaluate(async cases=>{const m=await import('/exact.mjs');const start=performance.now();const values=cases.map(c=>m[c.op](...c.args));return {values,elapsedMs:performance.now()-start};},fixtures.cases);
 for(let i=0;i<fixtures.cases.length;i++)assert.deepEqual(actual.values[i],{status:'valid',value:fixtures.cases[i].value},name+' case '+i);reports.push({browser:name,cases:fixtures.cases.length,elapsedMs:actual.elapsedMs,status:'PASS'});}finally{await browser.close();}}}finally{server.close();await writeFile(evidence+'/runtime.json',JSON.stringify(reports,null,2));console.log(JSON.stringify(reports));}
