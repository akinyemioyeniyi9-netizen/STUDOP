import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const assets=JSON.parse(await readFile('apps/web/public/brand/manifest.json','utf8'));
for(const x of assets.assets){const b=await readFile('apps/web/public/brand/'+x.file);if(createHash('sha256').update(b).digest('hex')!==x.sha256)throw Error('Brand asset hash mismatch '+x.file);}
const commit='97b86ff6f36da243cc5de16185f9e82eebec2970';
const fonts=[['PlayfairDisplay.ttf','ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf','7a09eb71f10622fd083134ac9ed46f59b21bee18'],['Lato-Regular.ttf','ofl/lato/Lato-Regular.ttf','0f3d0f837d24834b9b5b0a6b735459c56f5e75c3'],['Lato-Bold.ttf','ofl/lato/Lato-Bold.ttf','1d23c7066e095b5bff2c373d4064dc4f33659783'],['Playfair-OFL.txt','ofl/playfairdisplay/OFL.txt','13153890847ba9bde8a852596d1515261156e474'],['Lato-OFL.txt','ofl/lato/OFL.txt','98383e3d835a5c5aea988a74b569193a30dcbcec']];
await mkdir('apps/web/public/fonts',{recursive:true});
const report=[];
for(const [name,path,expected] of fonts){const url='https://raw.githubusercontent.com/google/fonts/'+commit+'/'+path;const r=await fetch(url,{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error(name+' '+r.status);const b=Buffer.from(await r.arrayBuffer());const sha=createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');if(sha!==expected)throw Error(name+' upstream blob mismatch');await writeFile('apps/web/public/fonts/'+name,b);report.push({name,url,gitBlob:sha,sha256:createHash('sha256').update(b).digest('hex'),bytes:b.length});}
await mkdir('evidence-ci',{recursive:true});await writeFile('evidence-ci/brand-assets.json',JSON.stringify({assets:assets.assets,fonts:report},null,2));await writeFile('apps/web/public/fonts/provenance.json',JSON.stringify(report,null,2));console.log(JSON.stringify({brandAssets:assets.assets.length,fonts:report}));
