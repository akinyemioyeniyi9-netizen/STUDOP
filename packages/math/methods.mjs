// SMME candidate: deterministic witness-based verification, not a lesson publisher.
import * as n from './exact.mjs';
import * as s from './symbolic.mjs';
import {METHODS} from './method-registry.mjs';
export const VERSION='0.1.0';
class Fault extends Error{constructor(code,status='invalid'){super(code);this.code=code;this.status=status;}}
const fail=(c,s)=>{throw new Fault(c,s)};
const get=r=>{if(r.status!=='valid')fail(r.code,r.status);return r.value;};
const require=(v,c='INVALID_WITNESS')=>{if(!v)fail(c);};
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
function text(v){require(typeof v==='string'&&v.length<=512,'INVALID_EXPRESSION');return v;}
const num=v=>get(n.evaluate(text(v))),Z=num('0'),O=num('1'),T=num('2');
const op=(o,a,b)=>get(n.arithmetic(o,a,b)),add=(a,b)=>op('+',a,b),sub=(a,b)=>op('-',a,b),mul=(a,b)=>op('*',a,b),div=(a,b)=>op('/',a,b);
const cmp=(a,b)=>get(n.compare(a,b)).order,eq=(a,b)=>cmp(a,b)===0,nonzero=v=>!eq(v,Z),neg=v=>sub(Z,v);
const sum=xs=>xs.reduce(add,Z);
const arr=(x,min=1,max=64)=>{require(Array.isArray(x)&&x.length>=min&&x.length<=max,'INVALID_SEQUENCE');return Array.from(x,v=>{require(v!==undefined,'MISSING_VALUE');return v;});};
const nums=x=>arr(x).map(num);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>eq(v,b[i]));
const pair=x=>arr(x,2,2).map(num);
function integer(v){const x=num(v);require(x.kind==='Integer','INTEGER_REQUIRED');return BigInt(x.value);}
function rationalPair(v){const [a,b]=arr(v,2,2);const p=integer(a),q=integer(b);require(q!==0n,'ZERO_DENOMINATOR');return [p,q];}
const fraction=([a,b])=>get(n.rational(String(a),String(b)));
function check(ok,code='INVARIANT_VIOLATION'){if(!ok)fail(code);}
const result=(value)=>({status:'valid',value});
const domain=t=>t.domain===undefined?{kind:'real',variable:'x',excluded:[]}:t.domain;
function formula(op,a,b){return op==='+'?add(a,b):op==='-'?sub(a,b):op==='*'?mul(a,b):div(a,b);}
function quantity(v){require(obj(v),'INVALID_QUANTITY');return get(n.quantity(num(v.value),v.unit));}
function expectedQuantity(task,shape){if(['triangleArea','parallelogramArea','trapeziumArea'].includes(shape))require(task.perpendicularHeight===true,'PERPENDICULAR_HEIGHT_REQUIRED');if(shape==='cuboidVolume')require(task.perpendicularDimensions===true,'PERPENDICULAR_DIMENSIONS_REQUIRED');return get(n.measure(shape,arr(task.dimensions,2,3).map(quantity),task.outputUnit));}
function stats(data){const a=nums(data).sort(cmp),l=a.length;let best=0,modes=[];for(let i=0;i<l;){let j=i+1;while(j<l&&eq(a[i],a[j]))j++;const count=j-i;if(count>best){best=count;modes=[a[i]];}else if(count===best)modes.push(a[i]);i=j;}return {mean:div(sum(a),num(String(l))),median:l%2?a[(l-1)/2]:div(add(a[l/2-1],a[l/2]),T),modes:best===1?[]:modes,range:sub(a.at(-1),a[0]),ordered:a};}
function transform(t){const p=pair(t.point);if(t.type==='translate'){const d=pair(t.vector);return [add(p[0],d[0]),add(p[1],d[1])];}
 if(t.type==='reflect'){const c=num(t.line);if(t.axis==='x')return [p[0],sub(mul(T,c),p[1])];if(t.axis==='y')return [sub(mul(T,c),p[0]),p[1]];fail('UNSUPPORTED_REFLECTION','unsupported');}
 const c=pair(t.centre),x=sub(p[0],c[0]),y=sub(p[1],c[1]);let q;if(t.type==='rotate'){switch(t.degrees){case 90:q=[neg(y),x];break;case -90:case 270:q=[y,neg(x)];break;case 180:case -180:q=[neg(x),neg(y)];break;case 0:q=[x,y];break;default:fail('UNSUPPORTED_ROTATION','unsupported');}}
 else if(t.type==='enlarge'){const k=num(t.scale);require(nonzero(k),'ZERO_SCALE');q=[mul(x,k),mul(y,k)];}else fail('UNSUPPORTED_TRANSFORMATION','unsupported');return [add(q[0],c[0]),add(q[1],c[1])];}
