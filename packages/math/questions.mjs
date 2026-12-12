// SQE candidate. No executable author templates, no learner publication.
import {METHODS} from './method-registry.mjs';
import {assessAnswer,validateStep} from './methods.mjs';
import {evaluate,arithmetic} from './exact.mjs';
export const VERSION='0.1.0',PRNG_VERSION='xorshift32-v1';
const valid=v=>({status:'valid',value:v}),bad=(code,status='invalid')=>({status,code});
const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
const own=(o,k)=>Object.hasOwn(o,k);
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
const str=String;
function rng(seed){let x=(seed>>>0)||0x9e3779b9;return (lo,hi)=>{x^=x<<13;x^=x>>>17;x^=x<<5;return lo+((x>>>0)%(hi-lo+1));};}
const fraction=(a,b)=>{const r=evaluate(a+'/'+b);if(r.status!=='valid')throw Error('internal fraction');return r.value.kind==='Integer'?r.value.value:r.value.numerator+'/'+r.value.denominator;};
const item=(task,answer,witness,prompt,steps)=>({task,answer,witness,prompt,steps});
const generators={
 M01:r=>{const a=r(1,99),p=r(1,2),v=str(a/10),k=10**p,z=str(a*k/10);return item({methodId:'M01',value:v,power:str(p)},z,{operation:'scale',factor:str(k),result:z},'Calculate '+v+' × '+k+'.',['Identify the place-value multiplier.','Multiply the original value by '+k+'.','Use the same factor for every digit value.']);},
 M02:r=>{const a=r(20,99),b=r(11,19),k=20-b,z=str(a-b);return item({methodId:'M02',expression:a+'-'+b,left:str(a),right:str(b)},z,{operation:'compensate-subtract',adjustment:str(k),adjustedLeft:str(a+k),adjustedRight:'20',result:z},'Calculate '+a+' − '+b+'.',['Keep the difference unchanged.','Increase both numbers by the same amount.','Use '+(a+k)+' − 20.']);},
 M03:r=>{const a=r(2,19),b=r(1,8),c=r(1,9),z=str(a*(10*b+c));return item({methodId:'M03',left:str(a),right:str(10*b+c)},z,{operation:'distribute-product',parts:[str(10*b),str(c)],products:[str(a*10*b),str(a*c)],result:z},'Calculate '+a+' × '+(10*b+c)+'.',['Split the second factor into tens and ones.','Multiply both parts by the first factor.','Add the partial products.']);},
 M04:r=>{const b=r(2,12),q=r(1,15),rem=r(0,b-1),a=b*q+rem,z={quotient:str(q),remainder:str(rem)};return item({methodId:'M04',dividend:str(a),divisor:str(b)},z,{operation:'division-remainder',result:z},'Divide '+a+' by '+b+'. Give quotient and remainder.',['Find complete groups of '+b+'.','The remainder must be smaller than the divisor.','Check divisor × quotient + remainder.']);},
 M05:r=>{const a=r(2,20),b=r(1,20),z=str(b-a);return item({methodId:'M05',expression:'-'+a+'-(-'+b+')',left:str(-a),right:str(-b)},z,{operation:'subtract-negative',addend:str(b),result:z},'Calculate −'+a+' − (−'+b+').',['Subtracting a negative reverses direction.','Use a number line.','Replace subtracting −'+b+' with adding '+b+'.']);},
 M06:r=>{const p=[2,3,5,7][r(0,3)],q=[2,3,5,7][r(0,3)],a=p*q,z={factors:[p,q].sort((a,b)=>a-b).map(str),isPrime:false};return item({methodId:'M06',kind:'factors',value:str(a)},z,{operation:'prime-factors',result:z},'Find the prime factors of '+a+'. Is it prime?',['A prime has exactly two distinct positive divisors.','Use a factor tree.','Check that all leaves are prime and multiply to the original.']);},
 M07:r=>{const a=r(2,9),b=r(2,9),c=r(2,9),expression=a*b+'/'+b+'*'+c,z=str(a*c);return item({methodId:'M07',expression},z,{operation:'reduce-operation',before:expression,after:a+'*'+c},'Calculate '+a*b+' ÷ '+b+' × '+c+'.',['Multiplication and division have equal precedence.','Work left to right.','Reduce the division first.']);},
 M08:r=>{const a=r(1,7),b=r(a+1,12),k=r(2,5),z=fraction(a,b);if(!z.includes('/'))throw Error('Unexpected whole fraction');const [p,d]=z.split('/');return item({methodId:'M08',fraction:[str(a*k),str(b*k)]},z,{operation:'scale-fraction',factor:p+'/'+(a*k),result:[p,d]},'Give a reduced fraction equivalent to '+a*k+'/'+b*k+'.',['Equivalent fractions have the same value.','Divide numerator and denominator by a common factor.','Continue until there is no common factor greater than one.']);},
 M09:r=>{const a=r(1,4),b=r(a+1,8),c=r(1,4),d=r(c+1,8),z=fraction(a*d+c*b,b*d);return item({methodId:'M09',operator:'+',left:[str(a),str(b)],right:[str(c),str(d)]},z,{operation:'common-denominator',left:[str(a*d),str(b*d)],right:[str(c*b),str(b*d)],result:z},'Calculate '+a+'/'+b+' + '+c+'/'+d+'.',['Add equal-sized fractional units.','Use a common denominator.','Scale both numerators and add them.']);},
 M10:r=>{const a=r(1,4),b=r(a+1,8),c=r(1,4),d=r(c+1,8),z=fraction(a*c,b*d);return item({methodId:'M10',left:[str(a),str(b)],right:[str(c),str(d)]},z,{operation:'fraction-product',product:[str(a*c),str(b*d)],result:z},'Calculate '+a+'/'+b+' × '+c+'/'+d+'.',['Think of a fraction of a fraction.','Multiply the numerators and denominators.','Reduce the resulting fraction.']);},
 M11:r=>{const a=r(1,4),b=r(a+1,8),c=r(1,4),d=r(c+1,8),z=fraction(a*d,b*c);return item({methodId:'M11',left:[str(a),str(b)],right:[str(c),str(d)]},z,{operation:'reciprocal-product',reciprocal:[str(d),str(c)],result:z},'Calculate '+a+'/'+b+' ÷ '+c+'/'+d+'.',['Division asks how many groups of the divisor fit.','Use the reciprocal of the divisor, not the dividend.','Multiply by '+d+'/'+c+'.']);},
 M12:r=>{const a=r(1,999),v=(a/1000).toFixed(3),z=fraction(a,1000);return item({methodId:'M12',decimal:v},z,{operation:'decimal-fraction',fraction:[str(a),'1000'],result:z},'Write '+v+' as an exact fraction.',['Read the decimal place values.','Three decimal places mean thousandths.','Reduce the fraction if possible.']);},
 M13:r=>{const a=r(1,99),b=r(1,99),z=Math.sign(a-b);return item({methodId:'M13',kind:'compare',left:(a/100).toFixed(2),right:(b/100).toFixed(2)},z,{operation:'compare',result:z},'Compare '+(a/100).toFixed(2)+' and '+(b/100).toFixed(2)+'. Give −1, 0 or 1 for less, equal or greater.',['Compare equal place values.','Align hundredths.','Determine which value is further right on the number line.']);},
 M14:r=>{const a=r(2,9),b=r(1,9),x=r(-9,9),expression=a+'x+'+b,z=str(a*x+b);return item({methodId:'M14',expression,x:str(x)},z,{operation:'substitute',x:str(x),result:z},'Evaluate '+expression+' when x = '+x+'.',['Replace x with its given value.','Put negative substitutions in brackets.','Multiply before adding.']);},
 M15:r=>{const a=r(1,9),b=r(1,9),c=r(1,9),expression=a+'x+'+b+'x-'+c,z=(a+b)+'x-'+c;return item({methodId:'M15',expression},z,{operation:'collect',result:z},'Collect like terms in '+expression+'.',['Identify terms with the same variable power.','Combine their coefficients.','Keep the constant separate.']);},
 M16:r=>{const a=r(2,9),b=r(1,9),expression=a+'(x+'+b+')',z=a+'x+'+a*b;return item({methodId:'M16',expression},z,{operation:'expand',result:z},'Expand '+expression+'.',['The outside factor multiplies every term.','Use an area model with two parts.','Multiply the constant and the variable term separately.']);},
 M17:r=>{const a=r(2,9),b=r(1,9),x=r(-9,9),equation=a+'x+'+b+'='+str(a*x+b),z='x='+x;return item({methodId:'M17',equation},z,{operation:'balance-subtract',operand:str(b),result:a+'x='+a*x},'Solve '+equation+'.',['Keep both sides equal.','Subtract '+b+' from both sides.','Divide both sides by '+a+'.']);},
 M18:r=>{const a=r(-9,9),b=r(-9,9),z=[str(a),str(b)];return item({methodId:'M18',point:z},z,{operation:'coordinate',horizontal:z[0],vertical:z[1],result:z},'Give the ordered pair for horizontal displacement '+a+' and vertical displacement '+b+'.',['The horizontal axis comes first.','Use the signed direction on each axis.','Write horizontal, then vertical.']);},
 M19:r=>{const a=r(2,20),b=r(2,20),z={value:str(a*b),unit:'cm²'};return item({methodId:'M19',shape:'rectangleArea',dimensions:[{value:str(a),unit:'cm'},{value:str(b),unit:'cm'}],outputUnit:'cm²'},z,{operation:'measure',metres:[fraction(a,100),fraction(b,100)],siResult:{value:fraction(a*b,10000),unit:'m²'},result:z},'Find the area of a rectangle '+a+' cm by '+b+' cm, in cm².',['Area measures the surface.','Multiply the perpendicular side lengths.','Use square units.']);},
 M20:r=>{const a=r(1,9),b=r(1,9),k=r(2,9),z=[str(a*k),str(b*k)];return item({methodId:'M20',total:str((a+b)*k),weights:[str(a),str(b)]},z,{operation:'ratio-share',weightTotal:str(a+b),unitShare:str(k),result:z},'Share '+(a+b)*k+' in the ratio '+a+':'+b+'.',['Count all the ratio parts.','Find the value of one part.','Multiply by each weight.']);},
 M21:r=>{const a=r(1,9)*5,b=r(1,20)*20,z=str(a*b/100);return item({methodId:'M21',percent:str(a),whole:str(b)},z,{operation:'percentage-of',multiplier:fraction(a,100),result:z},'Find '+a+'% of '+b+'.',['Percent means out of one hundred.','Convert the percentage to a multiplier.','Multiply by the reference whole.']);},
 M22:r=>{const a=r(-9,9),b=r(-9,9),c=r(-4,4),d=r(-4,4),rel=[a-c,b-d],rot=[-rel[1],rel[0]],z=[str(rot[0]+c),str(rot[1]+d)];return item({methodId:'M22',type:'rotate',point:[str(a),str(b)],centre:[str(c),str(d)],degrees:90},z,{operation:'transform',relativePoint:rel.map(str),transformedRelative:rot.map(str),result:z},'Rotate ('+a+', '+b+') 90° anticlockwise about ('+c+', '+d+').',['Use the specified centre.','Subtract the centre to get relative coordinates.','Rotate relative coordinates (u,v) to (−v,u), then add the centre.']);},
 M23:r=>{const a=r(2,10),b=r(2,10),c=r(2,10),z={value:str(a*b*c),unit:'cm³'};return item({methodId:'M23',dimensions:[a,b,c].map(x=>({value:str(x),unit:'cm'})),perpendicularDimensions:true,outputUnit:'cm³'},z,{operation:'measure-volume',metres:[a,b,c].map(x=>fraction(x,100)),siResult:{value:fraction(a*b*c,1000000),unit:'m³'},result:z},'Find the volume of a cuboid '+a+' cm × '+b+' cm × '+c+' cm, in cm³.',['Volume counts cubic units.','Multiply length and width to find a layer.','Multiply by height.']);},
 M24:r=>{const a=r(1,9),b=a+r(1,4),c=b+r(1,4),d=c+r(1,4),data=[d,a,b,b,c],z={mean:fraction(a+2*b+c+d,5),median:str(b),modes:[str(b)],range:str(d-a)};return item({methodId:'M24',data:data.map(str)},z,{operation:'statistics',ordered:[a,b,b,c,d].map(str),total:str(a+2*b+c+d),count:'5',result:z},'Find mean, median, mode and range of '+data.join(', ')+'.',['Sort the values for the median.','The mode is the most frequent value.','Mean is total divided by count; range is largest minus smallest.']);},
 M25:r=>{const n=r(2,12),f=r(1,n-1),z={kind:'theoretical',value:fraction(f,n)};return item({methodId:'M25',kind:'theoretical',equallyLikely:true,favourable:str(f),total:str(n)},z,{operation:'probability',kind:'theoretical',numerator:str(f),denominator:str(n),result:z},'There are '+n+' equally likely outcomes, '+f+' favourable. Find the theoretical probability.',['Check that the outcomes are equally likely.','Count favourable outcomes and all outcomes.','Use favourable divided by total.']);}
};
const mcByMethod={M01:['MC01'],M02:['MC02'],M05:['MC03'],M07:['MC04'],M06:['MC05'],M09:['MC06'],M08:['MC07'],M11:['MC08'],M13:['MC09'],M15:['MC10'],M16:['MC11'],M17:['MC12'],M18:['MC13'],M19:['MC14'],M20:['MC15'],M22:['MC16'],M25:['MC17'],M24:['MC18']};
export const TEMPLATES=freeze(Object.fromEntries(Object.keys(generators).map(id=>[id,{id:'SQE-'+id,version:VERSION,methodId:id,contentVersion:'candidate-0.1.0',prngVersion:PRNG_VERSION,domain:'bounded exact task; see method registry and generated operands',difficulty:'candidate-foundational',constraints:'fixed reviewed-code generator; SMME answer and witness check; 8 attempt maximum',expectedAnswerPolicy:id==='M08'?'reduced positive-denominator fraction':id==='M12'?'exact fraction':id==='M15'?'collected polynomial':id==='M16'?'expanded polynomial':id==='M17'?'isolated variable equation':['M19','M23'].includes(id)?'exact value in requested unit':'evaluated exact task-specific representation',accessibilityEquivalent:'plain text prompt and structured numeric/text response',misconceptionCandidates:mcByMethod[id]||[],publicationStatus:'candidate-unreviewed'}])));
export function generate(methodId,seed){if(typeof methodId!=='string'||!own(TEMPLATES,methodId))return bad('UNKNOWN_TEMPLATE','unsupported');if(!Number.isInteger(seed)||seed<0||seed>0xffffffff)return bad('INVALID_SEED');const r=rng(seed);for(let i=0;i<8;i++){const q=generators[methodId](r);const a=assessAnswer(q.task,q.answer),w=validateStep(q.task,q.witness);if(a.status==='valid'&&a.value.correct&&w.status==='valid'){return valid(freeze({...q,id:'SQE-'+methodId+'-'+VERSION+'-'+seed,seed,attempt:i,template:TEMPLATES[methodId],methodVersion:METHODS[methodId].version}));}}return bad('TEMPLATE_CONSTRAINT_FAILURE');}
export function verifyQuestion(q){if(!record(q)||!record(q.template)||typeof q.template.methodId!=='string')return bad('INVALID_QUESTION');const r=generate(q.template.methodId,q.seed);if(r.status!=='valid')return r;try{return JSON.stringify(q)===JSON.stringify(r.value)?valid({verified:true}):bad('QUESTION_PROVENANCE_MISMATCH');}catch{return bad('INVALID_QUESTION');}}

