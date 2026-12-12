// P06: one variable x over the reals; exact coefficients and finite rational exclusions.
import {evaluate,arithmetic,compare,principalRoot} from './exact.mjs';
export const SYMBOLIC_LIMITS=Object.freeze({length:512,nodes:128,depth:24,degree:8,power:8,exclusions:32});
class Fault extends Error{constructor(code,status='invalid'){super(code);this.code=code;this.status=status;}}
const fail=(c,s)=>{throw new Fault(c,s)};
const guard=f=>{try{return {status:'valid',value:f()};}catch(e){if(e instanceof Fault)return {status:e.status,code:e.code};throw e;}};
const get=r=>{if(r.status!=='valid')fail(r.code,r.status);return r.value;};
const Z=get(evaluate('0')),O=get(evaluate('1')),T=get(evaluate('2'));
const calc=(o,a,b)=>get(arithmetic(o,a,b)),add=(a,b)=>calc('+',a,b),sub=(a,b)=>calc('-',a,b),mul=(a,b)=>calc('*',a,b),div=(a,b)=>calc('/',a,b),neg=a=>sub(Z,a);
const order=(a,b)=>get(compare(a,b)).order,zero=a=>order(a,Z)===0;
const key=v=>v.kind==='Integer'?v.value:v.numerator+'/'+v.denominator;
const canonical=v=>get(arithmetic('+',v,Z));
function trim(p){while(p.length>1&&zero(p.at(-1)))p.pop();if(p.length>SYMBOLIC_LIMITS.degree+1)fail('POLYNOMIAL_DEGREE_LIMIT','unsupported');return p;}
const pzero=p=>p.length===1&&zero(p[0]);
function plus(a,b){return trim(Array.from({length:Math.max(a.length,b.length)},(_,i)=>add(a[i]||Z,b[i]||Z)));}
function minus(a,b){return plus(a,b.map(neg));}
function times(a,b){if(pzero(a)||pzero(b))return [Z];if(a.length+b.length-2>SYMBOLIC_LIMITS.degree)fail('POLYNOMIAL_DEGREE_LIMIT','unsupported');const p=Array(a.length+b.length-1).fill(Z);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)p[i+j]=add(p[i+j],mul(a[i],b[j]));return trim(p);}
function at(p,x){return p.reduceRight((a,c)=>add(mul(a,x),c),Z);}
function union(...lists){const m=new Map();for(const l of lists)for(const v of l)m.set(key(v),v);if(m.size>SYMBOLIC_LIMITS.exclusions)fail('DOMAIN_LIMIT','unsupported');return [...m.values()].sort(order);}
function context(domain){if(!domain||typeof domain!=='object'||Array.isArray(domain))fail('INVALID_DOMAIN');if(domain.variable!=='x'||domain.kind!=='real')fail('UNSUPPORTED_DOMAIN','unsupported');const list=domain.excluded===undefined?[]:domain.excluded;if(!Array.isArray(list)||list.length>SYMBOLIC_LIMITS.exclusions)fail('INVALID_DOMAIN');return union(Array.from(list,v=>{if(typeof v!=='string'||v.length>SYMBOLIC_LIMITS.length||! /^-?\d+(?:\/-?\d+|\.\d+)?$/.test(v))fail('INVALID_DOMAIN');return get(evaluate(v));}));}
const defaultDomain=()=>({kind:'real',variable:'x',excluded:[]});
function rationalFunction(n,d=[O],excluded=[]){if(pzero(d))fail('DIVISION_BY_ZERO');return {n,d,excluded};}
function invert(a){if(pzero(a.n))fail('DIVISION_BY_ZERO');if(a.n.length>2)fail('NONLINEAR_DENOMINATOR','unsupported');const roots=a.n.length===2?[div(neg(a.n[0]),a.n[1])]:[];return rationalFunction(a.d,a.n,union(a.excluded,roots));}
function combine(op,a,b){const e=union(a.excluded,b.excluded);switch(op){case 'Add':return rationalFunction(plus(times(a.n,b.d),times(b.n,a.d)),times(a.d,b.d),e);case 'Subtract':return rationalFunction(minus(times(a.n,b.d),times(b.n,a.d)),times(a.d,b.d),e);case 'Multiply':return rationalFunction(times(a.n,b.n),times(a.d,b.d),e);case 'Divide':return combine('Multiply',a,invert(b));default:fail('UNSUPPORTED_OPERATOR','unsupported');}}
function numeric(v){if(typeof v==='number'){if(!Number.isSafeInteger(v))fail('INEXACT_MATHJSON_NUMBER','unsupported');return get(evaluate(String(v)));}if(typeof v==='string'&&/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v))return get(evaluate(v));fail('UNSUPPORTED_ATOM','unsupported');}
function validate(input){let nodes=0;function walk(v,depth){if(++nodes>SYMBOLIC_LIMITS.nodes||depth>SYMBOLIC_LIMITS.depth)fail('AST_RESOURCE_LIMIT');if(v==='x')return v;if(typeof v==='string'){if(v.length>SYMBOLIC_LIMITS.length)fail('AST_RESOURCE_LIMIT');numeric(v);return v;}if(typeof v==='number'){numeric(v);return v;}if(v&&typeof v==='object'&&!Array.isArray(v)){if(Object.keys(v).length!==1||!Object.hasOwn(v,'num')||typeof v.num!=='string')fail('UNSUPPORTED_MATHJSON_OBJECT','unsupported');numeric(v.num);return walk(v.num,depth+1);}if(!Array.isArray(v)||v.length<2||v.length>SYMBOLIC_LIMITS.nodes)fail('INVALID_AST');const [op,...args]=v;if(typeof op!=='string')fail('INVALID_AST');const arity={Add:[2,32],Multiply:[2,32],Subtract:[2,2],Divide:[2,2],Rational:[2,2],Power:[2,2],Square:[1,1],Negate:[1,1],Equal:[2,2]};if(!Object.hasOwn(arity,op))fail('UNSUPPORTED_OPERATOR','unsupported');const [min,max]=arity[op];if(args.length<min||args.length>max)fail('INVALID_ARITY');return [op,...Array.from(args,a=>walk(a,depth+1))];}return walk(input,0);}
export function fromMathJSON(input){return guard(()=>({kind:'Symbolic',ast:validate(input)}));}
// Restricted explicit text grammar. Implicit multiplication accepted only for
// number followed by x or opening bracket, x/close bracket followed by '(',
// and close bracket followed by x. A division followed by juxtaposition at
// the same multiplicative level is ambiguous; use parentheses or explicit '*'.
function parseText(input){if(typeof input!=='string')fail('INVALID_INPUT');if(input.length>SYMBOLIC_LIMITS.length)fail('INPUT_RESOURCE_LIMIT');if(/,/.test(input))fail('AMBIGUOUS_SEPARATOR','ambiguous');if(/(?:\d|\))\s+(?:\d|\.)/.test(input))fail('AMBIGUOUS_ADJACENCY','ambiguous');
 const s=input.replace(/−/g,'-').replace(/×/g,'*').replace(/÷/g,'/');let i=0;const t=[];while(i<s.length){if(/\s/.test(s[i])){i++;continue;}const m=s.slice(i).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);if(m){t.push(m[0]);i+=m[0].length;}else if('x+-*/^()='.includes(s[i]))t.push(s[i++]);else fail('UNSUPPORTED_TEXT_TOKEN','unsupported');if(t.length>SYMBOLIC_LIMITS.nodes)fail('INPUT_RESOURCE_LIMIT');}
 const isNum=x=>typeof x==='string'&&/^[\d.]/.test(x);const u=[];for(const v of t){const prev=u.at(-1);if((isNum(prev)&&(v==='x'||v==='('))||((prev==='x'||prev===')')&&v==='(')||(prev===')'&&v==='x'))u.push('~');u.push(v);}let pos=0;const next=()=>u[pos++];const peek=()=>u[pos];const ops={'+':'Add','-':'Subtract','*':'Multiply','~':'Multiply','/':'Divide','^':'Power'},prec={'+':1,'-':1,'*':2,'~':2,'/':2,'^':4};
 function expr(min=0,depth=0){if(depth>SYMBOLIC_LIMITS.depth)fail('AST_RESOURCE_LIMIT');const v=next();let a;if(v==='-')a=['Negate',expr(3,depth+1)];else if(v==='+')a=expr(3,depth+1);else if(v==='('){a=expr(0,depth+1);if(next()!==')')fail('UNBALANCED_BRACKETS');}else if(v==='x'||isNum(v))a=v;else fail('EXPECTED_OPERAND');let division=false;while(Object.hasOwn(prec,peek())&&prec[peek()]>=min){const o=next();if(o==='+'||o==='-')division=false;if(o==='~'&&division)fail('AMBIGUOUS_DIVISION','ambiguous');if(o==='/')division=true;a=[ops[o],a,expr(prec[o]+(o==='^'?0:1),depth+1)];}return a;}
 let tree=expr();if(peek()==='='){next();tree=['Equal',tree,expr()];}if(pos!==u.length)fail('UNEXPECTED_TOKEN');return validate(tree);}
