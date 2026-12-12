// SME v0.1 — dependency-free exact computation. No browser, rendering or learner state.
export const VERSION='0.1.0';
export const LIMITS=Object.freeze({input:512,tokens:192,depth:32,digits:256,bits:4096,exponent:64,places:100,factorMax:100000000n});
class Fault extends Error{constructor(code,status='invalid'){super(code);this.code=code;this.status=status;}}
const fail=(code,status)=>{throw new Fault(code,status);};
const result=fn=>{try{return {status:'valid',value:fn()};}catch(e){if(e instanceof Fault)return {status:e.status,code:e.code};throw e;}};
const abs=n=>n<0n?-n:n;
function bounded(n){if(abs(n).toString(2).length>LIMITS.bits)fail('RESOURCE_LIMIT');return n;}
function bigint(s){if(typeof s!=='string')fail('INVALID_INTEGER');if(s.length>LIMITS.digits+(s.startsWith('-')?1:0))fail('RESOURCE_LIMIT');if(!/^[-]?\d+$/.test(s))fail('INVALID_INTEGER');return bounded(BigInt(s));}
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;}
function rat(n,d=1n){if(!d)fail('ZERO_DENOMINATOR');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return [bounded(n/g),bounded(d/g)];}
function pack([n,d]){return d===1n?Object.freeze({kind:'Integer',exact:true,value:String(n)}):Object.freeze({kind:'Rational',exact:true,numerator:String(n),denominator:String(d)});}
function stored(s){if(typeof s!=='string'||s.length>1235||! /^(?:0|-?[1-9]\d*)$/.test(s))fail('INVALID_VALUE');return bounded(BigInt(s));}
function unpack(v){if(!v||typeof v!=='object'||v.exact!==true)fail('EXACT_REQUIRED');if(v.kind==='Integer')return [stored(v.value),1n];if(v.kind==='Rational'){const n=stored(v.numerator),d=stored(v.denominator);if(d<=1n||gcd(n,d)!==1n)fail('NONCANONICAL_VALUE');return [n,d];}
 if(v.kind==='Decimal'){const n=stored(v.coefficient);if(!Number.isInteger(v.scale)||v.scale<0||v.scale>LIMITS.places)fail('INVALID_PRECISION');return rat(n,10n**BigInt(v.scale));}fail('UNSUPPORTED_VALUE','unsupported');}
function number(s){if(s.length>LIMITS.input)fail('RESOURCE_LIMIT');if(!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s))fail('INVALID_NUMBER');const [a,b='']=s.split('.');if(a.length+b.length>LIMITS.digits||b.length>LIMITS.places)fail('RESOURCE_LIMIT');const n=bigint((a||'0')+b);return rat(n,10n**BigInt(b.length));}
function op(a,b,o){const [n,d]=a,[p,q]=b;switch(o){case '+':return rat(n*q+p*d,d*q);case '-':return rat(n*q-p*d,d*q);case '*':return rat(n*p,d*q);case '/':if(!p)fail('DIVISION_BY_ZERO');return rat(n*q,d*p);case '^':{
 if(q!==1n)fail('NONINTEGER_EXPONENT','unsupported');if(abs(p)>BigInt(LIMITS.exponent))fail('RESOURCE_LIMIT');if(!n&&p===0n)fail('ZERO_TO_ZERO','unsupported');if(!n&&p<0n)fail('DIVISION_BY_ZERO');
 const e=abs(p);if(e&&BigInt(Math.max(abs(n).toString(2).length,d.toString(2).length))*e>BigInt(LIMITS.bits+LIMITS.exponent))fail('RESOURCE_LIMIT');return p<0n?rat(d**e,n**e):rat(n**e,d**e);}
 default:fail('UNSUPPORTED_OPERATOR','unsupported');}}
