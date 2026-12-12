import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';import {mkdtempSync,readFileSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join} from 'node:path';import {createHash} from 'node:crypto';import {decodeGLB,decodeKTX2} from '../qualification/p02/p10-assets.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),ab=b=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength);
test('P10 reproducible first-party GLB/KTX2 build, actual bounded decode, corruption controls',async()=>{
 const first=mkdtempSync(join(tmpdir(),'studop-p10-assets-')),second=mkdtempSync(join(tmpdir(),'studop-p10-assets-'));
 try{
  const m=JSON.parse(execFileSync('python3',['qualification/p02/p10-build-assets.py',first],{encoding:'utf8'})),again=JSON.parse(execFileSync('python3',['qualification/p02/p10-build-assets.py',second],{encoding:'utf8'}));assert.deepEqual(m,again);
  for(const [name,meta] of Object.entries(m.assets)){const b=readFileSync(join(first,name));assert.deepEqual(b,readFileSync(join(second,name)));assert.equal(hash(b),meta.sha256);assert.equal(b.length,meta.bytes);}
  const glb=readFileSync(join(first,'p10-floor.glb')),ktx=readFileSync(join(first,'p10-floor.ktx2')),g=decodeGLB(ab(glb));assert.equal(g.positions.length,12);assert.equal(g.normals.length,12);assert.equal(g.indices.length,6);assert.deepEqual(g.indices,[0,2,1,0,3,2]);assert.equal(new Set(g.indices).size,4);
  const image=await decodeKTX2(ab(ktx),m.texture.rawSha256);assert.equal(image.width,64);assert.equal(image.height,64);assert.equal(image.pixels.length,16384);assert.ok(ktx.length<16384);assert.equal(hash(image.pixels),m.texture.rawSha256);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){const expected=((x>>3)^(y>>3))&1?[232,224,213,255]:[225,216,203,255];assert.deepEqual(Array.from(image.pixels.subarray((y*64+x)*4,(y*64+x)*4+4)),expected);}
  const bad=Buffer.from(glb);bad.writeUInt32LE(3,4);assert.throws(()=>decodeGLB(ab(bad)),/INVALID_GLB_HEADER/);
  const badKtx=Buffer.from(ktx);badKtx.writeUInt32LE(2,44);await assert.rejects(decodeKTX2(ab(badKtx),m.texture.rawSha256),/UNSUPPORTED_KTX2_FORMAT/);
  await assert.rejects(decodeKTX2(ab(ktx.subarray(0,-1)),m.texture.rawSha256),/INVALID_KTX2_LEVEL/);
  await assert.rejects(decodeKTX2(ab(ktx),'0'.repeat(64)),/KTX2_PIXEL_INTEGRITY_FAILED/);
  console.log(JSON.stringify({assetQualification:{glbBytes:glb.length,ktx2Bytes:ktx.length,rawTextureBytes:16384,verifiedPixels:4096,negativeControls:4,status:'PASS'}}));
 }finally{rmSync(first,{recursive:true,force:true});rmSync(second,{recursive:true,force:true});}
});
