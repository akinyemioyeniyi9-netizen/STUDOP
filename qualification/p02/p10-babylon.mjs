// P10 PBR procedural cuboid. No mathematical quantities derived from meshes.
import {Engine,WebGPUEngine,Scene,ArcRotateCamera,Vector3,HemisphericLight,DirectionalLight,MeshBuilder,PBRMaterial,ShadowGenerator,EngineStore,Mesh,VertexData,RawTexture,Texture,Color3,Color4} from '@babylonjs/core';
import {loadDecorativeAssets} from './p10-assets.mjs';
import {PROFILES,renderSize} from '../../packages/visualisation/presentation.mjs';
export const liveEngineCount=()=>EngineStore.Instances.length;
async function bounded(promise,ms,code){let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(code)),ms);})]);}finally{clearTimeout(timer);}}
export async function createPremiumView(canvas,backend,profile,onLost){
 const settings=PROFILES[profile];let engine,scene,disposed=false,losing=false,gl=null,lossObserver;
 const loss=()=>{if(!disposed&&!losing){losing=true;onLost();}};
 const domLost=e=>{e.preventDefault();loss();};
 const cleanup=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',domLost);if(lossObserver)engine?.onContextLostObservable.remove(lossObserver);try{scene?.dispose();}finally{engine?.dispose();}};
 try{
  if(backend==='webgpu'){
   if(!navigator.gpu)return {status:'unsupported',code:'WEBGPU_UNAVAILABLE'};
   // Application owns fallback/rebuild; prevent competing Babylon automatic restoration.
   const adapter=await bounded(navigator.gpu.requestAdapter(),10000,'WEBGPU_ADAPTER_TIMEOUT');
   if(!adapter)return {status:'unsupported',code:'WEBGPU_ADAPTER_UNAVAILABLE'};
   console.info('WEBGPU_ADAPTER',JSON.stringify({vendor:adapter.info?.vendor,architecture:adapter.info?.architecture,device:adapter.info?.device,description:adapter.info?.description,isFallbackAdapter:adapter.info?.isFallbackAdapter}));
   engine=new WebGPUEngine(canvas,{antialias:settings.antialias,enableAllFeatures:false,doNotHandleContextLost:true});
   const pending=engine.initAsync();let timedOut=false;
   try{await bounded(pending,15000,'WEBGPU_INIT_TIMEOUT');}catch(e){timedOut=true;void pending.then(()=>{try{engine._device?.destroy();engine.dispose();}catch{}},()=>{});throw e;}
   if(!timedOut&&engine._device){const device=engine._device;void device.lost.then(info=>{if(!disposed){console.warn('WEBGPU_LOST',info.reason,info.message);loss();}}).catch(e=>console.warn('WEBGPU_LOSS_MONITOR',String(e)));}
  }else if(backend==='webgl2'){
   gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:settings.antialias,stencil:true});
   if(!gl)return {status:'unsupported',code:'WEBGL2_UNAVAILABLE'};
   engine=new Engine(gl,settings.antialias,{preserveDrawingBuffer:true,stencil:true,disableWebGL2Support:false,doNotHandleContextLost:true});
   if(engine.webGLVersion!==2)throw Error('WEBGL2_REQUIRED');
   canvas.addEventListener('webglcontextlost',domLost);
  }else return {status:'unsupported',code:'UNKNOWN_BACKEND'};
  // Babylon can assign a tabIndex during engine setup. The canvas is a redundant,
  // noninteractive visual; all camera and mathematical actions use named DOM controls.
  canvas.inert=true;canvas.tabIndex=-1;
  lossObserver=engine.onContextLostObservable.add(loss);
  scene=new Scene(engine);scene.clearColor=new Color4(.969,.953,.918,1);
  const camera=new ArcRotateCamera('camera',Math.PI/4,Math.PI/3,18,new Vector3(0,1,0),scene);
  camera.minZ=.1;camera.maxZ=100;
  const fill=new HemisphericLight('ambient',new Vector3(0,1,.3),scene);fill.intensity=.85;fill.groundColor=new Color3(.45,.39,.42);
  const key=new DirectionalLight('key',new Vector3(-.6,-1,.45),scene);key.position.set(8,14,-10);key.intensity=2.4;
  let floor,assetEvidence={status:'procedural-fallback',reason:'Lite profile skips decorative assets'},texture=null;
  const base=new PBRMaterial('warm-matte-floor',scene);base.albedoColor=new Color3(.86,.81,.73);base.metallic=0;base.roughness=.9;base.backFaceCulling=false;
  if(profile!=='Lite'){try{const assets=await loadDecorativeAssets();const data=new VertexData();Object.assign(data,assets.geometry);floor=new Mesh('verified-glb-floor',scene);data.applyToMesh(floor);texture=RawTexture.CreateRGBATexture(assets.texture.pixels,64,64,scene,true,false,Texture.TRILINEAR_SAMPLINGMODE);texture.gammaSpace=false;texture.uScale=4;texture.vScale=4;base.albedoTexture=texture;assetEvidence={status:'verified',manifest:assets.manifest};}catch(e){floor?.dispose();floor=null;texture?.dispose();texture=null;base.albedoTexture=null;assetEvidence={status:'procedural-fallback',reason:String(e)};}}
  floor??=MeshBuilder.CreateGround('floor',{width:24,height:24,subdivisions:1},scene);floor.position.y=-.025;floor.receiveShadows=true;floor.material=base;
  const wine=new PBRMaterial('academic-wine',scene);wine.albedoColor=new Color3(.478,.055,.18);wine.metallic=0;wine.roughness=.32;
  const uncounted=new PBRMaterial('uncounted-layer',scene);uncounted.albedoColor=new Color3(.72,.65,.67);uncounted.metallic=0;uncounted.roughness=.74;
  // One indexed box per layer; at most 8. Reuse across updates, not per-frame allocation.
  const layers=[];for(let i=0;i<8;i++){const m=i===0?MeshBuilder.CreateBox('layer-0',{size:1},scene):layers[0].clone('layer-'+i);m.material=wine;m.enableEdgesRendering();m.edgesWidth=2;m.edgesColor=new Color4(.16,.07,.10,1);m.setEnabled(false);layers.push(m);}
  let shadow=null;if(settings.shadowSize){shadow=new ShadowGenerator(settings.shadowSize,key);shadow.usePercentageCloserFiltering=true;shadow.bias=.0005;shadow.normalBias=.02;for(const m of layers)shadow.addShadowCaster(m);}
  let current=null,ready=false;
  // On-demand rendering still requires complete engine frames. In WebGPU,
  // the swap-chain texture expires at the browser's presentation boundary.
  // Submit all drawing and optional readback in the same JS turn, before
  // yielding or resizing. Do not retain pending commands for a later event.
  function frame(readWidth=0,readHeight=0){
   if(disposed||losing||!ready)return null;
   engine.beginFrame();
   try{scene.render();return readWidth&&readHeight?engine.readPixels(0,0,readWidth,readHeight,true,true):null;}
   finally{engine.endFrame();}
  }
  function resize(){const rect=canvas.getBoundingClientRect();const s=renderSize(Math.max(1,rect.width),Math.max(1,rect.width*9/16),window.devicePixelRatio||1,profile).value;if(canvas.width!==s.width||canvas.height!==s.height)engine.setSize(s.width,s.height,true);}
  function apply(g,view,step=g.depth){if(disposed||losing)return;current={g:{...g},view:{...view},step};resize();for(let i=0;i<layers.length;i++){const m=layers[i];m.setEnabled(i<g.depth);if(i>=g.depth)continue;m.scaling.set(g.width,g.height,1);m.position.set(0,g.height/2,i-(g.depth-1)/2);m.material=i<step?wine:uncounted;m.computeWorldMatrix(true);}
   camera.target.set(0,g.height/2,0);camera.alpha=view.orbit*Math.PI/180;camera.beta=(90-view.elevation)*Math.PI/180;camera.radius=Math.max(10,Math.hypot(g.width,g.height,g.depth)*2.2)/view.zoom;frame();
  }
  const evidence=async()=>{if(disposed||losing||!current||!ready)return null;const w=engine.getRenderWidth(),h=engine.getRenderHeight();const raw=await frame(w,h);const p=new Uint8Array(raw.buffer,raw.byteOffset,raw.byteLength);let nonBackground=0,hash=2166136261;for(let i=0;i+3<p.length;i+=4){if(p[i]!==p[0]||p[i+1]!==p[1]||p[i+2]!==p[2])nonBackground++;for(let k=0;k<4;k++)hash=Math.imul(hash^p[i+k],16777619)>>>0;}
   const visible=layers.filter(m=>m.isEnabled()&&m.isVisible),bounds=visible.map(m=>m.getBoundingInfo().boundingBox);const size=['x','y','z'].map(k=>Math.max(...bounds.map(b=>b.maximumWorld[k]))-Math.min(...bounds.map(b=>b.minimumWorld[k])));
   return {backend,profile,size,vertices:visible.reduce((sum,m)=>sum+m.getTotalVertices(),0),layers:visible.length,uniqueLayerGeometries:new Set(visible.map(m=>m.geometry)).size,layerSizes:bounds.map(b=>b.extendSizeWorld.scale(2).asArray()),highlighted:visible.filter(m=>m.material===wine).length,pbr:wine.getClassName()==='PBRMaterial',decorativeAssets:{...assetEvidence,meshVertices:floor.getTotalVertices(),meshIndices:floor.getTotalIndices(),textureReady:texture?.isReady()??false,textureSize:texture?[texture.getSize().width,texture.getSize().height]:null},shadowSize:shadow?.getShadowMap()?.getSize().width??0,width:w,height:h,nonBackground,hash,bytes:p.length};};
  async function benchmark(frames=30){const durations=[],intervals=[];let last=null;for(let i=0;i<frames;i++){const timestamp=await new Promise(r=>requestAnimationFrame(r));if(last!==null)intervals.push(timestamp-last);last=timestamp;if(disposed||losing)break;const start=performance.now();await frame(1,1);durations.push(Math.max(.001,performance.now()-start));}return {durations,intervals};}
  const resizeHandler=()=>{if(current)apply(current.g,current.view,current.step);};
  window.addEventListener('resize',resizeHandler);
  const dispose=()=>{window.removeEventListener('resize',resizeHandler);cleanup();};
  return {status:'valid',apply,evidence,benchmark,dispose,ready:async()=>{await bounded(scene.whenReadyAsync(),15000,'GRAPHICS_READY_TIMEOUT');if(disposed||losing)throw Error('GRAPHICS_LOST_BEFORE_READY');ready=true;frame();},loseWebGL:()=>{const ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();return true;}};
 }catch(e){cleanup();return {status:'unsupported',code:'GRAPHICS_INITIALISATION_FAILED',reason:String(e)};}
}
