import {MathfieldElement} from 'mathlive';
import {ComputeEngine} from '@cortex-js/compute-engine';
import {Engine,WebGPUEngine,Scene,ArcRotateCamera,Vector3,HemisphericLight,MeshBuilder,Color4} from '@babylonjs/core';
MathfieldElement.fontsDirectory='./fonts';
const ce=new ComputeEngine();
MathfieldElement.computeEngine=ce;
const input=document.querySelector('#input'),answer=document.querySelector('#answer');
const width=document.querySelector('#width'),volume=document.querySelector('#volume');let canvas=document.querySelector('#canvas');
let engine,scene,mesh; const dbName='studop-p02-synthetic';
const renderState=()=>{const w=Number(width.value);if(!Number.isInteger(w)||w<1||w>8)return;volume.textContent=String(w*3*2);document.querySelector('#face').setAttribute('width',String(w*20));document.querySelector('svg').setAttribute('aria-label','Cuboid front face, width '+w+', height 3');if(mesh){mesh.scaling.x=w/2;scene.render();}};
width.addEventListener('input',renderState);
document.querySelector('#compute').addEventListener('click',async()=>{
  const latex=input.value;
  // Narrow qualification grammar, not a general-purpose learner evaluator.
  if(latex.length>64||!/^[0-9+*() -]+$/.test(latex)){answer.textContent='Unsupported';return;}
  try{const expression=ce.parse(latex);if(!expression.isValid){answer.textContent='Unsupported';return;}
    answer.textContent=String(expression.evaluate().valueOf());
    await window.MathJax.startup.promise;
    const node=await window.MathJax.tex2chtmlPromise(latex);
    document.querySelector('#notation').replaceChildren(node);
  }catch{answer.textContent='Unsupported';}
});
function openDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open(dbName,1);req.onupgradeneeded=()=>req.result.createObjectStore('attempts');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function save(){const db=await openDb();try{await new Promise((resolve,reject)=>{const tx=db.transaction('attempts','readwrite');tx.objectStore('attempts').put({width:Number(width.value),volume:Number(volume.textContent)},'sample');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});document.querySelector('#saved').textContent='Saved';}finally{db.close();}}
async function load(){const db=await openDb();try{return await new Promise((resolve,reject)=>{const r=db.transaction('attempts').objectStore('attempts').get('sample');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}finally{db.close();}}
document.querySelector('#save').addEventListener('click',()=>save().catch(()=>document.querySelector('#saved').textContent='Not saved'));
window.probe={load,mathJSON:()=>ce.parse(input.getValue()).json,dispose:()=>{scene?.dispose();engine?.dispose();mesh=undefined;},async webglEvidence(){
  if(!engine||engine.webGLVersion!==2||!mesh)throw Error('WebGL2 scene not initialized');
  let gl=canvas.getContext('webgl2');
  function frame(){
    renderState();mesh.computeWorldMatrix(true);scene.render();
    const pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL pixel read failed');
    let nonBackground=0,hash=2166136261;
    for(let i=0;i<pixels.length;i+=4){if(pixels[i]!==pixels[0]||pixels[i+1]!==pixels[1]||pixels[i+2]!==pixels[2])nonBackground++;for(let j=0;j<4;j++){hash=Math.imul(hash^pixels[i+j],16777619)>>>0;}}
    if(nonBackground<100)throw Error('No rendered geometry in framebuffer');
    return {size:mesh.getBoundingInfo().boundingBox.extendSizeWorld.scale(2).asArray(),volume:Number(volume.textContent),nonBackground,hash};
  }
  width.value='2';const initial=frame();width.value='4';const resized=frame();
  if(initial.hash===resized.hash)throw Error('Geometry change did not change pixels');
  const ext=gl.getExtension('WEBGL_lose_context');
  if(!ext)return {initial,resized,recovery:{status:'UNSUPPORTED',reason:'WEBGL_lose_context unavailable'}};
  function event(target,type,timeout){return new Promise((resolve,reject)=>{const handler=e=>{clearTimeout(timer);if(type==='webglcontextlost')e.preventDefault();resolve(e.type);};const timer=setTimeout(()=>{target.removeEventListener(type,handler);reject(Error(type+' timeout'));},timeout);target.addEventListener(type,handler,{once:true});});}
  const lost=event(canvas,'webglcontextlost',15000);ext.loseContext();await lost;
  if(!gl.isContextLost())throw Error('Context did not become lost');
  const restored=event(canvas,'webglcontextrestored',15000);
  // Browsers deliver loss asynchronously and require cancellation of the DOM event before restore.
  await new Promise(r=>setTimeout(r,500));
  ext.restoreContext();
  let mode='native-context-restoration',nativeError=null;
  try{await restored;if(gl.isContextLost())throw Error('Native context still lost');await new Promise(r=>setTimeout(r,100));await scene.whenReadyAsync();frame();}catch(e){
    nativeError=String(e);mode='fresh-canvas-recovery';
    // Real context loss has already been verified. Rebuild the scene from authoritative state
    // if native restoration is unavailable. Keep the native failure distinct in evidence.
    const replacement=canvas.cloneNode(false);
    canvas.replaceWith(replacement);canvas=replacement;
    try{scene?.dispose();engine?.dispose();}catch(error){console.warn('Lost-context disposal:',String(error));}
    mesh=undefined;scene=undefined;engine=undefined;
    const rebuilt=await window.probe.graphics('webgl2');
    if(rebuilt.status!=='PASS')throw Error('Fresh canvas recovery failed: '+JSON.stringify(rebuilt));
    gl=canvas.getContext('webgl2');
    if(!gl||gl.isContextLost())throw Error('Replacement context not usable');
  }
  await scene.whenReadyAsync();const after=frame();
  return {initial,resized,recovery:{status:'PASS',mode,nativeError,actualLossObserved:true,after}};
},async graphics(backend){
  try{
    if(backend==='webgpu'){if(!navigator.gpu)return {status:'UNSUPPORTED',reason:'navigator.gpu unavailable'};engine=new WebGPUEngine(canvas,{antialias:true});await engine.initAsync();}
    else if(backend==='webgl2'){const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true});if(!gl)return {status:'UNSUPPORTED',reason:'WebGL2 unavailable'};canvas.addEventListener('webglcontextlost',e=>e.preventDefault());engine=new Engine(canvas,true,{preserveDrawingBuffer:true,doNotHandleContextLost:false});if(engine.webGLVersion!==2)throw Error('Not WebGL2');}
    else {canvas.hidden=true;renderState();return {status:'PASS',backend:'semantic',volume:Number(volume.textContent)};}
    scene=new Scene(engine);scene.clearColor=new Color4(0.1,0.15,0.2,1);
    const camera=new ArcRotateCamera('camera',Math.PI/3,Math.PI/3,10,Vector3.Zero(),scene);
    new HemisphericLight('light',new Vector3(0,1,0),scene);
    mesh=MeshBuilder.CreateBox('cuboid',{width:2,height:3,depth:2},scene);
    renderState();await scene.whenReadyAsync();scene.render();
    mesh.computeWorldMatrix(true);
    const size=mesh.getBoundingInfo().boundingBox.extendSizeWorld.scale(2);
    return {status:'PASS',backend:engine.isWebGPU?'webgpu':'webgl2',size:[size.x,size.y,size.z],volume:Number(volume.textContent),vertices:mesh.getTotalVertices(),activeMeshes:scene.getActiveMeshes().length};
  }catch(e){return {status:'FAIL',reason:String(e)};}
}};
renderState();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(e=>console.error('Service worker',e));
