// Fixed first-party fixture decoder. Not a general asset importer.
const assert=(v,code)=>{if(!v)throw Error(code);};
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const hash=async b=>hex(await crypto.subtle.digest('SHA-256',b));
async function readBounded(name,max){
 const r=await fetch(new URL(name,location.href),{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(5000)});assert(r.ok&&r.body,'ASSET_FETCH_FAILED');const reader=r.body.getReader(),buf=new Uint8Array(max);let used=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;assert(used+value.length<=max,'ASSET_SIZE_LIMIT');buf.set(value,used);used+=value.length;}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 return buf.slice(0,used).buffer;
}
async function verified(name,meta){
 assert(meta&&Number.isInteger(meta.bytes)&&meta.bytes>0&&meta.bytes<=65536&&/^[0-9a-f]{64}$/.test(meta.sha256),'INVALID_ASSET_MANIFEST');
 const b=await readBounded(name,65536);assert(b.byteLength===meta.bytes&&await hash(b)===meta.sha256,'ASSET_INTEGRITY_FAILED');return b;
}
export function decodeGLB(b){
 assert(b.byteLength>=32&&b.byteLength<=65536,'INVALID_GLB_SIZE');const v=new DataView(b);assert(v.getUint32(0,true)===0x46546c67&&v.getUint32(4,true)===2&&v.getUint32(8,true)===b.byteLength,'INVALID_GLB_HEADER');
 const jl=v.getUint32(12,true),bin=20+jl;assert(jl>0&&jl%4===0&&bin+8<=b.byteLength&&v.getUint32(16,true)===0x4e4f534a,'INVALID_GLB_JSON');
 const doc=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(b,20,jl)));
 const bl=v.getUint32(bin,true),start=bin+8;assert(v.getUint32(bin+4,true)===0x004e4942&&start+bl===b.byteLength&&bl===140,'INVALID_GLB_BINARY');
 assert(doc.asset?.version==='2.0'&&doc.buffers?.length===1&&doc.buffers[0].byteLength===bl&&!Object.hasOwn(doc.buffers[0],'uri')&&doc.scene===0&&doc.scenes?.length===1&&doc.scenes[0].nodes?.join(',')==='0'&&doc.nodes?.length===1&&Object.keys(doc.nodes[0]).length===1&&doc.nodes[0].mesh===0&&!doc.extensionsRequired,'UNSUPPORTED_GLB_CONTRACT');
 const p=doc.meshes?.[0]?.primitives?.[0];assert(doc.meshes.length===1&&doc.meshes[0].primitives.length===1&&p?.mode===4&&p.indices===3&&p.attributes?.POSITION===0&&p.attributes?.NORMAL===1&&p.attributes?.TEXCOORD_0===2,'INVALID_GLB_PRIMITIVE');
 assert(doc.accessors?.length===4&&doc.bufferViews?.length===4,'INVALID_GLB_ACCESSORS');
 const definitions=[[0,48,5126,4,'VEC3',34962],[48,48,5126,4,'VEC3',34962],[96,32,5126,4,'VEC2',34962],[128,12,5123,6,'SCALAR',34963]];
 for(const [i,[offset,length,type,count,shape,target]] of definitions.entries()){const a=doc.accessors[i],w=doc.bufferViews[i];assert(a.bufferView===i&&a.componentType===type&&a.count===count&&a.type===shape&&!a.sparse&&!a.normalized&&(a.byteOffset??0)===0&&w.buffer===0&&w.byteOffset===offset&&w.byteLength===length&&w.target===target&&!w.byteStride,'UNSUPPORTED_GLB_ACCESSOR');}
 const floats=(offset,count)=>Array.from({length:count},(_,i)=>v.getFloat32(start+offset+i*4,true));
 const positions=floats(0,12),normals=floats(48,12),uvs=floats(96,8),indices=Array.from({length:6},(_,i)=>v.getUint16(start+128+2*i,true));
 assert(positions.join(',')==='-12,0,-12,12,0,-12,12,0,12,-12,0,12'&&normals.every((x,i)=>x===(i%3===1?1:0))&&uvs.join(',')==='0,0,1,0,1,1,0,1'&&indices.join(',')==='0,2,1,0,3,2','INVALID_GLB_GEOMETRY');
 return {positions,normals,uvs,indices};
}
export async function decodeKTX2(b,rawSha){
 assert(b.byteLength>=196&&b.byteLength<=65536,'INVALID_KTX2_SIZE');const v=new DataView(b);
 assert(hex(b.slice(0,12))==='ab4b5458203230bb0d0a1a0a','INVALID_KTX2_IDENTIFIER');
 const header=Array.from({length:9},(_,i)=>v.getUint32(12+i*4,true));assert(header.join(',')==='37,1,64,64,0,0,1,1,3','UNSUPPORTED_KTX2_FORMAT');
 assert(v.getUint32(48,true)===104&&v.getUint32(52,true)===92&&v.getUint32(56,true)===0&&v.getUint32(60,true)===0&&v.getBigUint64(64,true)===0n&&v.getBigUint64(72,true)===0n,'INVALID_KTX2_INDEX');
 const offset=Number(v.getBigUint64(80,true)),length=Number(v.getBigUint64(88,true)),raw=Number(v.getBigUint64(96,true));assert(offset===196&&length>0&&offset+length===b.byteLength&&raw===16384&&v.getUint32(104,true)===92&&v.getUint32(108,true)===0&&v.getUint16(112,true)===2&&v.getUint16(114,true)===88&&v.getUint32(116,true)===0x00010101&&v.getUint32(120,true)===0&&v.getUint32(124,true)===4&&v.getUint32(128,true)===0,'INVALID_KTX2_LEVEL');
 for(const [i,ch] of [0,1,2,15].entries()){const p=132+16*i;assert(v.getUint16(p,true)===i*8&&v.getUint8(p+2)===7&&v.getUint8(p+3)===ch&&v.getUint32(p+4,true)===0&&v.getUint32(p+8,true)===0&&v.getUint32(p+12,true)===255,'INVALID_KTX2_DFD');}
 const reader=new Blob([b.slice(offset)]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),pixels=new Uint8Array(raw);let used=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;assert(used+value.length<=raw,'KTX2_INFLATION_LIMIT');pixels.set(value,used);used+=value.length;}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 assert(used===raw&&await hash(pixels)===rawSha,'KTX2_PIXEL_INTEGRITY_FAILED');return {pixels,width:64,height:64};
}
export async function loadDecorativeAssets(){
 const m=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBounded('p10-assets.json',4096)));
 assert(m.version==='p10-fixture-v1'&&m.texture?.rawBytes===16384&&/^[0-9a-f]{64}$/.test(m.texture.rawSha256),'INVALID_ASSET_MANIFEST');
 const [glb,ktx]=await Promise.all([verified('p10-floor.glb',m.assets?.['p10-floor.glb']),verified('p10-floor.ktx2',m.assets?.['p10-floor.ktx2'])]);return {geometry:decodeGLB(glb),texture:await decodeKTX2(ktx,m.texture.rawSha256),manifest:m};
}
