import {generate,verifyQuestion,assessQuestion} from './questions.mjs';
import {assessAnswer,validateStep} from './methods.mjs';
import {evaluate,compare} from './exact.mjs';
const records=[
  {
    "id": "MC01",
    "methodId": "M01",
    "label": "Place-value misalignment",
    "choice": "I kept the original value and inserted a zero.",
    "explanation": "Multiplying by a power of ten changes the value of every digit.",
    "counterexample": "3.4 × 10 = 34, not 3.40.",
    "correctiveExample": "1.2 × 100 = 120.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC02",
    "methodId": "M02",
    "label": "Regrouping error",
    "choice": "I subtracted the smaller digit from the larger in each column.",
    "explanation": "Exchange place values while conserving the whole number.",
    "counterexample": "402 − 187 = 215; exchange hundreds and tens before subtracting.",
    "correctiveExample": "52 − 28 = 24.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC03",
    "methodId": "M05",
    "label": "Signed-operation confusion",
    "choice": "I treated subtracting a negative as subtracting a positive.",
    "explanation": "Subtracting a negative reverses the direction.",
    "counterexample": "−4 − (−3) = −1.",
    "correctiveExample": "−6 − (−2) = −4.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC04",
    "methodId": "M07",
    "label": "Precedence confusion",
    "choice": "I multiplied before dividing even though division came first.",
    "explanation": "Multiplication and division have equal priority; work left to right.",
    "counterexample": "24 ÷ 6 × 2 = 8.",
    "correctiveExample": "18 ÷ 3 × 2 = 12.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC05",
    "methodId": "M06",
    "label": "Prime/factor confusion",
    "choice": "I treated a composite number or 1 as prime.",
    "explanation": "A prime has exactly two distinct positive divisors.",
    "counterexample": "1 has only one positive divisor; 6 has four.",
    "correctiveExample": "7 is prime; 9 is not.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC06",
    "methodId": "M09",
    "label": "Fraction denominator addition",
    "choice": "I added both the numerators and the denominators.",
    "explanation": "Add equal-sized parts using a common denominator.",
    "counterexample": "2/3 + 1/4 = 11/12, not 3/7.",
    "correctiveExample": "1/2 + 1/3 = 5/6.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC07",
    "methodId": "M08",
    "label": "Invalid cancellation",
    "choice": "I subtracted one from numerator and denominator instead of dividing by a common factor.",
    "explanation": "Cancellation preserves value only when a common nonzero factor is removed.",
    "counterexample": "(2+4)/(2+6) = 6/8, not 4/6.",
    "correctiveExample": "(3+6)/(3+9) = 9/12 = 3/4.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC08",
    "methodId": "M11",
    "label": "Reciprocal confusion",
    "choice": "I inverted the dividend instead of the divisor.",
    "explanation": "Use the reciprocal of the nonzero divisor.",
    "counterexample": "3/4 ÷ 2/5 = 3/4 × 5/2 = 15/8.",
    "correctiveExample": "1/2 ÷ 3/4 = 2/3.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC09",
    "methodId": "M13",
    "label": "Decimal magnitude",
    "choice": "I compared digits without aligning their place values.",
    "explanation": "Compare corresponding decimal places.",
    "counterexample": "0.45 < 0.50.",
    "correctiveExample": "0.7 > 0.65.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC10",
    "methodId": "M15",
    "label": "Like-term confusion",
    "choice": "I multiplied variable powers when adding like terms.",
    "explanation": "Add coefficients of the same variable power.",
    "counterexample": "x + x = 2x, not x².",
    "correctiveExample": "3x + 4x = 7x.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC11",
    "methodId": "M16",
    "label": "Distribution omission",
    "choice": "I multiplied only the first term inside the brackets.",
    "explanation": "The outside factor multiplies every term.",
    "counterexample": "3(x+2) = 3x+6.",
    "correctiveExample": "2(x+5) = 2x+10.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC12",
    "methodId": "M17",
    "label": "Equality imbalance",
    "choice": "I changed only one side of the equation.",
    "explanation": "Apply the same reversible operation to both sides.",
    "counterexample": "3x+5=20 becomes 3x=15.",
    "correctiveExample": "2x+4=10 becomes 2x=6.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC13",
    "methodId": "M18",
    "label": "Coordinate reversal",
    "choice": "I wrote the vertical component first.",
    "explanation": "Coordinates are horizontal, then vertical.",
    "counterexample": "(2,−3) differs from (−3,2).",
    "correctiveExample": "Horizontal −4, vertical 1 gives (−4,1).",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC14",
    "methodId": "M19",
    "label": "Area/perimeter confusion",
    "choice": "I used a length unit for a surface area.",
    "explanation": "Area measures a surface and uses square units.",
    "counterexample": "A 2 cm × 3 cm rectangle has area 6 cm², not 6 cm.",
    "correctiveExample": "A 4 cm × 5 cm rectangle has area 20 cm².",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC15",
    "methodId": "M20",
    "label": "Ratio reference confusion",
    "choice": "I divided by the second weight instead of the total weights.",
    "explanation": "Part-to-whole uses the sum of all ratio weights.",
    "counterexample": "For 2:3, the first part is 2/5 of the whole.",
    "correctiveExample": "Share 20 in 1:3 to obtain 5 and 15.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC16",
    "methodId": "M22",
    "label": "Transformation centre confusion",
    "choice": "I rotated about the origin instead of the specified centre.",
    "explanation": "Subtract the centre, transform, then add it back.",
    "counterexample": "(3,2) rotated 90° anticlockwise about (1,1) becomes (0,3).",
    "correctiveExample": "(2,1) rotated 90° anticlockwise about (1,1) becomes (1,2).",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC17",
    "methodId": "M25",
    "label": "Probability certainty confusion",
    "choice": "I assumed independent outcomes must alternate.",
    "explanation": "Independent trials do not require alternating outcomes.",
    "counterexample": "A fair coin can produce HH; each toss still has probability 1/2 of heads.",
    "correctiveExample": "For two independent fair tosses, HH has probability 1/4.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  },
  {
    "id": "MC18",
    "methodId": "M24",
    "label": "Mean/median confusion",
    "choice": "I used total divided by count to find the median.",
    "explanation": "Sort the data and locate the middle for the median.",
    "counterexample": "For 2,3,3,8, mean is 4 and median is 3.",
    "correctiveExample": "For 1,2,6, median is 2 and mean is 3.",
    "disambiguatingPrompt": "Which operation did you use? A matching response is not proof of your reasoning.",
    "reviewEvidence": null,
    "publicationStatus": "candidate-unreviewed"
  }
];
const freeze=v=>{if(v&&typeof v==='object'){Object.values(v).forEach(freeze);Object.freeze(v);}return v;};
export const MISCONCEPTIONS=freeze(Object.fromEntries(records.map(x=>[x.id,x])));
const valid=v=>({status:'valid',value:v}),invalid=code=>({status:'invalid',code});
const exactEvent=(e,expected)=>!!e&&typeof e==='object'&&!Array.isArray(e)&&Object.keys(e).length===Object.keys(expected).length&&Object.keys(expected).every(k=>Object.hasOwn(e,k)&&e[k]===expected[k]);
const scalar=(a,b)=>{if(typeof a!=='string'||typeof b!=='string')return false;const x=evaluate(a),y=evaluate(b);if(x.status!=='valid'||y.status!=='valid')return false;const r=compare(x.value,y.value);return r.status==='valid'&&r.value.order===0;};
const pair=(a,b)=>Array.isArray(a)&&a.length===2&&Object.hasOwn(a,0)&&Object.hasOwn(a,1)&&scalar(a[0],b[0])&&scalar(a[1],b[1]);
function trigger(id,q,response,w){
 const t=q.task,A=Number(t.left?.[0]),B=Number(t.left?.[1]),C=Number(t.right?.[0]),D=Number(t.right?.[1]);
 switch(id){
 case 'MC01':return scalar(response,t.value);
 case 'MC02':{const a=t.left,b=t.right;return scalar(response,String(Math.abs(Number(a[0])-Number(b[0]))*10+Math.abs(Number(a[1])-Number(b[1]))));}
 case 'MC03':return scalar(response,String(Number(t.left)+Number(t.right)));
 case 'MC04':{const m=t.expression.match(/^(\d+)\/(\d+)\*(\d+)$/);return !!m&&scalar(response,m[1]+'/'+(Number(m[2])*Number(m[3])));}
 case 'MC05':return response?.isPrime===true;
 case 'MC06':return scalar(response,(A+C)+'/'+(B+D));
 case 'MC07':{const [p,d]=t.fraction.map(Number);return p>1&&d>1&&scalar(response,(p-1)+'/'+(d-1));}
 case 'MC08':return scalar(response,(B*C)+'/'+(A*D));
 case 'MC09':return response===-q.answer&&q.answer!==0;
 case 'MC10':{const m=t.expression.match(/^(\d+)x\+(\d+)x-(\d+)$/);return !!m&&typeof response==='string'&&response.replace(/\s/g,'')===(Number(m[1])+Number(m[2]))+'x^2-'+m[3];}
 case 'MC11':{const m=t.expression.match(/^(\d+)\(x\+(\d+)\)$/);return !!m&&typeof response==='string'&&response.replace(/\s/g,'')===m[1]+'x+'+m[2];}
 case 'MC12':return w?.operation==='balance-subtract'&&w.operand===q.witness.operand&&typeof w.result==='string'&&w.result===q.witness.result.split('=')[0]+'='+t.equation.split('=')[1]&&validateStep(t,w).status==='invalid';
 case 'MC13':return pair(response,[t.point[1],t.point[0]]);
 case 'MC14':return response?.unit==='cm'&&scalar(response.value,q.answer.value);
 case 'MC15':return Array.isArray(response)&&response.length===2&&scalar(response[0],(Number(t.total)*Number(t.weights[0]))+'/'+t.weights[1]);
 case 'MC16':return pair(response,[String(-Number(t.point[1])),t.point[0]]);
 case 'MC17':return false; // A numerical probability answer cannot establish alternation reasoning.
 case 'MC18':return response&&scalar(response.median,q.answer.mean)&&!scalar(q.answer.mean,q.answer.median);
 default:return false;
 }}
export function diagnose(q,response,options={}){
 if(!options||typeof options!=='object'||Array.isArray(options))return invalid('INVALID_DIAGNOSTIC_OPTIONS');const {witness,explanationChoice}=options;
 const check=verifyQuestion(q);if(check.status!=='valid')return check;
 const a=assessQuestion(q,response,witness);if(a.status!=='valid')return a;
 const score=a.value.answer,reason=a.value.reasoning;
 if(score.status==='valid'&&score.value.correct&&reason.status!=='invalid')return valid({status:'no-candidate',message:'No misconception evidence identified.'});
 const hits=q.template.misconceptionCandidates.filter(id=>trigger(id,q,response,witness));
 if(hits.length!==1)return valid({status:'unknown',message:'This response does not establish a particular misconception. Show your method.'});
 const rule=MISCONCEPTIONS[hits[0]];
 if(explanationChoice!==rule.choice)return valid({status:'clarification',candidateId:rule.id,prompt:rule.disambiguatingPrompt,choice:rule.choice});
 let fresh=null;for(let i=1;i<=8;i++){const candidate=generate(q.task.methodId,(q.seed+i)>>>0);if(candidate.status==='valid'&&candidate.value.prompt!==q.prompt){fresh=candidate;break;}}return valid({status:'candidate-pattern',candidateId:rule.id,explanation:rule.explanation,counterexample:rule.counterexample,correctiveExample:rule.correctiveExample,freshPractice:fresh?.status==='valid'?{methodId:q.task.methodId,seed:fresh.value.seed,itemId:fresh.value.id}:null,publicationStatus:rule.publicationStatus});
}
// Explicit conceptual fixture for MC17, not a numerical response inference.
export function probabilityConcept(response){if(response==='must-alternate')return valid({status:'clarification',candidateId:'MC17',prompt:MISCONCEPTIONS.MC17.disambiguatingPrompt,choice:MISCONCEPTIONS.MC17.choice});if(response==='independent')return valid({status:'no-candidate'});return valid({status:'unknown'});}
export function confirmProbabilityConcept(response,choice){if(response==='must-alternate'&&choice===MISCONCEPTIONS.MC17.choice){const r=MISCONCEPTIONS.MC17;return valid({status:'candidate-pattern',candidateId:r.id,explanation:r.explanation,counterexample:r.counterexample,correctiveExample:r.correctiveExample,publicationStatus:r.publicationStatus});}return probabilityConcept(response);}
export function startHints(q){const c=verifyQuestion(q);if(c.status!=='valid')return c;return valid(freeze({itemId:q.id,version:'0.1.0',events:[]}));}
const stage=['concept','representation','partial-step','worked-solution'];
export function requestHint(q,state){const c=verifyQuestion(q);if(c.status!=='valid')return c;if(!state||state.itemId!==q.id||state.version!=='0.1.0'||!Array.isArray(state.events)||state.events.length>4)return invalid('INVALID_HINT_STATE');
 for(let i=0;i<state.events.length;i++){const e=state.events[i];if(!exactEvent(e,{itemId:q.id,sequence:i+1,stage:stage[i],assisted:true}))return invalid('INVALID_HINT_EVENT');}
 const i=state.events.length;if(i===4)return valid({status:'exhausted',state});const e={itemId:q.id,sequence:i+1,stage:stage[i],assisted:true},next=freeze({itemId:q.id,version:'0.1.0',events:[...state.events.map((_,j)=>({itemId:q.id,sequence:j+1,stage:stage[j],assisted:true})),e]});
 const hint=i===0?q.steps[0]:i===1?'Represent the problem: '+q.steps[1]:i===2?q.steps[2]:{steps:q.steps,witness:q.witness,answer:q.answer};
 return valid({status:'hint',stage:stage[i],hint,state:next,event:e});}
export function assessmentEvidence(q,response,witness,hintState){const h=verifyQuestion(q);if(h.status!=='valid')return h;const r=requestHint(q,hintState);if(r.status!=='valid')return r;const a=assessQuestion(q,response,witness);if(a.status!=='valid')return a;return valid({...a.value,assistanceEvents:hintState.events.slice(),assisted:hintState.events.length>0,independent:hintState.events.length===0});}
