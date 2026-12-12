import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
const evidence=JSON.parse(await readFile('evidence/precache.json','utf8'));
const bytes=evidence.assetBytes;
assert.ok(Number.isSafeInteger(bytes)&&bytes>0);
const caps={siteBytes:1_000_000_000,softMonthlyBytes:100_000_000_000,planningBytes:80_000_000_000,monthlyColdDownloads:5000};
const projected=bytes*caps.monthlyColdDownloads;
function decision(monthly,site){if(monthly>=caps.softMonthlyBytes||site>caps.siteBytes)return 'STOP_AND_REVIEW';if(monthly>caps.planningBytes)return 'REDUCE_OR_MIGRATE';return 'WITHIN_PLANNING_ENVELOPE';}
assert.equal(decision(projected,bytes),'WITHIN_PLANNING_ENVELOPE');
assert.equal(decision(caps.planningBytes+1,bytes),'REDUCE_OR_MIGRATE');
assert.equal(decision(caps.softMonthlyBytes,bytes),'STOP_AND_REVIEW');
assert.equal(decision(0,caps.siteBytes+1),'STOP_AND_REVIEW');
let calls=0,mode='rate';
const server=createServer((req,res)=>{calls++;if(mode==='rate'){res.writeHead(429,{'Retry-After':'120'});res.end('synthetic rate limit');}else if(mode==='outage'){res.writeHead(503);res.end('synthetic unavailable');}else{res.writeHead(200);res.end('synthetic available');}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port;
async function operationalProbe(){try{const r=await fetch(url,{signal:AbortSignal.timeout(2000)});if(r.status===429){return {action:'STOP_AUTOMATED_REQUESTS',retryAfterSeconds:Number(r.headers.get('retry-after'))};}if(!r.ok)return {action:'HOLD_DEPLOYMENT_AND_REVIEW',status:r.status};return {action:'HEALTH_CHECK_PASS',status:r.status};}catch{return {action:'HOLD_DEPLOYMENT_AND_REVIEW',status:'NETWORK_ERROR'};}}
try{
 const rate=await operationalProbe();assert.deepEqual(rate,{action:'STOP_AUTOMATED_REQUESTS',retryAfterSeconds:120});assert.equal(calls,1);
 mode='outage';const outage=await operationalProbe();assert.deepEqual(outage,{action:'HOLD_DEPLOYMENT_AND_REVIEW',status:503});assert.equal(calls,2);
 mode='healthy';const recovery=await operationalProbe();assert.deepEqual(recovery,{action:'HEALTH_CHECK_PASS',status:200});assert.equal(calls,3);
 const report={scope:'Synthetic local HTTP failure-mode exercise and candidate precache budget; no actual provider throttling, full site measurement, billing configuration or traffic guarantee',assetBytes:bytes,caps,projectedMonthlyBytes:projected,remainingPlanningBytes:caps.planningBytes-projected,decision:decision(projected,bytes),maximumColdDownloadsAtPlanningLimit:Math.floor(caps.planningBytes/bytes),budgetBoundaryChecks:4,rate,outage,recovery,requests:calls,status:'PASS'};
 await writeFile('evidence/capacity.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
}finally{await new Promise(r=>server.close(r));}
