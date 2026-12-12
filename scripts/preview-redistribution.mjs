import {readFileSync,writeFileSync,readdirSync,statSync,existsSync,realpathSync} from 'node:fs';
import {resolve,join,relative,dirname} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('apps/web/out'),reportDir=resolve('evidence-ci/preview');
const modules=JSON.parse(readFileSync(join(reportDir,'client-modules.json'),'utf8'));
const inv=JSON.parse(readFileSync(join(root,'third-party-notices/inventory.json'),'utf8'));
const packages=new Map(),compiled=new Map(),unclassified=[];
function packageRoot(resource){let dir=dirname(resource.split('?')[0]);while(dir!==dirname(dir)){const path=join(dir,'package.json');if(existsSync(path)){const p=JSON.parse(readFileSync(path,'utf8'));if(p.name&&p.version)return {dir,p};}dir=dirname(dir);}return null;}
for(const m of modules){
 if(!m.resource){if(!/RuntimeModule$|ConcatenatedModule$|^webpack\/runtime|^webpack\/container/.test(m.constructor+' '+m.identifier))unclassified.push(m);continue;}
 const path=m.resource.split('?')[0];if(!path.includes('/node_modules/')){if(!path.startsWith(resolve('apps/web')+'/'))unclassified.push(m);continue;}
 const hit=packageRoot(path);if(!hit){unclassified.push(m);continue;}
 const {dir,p}=hit;const key=p.name+'@'+p.version;
 const compiledMatch=path.match(/\/next\/dist\/compiled\/((?:@[^/]+\/)?[^/]+)/);
 // For embedded packages, inspect the actual parent Next package and embedded
 // notice; don't mistake the embedded package's synthetic manifest for an installed record.
 if(compiledMatch){const nextRoot=path.slice(0,path.indexOf('/next/dist/compiled/')+5);const next=JSON.parse(readFileSync(join(nextRoot,'package.json'),'utf8'));const k=next.name+'@'+next.version;const record=inv.find(r=>r.name===next.name&&r.version===next.version);if(!record||!record.notices.length)throw Error('Missing Next notice '+k);packages.set(k,record);
  const name=compiledMatch[1];const embedded=join(nextRoot,'dist/compiled',name);const files=existsSync(embedded)&&statSync(embedded).isDirectory()?readdirSync(embedded):[];const notices=files.filter(f=>/^(licen[cs]e|notice|copying|copyright)([._-].*)?$/i.test(f));const relevant=record.notices.filter(f=>f.startsWith('dist/compiled/'+name+'/'));
  const manifest=existsSync(join(embedded,'package.json'))?JSON.parse(readFileSync(join(embedded,'package.json'),'utf8')):null;
  compiled.set(name,{name,manifest,notices,relevant,resources:[...(compiled.get(name)?.resources||[]),relative(nextRoot,path)]});continue;}
 const record=inv.find(r=>r.name===p.name&&r.version===p.version);
 if(!record||!record.notices.length)throw Error('Missing actual client package notice: '+key+' '+path);
 if(!['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','0BSD','CC0-1.0','BlueOak-1.0.0'].includes(record.licence))throw Error('Unreviewed client licence '+key+' '+record.licence);
 packages.set(key,record);
}
const files=[];function scan(dir){for(const x of readdirSync(dir,{withFileTypes:true})){const p=join(dir,x.name);if(x.isSymbolicLink())throw Error('Symlink in static export');if(x.isDirectory()){scan(p);continue;}if(!x.isFile())throw Error('Unexpected output '+p);if(/\.(map|node|so|dll|dylib|a|exe)$/i.test(p))throw Error('Disallowed file '+p);const b=readFileSync(p);files.push({path:relative(root,p),bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}}
scan(root);
const result={scope:'Actual emitted client chunk module inventory, not installed-only inventory; no production clearance',moduleCount:modules.length,packages:[...packages.values()],embedded:[...compiled.values()],unclassified,files,missingEmbedded:[...compiled.values()].filter(x=>!x.relevant.length).map(x=>x.name),source:process.env.STUDOP_SOURCE_SHA};
writeFileSync(join(reportDir,'redistribution.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({moduleCount:modules.length,packages:[...packages.keys()],embedded:result.embedded.map(x=>({name:x.name,licence:x.manifest?.license,notices:x.relevant})),unclassified:unclassified.map(x=>({constructor:x.constructor,identifier:x.identifier.slice(0,400)})),missingEmbedded:result.missingEmbedded,files:files.length,bytes:files.reduce((s,x)=>s+x.bytes,0)}));
if(unclassified.length||result.missingEmbedded.length)throw Error('Client provenance requires review before publication');
