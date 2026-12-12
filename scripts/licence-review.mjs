import {readFileSync,writeFileSync,readdirSync,statSync,existsSync,realpathSync,mkdirSync,copyFileSync} from 'node:fs';
import {resolve,relative,join,basename} from 'node:path';
const root=realpathSync('node_modules');
const output=resolve('apps/web/out');
const destination=join(output,'third-party-notices');
if (!existsSync(join(output,'index.html'))) throw new Error('Missing static export');
const inventory=JSON.parse(readFileSync('evidence-ci/licenses.json','utf8'));
const allowed=new Set(['MIT','Apache-2.0','LGPL-3.0-or-later','BlueOak-1.0.0','Python-2.0','MPL-2.0','CC-BY-4.0','BSD-2-Clause','ISC','BSD-3-Clause','CC0-1.0','0BSD']);
const runtime=new Set(['next','react','react-dom']);
const nativeOrTool=new Set(['@img/sharp-libvips-linux-x64','@img/sharp-libvips-linuxmusl-x64','sharp','axe-core','caniuse-lite']);
const noticeName=/^(licen[cs]e|notice|copying|copyright)([._-].*)?$/i;
const records=new Map();
const safePath=p=>{const r=realpathSync(p);if(!r.startsWith(root+'/'))throw new Error('Untrusted dependency path: '+p);return r;};
function notices(dir,deep=false){
  const result=[];
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    if(entry.isSymbolicLink())continue;
    const path=join(dir,entry.name);
    if(entry.isFile()&&noticeName.test(entry.name))result.push(path);
    if(deep&&entry.isDirectory()&&entry.name!=='node_modules')result.push(...notices(path,true));
  }
  return result;
}
for(const [licence,packages] of Object.entries(inventory)){
  if(!allowed.has(licence))throw new Error('Unreviewed licence: '+licence);
  for(const p of packages){
    if(p.license!==licence||!Array.isArray(p.paths)||!p.paths.length)throw new Error('Incomplete licence record '+p.name);
    for(const path of p.paths){
      const dir=safePath(path);
      const manifest=JSON.parse(readFileSync(join(dir,'package.json'),'utf8'));
      if(manifest.name!==p.name||!p.versions.includes(manifest.version))throw new Error('Inventory mismatch '+p.name);
      const key=manifest.name+'@'+manifest.version;
      if(records.has(key))continue;
      const files=notices(dir);
      if(p.name==='next'&&existsSync(join(dir,'dist/compiled')))files.push(...notices(join(dir,'dist/compiled'),true));
      const target=join(destination,encodeURIComponent(key));
      const copied=[];
      for(const file of files){
        const rel=relative(dir,file); const dest=join(target,rel);
        mkdirSync(resolve(dest,'..'),{recursive:true});copyFileSync(file,dest);copied.push(rel);
      }
      if(runtime.has(p.name)&&copied.length===0)throw new Error('Required runtime notice missing '+key);
      records.set(key,{name:p.name,version:manifest.version,licence,homepage:p.homepage||null,disposition:runtime.has(p.name)?'direct runtime candidate':nativeOrTool.has(p.name)?'build/test only; redistribution forbidden until separately reviewed':'transitive; final bundle scope review required',notices:copied});
    }
  }
}
for(const name of runtime)if(![...records.values()].some(p=>p.name===name&&p.notices.length))throw new Error('Missing runtime licence '+name);
const disallowed=[];
function inspect(dir){for(const e of readdirSync(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory()&&p!==destination)inspect(p);else if(e.isFile()&&(/\.(node|so|dll|dylib|a|exe)(\.\d+)*$/i.test(e.name)||/^(axe(\.min)?\.js|libvips.*)$/i.test(e.name)))disallowed.push(relative(output,p));}}
inspect(output);
if(disallowed.length)throw new Error('Unexpected native/test redistribution: '+disallowed.join(', '));
const data=[...records.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.version.localeCompare(b.version));
mkdirSync(destination,{recursive:true});
writeFileSync(join(destination,'inventory.json'),JSON.stringify(data,null,2));
writeFileSync(join(destination,'README.txt'),'Third-party notices for the StudOp foundation candidate. Inventory includes installed build/test dependencies, not a claim that they are bundled. Original dependency licences remain in force. No native or test binaries may be published. Final bundle-level and content rights review is required before deployment.\n');
writeFileSync('evidence-ci/licence-review.json',JSON.stringify({installedVersions:data.length,licenceFamilies:[...new Set(data.map(x=>x.licence))].sort(),directRuntime:data.filter(x=>runtime.has(x.name)),missingNotice:data.filter(x=>!x.notices.length).map(x=>x.name+'@'+x.version),restrictedRedistribution:data.filter(x=>nativeOrTool.has(x.name)),unexpectedNativeOrTestFiles:disallowed,productionClearance:false},null,2));
console.log('Reviewed '+data.length+' installed package/version records; runtime notices collected; no prohibited native/test filenames in static output.');