export function parseSymbolic(input){return guard(()=>({kind:'Symbolic',ast:parseText(input)}));}
function inputAst(v){return typeof v==='string'?parseText(v):validate(v?.kind==='Symbolic'?v.ast:v);}
function compile(v){if(v==='x')return rationalFunction([Z,O]);if(!Array.isArray(v))return rationalFunction([numeric(v)]);const [op,...args]=v;if(op==='Equal')fail('EXPRESSION_REQUIRED');
 const a=compile(args[0]);if(op==='Negate')return rationalFunction(a.n.map(neg),a.d,a.excluded);if(op==='Square')return combine('Multiply',a,a);
 if(op==='Power'){const b=compile(args[1]);if(b.n.length!==1||b.d.length!==1||b.excluded.length)fail('NONCONSTANT_EXPONENT','unsupported');const exponent=div(b.n[0],b.d[0]);if(exponent.kind!=='Integer')fail('NONINTEGER_EXPONENT','unsupported');const p=BigInt(exponent.value);if(p>8n||p< -8n)fail('POWER_LIMIT','unsupported');if(p===0n){if(pzero(a.n))fail('ZERO_TO_ZERO','unsupported');const nonzero=invert(a);return rationalFunction([O],[O],nonzero.excluded);}const f=p<0n?invert(a):a;let out=rationalFunction([O],[O],f.excluded);for(let i=0n;i<(p<0n?-p:p);i++)out=combine('Multiply',out,f);return out;}
 if(op==='Rational'){const b=compile(args[1]);if(a.n.length!==1||a.d.length!==1||b.n.length!==1||b.d.length!==1||a.excluded.length||b.excluded.length)fail('CONSTANT_RATIONAL_REQUIRED','unsupported');return combine('Divide',a,b);}
 return args.slice(1).reduce((acc,x)=>combine(op,acc,compile(x)),a);}
