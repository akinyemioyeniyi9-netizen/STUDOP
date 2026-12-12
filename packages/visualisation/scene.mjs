// SVE: authoritative, bounded mathematical state; no DOM, GPU or pixel dependencies.
import {evaluate,arithmetic,quantity,measure} from '../math/exact.mjs';
import {solveEquation} from '../math/symbolic.mjs';
import {validateStep} from '../math/methods.mjs';
export const VERSION='0.1.0';
const freeze=v=>{if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const field=(label,min,max,initial,unit='')=>({label,min,max,initial,unit});
const scene=(id,objective,methodId,fields,geometry,labels)=>({id,version:VERSION,objective,methodId,fields,geometry,labels,permittedIntents:['set','undo','reset',...(id==='transform'?['point']:id==='balance'?['balance']:id==='cuboid'?['camera']:[])],domain:'bounded integer parameters; exact rational outputs',cameraBounds:{orbit:[-180,180],elevation:[15,85],zoom:[1,3]},visualQuality:'candidate-reference',accessibleEquivalent:'named numeric fields, keyboard-adjustable sliders, text exact results and semantic SVG; GPU not required',publicationStatus:'candidate-unreviewed'});
export const SCENES=freeze({
 fraction:scene('fraction','Add fractions using equal-sized units','M09',{n1:field('First numerator',0,6,2),d1:field('First denominator',1,6,3),n2:field('Second numerator',0,6,1),d2:field('Second denominator',1,6,4)},'equal-width fraction strips','Common denominator, equivalent fractions and exact sum'),
 balance:scene('balance','Preserve equality by applying the same operation on both sides','M17',{a:field('Coefficient of x',1,8,3),b:field('Left constant',-12,12,5),c:field('Right constant',-24,36,20)},'labelled equal-value balance model','Equation, solution and side values'),
 area:scene('area','Distinguish area from perimeter','M19',{width:field('Width',1,8,4,'cm'),height:field('Height',1,8,3,'cm')},'unit-square rectangle','Area in cm² and perimeter in cm'),
 cuboid:scene('cuboid','Relate three perpendicular dimensions to volume','M23',{width:field('Width',1,8,2,'cm'),height:field('Height',1,8,3,'cm'),depth:field('Depth',1,8,4,'cm')},'procedural cuboid and unit grid','Volume in cm³ and surface area in cm²'),
 transform:scene('transform','Rotate a point about the specified centre','M22',{x:field('Point x',-5,5,2),y:field('Point y',-5,5,3),cx:field('Centre x',-3,3,0),cy:field('Centre y',-3,3,0),turn:field('Quarter turns anticlockwise',0,3,1)},'Cartesian grid with centre and corresponding point','Exact original, centre and transformed coordinates')
});
const own=(o,k)=>Object.hasOwn(o,k),object=v=>v&&typeof v==='object'&&!Array.isArray(v);
class Fault extends Error{constructor(code){super(code);this.code=code;}}
const require=(v,c)=>{if(!v)throw new Fault(c);};
const get=r=>{require(r.status==='valid',r.code||'MATHEMATICAL_FAILURE');return r.value;};
const num=v=>get(evaluate(String(v))),math=(op,a,b)=>get(arithmetic(op,a,b));
const str=v=>v.kind==='Integer'?v.value:v.numerator+'/'+v.denominator;
const add=(a,b)=>math('+',a,b),sub=(a,b)=>math('-',a,b),mul=(a,b)=>math('*',a,b),div=(a,b)=>math('/',a,b),neg=a=>sub(num(0),a);
const number=v=>Number(v.kind==='Integer'?v.value:v.numerator)/Number(v.kind==='Integer'?1:v.denominator);
const int=(v,min,max)=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=min&&v<=max;
const exactKeys=(v,keys)=>object(v)&&Object.keys(v).length===keys.length&&keys.every(k=>own(v,k));
function parameters(id,p){const fields=SCENES[id].fields;require(exactKeys(p,Object.keys(fields)),'INVALID_PARAMETERS');for(const [k,f] of Object.entries(fields))require(int(p[k],f.min,f.max),'OUT_OF_RANGE');if(id==='fraction')require(p.n1<=p.d1&&p.n2<=p.d2,'NUMERATOR_EXCEEDS_WHOLE');return {...p};}
const initial=id=>Object.fromEntries(Object.entries(SCENES[id].fields).map(([k,f])=>[k,f.initial]));
const equation=b=>b.a+'*x'+(b.b.startsWith('-')?b.b:'+'+b.b)+'='+b.c;
const originalBalance=p=>({a:String(p.a),b:String(p.b),c:String(p.c)});
function boundedRational(s){require(typeof s==='string'&&s.length<=40&&/^-?\d+(?:\/[1-9]\d*)?$/.test(s),'INVALID_BALANCE_VALUE');const v=num(s);require(str(v)===s,'NONCANONICAL_BALANCE_VALUE');require(Math.abs(number(v))<=10000&&BigInt(v.kind==='Rational'?v.denominator:'1')<=10000n,'BALANCE_RESOURCE_LIMIT');return v;}
function balanceState(p,b){require(exactKeys(b,['a','b','c']),'INVALID_BALANCE');const [a]=['a','b','c'].map(k=>boundedRational(b[k]));require(number(a)>0,'NONPOSITIVE_COEFFICIENT');const solution=get(solveEquation(equation(b)));const expected=get(solveEquation(equation(originalBalance(p))));require(solution.kind==='finite'&&solution.roots.length===1&&expected.kind==='finite'&&str(solution.roots[0])===str(expected.roots[0]),'BALANCE_SOLUTION_CHANGED');return {...b};}
function snapshot(id,p,b){const params=parameters(id,p);return {params,balance:id==='balance'?balanceState(params,b??originalBalance(params)):null};}
const validState=new WeakSet();
function make(id,p,b,history,camera){const s=freeze({id,version:VERSION,...snapshot(id,p,b),history:[...history],camera:{...camera}});validState.add(s);return s;}
const cameraDefault={orbit:35,elevation:30,zoom:1};
export function createScene(id){if(typeof id!=='string'||!own(SCENES,id))return {status:'unsupported',code:'UNKNOWN_SCENE'};return {status:'valid',value:make(id,initial(id),null,[],cameraDefault)};}
function derive(s){const p=s.params,id=s.id;switch(id){
 case 'fraction':{const a=num(p.n1+'/'+p.d1),b=num(p.n2+'/'+p.d2);let d=p.d1;while(d%p.d2)d+=p.d1;return {first:str(a),second:str(b),denominator:String(d),equivalentFirst:String(p.n1*d/p.d1)+'/'+d,equivalentSecond:String(p.n2*d/p.d2)+'/'+d,sum:str(add(a,b)),geometry:{denominator:d,first:p.n1*d/p.d1,second:p.n2*d/p.d2}};}
 case 'balance':{const b=s.balance,sol=get(solveEquation(equation(b))).roots[0],left=add(mul(num(b.a),sol),num(b.b));return {equation:equation(b),solution:str(sol),left:str(left),right:b.c,geometry:{coefficient:b.a,constant:b.b,right:b.c}};}
 case 'area':case 'cuboid':{const q=k=>get(quantity(num(p[k]),'cm'));const dims=[q('width'),q('height')],area=get(measure('rectangleArea',dims,'cm²')),perimeter=get(measure('rectanglePerimeter',dims,'cm'));if(id==='area')return {area:str(area.value),perimeter:str(perimeter.value),geometry:{width:p.width,height:p.height}};const depth=q('depth'),volume=get(measure('cuboidVolume',[...dims,depth],'cm³')),xz=get(measure('rectangleArea',[dims[0],depth],'cm²')),yz=get(measure('rectangleArea',[dims[1],depth],'cm²'));return {volume:str(volume.value),surfaceArea:str(mul(num(2),add(add(area.value,xz.value),yz.value))),geometry:{width:p.width,height:p.height,depth:p.depth}};}
 case 'transform':{const cx=num(p.cx),cy=num(p.cy);let x=sub(num(p.x),cx),y=sub(num(p.y),cy);for(let i=0;i<p.turn;i++)[x,y]=[neg(y),x];const tx=add(x,cx),ty=add(y,cy);return {point:[String(p.x),String(p.y)],centre:[String(p.cx),String(p.cy)],transformed:[str(tx),str(ty)],geometry:{point:[p.x,p.y],centre:[p.cx,p.cy],transformed:[number(tx),number(ty)]}};}
 default:throw new Fault('UNKNOWN_SCENE');}}
export function outputs(state){if(!validState.has(state))return {status:'invalid',code:'UNTRUSTED_STATE'};try{return {status:'valid',value:freeze(derive(state))};}catch(e){if(e instanceof Fault)return {status:'invalid',code:e.code};throw e;}}
function transition(state,intent){require(object(intent)&&typeof intent.type==='string','INVALID_INTENT');const {id,params,balance,history,camera}=state;
 const commit=(p,b)=>make(id,p,b,[...history.slice(-31),{params,balance}],camera);
 if(intent.type==='set'){require(exactKeys(intent,['type','key','value'])&&typeof intent.key==='string'&&own(SCENES[id].fields,intent.key),'UNKNOWN_VARIABLE');const p=parameters(id,{...params,[intent.key]:intent.value});return p[intent.key]===params[intent.key]?state:commit(p,null);}
 if(intent.type==='point'){require(id==='transform'&&exactKeys(intent,['type','x','y']),'INVALID_POINT_INTENT');const p=parameters(id,{...params,x:intent.x,y:intent.y});return p.x===params.x&&p.y===params.y?state:commit(p,null);}
 if(intent.type==='balance'){require(id==='balance'&&exactKeys(intent,['type','operation','operand'])&&['add','subtract','multiply','divide'].includes(intent.operation)&&int(intent.operand,-8,8)&&intent.operand!==0,'INVALID_BALANCE_INTENT');const k=num(intent.operand),op={add:'+',subtract:'-',multiply:'*',divide:'/'}[intent.operation];require(!['*','/'].includes(op)||intent.operand>1,'POSITIVE_NONTRIVIAL_SCALE_REQUIRED');const b={a:['+','-'].includes(op)?balance.a:str(math(op,num(balance.a),k)),b:str(math(op,num(balance.b),k)),c:str(math(op,num(balance.c),k))};
  const witness=validateStep({methodId:'M17',equation:equation(balance)},{operation:'balance-'+intent.operation,operand:String(intent.operand),result:equation(b)});require(witness.status==='valid',witness.code||'BALANCE_WITNESS_INVALID');return commit(params,b);}
 if(intent.type==='undo'){require(exactKeys(intent,['type']),'INVALID_INTENT');if(!history.length)return state;const last=history.at(-1);return make(id,last.params,last.balance,history.slice(0,-1),camera);}
 if(intent.type==='reset'){require(exactKeys(intent,['type','confirmed'])&&intent.confirmed===true,'RESET_CONFIRMATION_REQUIRED');return commit(initial(id),null);}
 if(intent.type==='camera'){require(id==='cuboid'&&exactKeys(intent,['type','orbit','elevation','zoom'])&&int(intent.orbit,-180,180)&&int(intent.elevation,15,85)&&typeof intent.zoom==='number'&&Number.isFinite(intent.zoom)&&intent.zoom>=1&&intent.zoom<=3,'INVALID_CAMERA');return make(id,params,balance,history,{orbit:intent.orbit,elevation:intent.elevation,zoom:intent.zoom});}
 throw new Fault('UNKNOWN_INTENT');}
export function dispatch(state,intent){if(!validState.has(state))return {status:'invalid',code:'UNTRUSTED_STATE',state:null};try{const next=transition(state,intent);const o=outputs(next);require(o.status==='valid',o.code);return {status:'valid',state:next,outputs:o.value};}catch(e){if(e instanceof Fault)return {status:'invalid',code:e.code,state};throw e;}}
