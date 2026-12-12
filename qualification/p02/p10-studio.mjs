import {SCENES,createScene,dispatch,outputs} from '../../packages/visualisation/scene.mjs';
import {renderSVG,pointFromPointer} from '../../packages/visualisation/svg.mjs';
import {createCue} from './p10-cue.mjs';
import {PROFILES,DEFAULT_PREFERENCES,preferences,chooseProfile,backendOrder,layerEvidence,playback,playIntent,downgrade} from '../../packages/visualisation/presentation.mjs';
const $=id=>document.getElementById(id),svg=$('visual'),controls=$('controls'),select=$('scene-select');
let state,view=null,request=0,drag=false,animation=null,timer=null,activeProfile=null,activeBackend=null,loadedModule=null;const fields=new Map();
const prefKey='studop-p10-graphics-candidate',media=matchMedia('(prefers-reduced-motion: reduce)');
const cue=createCue();let pref=DEFAULT_PREFERENCES,storageOK=true;
try{const raw=localStorage.getItem(prefKey);if(raw){const p=preferences(JSON.parse(raw));if(p.status==='valid')pref=p.value;else storageOK=false;}}catch{storageOK=false;}
const reduced=()=>pref.reducedMotion||media.matches;
function prefsUI(){$('profile').value=pref.profile;$('reduced-motion').checked=pref.reducedMotion;$('mute').checked=pref.mute;$('pref-status').textContent=storageOK?(media.matches?'System reduced motion is active.':'Graphics preferences are local to this device.'):'Preferences could not be restored or saved; changes apply for this session.';}
function savePrefs(){const p=preferences({profile:$('profile').value,reducedMotion:$('reduced-motion').checked,mute:$('mute').checked});if(p.status!=='valid')return;const profileChanged=p.value.profile!==pref.profile;pref=p.value;if(pref.mute)cue.stop();try{localStorage.setItem(prefKey,JSON.stringify(pref));storageOK=true;}catch{storageOK=false;}prefsUI();if(reduced())animationAction('pause');if(profileChanged&&(view||$('enable-gpu').disabled))stopGPU('Graphics settings changed. Enable 3D to apply them.');}
function clearTimer(){if(timer!==null){clearTimeout(timer);timer=null;}}
function renderLayers(){if(state?.id!=='cuboid'||!animation)return;const g=outputs(state).value.geometry,e=layerEvidence(g,animation.step).value;$('layer-summary').textContent=e.step+' of '+e.totalLayers+' layers counted · '+e.perLayer+' unit cubes per layer · '+e.count+' counted of '+e.full+' total cm³.';$('layer-diagram').setAttribute('aria-label',e.step+' of '+e.totalLayers+' layers counted');$('layer-diagram').replaceChildren(...Array.from({length:e.totalLayers},(_,i)=>{const span=document.createElement('span');span.className='layer-token'+(i<e.step?' counted':'');span.textContent=String(i+1);span.setAttribute('aria-hidden','true');return span;}));$('play').disabled=reduced()||animation.playing;$('pause').disabled=!animation.playing;$('previous-layer').disabled=animation.step===0;$('next-layer').disabled=animation.step===animation.depth;view?.apply(g,state.camera,animation.step);}
function animationAction(intent){if(!animation||state?.id!=='cuboid')return;clearTimer();animation=playIntent(animation,intent,reduced()).value;renderLayers();if(animation.playing)timer=setTimeout(()=>animationAction('tick'),700);}
function syncAnimation(previous){if(state.id!=='cuboid'){clearTimer();animation=null;return;}const g=outputs(state).value.geometry;const changed=!previous||previous.id!=='cuboid'||['width','height','depth'].some(k=>previous.params[k]!==state.params[k]);if(changed){clearTimer();animation=playback(g.depth,g.depth).value;}}

