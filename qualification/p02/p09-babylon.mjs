// Candidate reference 3D adapter; render only, no authority over mathematics.
import {Engine,Scene,ArcRotateCamera,Vector3,HemisphericLight,MeshBuilder,StandardMaterial,Color3,Color4} from '@babylonjs/core';
export async function createCuboidView(canvas,onLost){
 const gl=canvas.getContext('webgl2',{preserveDrawingBuffer:true,antialias:true});
 if(!gl)return {status:'unsupported',code:'WEBGL2_UNAVAILABLE'};
 let engine,scene,disposed=false;
 const lost=e=>{e.preventDefault();onLost();};
 canvas.addEventListener('webglcontextlost',lost);
 try{
  engine=new Engine(gl,true,{preserveDrawingBuffer:true,stencil:true,disableWebGL2Support:false});
  if(engine.webGLVersion!==2)throw Error('WEBGL2_REQUIRED');
  scene=new Scene(engine);scene.clearColor=new Color4(.969,.953,.918,1);
  const camera=new ArcRotateCamera('reference-camera',Math.PI/4,Math.PI/3,19,Vector3.Zero(),scene);
  camera.lowerRadiusLimit=6;camera.upperRadiusLimit=30;camera.minZ=.1;camera.maxZ=100;
  const light=new HemisphericLight('reference-light',new Vector3(0,1,0),scene);light.intensity=.9;
  const mesh=MeshBuilder.CreateBox('exact-cuboid',{size:1},scene);
  const material=new StandardMaterial('academic-wine',scene);material.diffuseColor=new Color3(.478,.055,.18);mesh.material=material;mesh.enableEdgesRendering();mesh.edgesWidth=3;mesh.edgesColor=new Color4(.1,.05,.08,1);
  const apply=(geometry,view)=>{if(disposed)return;mesh.scaling.set(geometry.width,geometry.height,geometry.depth);mesh.computeWorldMatrix(true);camera.alpha=view.orbit*Math.PI/180;camera.beta=(90-view.elevation)*Math.PI/180;camera.radius=Math.max(10,Math.hypot(geometry.width,geometry.height,geometry.depth)*1.9)/view.zoom;scene.render();};
  const dispose=()=>{if(disposed)return;disposed=true;canvas.removeEventListener('webglcontextlost',lost);scene.dispose();engine.dispose();};
  const evidence=()=>{if(disposed||gl.isContextLost())return null;scene.render();const p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);if(gl.getError()!==gl.NO_ERROR)throw Error('PIXEL_READ_FAILED');let nonBackground=0,hash=2166136261;for(let i=0;i<p.length;i+=4){if(p[i]!==p[0]||p[i+1]!==p[1]||p[i+2]!==p[2])nonBackground++;for(let k=0;k<4;k++)hash=Math.imul(hash^p[i+k],16777619)>>>0;}return {backend:'webgl2',vertices:mesh.getTotalVertices(),size:mesh.getBoundingInfo().boundingBox.extendSizeWorld.scale(2).asArray(),nonBackground,hash};};
  await scene.whenReadyAsync();return {status:'valid',apply,dispose,evidence};
 }catch(e){canvas.removeEventListener('webglcontextlost',lost);scene?.dispose();engine?.dispose();return {status:'unsupported',code:'WEBGL2_INITIALISATION_FAILED',reason:String(e)};}
}
