import test from 'node:test';import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {generate,verifyQuestion,assessQuestion,TEMPLATES} from '../packages/math/questions.mjs';
import {MISCONCEPTIONS,diagnose,probabilityConcept,confirmProbabilityConcept,startHints,requestHint,assessmentEvidence} from '../packages/math/educational-intelligence.mjs';
const yes=r=>{assert.equal(r.status,'valid',JSON.stringify(r));return r.value;};
test('P08 all 25 seeded templates, independent oracle and reproduction',()=>{
 const items=[];
 for(const id of Object.keys(TEMPLATES)){for(const seed of [...Array.from({length:40},(_,i)=>i),0xffffffff,0x80000000]){const q=yes(generate(id,seed));assert.deepEqual(q,yes(generate(id,seed)));assert.equal(yes(verifyQuestion(q)).verified,true);const a=yes(assessQuestion(q,q.answer,q.witness));assert.equal(yes(a.answer).correct,true);assert.equal(a.reasoning.status,'valid');items.push(q);}}
 assert.equal(items.length,1050);
 const r=JSON.parse(execFileSync('python3',['tests/oracles/p08.py'],{input:JSON.stringify(items),encoding:'utf8',timeout:30000,maxBuffer:8*1024*1024}));assert.equal(r.cases,1050);assert.equal(r.status,'PASS');console.log(JSON.stringify(r));
 assert.equal(generate('unknown',0).status,'unsupported');assert.equal(generate('M01',-1).status,'invalid');assert.equal(generate('M01',2**32).status,'invalid');assert.equal(generate('M01',1.5).status,'invalid');
 const q=yes(generate('M08',1));assert.equal(verifyQuestion({...q,answer:'1'}).status,'invalid');assert.equal(verifyQuestion({...q,seed:2}).status,'invalid');
 const [p,d]=q.answer.split('/').map(Number);assert.equal(yes(yes(assessQuestion(q,(p*2)+'/'+(d*2),q.witness)).answer).correct,false);
 const e=yes(generate('M17',1));assert.equal(yes(yes(assessQuestion(e,e.task.equation,e.witness)).answer).correct,false);
});
test('P08 all misconception candidate patterns, clarification and unknown',()=>{
 const wrong=(id,q)=>{const t=q.task;switch(id){
 case 'MC01':return [t.value];case 'MC02':return [String(Math.abs(Number(t.left[0])-Number(t.right[0]))*10+Math.abs(Number(t.left[1])-Number(t.right[1])))];case 'MC03':return [String(Number(t.left)+Number(t.right))];
 case 'MC04':{const [a,b,c]=t.expression.match(/\d+/g).map(Number);return [a+'/'+(b*c)];}
 case 'MC05':return [{factors:q.answer.factors,isPrime:true}];
 case 'MC06':return [(Number(t.left[0])+Number(t.right[0]))+'/'+(Number(t.left[1])+Number(t.right[1]))];
 case 'MC07':return [(Number(t.fraction[0])-1)+'/'+(Number(t.fraction[1])-1)];
 case 'MC08':return [(Number(t.left[1])*Number(t.right[0]))+'/'+(Number(t.left[0])*Number(t.right[1]))];
 case 'MC09':return [-q.answer];
 case 'MC10':{const [a,b,c]=t.expression.match(/\d+/g).map(Number);return [(a+b)+'x^2-'+c];}
 case 'MC11':{const [a,b]=t.expression.match(/\d+/g).map(Number);return [a+'x+'+b];}
 case 'MC12':return [q.answer,{operation:'balance-subtract',operand:q.witness.operand,result:q.witness.result.split('=')[0]+'='+t.equation.split('=')[1]}];
 case 'MC13':return [[t.point[1],t.point[0]]];
 case 'MC14':return [{value:q.answer.value,unit:'cm'}];
 case 'MC15':return [[(Number(t.total)*Number(t.weights[0]))+'/'+t.weights[1],q.answer[1]]];
 case 'MC16':return [[String(-Number(t.point[1])),t.point[0]]];
 case 'MC18':return [{...q.answer,median:q.answer.mean}];
 }};
 assert.equal(Object.keys(MISCONCEPTIONS).length,18);
 for(const rule of Object.values(MISCONCEPTIONS)){if(rule.id==='MC17')continue;let hit=false;
  for(let seed=0;seed<200&&!hit;seed++){const q=yes(generate(rule.methodId,seed)),[a,witness]=wrong(rule.id,q);const d=yes(diagnose(q,a,{witness}));if(d.status!=='clarification')continue;assert.equal(d.candidateId,rule.id);const c=yes(diagnose(q,a,{witness,explanationChoice:rule.choice}));assert.equal(c.status,'candidate-pattern');assert.equal(c.candidateId,rule.id);assert.ok(c.correctiveExample);assert.ok(c.freshPractice);assert.notEqual(yes(generate(c.freshPractice.methodId,c.freshPractice.seed)).prompt,q.prompt);hit=true;}
  assert.ok(hit,rule.id);
 }
 assert.equal(yes(probabilityConcept('must-alternate')).status,'clarification');assert.equal(yes(confirmProbabilityConcept('must-alternate',MISCONCEPTIONS.MC17.choice)).candidateId,'MC17');
 const q=yes(generate('M09',1));assert.equal(yes(diagnose(q,'99999')).status,'unknown');assert.equal(yes(diagnose(q,q.answer,{explanationChoice:MISCONCEPTIONS.MC06.choice})).status,'no-candidate');assert.equal(diagnose(q,'1',null).status,'invalid');
});
test('P08 explicit progressive hints, tamper rejection and assistance separation',()=>{
 const q=yes(generate('M09',42));let state=yes(startHints(q));assert.equal(yes(assessmentEvidence(q,q.answer,q.witness,state)).independent,true);
 for(const stage of ['concept','representation','partial-step','worked-solution']){const r=yes(requestHint(q,state));assert.equal(r.stage,stage);if(stage!=='worked-solution')assert.equal(typeof r.hint,'string');else assert.deepEqual(r.hint.answer,q.answer);state=r.state;}
 assert.equal(yes(requestHint(q,state)).status,'exhausted');const a=yes(assessmentEvidence(q,q.answer,q.witness,state));assert.equal(a.independent,false);assert.equal(a.assistanceEvents.length,4);
 assert.equal(requestHint(q,{...state,events:[{itemId:q.id,sequence:2,stage:'worked-solution',assisted:true}]}).status,'invalid');
 assert.equal(requestHint(yes(generate('M09',43)),state).status,'invalid');
});