const messages={OUT_OF_RANGE:'Enter a whole number within the displayed range.',NUMERATOR_EXCEEDS_WHOLE:'The numerator cannot exceed its denominator in these reference strips.',INVALID_BALANCE_INTENT:'Use a nonzero integer operand between −8 and 8.',POSITIVE_NONTRIVIAL_SCALE_REQUIRED:'Use a positive integer greater than one to multiply or divide.',RESET_CONFIRMATION_REQUIRED:'Confirm reset first.',BALANCE_RESOURCE_LIMIT:'The result exceeds this reference model’s bounds.'};
function error(code){$('error').textContent=messages[code]||'This change is not supported. The previous valid values are unchanged.';}
function stopGPU(message='Semantic diagram available.'){request++;const previous=view;view=null;activeProfile=null;activeBackend=null;try{previous?.dispose();}catch(e){console.warn('Graphics disposal:',String(e));}$('canvas').hidden=true;$('camera-controls').hidden=true;$('enable-gpu').disabled=false;$('gpu-status').textContent=message;}
function parseInteger(value){return /^-?\d{1,3}$/.test(value.trim())?Number(value):NaN;}
function action(intent){const r=dispatch(state,intent);if(r.status!=='valid'){error(r.code);return false;}const previous=state;state=r.state;$('error').textContent='';syncAnimation(previous);render();return true;}
function render(){const o=outputs(state).value;renderSVG(svg,state.id,o);for(const [k,{entry,range}] of fields){entry.value=String(state.params[k]);entry.removeAttribute('aria-invalid');range.value=String(state.params[k]);}
 const results=$('results');results.replaceChildren();const labels={first:'First fraction',second:'Second fraction',denominator:'Common denominator',equivalentFirst:'First equivalent fraction',equivalentSecond:'Second equivalent fraction',sum:'Exact sum',equation:'Equation',solution:'Solution for x',left:'Left value',right:'Right value',area:'Area (cm²)',perimeter:'Perimeter (cm)',volume:'Volume (cm³)',surfaceArea:'Surface area (cm²)',point:'Original point',centre:'Rotation centre',transformed:'Image point'};
 for(const [key,v] of Object.entries(o)){if(key==='geometry')continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[key];dd.textContent=Array.isArray(v)?'('+v.join(', ')+')':v;dd.dataset.result=key;results.append(dt,dd);}
 $('undo').disabled=!state.history.length;for(const k of ['orbit','elevation','zoom'])$(k).value=String(state.camera[k]);if(state.id==='cuboid')renderLayers();}
function open(id){drag=false;clearTimer();cue.stop();stopGPU();state=createScene(id).value;select.value=id;$('objective').textContent=SCENES[id].objective;$('variable-note').textContent=id==='balance'?'Editing these original equation values starts a new equation; use the operations below to transform it.':'Change either input or its slider; the same exact state drives the diagram and results.';$('balance-ops').hidden=id!=='balance';$('gpu').hidden=id!=='cuboid';$('layer-explanation').hidden=id!=='cuboid';syncAnimation(null);controls.replaceChildren();fields.clear();$('error').textContent='';
 for(const [k,f] of Object.entries(SCENES[id].fields)){const wrap=document.createElement('div');wrap.className='field';const label=document.createElement('label'),entry=document.createElement('input'),rangeLabel=document.createElement('label'),range=document.createElement('input');entry.type='text';entry.inputMode='numeric';entry.setAttribute('aria-describedby','error');entry.id='entry-'+k;label.htmlFor=entry.id;label.textContent=f.label+(f.unit?' ('+f.unit+')':'')+' — '+f.min+' to '+f.max;range.type='range';range.id='range-'+k;range.min=String(f.min);range.max=String(f.max);range.step='1';rangeLabel.htmlFor=range.id;rangeLabel.textContent=f.label+' slider';
 entry.addEventListener('change',()=>{if(!action({type:'set',key:k,value:parseInteger(entry.value)}))entry.setAttribute('aria-invalid','true');});entry.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();entry.blur();}});range.addEventListener('input',()=>{if(!action({type:'set',key:k,value:Number(range.value)}))range.value=String(state.params[k]);});wrap.append(label,entry,rangeLabel,range);controls.append(wrap);fields.set(k,{entry,range});}render();}