function tokenise(input,context){if(typeof input!=='string')fail('INVALID_INPUT');if(input.length>LIMITS.input)fail('RESOURCE_LIMIT');if(context?.locale!==undefined&&context.locale!=='en-GB')fail('UNSUPPORTED_LOCALE','unsupported');if(/[,]/.test(input))fail('AMBIGUOUS_SEPARATOR','ambiguous');if(/(?:\d|\))\s+(?:\d|\.)/.test(input))fail('AMBIGUOUS_ADJACENCY','ambiguous');
 const s=input.replace(/[−]/g,'-').replace(/×/g,'*').replace(/÷/g,'/');const tokens=[];let i=0;
 while(i<s.length){if(/\s/.test(s[i])){i++;continue;}const m=s.slice(i).match(/^(?:\d+(?:\.\d+)?|\.\d+)/);if(m){tokens.push(m[0]);i+=m[0].length;}else if('+-*/^()'.includes(s[i]))tokens.push(s[i++]);else if(/[a-zA-Z√]/.test(s[i]))fail('SYMBOLIC_OR_FUNCTION_UNSUPPORTED','unsupported');else fail('INVALID_TOKEN');if(tokens.length>LIMITS.tokens)fail('RESOURCE_LIMIT');}
 if(!tokens.length)fail('EMPTY_INPUT');return tokens;}
function ast(input,context){const t=tokenise(input,context);let i=0;const peek=()=>t[i];const take=()=>t[i++];
 function expr(min=0,depth=0){if(depth>LIMITS.depth)fail('RESOURCE_LIMIT');let left;const x=take();
 if(x==='+'||x==='-')left={type:'unary',operator:x,operand:expr(3,depth+1)};
 else if(x==='('){left=expr(0,depth+1);if(take()!==')')fail('UNBALANCED_BRACKETS');}
 else if(x&&/^[\d.]/.test(x)){number(x);left={type:'literal',text:x};}
 else fail('EXPECTED_OPERAND');
 while(true){const o=peek(),precedence=({'+':1,'-':1,'*':2,'/':2,'^':4})[o];if(precedence===undefined||precedence<min)break;take();left={type:'binary',operator:o,left,right:expr(o==='^'?precedence:precedence+1,depth+1)};}
 return left;}
 const tree=expr();if(i!==t.length)fail(peek()==='('||/^[\d.]/.test(peek()||'')?'AMBIGUOUS_ADJACENCY':'UNEXPECTED_TOKEN',peek()==='('||/^[\d.]/.test(peek()||'')?'ambiguous':'invalid');function checkDepth(node,depth=0){if(depth>LIMITS.depth)fail('RESOURCE_LIMIT');if(node.type==='unary')checkDepth(node.operand,depth+1);if(node.type==='binary'){checkDepth(node.left,depth+1);checkDepth(node.right,depth+1);}}checkDepth(tree);return tree;}
