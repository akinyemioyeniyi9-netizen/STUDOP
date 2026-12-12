import {readFile,writeFile,readdir,realpath,mkdir,copyFile,stat} from 'node:fs/promises';
import {resolve,join,relative} from 'node:path';
const lock=JSON.parse(await readFile('package-lock.json','utf8'));
const root=await realpath('node_modules');
const direct=JSON.parse(await readFile('package.json','utf8')).dependencies;
const review=[],missing=[];
const allowed=new Set(['MIT','Apache-2.0','BSD-2-Clause','BSD-3-Clause','ISC','0BSD','CC0-1.0','CC-BY-4.0','BlueOak-1.0.0','Python-2.0','MPL-2.0','Unlicense','(MIT OR CC0-1.0)','(MIT AND Zlib)','(MIT OR Apache-2.0)','(Apache-2.0 OR MIT)','OFL-1.1','(WTFPL OR MIT)','BSD-3-Clause-Clear','Zlib']);
await mkdir('evidence/notices',{recursive:true});
for(const [path,meta] of Object.entries(lock.packages)){
 if(!path)continue;
 let dir;
 try{dir=await realpath(path);}catch(e){if(meta.optional)continue;throw e;}
 if(!dir.startsWith(root+'/'))throw Error('Unexpected package location '+path);
 const p=JSON.parse(await readFile(join(dir,'package.json'),'utf8'));
 if(p.version!==meta.version)throw Error('Lock version mismatch '+path);
 const files=(await readdir(dir,{withFileTypes:true})).filter(x=>x.isFile()&&/^(licen[cs]e|copying|notice|copyright)([._-].*)?$/i.test(x.name));
 const destination=join('evidence/notices',encodeURIComponent(p.name+'@'+p.version));
 await mkdir(destination,{recursive:true});
 for(const f of files)await copyFile(join(dir,f.name),join(destination,f.name));
 const record={name:p.name,version:p.version,licence:p.license||null,notices:files.map(f=>f.name),direct:Object.hasOwn(direct,p.name),lockPath:path};
 review.push(record);if(!record.licence||!allowed.has(record.licence)||!files.length)missing.push(record);
}
await writeFile('evidence/licence-inventory.json',JSON.stringify({installed:review.length,records:review,requiresReview:missing,distributionApproved:false},null,2));
console.log(JSON.stringify({installed:review.length,licenceFamilies:[...new Set(review.map(x=>x.licence))],requiresReview:missing.map(x=>({name:x.name,version:x.version,licence:x.licence,notices:x.notices})),direct:review.filter(x=>x.direct)}));
for(const name of Object.keys(direct)){if(!review.some(x=>x.name===name&&x.version===direct[name]))throw Error('Missing direct candidate '+name);}
if(review.some(x=>x.direct&&(!x.licence||!allowed.has(x.licence))))throw Error('Unreviewed direct dependency licence');