function probability(t){require(['theoretical','observed'].includes(t.kind),'INVALID_PROBABILITY_KIND');if(t.kind==='theoretical'&&t.equallyLikely!==true)fail('EQUAL_LIKELIHOOD_UNESTABLISHED','unsupported');const f=integer(t.favourable),total=integer(t.total);require(total>0n&&f>=0n&&f<=total,'INVALID_COUNTS');return get(n.rational(String(f),String(total)));}
function scalarAnswer(v,expected){return eq(num(v),expected);}
function equationParts(v){const r=get(s.parseSymbolic(text(v))).ast;require(Array.isArray(r)&&r[0]==='Equal','EQUATION_REQUIRED');return r.slice(1);}
function symEqual(a,b,d){return get(s.equivalent(a,b,d)).equivalent;}
function singleReduction(before,after){const a=get(n.parse(text(before))),b=get(n.parse(text(after)));
 // One eligible literal/unary-literal operation only; exact AST and values.
 function literal(t){return t.type==='literal'||(t.type==='unary'&&t.operand?.type==='literal');}
 function canonical(t){if(t.type==='literal'||literal(t))return JSON.stringify(get(n.evaluate(t)));if(t.type==='binary')return JSON.stringify([t.operator,canonical(t.left),canonical(t.right)]);if(t.type==='unary')return JSON.stringify([t.operator,canonical(t.operand)]);fail('INVALID_AST');}
 function candidates(t){const out=[];if(t.type==='binary'){if(literal(t.left)&&literal(t.right))out.push({type:'literal',text:'0',replacement:get(n.evaluate(t))});for(const v of candidates(t.left))out.push({...t,left:v});for(const v of candidates(t.right))out.push({...t,right:v});}else if(t.type==='unary'&&!literal(t))for(const v of candidates(t.operand))out.push({...t,operand:v});return out;}
 // Serialize replacement values exactly even when nonterminating.
 function shape(t){if(t.replacement)return JSON.stringify(t.replacement);if(literal(t))return JSON.stringify(get(n.evaluate(t)));if(t.type==='binary')return JSON.stringify([t.operator,shape(t.left),shape(t.right)]);return JSON.stringify([t.operator,shape(t.operand)]);}
 return canonical(a)!==canonical(b)&&candidates(a).some(c=>shape(c)===canonical(b));}
function bindOperands(t,operator){const tree=get(n.parse(text(t.expression)));require(tree.type==='binary'&&tree.operator===operator,'TASK_OPERAND_MISMATCH');check(eq(get(n.evaluate(tree.left)),num(t.left))&&eq(get(n.evaluate(tree.right)),num(t.right)),'TASK_OPERAND_MISMATCH');}
function taskExpected(t,id){switch(id){
 case 'M01':return op('*',num(t.value),op('^',num('10'),num(t.power)));
 case 'M02':{const tree=get(n.parse(text(t.expression)));require(tree.type==='binary'&&['+','-'].includes(tree.operator),'INVALID_TASK');bindOperands(t,tree.operator);return num(t.expression);}
 case 'M05':bindOperands(t,'-');return num(t.expression);
 case 'M07':return num(t.expression);
 case 'M03':return mul(num(t.left),num(t.right));
 case 'M04':return get(n.divideWithRemainder(num(t.dividend),num(t.divisor)));
 case 'M06':require(['root','factors'].includes(t.kind),'INVALID_TASK');return t.kind==='root'?get(n.principalRoot(num(t.value))):get(n.factorise(num(t.value)));
 case 'M08':return fraction(rationalPair(t.fraction));
 case 'M09':return formula(t.operator==='-'?'-':t.operator==='+'?'+':fail('INVALID_OPERATOR'),fraction(rationalPair(t.left)),fraction(rationalPair(t.right)));
 case 'M10':return mul(fraction(rationalPair(t.left)),fraction(rationalPair(t.right)));
 case 'M11':return div(fraction(rationalPair(t.left)),fraction(rationalPair(t.right)));
 case 'M12':return num(t.decimal);
 case 'M13':if(t.kind==='compare')return cmp(num(t.left),num(t.right));if(t.kind==='round')return get(n.round(num(t.value),t.places,t.mode));fail('INVALID_TASK');
 case 'M14':return get(s.substitute(text(t.expression),num(t.x),domain(t)));
 case 'M15':case 'M16':return text(t.expression);
 case 'M17':return text(t.equation);
 case 'M18':return pair(t.point);
 case 'M19':require(['rectangleArea','rectanglePerimeter','triangleArea','parallelogramArea','trapeziumArea'].includes(t.shape),'INVALID_SHAPE');return expectedQuantity(t,t.shape);
 case 'M20':return get(n.ratioShare(num(t.total),nums(t.weights)));
 case 'M21':return get(n.percentageOf(num(t.percent),num(t.whole)));
 case 'M22':return transform(t);
 case 'M23':return expectedQuantity(t,'cuboidVolume');
 case 'M24':return stats(t.data);
 case 'M25':return probability(t);
 default:fail('UNKNOWN_METHOD','unsupported');}}