test('P08 distinguish exact equivalence from requested final form and retain step provenance',()=>{
 const cases=[['M01',q=>q.task.value+'*10^'+q.task.power],['M02',q=>q.task.expression],['M12',q=>q.task.decimal],['M15',q=>q.task.expression],['M16',q=>q.task.expression],['M17',q=>q.task.equation],['M19',q=>q.witness.siResult],['M23',q=>q.witness.siResult]];
 for(const [id,response] of cases){const q=yes(generate(id,42));const r=yes(assessQuestion(q,response(q),q.witness));assert.equal(yes(r.answer).correct,false,id);assert.equal(r.reasoning.status,'valid',id);assert.equal(r.stepRecord.methodVersion,q.methodVersion);assert.equal(r.stepRecord.itemId,q.id);assert.equal(r.stepRecord.status,'valid');assert.ok(r.stepRecord.invariant);assert.deepEqual(r.stepRecord.prior,q.task);}
 const q=yes(generate('M17',42));const r=yes(assessQuestion(q,q.answer,{...q.witness,result:q.task.equation}));assert.equal(yes(r.answer).correct,true);assert.equal(r.reasoning.status,'invalid');assert.equal(r.stepRecord.status,'invalid');assert.equal(r.stepRecord.reason,r.reasoning.code);
});

test('P08 reject missing coordinate evidence and malformed hint events',()=>{
 for(const [id,mc] of [['M18','MC13'],['M22','MC16']]){
  const q=yes(generate(id,42));
  for(const response of [Array(2),[,'1'],['1',]]){
   const r=yes(diagnose(q,response,{explanationChoice:MISCONCEPTIONS[mc].choice}));
   assert.equal(r.status,'unknown');
  }
 }
 const q=yes(generate('M09',42));const cyc={};cyc.self=cyc;
 assert.equal(requestHint(q,{itemId:q.id,version:'0.1.0',events:[cyc]}).code,'INVALID_HINT_EVENT');
 const event={itemId:q.id,sequence:1,stage:'concept',assisted:true};
 const state={itemId:q.id,version:'0.1.0',events:[event]};
 const r=yes(requestHint(q,state));assert.equal(r.stage,'representation');assert.equal(Object.isFrozen(event),false);assert.notEqual(r.state.events[0],event);
});
