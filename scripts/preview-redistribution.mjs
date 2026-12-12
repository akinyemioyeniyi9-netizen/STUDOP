import {readFileSync,writeFileSync,readdirSync,statSync,existsSync,realpathSync} from 'node:fs';
import {resolve,join,relative,dirname} from 'node:path';
import {createHash} from 'node:crypto';
const root=resolve('apps/web/out'),reportDir=resolve('evidence-ci/preview');
const modules=JSON.parse(readFileSync(join(reportDir,'client-modules.json'),'utf8'));
const inv=JSON.parse(readFileSync(join(root,'third-party-notices/inventory.json'),'utf8'));
const packages=new Map(),compiled=new Map(),generated=[],unclassified=[];
const nextRecord=inv.find(r=>r.name==='next'&&r.version==='15.5.29');if(!nextRecord||!nextRecord.notices.includes('dist/compiled/webpack/LICENSE'))throw Error('Missing Next or webpack notice');
const nextNoticeRoot=join(root,'third-party-notices',encodeURIComponent('next@15.5.29'));
function generatedNotice(m,reason,notice){const b=readFileSync(join(nextNoticeRoot,notice),'utf8');if(!b.trim())throw Error('Empty notice '+notice);generated.push({identifier:m.identifier,constructor:m.constructor,reason,notice});packages.set('next@15.5.29',nextRecord);}
function packageRoot(resource){let dir=dirname(resource.split('?')[0]);while(dir!==dirname(dir)){const path=join(dir,'package.json');if(existsSync(path)){const p=JSON.parse(readFileSync(path,'utf8'));if(p.name&&p.version)return {dir,p};}dir=dirname(dir);}return null;}
for(const m of modules){
 if(!m.resource){
  const id=m.identifier;
  if(m.constructor==='ConcatenatedModule'){generated.push({identifier:id,reason:'Webpack concatenation; nested modules inventoried independently'});continue;}
  if(m.constructor.endsWith('RuntimeModule')&&id.startsWith('webpack/runtime/')){generatedNotice(m,'webpack-generated runtime','dist/compiled/webpack/LICENSE');continue;}
  if(m.constructor==='RawModule'&&/^ignored\|.*\/node_modules\/next\/dist\/lib\|private-next-instrumentation-client$/.test(id)){generatedNotice(m,'Next ignored instrumentation stub',nextRecord.notices.find(f=>/^licen[cs]e(?:\.[^/]+)?$/i.test(f))||'LICENSE');continue;}
  if(m.constructor==='NormalModule'&&/^javascript\/auto\|.*\/node_modules\/next\/dist\/build\/webpack\/loaders\/next-(flight-client-entry|client-pages)-loader\.js\?.*!\|(app-pages-browser|pages-dir-browser)$/.test(id)){generatedNotice(m,'Next generated entry; original client modules separately inventoried',nextRecord.notices.find(f=>/^licen[cs]e(?:\.[^/]+)?$/i.test(f))||'LICENSE');continue;}
  if(m.constructor==='CssModule'&&id.startsWith('css|')&&id.endsWith(resolve('apps/web/app/globals.css')+'|0')&&id.includes('/next/dist/build/webpack/loaders/css-loader/')&&id.includes('/next/dist/build/webpack/loaders/postcss-loader/')){generatedNotice(m,'First-party CSS transformed by Next loaders',nextRecord.notices.find(f=>/^licen[cs]e(?:\.[^/]+)?$/i.test(f))||'LICENSE');continue;}
  unclassified.push(m);continue;
 }
 const path=m.resource.split('?')[0];if(!path.includes('/node_modules/')){if(!path.startsWith(resolve('apps/web')+'/'))unclassified.push(m);continue;}
 const hit=packageRoot(path);if(!hit){unclassified.push(m);continue;}
 const {dir,p}=hit;const key=p.name+'@'+p.version;
 const compiledMatch=path.match(/\/next\/dist\/compiled\/((?:@[^/]+\/)?[^/]+)/);
 // For embedded packages, inspect the actual parent Next package and embedded
 // notice; don't mistake the embedded package's synthetic manifest for an installed record.
 if(compiledMatch){const nextRoot=path.slice(0,path.indexOf('/next/dist/compiled/')+5);const next=JSON.parse(readFileSync(join(nextRoot,'package.json'),'utf8'));const k=next.name+'@'+next.version;const record=inv.find(r=>r.name===next.name&&r.version===next.version);if(!record||!record.notices.length)throw Error('Missing Next notice '+k);packages.set(k,record);
  const name=compiledMatch[1];const embedded=join(nextRoot,'dist/compiled',name);const files=existsSync(embedded)&&statSync(embedded).isDirectory()?readdirSync(embedded):[];const notices=files.filter(f=>/^(licen[cs]e|notice|copying|copyright)([._-].*)?$/i.test(f));const relevant=record.notices.filter(f=>f.startsWith('dist/compiled/'+name+'/'));
  const manifest=existsSync(join(embedded,'package.json'))?JSON.parse(readFileSync(join(embedded,'package.json'),'utf8')):null;
  if(!['process','path-to-regexp','react-dom','react','scheduler','react-server-dom-webpack'].includes(name))failEmbedded(name);for(const file of relevant){const notice=readFileSync(join(nextNoticeRoot,file),'utf8');if(!/permission is hereby granted, free of charge/i.test(notice))throw Error('Embedded notice not recognised as MIT: '+name+' '+file);}compiled.set(name,{name,manifest,notices,relevant,resources:[...(compiled.get(name)?.resources||[]),relative(nextRoot,path)]});continue;}
 const record=inv.find(r=>r.name===p.name&&r.version===p.version);
 if(!record||!record.notices.length)throw Error('Missing actual client package notice: '+key+' '+path);
 if(!['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','0BSD','CC0-1.0','BlueOak-1.0.0'].includes(record.licence))throw Error('Unreviewed client licence '+key+' '+record.licence);
 packages.set(key,record);
}
function failEmbedded(name){throw Error('New embedded client package requires review: '+name);}
const files=[];function scan(dir){for(const x of readdirSync(dir,{withFileTypes:true})){const p=join(dir,x.name);if(x.isSymbolicLink())throw Error('Symlink in static export');if(x.isDirectory()){scan(p);continue;}if(!x.isFile())throw Error('Unexpected output '+p);if(/\.(map|node|so|dll|dylib|a|exe)$/i.test(p))throw Error('Disallowed file '+p);const b=readFileSync(p);files.push({path:relative(root,p),bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')});}}
scan(root);
const result={scope:'Actual emitted client chunk module inventory, not installed-only inventory; no production clearance',moduleCount:modules.length,packages:[...packages.values()],embedded:[...compiled.values()],generated,unclassified,files,missingEmbedded:[...compiled.values()].filter(x=>!x.relevant.length).map(x=>x.name),source:process.env.STUDOP_SOURCE_SHA};
writeFileSync(join(reportDir,'redistribution.json'),JSON.stringify(result,null,2));
console.log(JSON.stringify({moduleCount:modules.length,packages:[...packages.keys()],embedded:result.embedded.map(x=>({name:x.name,licence:x.manifest?.license,notices:x.relevant})),generated:generated.length,unclassified:unclassified.map(x=>({constructor:x.constructor,identifier:x.identifier.slice(0,400)})),missingEmbedded:result.missingEmbedded,files:files.length,bytes:files.reduce((s,x)=>s+x.bytes,0)}));
if(unclassified.length||result.missingEmbedded.length)throw Error('Client provenance requires review before publication');