function run(tree){let nodes=0;function walk(x,depth){if(++nodes>LIMITS.tokens||depth>LIMITS.depth)fail('RESOURCE_LIMIT');if(!x||typeof x!=='object')fail('INVALID_AST');if(x.type==='literal'){if(typeof x.text!=='string')fail('INVALID_NUMBER');return number(x.text);}if(x.type==='unary'){if(!['+','-'].includes(x.operator))fail('UNSUPPORTED_OPERATOR','unsupported');const [n,d]=walk(x.operand,depth+1);return [x.operator==='-'?-n:n,d];}if(x.type==='binary')return op(walk(x.left,depth+1),walk(x.right,depth+1),x.operator);fail('INVALID_AST');}return walk(tree,0);}
function contextObject(v){if(v===null||typeof v!=='object'||Array.isArray(v))fail('INVALID_CONTEXT');}
export function parse(input,context={}){return result(()=>{contextObject(context);return ast(input,context);});}
export function evaluate(expression,domain={}){return result(()=>{contextObject(domain);if(domain.kind!==undefined&&domain.kind!=='rational')fail('UNSUPPORTED_DOMAIN','unsupported');return pack(run(typeof expression==='string'?ast(expression,domain):expression));});}
export function integer(s){return result(()=>pack(rat(bigint(s))));}
export function rational(n,d){return result(()=>pack(rat(bigint(n),bigint(d))));}
export function decimal(s){return result(()=>{if(typeof s!=='string'||! /^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(s))fail('INVALID_NUMBER');const negative=s.startsWith('-');const unsigned=negative?s.slice(1):s;number(unsigned);const [a,b='']=unsigned.split('.');return Object.freeze({kind:'Decimal',exact:true,coefficient:String(bigint((negative?'-':'')+(a||'0')+b)),scale:b.length});});}
export function arithmetic(operator,a,b){return result(()=>pack(op(unpack(a),unpack(b),operator)));}
function cmp(a,b){const v=a[0]*b[1]-b[0]*a[1];return v<0n?-1:v>0n?1:0;}
const unitTable=Object.freeze({mm:[1,1n,1000n],cm:[1,1n,100n],m:[1,1n,1n],km:[1,1000n,1n], 'mm²':[2,1n,1000000n],'cm²':[2,1n,10000n],'m²':[2,1n,1n],'km²':[2,1000000n,1n],'mm³':[3,1n,1000000000n],'cm³':[3,1n,1000000n],'m³':[3,1n,1n],'km³':[3,1000000000n,1n],mL:[3,1n,1000000n],L:[3,1n,1000n],g:[4,1n,1000n],kg:[4,1n,1n],s:[5,1n,1n],min:[5,60n,1n],h:[5,3600n,1n]});
function unit(u){if(typeof u!=='string'||!Object.hasOwn(unitTable,u))fail('UNSUPPORTED_UNIT','unsupported');return unitTable[u];}
function qty(v){if(v?.kind!=='Quantity'||v.exact!==true)fail('QUANTITY_REQUIRED');const [dim,n,d]=unit(v.unit);if(v.dimension!==dim)fail('INVALID_DIMENSION');return {dim,base:op(unpack(v.value),[n,d],'*')};}
function quantityValue(v,u){const [dim]=unit(u);return Object.freeze({kind:'Quantity',exact:true,dimension:dim,unit:u,value:pack(unpack(v))});}
export function quantity(v,u){return result(()=>quantityValue(v,u));}
export function convertUnit(v,u){return result(()=>{const a=qty(v),[dim,n,d]=unit(u);if(a.dim!==dim)fail('INCOMPATIBLE_DIMENSIONS');return quantityValue(pack(op(a.base,[n,d],'/')),u);});}
export function compare(a,b,policy={mode:'exact'}){return result(()=>{
 if(policy===null||typeof policy!=='object'||Array.isArray(policy))fail('INVALID_POLICY');if(policy.mode==='exact'){if(a?.kind==='Quantity'||b?.kind==='Quantity'){const x=qty(a),y=qty(b);if(x.dim!==y.dim)fail('INCOMPATIBLE_DIMENSIONS');return {order:cmp(x.base,y.base),mode:'exact'};}return {order:cmp(unpack(a),unpack(b)),mode:'exact'};}
 if(policy.mode==='absoluteTolerance'){const x=unpack(a),y=unpack(b),tol=unpack(policy.tolerance);if(tol[0]<0n)fail('NEGATIVE_TOLERANCE');const diff=op(x,y,'-');return {within:cmp([abs(diff[0]),diff[1]],tol)<=0,mode:'absoluteTolerance'};}fail('UNSUPPORTED_POLICY','unsupported');});}
export function round(v,places,mode){return result(()=>{if(!Number.isInteger(places)||Math.abs(places)>LIMITS.places)fail('INVALID_PRECISION');if(!['halfEven','halfAwayFromZero','towardZero'].includes(mode))fail('ROUNDING_POLICY_REQUIRED');const [n,d]=unpack(v),f=10n**BigInt(Math.abs(places));const [p,q]=places>=0?[abs(n)*f,d]:[abs(n),d*f];let k=p/q;const rem=p%q;if(mode!=='towardZero'&&(2n*rem>q||(2n*rem===q&&(mode==='halfAwayFromZero'||k%2n===1n))))k++;if(n<0n)k=-k;
 const coefficient=places>=0?k:k*f,scale=Math.max(0,places);bounded(coefficient);const rounded=rat(coefficient,10n**BigInt(scale));return Object.freeze({kind:'Approximation',exact:false,rounded:Object.freeze({kind:'Decimal',exact:true,coefficient:String(coefficient),scale}),places,mode,changed:cmp(rounded,[n,d])!==0});});}
