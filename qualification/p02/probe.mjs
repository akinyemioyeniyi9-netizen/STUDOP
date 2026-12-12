import {MathfieldElement} from 'mathlive';
import {ComputeEngine} from '@cortex-js/compute-engine';
import {Engine,WebGPUEngine,Scene,ArcRotateCamera,Vector3,HemisphericLight,MeshBuilder,Color4} from '@babylonjs/core';
MathfieldElement.fontsDirectory='./fonts';
const ce=new ComputeEngine(),input=document.querySelector('#input'),answer=document.querySelector('#answer');
const width=document.querySelector('#width'),volume=document.querySelector('#volume'),canvas=document.querySelector('#canvas');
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
window.probe={load,mathJSON:()=>input.getValue('math-json'),dispose:()=>{scene?.dispose();engine?.dispose();mesh=undefined;},async graphics(backend){
  try{
    if(backend==='webgpu'){if(!navigator.gpu)return {status:'UNSUPPORTED',reason:'navigator.gpu unavailable'};engine=new WebGPUEngine(canvas,{antialias:true});await engine.initAsync();}
    else if(backend==='webgl2'){if(!canvas.getContext('webgl2'))return {status:'UNSUPPORTED',reason:'WebGL2 unavailable'};engine=new Engine(canvas,true);if(engine.webGLVersion!==2)throw Error('Not WebGL2');}
    else {canvas.hidden=true;renderState();return {status:'PASS',backend:'semantic',volume:Number(volume.textContent)};}
    scene=new Scene(engine);scene.clearColor=new Color4(0.1,0.15,0.2,1);
    const camera=new ArcRotateCamera('camera',Math.PI/3,Math.PI/3,10,Vector3.Zero(),scene);
    new HemisphericLight('light',new Vector3(0,1,0),scene);
    mesh=MeshBuilder.CreateBox('cuboid',{width:2,height:3,depth:2},scene);
    renderState();await scene.whenReadyAsync();scene.render();
    const size=mesh.getBoundingInfo().boundingBox.extendSizeWorld.scale(2);
    return {status:'PASS',backend:engine.isWebGPU?'webgpu':'webgl2',size:[size.x,size.y,size.z],volume:Number(volume.textContent),vertices:mesh.getTotalVertices(),activeMeshes:scene.getActiveMeshes().length};
  }catch(e){return {status:'FAIL',reason:String(e)};}
}};
renderState();if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(e=>console.error('Service worker',e));
