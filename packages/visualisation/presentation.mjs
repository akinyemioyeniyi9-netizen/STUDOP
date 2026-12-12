// P10 presentation policy; never changes SVE state or assessment.
const freeze=o=>Object.freeze(o);
export const PROFILES=freeze(Object.fromEntries([
 ['Ultra',2,2048,true,60],['High',1.5,1024,true,60],['Standard',1,512,true,30],['Lite',.75,0,false,30],['Accessible',0,0,false,0]
].map(([name,pixelRatio,shadowSize,antialias,targetFps])=>[name,freeze({name,pixelRatio,shadowSize,antialias,targetFps})])));
export const DEFAULT_PREFERENCES=freeze({profile:'Auto',reducedMotion:false,mute:true});
export function preferences(value){
 if(!value||typeof value!=='object'||Array.isArray(value)||!['Auto',...Object.keys(PROFILES)].includes(value.profile)||typeof value.reducedMotion!=='boolean'||typeof value.mute!=='boolean')return {status:'invalid',code:'INVALID_PREFERENCES'};
 return {status:'valid',value:freeze({profile:value.profile,reducedMotion:value.reducedMotion,mute:value.mute})};
}
export function chooseProfile(p,capabilities={}){
 const v=preferences(p);if(v.status!=='valid')return v;
 const {profile}=v.value;
 if(profile!=='Auto')return {status:'valid',value:PROFILES[profile]};
 if(capabilities.gpu===false)return {status:'valid',value:PROFILES.Accessible};
 return {status:'valid',value:PROFILES[typeof capabilities.width==='number'&&capabilities.width<768?'Lite':'Standard']};
}
export function backendOrder(profile,requested='auto'){
 if(!Object.hasOwn(PROFILES,profile)||!['auto','webgpu','webgl2','semantic'].includes(requested))return [];
 if(profile==='Accessible'||requested==='semantic')return ['semantic'];
 return requested==='webgl2'?['webgl2','semantic']:['webgpu','webgl2','semantic'];
}
export function renderSize(width,height,dpr,profile){
 if(!Object.hasOwn(PROFILES,profile)||![width,height,dpr].every(x=>typeof x==='number'&&Number.isFinite(x)&&x>0))return {status:'invalid',code:'INVALID_RENDER_SIZE'};
 if(profile==='Accessible')return {status:'unsupported',code:'SEMANTIC_ONLY'};
 const ratio=Math.min(dpr,PROFILES[profile].pixelRatio),scale=Math.min(ratio,1920/width,1080/height);
 return {status:'valid',value:{width:Math.max(1,Math.round(width*scale)),height:Math.max(1,Math.round(height*scale)),ratio:scale}};
}
export function downgrade(profile,frames){
 if(!Object.hasOwn(PROFILES,profile)||!Array.isArray(frames)||frames.length<30||frames.length>600||frames.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<=0))return profile;
 const p=PROFILES[profile];if(!p.targetFps)return profile;
 const ordered=[...frames].sort((a,b)=>a-b),p90=ordered[Math.ceil(ordered.length*.9)-1];
 if(p90<=1000/p.targetFps*1.25)return profile;
 return ({Ultra:'High',High:'Standard',Standard:'Lite',Lite:'Accessible',Accessible:'Accessible'})[profile];
}
// Layer-count explanation uses integer counts only. Full volume remains authoritative SVE output.
export function layerEvidence(geometry,step){
 if(!geometry||!['width','height','depth'].every(k=>Number.isInteger(geometry[k])&&geometry[k]>=1&&geometry[k]<=8)||!Number.isInteger(step)||step<0||step>geometry.depth)return {status:'invalid',code:'INVALID_LAYER_STEP'};
 return {status:'valid',value:freeze({step,totalLayers:geometry.depth,perLayer:geometry.width*geometry.height,count:geometry.width*geometry.height*step,full:geometry.width*geometry.height*geometry.depth})};
}
export function playback(depth,step=0){if(!Number.isInteger(depth)||depth<1||depth>8||!Number.isInteger(step)||step<0||step>depth)return {status:'invalid',code:'INVALID_PLAYBACK'};return {status:'valid',value:freeze({depth,step,playing:false})};}
export function playIntent(state,intent,reduced=false){
 if(!state||playback(state.depth,state.step).status!=='valid'||typeof state.playing!=='boolean')return {status:'invalid',code:'INVALID_PLAYBACK'};
 let {depth,step,playing}=state;
 switch(intent){case 'play':if(reduced)return {status:'valid',value:freeze({depth,step,playing:false})};if(step===depth)step=0;playing=true;break;
 case 'pause':playing=false;break;case 'tick':if(playing&&!reduced){step=Math.min(depth,step+1);playing=step<depth;}else playing=false;break;
 case 'step':step=Math.min(depth,step+1);playing=false;break;case 'back':step=Math.max(0,step-1);playing=false;break;
 case 'replay':step=0;playing=false;break;default:return {status:'invalid',code:'UNKNOWN_PLAY_INTENT'};}
 return {status:'valid',value:freeze({depth,step,playing})};
}
