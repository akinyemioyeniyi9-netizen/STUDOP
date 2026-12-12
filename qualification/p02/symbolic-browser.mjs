import {chromium,firefox,webkit} from 'playwright';
import {ComputeEngine} from '@cortex-js/compute-engine';
import * as s from '../../packages/math/symbolic.mjs';
import {fromCortexText} from '../../packages/math/cortex-adapter.mjs';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';import {createServer} from 'node:http';import {build} from 'esbuild';
const root=resolve('../..'),evidence=resolve(root,'evidence-ci/p06');await mkdir(evidence,{recursive:true});
const python=process.env.P06_PYTHON;if(!python)throw Error('Pinned SymPy interpreter required');
const oracle=JSON.parse(execFileSync(python,[root+'/tests/oracles/p06.py'],{encoding:'utf8',timeout:120000,maxBuffer:20*1024*1024}));assert.equal(oracle.sympy,'1.14.0');assert.equal(oracle.cases.length,1600);
await writeFile(evidence+'/oracle.json',JSON.stringify(oracle));for(const [i,c] of oracle.cases.entries())assert.deepEqual(s[c.op](...c.args),{status:'valid',value:c.value},'Node '+i);
const ce=new ComputeEngine();const inputs=['2x+3','3(x+2)','x/x','(x-2)/(x-2)','x^2=4','3x+5=20'];
for(const input of inputs){const r=fromCortexText(ce,input);assert.equal(r.status,'valid',input+' '+JSON.stringify(r));}
assert.notEqual(fromCortexText(ce,'alert(1)').status,'valid');
const bundle=await build({stdin:{contents:"import * as s from '../../packages/math/symbolic.mjs';import {fromCortexText} from '../../packages/math/cortex-adapter.mjs';import {ComputeEngine} from '@cortex-js/compute-engine';window.sme=s;window.adapter=t=>fromCortexText(new ComputeEngine(),t);",resolveDir:process.cwd()},bundle:true,format:'iife',write:false});
const server=createServer((req,res)=>{if(req.url==='/probe.js'){res.writeHead(200,{'Content-Type':'text/javascript'});res.end(bundle.outputFiles[0].contents);}else{res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><html lang="en"><title>SME symbolic probe</title><script src="/probe.js"></script><body>Engineering test</body></html>');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const report=[{runtime:'Node',cases:oracle.cases.length,adapterCases:inputs.length,status:'PASS'}];
try{for(const [runtime,engine] of Object.entries({chromium,firefox,webkit})){const browser=await engine.launch();try{const page=await browser.newPage();await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>!!window.sme);const actual=await page.evaluate(({cases,inputs})=>({results:cases.map(c=>window.sme[c.op](...c.args)),adapter:inputs.map(t=>window.adapter(t))}),{cases:oracle.cases,inputs});for(const [i,c] of oracle.cases.entries())assert.deepEqual(actual.results[i],{status:'valid',value:c.value},runtime+' '+i);for(const [i,r] of actual.adapter.entries())assert.equal(r.status,'valid',runtime+' '+inputs[i]+' '+JSON.stringify(r));report.push({runtime,cases:oracle.cases.length,adapterCases:inputs.length,status:'PASS'});}finally{await browser.close();}}}finally{server.close();await writeFile(evidence+'/runtime.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
