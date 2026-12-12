import test from 'node:test';import assert from 'node:assert/strict';import {PROFILES,preferences,chooseProfile,DEFAULT_PREFERENCES,backendOrder,renderSize,downgrade,layerEvidence,playback,playIntent} from '../packages/visualisation/presentation.mjs';
import {createScene,dispatch,outputs} from '../packages/visualisation/scene.mjs';
const yes=r=>{assert.equal(r.status,'valid',JSON.stringify(r));return r.value;};
test('P10 profiles, bounded dimensions and conservative fallback',()=>{
 assert.deepEqual(Object.keys(PROFILES),['Ultra','High','Standard','Lite','Accessible']);assert.ok(Object.isFrozen(PROFILES.Ultra));
 assert.equal(yes(chooseProfile(DEFAULT_PREFERENCES,{width:320})).name,'Lite');assert.equal(yes(chooseProfile(DEFAULT_PREFERENCES,{gpu:false})).name,'Accessible');assert.equal(yes(chooseProfile(DEFAULT_PREFERENCES,{width:1440})).name,'Standard');
 assert.equal(yes(chooseProfile({...DEFAULT_PREFERENCES,profile:'Ultra'},{gpu:false})).name,'Ultra');
 assert.deepEqual(backendOrder('High'),['webgpu','webgl2','semantic']);assert.deepEqual(backendOrder('High','webgl2'),['webgl2','semantic']);assert.deepEqual(backendOrder('Accessible'),['semantic']);assert.deepEqual(backendOrder('__proto__'),[]);
 for(const name of Object.keys(PROFILES).filter(x=>x!=='Accessible'))for(const [w,h,dpr] of [[640,360,3],[3840,2160,4],[320,180,1]]){const size=yes(renderSize(w,h,dpr,name));assert.ok(size.width<=1920&&size.height<=1080&&size.ratio<=PROFILES[name].pixelRatio);}
 assert.equal(renderSize(640,360,2,'Accessible').status,'unsupported');assert.equal(renderSize(NaN,360,1,'High').status,'invalid');assert.equal(preferences({...DEFAULT_PREFERENCES,profile:'__proto__'}).status,'invalid');
 assert.equal(downgrade('Ultra',Array(30).fill(30)),'High');assert.equal(downgrade('Standard',Array(30).fill(20)),'Standard');assert.equal(downgrade('Lite',Array(30).fill(60)),'Accessible');assert.equal(downgrade('High',Array(29).fill(99)),'High');
});
test('P10 exact layer count, playback bounds and noninterference',()=>{
 let s=yes(createScene('cuboid'));s=dispatch(s,{type:'set',key:'depth',value:8}).state;const before=yes(outputs(s)),g=before.geometry;
 for(let k=0;k<=g.depth;k++){const e=yes(layerEvidence(g,k));assert.equal(e.count,6*k);assert.equal(e.full,Number(before.volume));}
 assert.equal(layerEvidence(g,9).status,'invalid');assert.equal(layerEvidence({...g,width:0},0).status,'invalid');
 let p=yes(playback(8,8));p=yes(playIntent(p,'play'));assert.equal(p.step,0);assert.equal(p.playing,true);p=yes(playIntent(p,'tick'));assert.equal(p.step,1);
 p=yes(playIntent(p,'pause'));assert.deepEqual(yes(playIntent(p,'tick')),p);p=yes(playIntent(p,'step',true));assert.equal(p.step,2);
 assert.equal(yes(playIntent(p,'play',true)).playing,false);p=yes(playIntent(p,'replay'));assert.deepEqual(p,{depth:8,step:0,playing:false});for(let i=0;i<12;i++)p=yes(playIntent(p,'step'));assert.equal(p.step,8);assert.deepEqual(yes(outputs(s)),before);
});
