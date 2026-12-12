import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import * as m from '../packages/math/exact.mjs';
const val=r=>{assert.equal(r.status,'valid',JSON.stringify(r));return r.value;};
const n=s=>val(m.evaluate(String(s)));
const expect=(s,x)=>assert.deepEqual(n(s),n(x),s);
const invalid=(r,code,status='invalid')=>assert.deepEqual(r,{status,code});
test('independent Python Fraction / Decimal oracle',()=>{
 const report=JSON.parse(execFileSync('python3',['tests/oracles/p05.py'],{encoding:'utf8',maxBuffer:20*1024*1024,timeout:30000}));
 assert.ok(report.cases.length>=4000);for(const [i,c] of report.cases.entries())assert.deepEqual(m[c.op](...c.args),{status:'valid',value:c.value},'oracle '+i+' '+JSON.stringify(c));
 console.log(JSON.stringify({oracle:'Python Fraction and Decimal',seed:report.seed,cases:report.cases.length,status:'PASS'}));
});
test('STD-002 candidate method examples and negative controls',()=>{
 for(const [s,x] of [['3.4*10','34'],['0.04*100','4'],['402-187','215'],['23*14','322'],['157/12','157/12'],['-4-(-3)','-1'],['-3*-5','15'],['2^3','8'],['24/6*2','8'],['10-3+2','9'],['6/8','3/4'],['2/3+1/4','11/12'],['3/5*10/9','2/3'],['3/4/(2/5)','15/8'],['0.125','1/8'],['-2^2','-4'],['(-2)^2','4'],['2^3^2','512'],['2^-3','1/8']])expect(s,x);
 assert.deepEqual(val(m.divideWithRemainder(n(157),n(12))),{quotient:n(13),remainder:n(1)});
 assert.deepEqual(val(m.factorise(n(84))),{factors:['2','2','3','7'],isPrime:false});assert.deepEqual(val(m.factorise(n(1))),{factors:[],isPrime:false});assert.equal(val(m.factorise(n(97))).isPrime,true);
 assert.deepEqual(val(m.principalRoot(n(49))),n(7));assert.deepEqual(val(m.principalRoot(n('4/9'))),n('2/3'));invalid(m.principalRoot(n(2)),'IRRATIONAL_ROOT','unsupported');
 assert.equal(val(m.compare(n('-0.6'),n('-0.4'))).order,-1);assert.equal(val(m.compare(n('1/3'),n('.33'))).order,1);
 assert.equal(val(m.round(n('3.746'),2,'halfEven')).rounded.coefficient,'375');
 assert.deepEqual(val(m.ratioShare(n(35),[n(2),n(5)])),[n(10),n(25)]);assert.deepEqual(val(m.percentageOf(n(15),n(80))),n(12));
 const cm=x=>val(m.quantity(n(x),'cm'));assert.deepEqual(val(m.measure('triangleArea',[cm(8),cm(3)],'cm²')).value,n(12));assert.deepEqual(val(m.measure('cuboidVolume',[cm(2),cm(3),cm(4)],'cm³')).value,n(24));
 assert.notDeepEqual(n('3.40'),n('3.4*10'));assert.notDeepEqual(n('3/7'),n('2/3+1/4'));assert.notDeepEqual(n('13.1'),n('157/12'));
});
test('explicit policy, dimensions and serialization',()=>{
 assert.deepEqual(val(m.rational('-6','-8')),n('3/4'));assert.deepEqual(val(m.rational('0','-8')),n(0));assert.equal(val(m.decimal('1.2300')).scale,4);
 assert.deepEqual(val(m.terminatingDecimal(n('1/8'))),{kind:'Decimal',exact:true,coefficient:'125',scale:3});invalid(m.terminatingDecimal(n('1/3')),'RECURRING_DECIMAL','unsupported');
 const a=val(m.round(n('1/3'),2,'halfEven'));assert.equal(a.exact,false);invalid(m.compare(a,n('.33')),'EXACT_REQUIRED');assert.equal(val(m.compare(n('1/3'),n('.33'),{mode:'absoluteTolerance',tolerance:n('.004')})).within,true);
 invalid(m.round(n(1),2),'ROUNDING_POLICY_REQUIRED');invalid(m.compare(n(1),n(1),{mode:'absoluteTolerance',tolerance:n(-1)}),'NEGATIVE_TOLERANCE');
 const q=val(m.quantity(n(100),'cm'));assert.deepEqual(val(m.convertUnit(q,'m')).value,n(1));invalid(m.convertUnit(q,'m²'),'INCOMPATIBLE_DIMENSIONS');invalid(m.quantity(n(1),'toString'),'UNSUPPORTED_UNIT','unsupported');invalid(m.measure('triangleArea',[q,val(m.quantity(n(0),'cm'))],'cm²'),'NONPOSITIVE_LENGTH');
 const big=n('9007199254740993+1');assert.equal(big.value,'9007199254740994');assert.deepEqual(JSON.parse(JSON.stringify(big)),big);invalid(m.arithmetic('+',{kind:'Rational',exact:true,numerator:'2',denominator:'4'},n(1)),'NONCANONICAL_VALUE');
});
test('adversarial syntax, bounded computation and domain rejection',()=>{
 invalid(m.evaluate('1/0'),'DIVISION_BY_ZERO');invalid(m.rational('1','0'),'ZERO_DENOMINATOR');invalid(m.evaluate('0^0'),'ZERO_TO_ZERO','unsupported');invalid(m.evaluate('0^-1'),'DIVISION_BY_ZERO');invalid(m.evaluate('2^(1/2)'),'NONINTEGER_EXPONENT','unsupported');invalid(m.evaluate('2^65'),'RESOURCE_LIMIT');invalid(m.evaluate('1'.repeat(513)),'RESOURCE_LIMIT');invalid(m.integer('1'.repeat(257)),'RESOURCE_LIMIT');invalid(m.evaluate('('.repeat(40)+'1'+')'.repeat(40)),'RESOURCE_LIMIT');invalid(m.evaluate('9'.repeat(200)+'^64'),'RESOURCE_LIMIT');
 invalid(m.parse('2(3)'),'AMBIGUOUS_ADJACENCY','ambiguous');invalid(m.parse('1 1/2'),'AMBIGUOUS_ADJACENCY','ambiguous');invalid(m.parse('1,2'),'AMBIGUOUS_SEPARATOR','ambiguous');invalid(m.parse('alert(1)'),'SYMBOLIC_OR_FUNCTION_UNSUPPORTED','unsupported');invalid(m.parse('1;2'),'INVALID_TOKEN');invalid(m.parse(''),'EMPTY_INPUT');invalid(m.evaluate('2',{kind:'complex'}),'UNSUPPORTED_DOMAIN','unsupported');invalid(m.parse('1.2',{locale:'fr-FR'}),'UNSUPPORTED_LOCALE','unsupported');
 const cycle={type:'unary',operator:'-'};cycle.operand=cycle;invalid(m.evaluate(cycle),'RESOURCE_LIMIT');invalid(m.evaluate({type:'binary',operator:'eval',left:{type:'literal',text:'1'},right:{type:'literal',text:'2'}}),'UNSUPPORTED_OPERATOR','unsupported');invalid(m.ratioShare(n(10),[n(0),n(1)]),'NONPOSITIVE_RATIO');invalid(m.factorise(n(100000001)),'RESOURCE_LIMIT');
});
test('metamorphic rational properties and canonical invariants',()=>{
 let state=173;const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state%2001-1000;};
 for(let i=0;i<400;i++){const a=n('('+rng()+')/'+(Math.abs(rng())+1)),b=n('('+rng()+')/'+(Math.abs(rng())+1));const sum=val(m.arithmetic('+',a,b));assert.deepEqual(sum,val(m.arithmetic('+',b,a)));assert.deepEqual(val(m.arithmetic('-',sum,b)),a);const product=val(m.arithmetic('*',a,b));assert.deepEqual(product,val(m.arithmetic('*',b,a)));if(val(m.compare(b,n(0))).order!==0)assert.deepEqual(val(m.arithmetic('/',product,b)),a);}
 console.log(JSON.stringify({metamorphicCases:400,status:'PASS'}));
});

test('P05 adversarial API regression — malformed contexts, sparse arrays and parse depth',()=>{
 invalid(m.evaluate('1',null),'INVALID_CONTEXT');invalid(m.parse('1',[]),'INVALID_CONTEXT');invalid(m.compare(n(1),n(1),null),'INVALID_POLICY');invalid(m.ratioShare(n(1),[,n(1)]),'EXACT_REQUIRED');invalid(m.measure('rectangleArea',[,val(m.quantity(n(1),'cm'))],'cm²'),'QUANTITY_REQUIRED');invalid(m.parse(Array(34).fill('1').join('+')),'RESOURCE_LIMIT');invalid(m.integer('x'.repeat(10000)),'RESOURCE_LIMIT');
 const parsed=val(m.parse(Array(33).fill('1').join('+')));assert.deepEqual(val(m.evaluate(parsed)),n(33));
});
