import {build} from 'esbuild';
import {cp,mkdir,rm,writeFile} from 'node:fs/promises';
import {generateSW} from 'workbox-build';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
await build({entryPoints:['probe.mjs'],bundle:true,format:'esm',outfile:'dist/probe.js',minify:true,loader:{'.woff2':'file','.woff':'file','.ttf':'file'}});
await cp('index.html','dist/index.html');await cp('node_modules/mathlive/fonts','dist/fonts',{recursive:true});await cp('node_modules/mathjax/es5','dist/mathjax',{recursive:true});
const r=await generateSW({globDirectory:'dist',globPatterns:['index.html','probe.js','fonts/**/*','mathjax/tex-mml-chtml.js','mathjax/output/chtml/fonts/woff-v2/**/*'],swDest:'dist/sw.js',maximumFileSizeToCacheInBytes:20*1024*1024,clientsClaim:true,skipWaiting:true});
if(r.warnings.length)throw Error(r.warnings.join('\n'));await mkdir('evidence',{recursive:true});await writeFile('evidence/precache.json',JSON.stringify(r,null,2));console.log(r);