export function terminatingDecimal(v){return result(()=>{const [n,d]=unpack(v);let q=d,a=0,b=0;while(q%2n===0n){q/=2n;a++;}while(q%5n===0n){q/=5n;b++;}if(q!==1n)fail('RECURRING_DECIMAL','unsupported');const scale=Math.max(a,b);if(scale>LIMITS.places)fail('RESOURCE_LIMIT');return Object.freeze({kind:'Decimal',exact:true,coefficient:String(bounded(n*(10n**BigInt(scale)/d))),scale});});}
export function divideWithRemainder(a,b){return result(()=>{const [n,d]=unpack(a),[p,q]=unpack(b);if(d!==1n||q!==1n||n<0n||p<0n)fail('NONNEGATIVE_INTEGER_REQUIRED');if(!p)fail('DIVISION_BY_ZERO');return {quotient:pack([n/p,1n]),remainder:pack([n%p,1n])};});}
export function factorise(v){return result(()=>{const [n,d]=unpack(v);if(d!==1n||n<1n)fail('POSITIVE_INTEGER_REQUIRED');if(n>LIMITS.factorMax)fail('RESOURCE_LIMIT');let m=n;const factors=[];for(let p=2n;p*p<=m;p=p===2n?3n:p+2n){while(m%p===0n){factors.push(String(p));m/=p;}}if(m>1n)factors.push(String(m));return {factors,isPrime:n>1n&&factors.length===1};});}
function isqrt(n){if(n<2n)return n;let x=1n<<BigInt(Math.ceil(n.toString(2).length/2));while(true){const y=(x+n/x)/2n;if(y>=x)return x;x=y;}}
export function principalRoot(v){return result(()=>{const [n,d]=unpack(v);if(n<0n)fail('NEGATIVE_RADICAND');const a=isqrt(n),b=isqrt(d);if(a*a!==n||b*b!==d)fail('IRRATIONAL_ROOT','unsupported');return pack(rat(a,b));});}
export function percentageOf(percent,whole){return result(()=>pack(op(op(unpack(percent),[100n,1n],'/'),unpack(whole),'*')));}
export function ratioShare(total,weights){return result(()=>{if(!Array.isArray(weights)||weights.length<2||weights.length>16)fail('INVALID_RATIO');const t=unpack(total);if(t[0]<0n)fail('NEGATIVE_TOTAL');const w=Array.from(weights,unpack);if(w.some(x=>x[0]<=0n))fail('NONPOSITIVE_RATIO');const sum=w.reduce((a,b)=>op(a,b,'+'),[0n,1n]);return w.map(x=>pack(op(t,op(x,sum,'/'),'*')));});}
function length(v){const a=qty(v);if(a.dim!==1)fail('LENGTH_REQUIRED');if(a.base[0]<=0n)fail('NONPOSITIVE_LENGTH');return a.base;}
export function measure(shape,dimensions,outputUnit){return result(()=>{const arity={rectangleArea:2,rectanglePerimeter:2,triangleArea:2,parallelogramArea:2,trapeziumArea:3,cuboidVolume:3};if(!Object.hasOwn(arity,shape))fail('UNSUPPORTED_SHAPE','unsupported');if(!Array.isArray(dimensions)||dimensions.length!==arity[shape])fail('INVALID_DIMENSIONS');const x=Array.from(dimensions,length);let v,u;
 switch(shape){case 'rectangleArea':case 'parallelogramArea':v=op(x[0],x[1],'*');u='m²';break;case 'rectanglePerimeter':v=op(op(x[0],x[1],'+'),[2n,1n],'*');u='m';break;case 'triangleArea':v=op(op(x[0],x[1],'*'),[2n,1n],'/');u='m²';break;case 'trapeziumArea':v=op(op(op(x[0],x[1],'+'),x[2],'*'),[2n,1n],'/');u='m²';break;case 'cuboidVolume':v=op(op(x[0],x[1],'*'),x[2],'*');u='m³';break;}
 const r=convertUnit(quantityValue(pack(v),u),outputUnit);if(r.status!=='valid')fail(r.code,r.status);return r.value;});}