function model(v,domain){const f=compile(inputAst(v));return {...f,excluded:union(f.excluded,context(domain))};}
function sameSet(a,b){return a.length===b.length&&a.every((x,i)=>order(x,b[i])===0);}
const describe=f=>({numerator:f.n,denominator:f.d,excluded:f.excluded});
export function analyse(v,domain=defaultDomain()){return guard(()=>describe(model(v,domain)));}
export function equivalent(a,b,domain=defaultDomain()){return guard(()=>{const x=model(a,domain),y=model(b,domain);const sameDomain=sameSet(x.excluded,y.excluded);const identity=pzero(minus(times(x.n,y.d),times(y.n,x.d)));return {equivalent:sameDomain&&identity,sameDomain,identity,proof:'exact-polynomial-cross-product',leftExcluded:x.excluded,rightExcluded:y.excluded};});}
export function substitute(v,x,domain=defaultDomain()){return guard(()=>{const f=model(v,domain),q=canonical(x);if(f.excluded.some(a=>order(a,q)===0))fail('EXCLUDED_VALUE');return div(at(f.n,q),at(f.d,q));});}
function solve(v,domain){const tree=inputAst(v);if(!Array.isArray(tree)||tree[0]!=='Equal')fail('EQUATION_REQUIRED');const f=combine('Subtract',compile(tree[1]),compile(tree[2]));const excluded=union(f.excluded,context(domain));const p=f.n;
 if(p.length===1)return zero(p[0])?{kind:'allExcept',excluded}:{kind:'finite',roots:[]};
 let roots;if(p.length===2)roots=[div(neg(p[0]),p[1])];else if(p.length===3){const [c,b,a]=p;const disc=sub(mul(b,b),mul(get(evaluate('4')),mul(a,c)));if(order(disc,Z)<0)roots=[];else{const r=principalRoot(disc);if(r.status!=='valid')fail('IRRATIONAL_ROOTS','unsupported');roots=[div(add(neg(b),r.value),mul(T,a)),div(sub(neg(b),r.value),mul(T,a))];}}else fail('EQUATION_DEGREE_LIMIT','unsupported');
 return {kind:'finite',roots:union(roots).filter(x=>!excluded.some(y=>order(x,y)===0)&&!zero(at(f.d,x)))};}
export function solveEquation(v,domain=defaultDomain()){return guard(()=>solve(v,domain));}
export function equivalentEquations(a,b,domain=defaultDomain()){return guard(()=>{const x=solve(a,domain),y=solve(b,domain);return {equivalent:x.kind===y.kind&&sameSet(x.kind==='finite'?x.roots:x.excluded,y.kind==='finite'?y.roots:y.excluded),left:x,right:y,proof:'exact-solution-set'};});}