controls.addEventListener('submit',e=>e.preventDefault());select.addEventListener('change',()=>open(select.value));for(const scene of Object.values(SCENES)){const o=document.createElement('option');o.value=scene.id;o.textContent=scene.objective;select.append(o);}
$('undo').addEventListener('click',()=>action({type:'undo'}));$('reset').addEventListener('click',()=>$('confirm').showModal());$('cancel-reset').addEventListener('click',()=>$('confirm').close());$('confirm-reset').addEventListener('click',()=>{$('confirm').close();action({type:'reset',confirmed:true});});$('confirm').addEventListener('close',()=>$('reset').focus());
for(const b of document.querySelectorAll('[data-op]'))b.addEventListener('click',()=>action({type:'balance',operation:b.dataset.op,operand:parseInteger($('operand').value)}));
svg.addEventListener('pointerdown',e=>{if(state.id==='transform'&&e.target.dataset.point==='original'){drag=true;svg.setPointerCapture(e.pointerId);}});svg.addEventListener('pointerup',e=>{if(drag){drag=false;const p=pointFromPointer(svg,e);if(p)action({type:'point',...p});}});svg.addEventListener('pointercancel',()=>{drag=false;});
async function startGraphics(override){
 const ticket=++request;const prior=view;view=null;try{prior?.dispose();}catch(e){console.warn('Graphics disposal:',String(e));}
 activeProfile=null;activeBackend=null;$('enable-gpu').disabled=true;$('camera-controls').hidden=true;$('gpu-status').textContent='Checking graphics capability.';
 const profile=override||chooseProfile(pref,{width:innerWidth}).value.name,requested=$('backend').value,order=backendOrder(profile,requested);
 if(order[0]==='semantic'){stopGPU('Accessible profile: exact semantic diagram active.');return;}
 let module;try{module=await import('./p10-babylon.mjs');loadedModule=module;}catch(e){if(ticket===request)stopGPU('3D module unavailable. Use the equivalent semantic diagram.');return;}
 for(const backend of order){
  if(ticket!==request||state.id!=='cuboid')return;
  if(backend==='semantic'){stopGPU('3D unavailable. Use the equivalent semantic diagram.');return;}
  const previous=$('canvas'),canvas=previous.cloneNode(false);previous.replaceWith(canvas);canvas.hidden=false;
  let candidate=null;const lost=()=>{if(ticket===request&&(view===candidate||view===null))stopGPU('Graphics context lost. Exact state retained; semantic diagram active. Enable 3D to rebuild.');};
  try{candidate=await module.createPremiumView(canvas,backend,profile,lost);
   if(ticket!==request||state.id!=='cuboid'){candidate.dispose?.();return;}
   if(candidate.status!=='valid'){console.info('Backend unavailable:',backend,candidate.code,candidate.reason??'');continue;}
   candidate.apply(outputs(state).value.geometry,state.camera,animation.step);await candidate.ready();
   if(ticket!==request||state.id!=='cuboid'){candidate.dispose();return;}
   view=candidate;activeProfile=profile;activeBackend=backend;canvas.hidden=false;$('camera-controls').hidden=false;$('enable-gpu').disabled=false;$('gpu-status').textContent=backend+' · '+profile+' — exact results independent of graphics.';renderLayers();if(pref.profile==='Auto')setTimeout(()=>{if(ticket===request)autoAdapt();},2000);return;
  }catch(e){console.info('Graphics setup failed:',backend,String(e));try{candidate?.dispose?.();}catch{}}
 }
 if(ticket===request)stopGPU('3D unavailable. Use the equivalent semantic diagram.');
}
$('enable-gpu').addEventListener('click',()=>startGraphics());
for(const id of ['profile','reduced-motion','mute'])$(id).addEventListener('change',savePrefs);
$('backend').addEventListener('change',()=>{stopGPU('Backend preference changed. Enable 3D to apply it.');});
media.addEventListener('change',()=>{prefsUI();if(reduced())animationAction('pause');});
for(const [id,intent] of [['play','play'],['pause','pause'],['previous-layer','back'],['next-layer','step'],['replay','replay']])$(id).addEventListener('click',()=>{animationAction(intent);if(intent==='step')void cue.play(pref.mute);});
$('disable-gpu').addEventListener('click',()=>stopGPU());for(const k of ['orbit','elevation','zoom'])$(k).addEventListener('input',()=>action({type:'camera',orbit:Number($('orbit').value),elevation:Number($('elevation').value),zoom:Number($('zoom').value)}));
window.addEventListener('pagehide',()=>{clearTimer();void cue.dispose();stopGPU();});prefsUI();open('fraction');select.disabled=false;
window.sveProbe={snapshot:()=>({state,outputs:outputs(state).value,animation,profile:activeProfile,backend:activeBackend,preferences:pref}),gpuEvidence:()=>view?.evidence()??null,liveEngines:()=>loadedModule?.liveEngineCount()??0,audioEvidence:()=>cue.evidence(),loseWebGL:()=>view?.loseWebGL()??false,benchmark:async()=>{if(!view)return null;const current=view,profile=activeProfile;const timings=await current.benchmark(31);return {...timings,profile,suggested:downgrade(profile,timings.intervals)};}};
// Automatic quality is conservative and bounded: sample only while explicitly enabled.
let adaptation=false;async function autoAdapt(){if(adaptation||pref.profile!=='Auto'||!view||document.hidden)return;adaptation=true;const current=view,p=activeProfile;try{const timings=await current.benchmark(31);if(current!==view||pref.profile!=='Auto')return;const next=downgrade(p,timings.intervals);if(next!==p)await startGraphics(next);}catch(e){console.info('Quality sample unavailable:',String(e));}finally{adaptation=false;}}

