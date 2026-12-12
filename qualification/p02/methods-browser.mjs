import {chromium,firefox,webkit} from 'playwright';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createServer} from 'node:http';
import assert from 'node:assert/strict';
const root=resolve('../..'),out=resolve(root,'evidence-ci/p07');await mkdir(out,{recursive:true});
const oracle=JSON.parse(execFileSync('python3',[root+'/tests/oracles/p07.py'],{encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024}));assert.equal(oracle.cases.length,800);
const server=createServer(async(req,res)=>{try{const u=new URL(req.url,'http://localhost');if(u.pathname==='/'){res.writeHead(200,{'content-type':'text/html'});return res.end('<!doctype html><html lang="en"><title>Method engine probe</title><script type="module">import * as m from "/methods.mjs";window.methods=m;</script><main>Engineering probe</main></html>');}if(!['/methods.mjs','/method-registry.mjs','/exact.mjs','/symbolic.mjs'].includes(u.pathname))throw Error('invalid path');const b=await readFile(root+'/packages/math'+u.pathname);res.writeHead(200,{'content-type':'text/javascript'});res.end(b);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const report=[];
try{for(const [runtime,engine] of Object.entries({chromium,firefox,webkit})){const b=await engine.launch();try{const p=await b.newPage();await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>!!window.methods);const result=await p.evaluate(cs=>cs.map(c=>({a:window.methods.assess(c.task,c.answer,c.witness),bad:window.methods.validateStep(c.task,c.invalidWitness)})),oracle.cases);for(const [i,r] of result.entries()){assert.equal(r.a.answer.status,'valid',runtime+' '+i);assert.equal(r.a.answer.value.correct,true,runtime+' '+i);assert.equal(r.a.reasoning.status,'valid',runtime+' '+i);assert.equal(r.bad.status,'invalid',runtime+' '+i);}report.push({runtime,cases:oracle.cases.length,status:'PASS'});}finally{await b.close();}}}finally{server.close();await writeFile(out+'/runtime.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));}