function answer(t,id,v,expected){switch(id){
 case 'M04':require(obj(v));return eq(num(v.quotient),expected.quotient)&&eq(num(v.remainder),expected.remainder);
 case 'M06':if(t.kind==='root')return scalarAnswer(v,expected);require(obj(v)&&typeof v.isPrime==='boolean');return arr(v.factors,0,64).map(integer).sort((a,b)=>a<b?-1:a>b?1:0).map(String).join(',')===expected.factors.join(',')&&v.isPrime===expected.isPrime;
 case 'M13':if(t.kind==='compare')return v===expected;require(obj(v)&&v.places===expected.places&&v.mode===expected.mode,'ROUNDING_POLICY_MISMATCH');const d=get(n.decimal(text(v.value)));return d.scale===Math.max(0,expected.places)&&eq(d,expected.rounded);
 case 'M15':case 'M16':return symEqual(expected,text(v),domain(t));
 case 'M17':return get(s.equivalentEquations(expected,text(v),domain(t))).equivalent;
 case 'M18':case 'M20':case 'M22':return same(nums(v),expected);
 case 'M19':case 'M23':return eq(quantity(v),expected);
 case 'M24':require(obj(v));return eq(num(v.mean),expected.mean)&&eq(num(v.median),expected.median)&&eq(num(v.range),expected.range)&&same(arr(v.modes,0,64).map(num).sort(cmp),expected.modes);
 case 'M25':require(obj(v)&&v.kind===t.kind,'PROBABILITY_KIND_MISMATCH');return scalarAnswer(v.value,expected);
 default:return scalarAnswer(v,expected);}}
