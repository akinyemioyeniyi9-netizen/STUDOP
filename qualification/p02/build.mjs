import {build} from 'esbuild';
import {cp,mkdir,rm,writeFile,readdir,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {generateSW} from 'workbox-build';
await rm('dist',{recursive:true,force:true});await mkdir('dist',{recursive:true});
const built=await build({metafile:true,entryPoints:['probe.mjs'],bundle:true,format:'esm',outfile:'dist/probe.js',minify:true,loader:{'.woff2':'file','.woff':'file','.ttf':'file'}});
await mkdir('evidence',{recursive:true});await writeFile('evidence/browser-bundle-metafile.json',JSON.stringify(built.metafile,null,2));
await cp('index.html','dist/index.html');await cp('node_modules/mathlive/fonts','dist/fonts',{recursive:true});await cp('node_modules/mathjax/es5','dist/mathjax',{recursive:true});
async function files(dir){const result=[];for(const e of await readdir('dist/'+dir,{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())result.push(...await files(p));else if(e.isFile())result.push(p);}return result;}
// Use a deterministic explicit manifest rather than the incompatible transitive glob API.
const paths=['index.html','probe.js','mathjax/tex-mml-chtml.js',...await files('fonts'),...await files('mathjax/output/chtml/fonts/woff-v2')].sort();
const entries=[];let bytes=0;
for(const path of paths){const data=await readFile('dist/'+path);if(data.length>20*1024*1024)throw Error('Oversized offline asset: '+path);bytes+=data.length;entries.push({url:path,revision:createHash('sha256').update(data).digest('hex')});}
if(entries.length<4)throw Error('Incomplete precache manifest');
const r=await generateSW({globDirectory:'dist',globPatterns:[],additionalManifestEntries:entries,swDest:'dist/sw.js',clientsClaim:true,skipWaiting:true});
if(r.warnings.length)throw Error(r.warnings.join('\n'));if(r.count!==entries.length)throw Error('Workbox manifest count mismatch: '+r.count+' versus '+entries.length);
await mkdir('evidence',{recursive:true});await writeFile('evidence/precache.json',JSON.stringify({...r,explicitManifest:entries,assetBytes:bytes},null,2));console.log(JSON.stringify({manifestCount:entries.length,assetBytes:bytes,workboxCount:r.count}));
