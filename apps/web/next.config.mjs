import {writeFileSync,mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
const basePath=process.env.NEXT_PUBLIC_STUDOP_BASE_PATH||'';
if(!['','/STUDOP','/STUDOP/preview'].includes(basePath))throw new Error('Unqualified StudOp base path');
const config={output:'export',trailingSlash:true,images:{unoptimized:true},basePath,webpack(config,{isServer}){
 if(!isServer&&process.env.STUDOP_PREVIEW_AUDIT==='1'){
  config.plugins.push({apply(compiler){compiler.hooks.done.tap('StudOpPreviewInventory',stats=>{
   const c=stats.compilation,records=new Map();
   function record(m){const id=m.identifier();if(records.has(id))return;records.set(id,{identifier:id,resource:m.resource||null,constructor:m.constructor.name});if(m.modules)for(const n of m.modules)record(n);}
   for(const chunk of c.chunks)for(const m of c.chunkGraph.getChunkModulesIterable(chunk))record(m);
   const out=resolve(process.cwd(),'../../evidence-ci/preview');mkdirSync(out,{recursive:true});writeFileSync(out+'/client-modules.json',JSON.stringify([...records.values()],null,2));
  });}});
 }
 return config;
}};
export default config;
