import test from 'node:test';
import assert from 'node:assert/strict';
import {METHODS} from '../packages/math/method-registry.mjs';
import {assess,assessAnswer,validateStep} from '../packages/math/methods.mjs';
const yes=(r)=>{assert.equal(r.status,'valid',JSON.stringify(r));return r.value;};
test('P07 all 25 candidate registry examples and counterexamples',()=>{
 assert.equal(Object.keys(METHODS).length,25);
 for(const m of Object.values(METHODS)){const e=m.workedExamples[0],r=assess(e.task,e.answer,e.witness);assert.equal(yes(r.answer).correct,true,m.id);assert.equal(yes(r.reasoning).methodVersion,m.version,m.id);assert.equal(yes(assessAnswer(e.task,m.counterexamples[0].response)).correct,false,m.id);assert.equal(validateStep(e.task,null).status,'ambiguous');assert.equal(validateStep(e.task,{operation:'unknown'}).status,'unsupported');assert.equal(m.publicationStatus,'candidate-unreviewed');}
});
test('P07 alternative methods and independent answer/reasoning outcomes',()=>{
 const t={methodId:'M02',expression:'402-187',left:'402',right:'187'};
 assert.equal(validateStep(t,{operation:'compensate-subtract',adjustment:'3',adjustedLeft:'405',adjustedRight:'190',result:'215'}).status,'valid');
 const add={methodId:'M02',expression:'24+36',left:'24',right:'36'};
 for(const [l,r] of [[['20','4'],['30','6']],[['10','14'],['12','24']]])assert.equal(validateStep(add,{operation:'partition-add',leftParts:l,rightParts:r,result:'60'}).status,'valid');
 const r=assess(t,'215',{operation:'compensate-subtract',adjustment:'13',adjustedLeft:'402',adjustedRight:'200',result:'215'});assert.equal(yes(r.answer).correct,true);assert.equal(r.reasoning.status,'invalid');
 const balance={methodId:'M17',equation:'3x+5=20'};
 assert.equal(validateStep(balance,{operation:'balance-subtract',operand:'5',result:'3x=15'}).status,'valid');
 assert.equal(validateStep(balance,{operation:'balance-subtract',operand:'5',result:'3x=20'}).status,'invalid');
 assert.equal(validateStep(balance,{operation:'balance-subtract',operand:'5',result:'x=5'}).status,'invalid');
 assert.equal(validateStep(balance,{operation:'balance-multiply',operand:'0',result:'0=0'}).status,'invalid');
 assert.equal(validateStep({methodId:'M17',equation:'x=-2'},{operation:'balance-multiply',operand:'x',result:'x^2=4'}).status,'unsupported');
 assert.equal(assessAnswer({methodId:'M15',expression:'x/x'},'1').value.correct,false);
 assert.equal(validateStep({methodId:'M15',expression:'x+x'},{operation:'collect',result:'x+x'}).status,'invalid');
 assert.equal(validateStep({methodId:'M16',expression:'6x+9'},{operation:'factor',result:'3(2x+3)'}).status,'valid');
});
test('P07 domain and malformed input controls',()=>{
 assert.equal(assessAnswer({methodId:'M04',dividend:'1',divisor:'0'},{quotient:'1',remainder:'0'}).status,'invalid');
 assert.equal(assessAnswer({methodId:'M19',shape:'triangleArea',dimensions:[{value:'8',unit:'cm'},{value:'3',unit:'cm'}],outputUnit:'cm²'},{value:'12',unit:'cm²'}).status,'invalid');
 assert.equal(assessAnswer({methodId:'M25',kind:'theoretical',equallyLikely:false,favourable:'1',total:'2'},{kind:'theoretical',value:'1/2'}).status,'unsupported');
 assert.equal(assessAnswer({methodId:'M24',data:[]},{mean:'0',median:'0',range:'0',modes:[]}).status,'invalid');
 assert.equal(assessAnswer({methodId:'M20',total:'1',weights:[,'2']},['0','1']).status,'invalid');
 assert.equal(validateStep({methodId:'M07',expression:'24/6*2'},{operation:'reduce-operation',before:'24/6*2',after:'24/12'}).status,'invalid');
 assert.equal(assessAnswer(null,'1').status,'invalid');
 assert.equal(assessAnswer({methodId:'unknown'},'1').status,'unsupported');
});

import {execFileSync} from 'node:child_process';
test('P07 independent Python candidate witness oracle',()=>{
 const o=JSON.parse(execFileSync('python3',['tests/oracles/p07.py'],{encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024}));
 assert.equal(o.cases.length,800);
 for(const [i,c] of o.cases.entries()){
  const r=assess(c.task,c.answer,c.witness);
  assert.equal(yes(r.answer).correct,true,'answer '+i);
  assert.equal(r.reasoning.status,'valid','witness '+i+' '+JSON.stringify(r.reasoning));
  assert.equal(validateStep(c.task,c.invalidWitness).status,'invalid','negative '+i);
 }
 console.log(JSON.stringify({oracle:'Python Fraction/statistics independent candidate witnesses',seed:o.seed,cases:o.cases.length,assertions:o.cases.length*3,status:'PASS'}));
});

test('P07 adversarial witness binding and nontrivial algebra regressions',()=>{
 for(const [task,witness] of [
 [{methodId:'M02',expression:'10+20',left:'100',right:'70'},{operation:'compensate-subtract',adjustment:'1',adjustedLeft:'101',adjustedRight:'71',result:'30'}],
 [{methodId:'M05',expression:'2+3',left:'2',right:'-3'},{operation:'subtract-negative',addend:'3',result:'5'}],
 [{methodId:'M15',expression:'3x+2'},{operation:'collect',result:'3x+2'}],
 [{methodId:'M15',expression:'x^2+1'},{operation:'collect',result:'x*x+1'}],
 [{methodId:'M16',expression:'6x+9'},{operation:'factor',result:'1(6x+9)'}],
 [{methodId:'M17',equation:'3x=15'},{operation:'balance-add',operand:'0',result:'3x=15'}]
 ])assert.equal(validateStep(task,witness).status,'invalid',JSON.stringify({task,witness}));
});