function step(t,id,w,expected){require(obj(w),'INVALID_STEP');if(!METHODS[id].transformations.includes(w.operation))fail('UNSUPPORTED_METHOD_OPERATION','unsupported');
 switch(w.operation){
 case 'scale':check(eq(num(w.factor),op('^',num('10'),num(t.power)))&&scalarAnswer(w.result,expected));break;
 case 'partition-add':{bindOperands(t,'+');const a=nums(w.leftParts),b=nums(w.rightParts);const l=num(t.left),r=num(t.right);check(eq(add(l,r),expected)&&eq(sum(a),l)&&eq(sum(b),r)&&eq(sum([...a,...b]),num(w.result))&&scalarAnswer(w.result,expected));break;}
 case 'compensate-subtract':{bindOperands(t,'-');const a=num(t.left),b=num(t.right),k=num(w.adjustment);check(nonzero(k)&&eq(sub(a,b),expected)&&eq(num(w.adjustedLeft),add(a,k))&&eq(num(w.adjustedRight),add(b,k))&&scalarAnswer(w.result,expected));break;}
 case 'distribute-product':{const parts=nums(w.parts),products=nums(w.products);check(eq(sum(parts),num(t.right))&&parts.length===products.length&&parts.every((p,i)=>eq(mul(num(t.left),p),products[i]))&&eq(sum(products),num(w.result))&&scalarAnswer(w.result,expected));break;}
 case 'division-remainder':check(answer(t,id,w.result,expected));break;
 case 'subtract-negative':{const a=num(t.left),b=num(t.right);check(cmp(b,Z)<0&&eq(sub(a,b),expected)&&eq(num(w.addend),neg(b))&&scalarAnswer(w.result,expected));break;}
 case 'prime-factors':require(t.kind==='factors','INVALID_TASK');check(answer(t,id,w.result,expected));break;
 case 'principal-root':require(t.kind==='root','INVALID_TASK');check(answer(t,id,w.result,expected));break;
 case 'reduce-operation':check(text(w.before)===text(t.expression)&&singleReduction(w.before,w.after),'INVALID_OPERATION_ORDER');break;
 case 'scale-fraction':{const [a,b]=rationalPair(t.fraction),[c,d]=rationalPair(w.result);const k=num(w.factor);check(nonzero(k)&&eq(mul(num(String(a)),k),num(String(c)))&&eq(mul(num(String(b)),k),num(String(d)))&&eq(fraction([c,d]),expected));break;}
 case 'common-denominator':{const a=rationalPair(t.left),b=rationalPair(t.right),c=rationalPair(w.left),d=rationalPair(w.right);check(c[1]>0n&&c[1]===d[1]&&eq(fraction(a),fraction(c))&&eq(fraction(b),fraction(d))&&scalarAnswer(w.result,expected));break;}
 case 'fraction-product':{const [a,b]=rationalPair(t.left),[c,d]=rationalPair(t.right),[p,q]=rationalPair(w.product);check(p===a*c&&q===b*d&&scalarAnswer(w.result,expected));break;}
 case 'reciprocal-product':{const [c,d]=rationalPair(t.right),[p,q]=rationalPair(w.reciprocal);check(c!==0n&&p===d&&q===c&&scalarAnswer(w.result,expected));break;}
 case 'decimal-fraction':{const d=get(n.decimal(text(t.decimal))),[p,q]=rationalPair(w.fraction);check(p===BigInt(d.coefficient)&&q===10n**BigInt(d.scale)&&scalarAnswer(w.result,expected));break;}
 case 'compare':case 'round':require(t.kind===w.operation,'INVALID_TASK');check(answer(t,id,w.result,expected));break;
 case 'substitute':{check(eq(num(w.x),num(t.x))&&scalarAnswer(w.result,expected));break;}
 case 'collect':case 'expand':case 'factor':{
  // Equivalence alone does not prove the claimed transformation. Compare exact
  // polynomial coefficient witnesses and require structural target form.
  const before=get(s.analyse(expected,domain(t))),after=get(s.analyse(text(w.result),domain(t)));check(symEqual(expected,w.result,domain(t)));
  require(before.denominator.length===1&&after.denominator.length===1,'POLYNOMIAL_REQUIRED');
  const ast=get(s.parseSymbolic(w.result)).ast,original=get(s.parseSymbolic(expected)).ast;check(JSON.stringify(ast)!==JSON.stringify(original),'NO_TRANSFORMATION');
  function atom(v){if(v==='x')return 'variable';if(typeof v==='string'&&/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(v)||typeof v==='number')return 'number';if(!Array.isArray(v))return null;const [o,...a]=v;if(o==='Power'&&a[0]==='x'&&typeof a[1]==='string'&&/^[1-8]$/.test(a[1]))return 'variable';if(o==='Negate')return atom(a[0]);return null;}
 function monomial(v){if(atom(v))return true;if(!Array.isArray(v)||v[0]!=='Multiply'||v.length!==3)return false;return (atom(v[1])==='number'&&atom(v[2])==='variable')||(atom(v[2])==='number'&&atom(v[1])==='variable');}
  function terms(v){return Array.isArray(v)&&['Add','Subtract'].includes(v[0])?v.slice(1).flatMap(terms):[v];}
  if(w.operation==='factor'){check(Array.isArray(ast)&&ast[0]==='Multiply'&&ast.slice(1).some(x=>Array.isArray(x)&&['Add','Subtract'].includes(x[0])),'FACTORED_FORM_REQUIRED');const f=ast.slice(1).find(x=>!(Array.isArray(x)&&['Add','Subtract'].includes(x[0])));require(f!==undefined,'UNSUPPORTED_FACTOR_FORM');const model=get(s.analyse(f,domain(t)));if(model.numerator.length===1){const k=div(model.numerator[0],model.denominator[0]);check(!eq(k,Z)&&!eq(k,O)&&!eq(k,neg(O)),'TRIVIAL_FACTOR');}else require(model.denominator.length===1,'POLYNOMIAL_REQUIRED');}
  else{const ts=terms(ast);check(ts.every(monomial),'EXPANDED_FORM_REQUIRED');if(w.operation==='collect'){const degrees=ts.map(x=>get(s.analyse(x,domain(t))).numerator.length-1);check(new Set(degrees).size===degrees.length,'LIKE_TERMS_REMAIN');}}
  break;}
 case 'balance-add':case 'balance-subtract':case 'balance-multiply':case 'balance-divide':{
  const [a,b]=equationParts(expected),[c,d]=equationParts(w.result),k=text(w.operand),v=num(k),o={'balance-add':'Add','balance-subtract':'Subtract','balance-multiply':'Multiply','balance-divide':'Divide'}[w.operation];
  if(['Multiply','Divide'].includes(o)){require(nonzero(v),'NONZERO_BALANCE_OPERAND_REQUIRED');check(!eq(v,O),'NO_TRANSFORMATION');}else check(nonzero(v),'NO_TRANSFORMATION');const kAst=get(s.parseSymbolic(k)).ast;
  check(symEqual([o,a,kAst],c,domain(t))&&symEqual([o,b,kAst],d,domain(t))&&get(s.equivalentEquations(expected,w.result,domain(t))).equivalent,'EQUATION_BALANCE_VIOLATION');break;}
 case 'coordinate':check(eq(num(w.horizontal),expected[0])&&eq(num(w.vertical),expected[1])&&answer(t,id,w.result,expected));break;
 case 'ratio-share':{const weights=nums(t.weights),unit=div(num(t.total),sum(weights));check(eq(num(w.weightTotal),sum(weights))&&eq(num(w.unitShare),unit)&&answer(t,id,w.result,expected));break;}
 case 'percentage-of':{const fraction=div(num(t.percent),num('100'));check(eq(num(w.multiplier),fraction)&&answer(t,id,w.result,expected));break;}
 case 'transform':{const point=pair(t.point);if(t.type==='translate'){check(same(pair(w.displacement),pair(t.vector)));}else if(t.type==='reflect'){const i=t.axis==='x'?1:0;check(eq(num(w.signedDistance),sub(point[i],num(t.line))));}else{const c=pair(t.centre);check(same(pair(w.relativePoint),[sub(point[0],c[0]),sub(point[1],c[1])])&&same(pair(w.transformedRelative),[sub(expected[0],c[0]),sub(expected[1],c[1])]));}check(answer(t,id,w.result,expected));break;}
 case 'probability':check(w.kind===t.kind&&eq(num(w.numerator),num(t.favourable))&&eq(num(w.denominator),num(t.total))&&answer(t,id,w.result,expected));break;
 case 'statistics':{check(same(nums(w.ordered),expected.ordered)&&eq(num(w.total),sum(expected.ordered))&&eq(num(w.count),num(String(expected.ordered.length)))&&answer(t,id,w.result,expected));break;}
 case 'measure':case 'measure-volume':{
  const shape=id==='M23'?'cuboidVolume':t.shape;
  const units={rectangleArea:'m²',rectanglePerimeter:'m',triangleArea:'m²',parallelogramArea:'m²',trapeziumArea:'m²',cuboidVolume:'m³'};
  const values=arr(t.dimensions,2,3).map(q=>get(n.convertUnit(quantity(q),'m')).value);
  check(same(nums(w.metres),values),'UNIT_CONVERSION_VIOLATION');
  let value;if(shape==='rectanglePerimeter')value=mul(T,add(values[0],values[1]));else if(shape==='triangleArea')value=div(mul(values[0],values[1]),T);else if(shape==='trapeziumArea')value=div(mul(add(values[0],values[1]),values[2]),T);else value=values.reduce(mul,O);
  check(eq(quantity(w.siResult),get(n.quantity(value,units[shape])))&&w.siResult.unit===units[shape]&&answer(t,id,w.result,expected));break;}

 default:fail('UNSUPPORTED_METHOD_OPERATION','unsupported');
 }
 return {operation:w.operation,methodVersion:METHODS[id].version,invariant:METHODS[id].invariant};}
export function assessAnswer(task,response){try{require(obj(task)&&typeof task.methodId==='string','INVALID_TASK');const id=task.methodId;if(!Object.hasOwn(METHODS,id))fail('UNKNOWN_METHOD','unsupported');const expected=taskExpected(task,id);return result({correct:answer(task,id,response,expected),methodId:id,methodVersion:METHODS[id].version});}catch(e){if(e instanceof Fault)return {status:e.status,code:e.code};throw e;}}
export function validateStep(task,witness){try{require(obj(task)&&typeof task.methodId==='string','INVALID_TASK');const id=task.methodId;if(!Object.hasOwn(METHODS,id))fail('UNKNOWN_METHOD','unsupported');if(!obj(witness))fail('STEP_CLARIFICATION_REQUIRED','ambiguous');const expected=taskExpected(task,id);return result({methodId:id,...step(task,id,witness,expected),reasoning:'verified-bounded-witness',publicationStatus:'candidate-unreviewed'});}catch(e){if(e instanceof Fault)return {status:e.status,code:e.code};throw e;}}
export function assess(task,response,witness){return {answer:assessAnswer(task,response),reasoning:validateStep(task,witness)};}
