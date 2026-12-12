import test from 'node:test';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
import {SCENES,createScene,outputs,dispatch} from '../packages/visualisation/scene.mjs';
const valid=r=>{assert.equal(r.status,'valid',JSON.stringify(r));return r.value;};
function apply(s,intent){const r=dispatch(s,intent);assert.equal(r.status,'valid',JSON.stringify(r));return r.state;}
function set(s,key,value){return apply(s,{type:'set',key,value});}
function configure(id,p){let s=valid(createScene(id));if(id==='fraction'){s=set(s,'n1',0);s=set(s,'n2',0);s=set(s,'d1',p.d1);s=set(s,'d2',p.d2);s=set(s,'n1',p.n1);s=set(s,'n2',p.n2);}else for(const [key,value] of Object.entries(p))s=set(s,key,value);return s;}
test('P09 independent 500-case scene oracle',()=>{
 const oracle=JSON.parse(execFileSync('python3',['tests/oracles/p09.py'],{encoding:'utf8'}));assert.equal(oracle.cases.length,500);
 for(const c of oracle.cases){const s=configure(c.id,c.params),o=valid(outputs(s));assert.deepEqual(s.params,c.params);for(const [key,v] of Object.entries(c.expect))assert.deepEqual(o[key],v,c.id+' '+key);}
 console.log(JSON.stringify({oracle:'Python Fraction and independent geometry/rotation formulas',cases:500,seed:oracle.seed,status:'PASS'}));
});
test('P09 exact model and geometry invariants, undo and rejection',()=>{
 let s=valid(createScene('fraction'));assert.equal(valid(outputs(s)).sum,'11/12');for(const i of [{type:'set',key:'d1',value:0},{type:'set',key:'d1',value:1},{type:'set',key:'n1',value:3.5},{type:'set',key:'n1',value:'2'},{type:'set',key:'__proto__',value:1},{type:'reset',confirmed:false},null]){const r=dispatch(s,i);assert.equal(r.status,'invalid');assert.equal(r.state,s);}
 assert.equal(outputs({...s}).code,'UNTRUSTED_STATE');assert.equal(dispatch(null,{}).code,'UNTRUSTED_STATE');assert.equal(createScene('__proto__').status,'unsupported');assert.ok(Object.isFrozen(s.params));assert.ok(Object.isFrozen(SCENES.fraction.fields.n1));
 s=set(s,'d1',4);s=set(s,'n1',3);assert.equal(valid(outputs(s)).sum,'1');s=apply(s,{type:'undo'});assert.equal(valid(outputs(s)).sum,'3/4');const before=s;s=apply(s,{type:'reset',confirmed:true});assert.equal(valid(outputs(s)).sum,'11/12');s=apply(s,{type:'undo'});assert.deepEqual(s.params,before.params);
 let b=valid(createScene('balance'));for(const [operation,operand] of [['subtract',5],['divide',3],['add',2],['multiply',2]]){b=apply(b,{type:'balance',operation,operand});assert.equal(valid(outputs(b)).solution,'5');assert.equal(valid(outputs(b)).left,valid(outputs(b)).right);}
 for(const operand of [0,-2,1]){const r=dispatch(b,{type:'balance',operation:'divide',operand});assert.equal(r.status,'invalid');assert.equal(r.state,b);}
 let c=valid(createScene('cuboid'));c=set(c,'width',4);c=set(c,'depth',6);assert.equal(valid(outputs(c)).volume,'72');const o=valid(outputs(c)),hist=c.history;const moved=apply(c,{type:'camera',orbit:-90,elevation:60,zoom:2});assert.deepEqual(valid(outputs(moved)),o);assert.deepEqual(moved.history,hist);assert.equal(dispatch(moved,{type:'camera',orbit:999,elevation:60,zoom:2}).state,moved);
 let t=valid(createScene('transform'));t=apply(t,{type:'point',x:-4,y:5});assert.deepEqual(valid(outputs(t)).transformed,['-5','-4']);assert.equal(dispatch(t,{type:'point',x:6,y:5}).state,t);
 for(let i=0;i<80;i++)c=set(c,'width',i%2+1);assert.equal(c.history.length,32);
});