// Answer equivalence is not the same as completion of the requested answer
// form. Keep this policy separate from the learner's actual reasoning witness.
const atom=v=>typeof v==='string'&&v.length<=512&&/^\s*[-−]?(?:\d+(?:\.\d+)?|\.\d+)(?:\s*\/\s*[1-9]\d*)?\s*$/.test(v);
const fracForm=v=>typeof v==='string'&&/^\s*[-−]?\d+\s*\/\s*[1-9]\d*\s*$/.test(v);
function formCode(q,response){
 const id=q.task.methodId;
 if(id==='M08')return fracForm(response)&&response.replace(/\s/g,'')===q.answer?null:'REDUCED_FRACTION_REQUIRED';
 if(id==='M12')return fracForm(response)?null:'EXACT_FRACTION_REQUIRED';
 if(id==='M15'||id==='M16')return validateStep(q.task,{operation:id==='M15'?'collect':'expand',result:response}).status==='valid'?null:'REQUESTED_ALGEBRAIC_FORM_REQUIRED';
 if(id==='M17')return typeof response==='string'&&/^\s*(?:x\s*=\s*[-−]?\d+|[-−]?\d+\s*=\s*x)\s*$/.test(response)?null:'ISOLATED_VARIABLE_REQUIRED';
 if(['M19','M23'].includes(id))return response?.unit===q.task.outputUnit&&atom(response.value)?null:'REQUESTED_UNIT_AND_VALUE_REQUIRED';
 if(['M18','M20','M22'].includes(id))return Array.isArray(response)&&response.every(atom)?null:'EVALUATED_VALUES_REQUIRED';
 if(id==='M04')return [response?.quotient,response?.remainder].every(v=>typeof v==='string'&&/^\s*\d+\s*$/.test(v))?null:'INTEGER_QUOTIENT_REMAINDER_REQUIRED';
 if(id==='M06')return Array.isArray(response?.factors)&&response.factors.every(v=>typeof v==='string'&&/^\s*[1-9]\d*\s*$/.test(v))?null:'INTEGER_FACTORS_REQUIRED';
 if(id==='M24')return [response?.mean,response?.median,response?.range,...(Array.isArray(response?.modes)?response.modes:[])].every(atom)?null:'EVALUATED_VALUES_REQUIRED';
 if(id==='M25')return atom(response?.value)?null:'EVALUATED_PROBABILITY_REQUIRED';
 if(id==='M13')return null;
 return atom(response)?null:'EVALUATED_VALUE_REQUIRED';
}
// A bounded snapshot of a candidate step for engineering evidence. Do not
// store arbitrary metadata or free-form explanations. No persistent learner state.
function snapshot(v,depth=0){
 if(depth>5)return null;
 if(v===null||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v))return v;
 if(typeof v==='string')return v.length<=512?v:null;
 if(Array.isArray(v)&&v.length<=64)return Array.from(v,x=>snapshot(x,depth+1));
 if(record(v)){const out={};for(const k of ['value','unit','quotient','remainder','factors','isPrime','mean','median','range','modes','kind','places','mode'])if(own(v,k))out[k]=snapshot(v[k],depth+1);return out;}
 return null;
}
export function assessQuestion(q,response,witness){
 const check=verifyQuestion(q);if(check.status!=='valid')return check;
 let answer=assessAnswer(q.task,response);const reasoning=validateStep(q.task,witness);
 if(answer.status==='valid'&&answer.value.correct){const code=formCode(q,response);if(code)answer={status:'valid',value:{...answer.value,correct:false,code}};}
 const method=METHODS[q.task.methodId];
 const operation=record(witness)&&method.transformations.includes(witness.operation)?witness.operation:null;
 const candidate=record(witness)?snapshot(own(witness,'after')?witness.after:witness.result):null;
 const stepRecord={itemId:q.id,methodId:method.id,methodVersion:method.version,prior:q.task,domain:q.task.domain??(['M14','M15','M16','M17'].includes(method.id)?{kind:'real',variable:'x',excluded:[]}:{kind:'rational',constraints:q.template.constraints}),candidate,operation,status:reasoning.status,reason:reasoning.code??'VERIFIED_BOUNDED_WITNESS',invariant:method.invariant};
 return valid({itemId:q.id,templateVersion:q.template.version,methodVersion:q.methodVersion,answer,reasoning,stepRecord});
}
