// SCE private-authoring contract. Public release deliberately disabled until G01–G08.
import {METHODS} from '../math/method-registry.mjs';
export const SCHEMA_VERSION='0.1.0';
export const EDITION=Object.freeze({id:'eng-y7',language:'en-GB',year:7,release:'1.0',scopeStatus:'pending-approval'});
const LIMITS=Object.freeze({bytes:2_000_000,depth:16,nodes:50000,objectives:300,lessons:300,items:3000});
const own=(o,k)=>Object.hasOwn(o,k);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype;
class Fault extends Error{constructor(code,path){super(code);this.code=code;this.path=path;}}
const require=(b,c,p)=>{if(!b)throw new Fault(c,p);};
const shape=(x,keys,p)=>require(plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>own(x,k)),'INVALID_SHAPE',p);
const str=(s,p,max=4000)=>require(typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>]/.test(s),'INVALID_TEXT',p);
const id=(s,p)=>require(typeof s==='string'&&/^[A-Za-z][A-Za-z0-9.-]{0,79}$/.test(s),'INVALID_ID',p);
const version=(s,p)=>require(typeof s==='string'&&/^(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})\.(0|[1-9]\d{0,3})$/.test(s),'INVALID_VERSION',p);
const list=(x,p,max,min=0)=>require(Array.isArray(x)&&x.length>=min&&x.length<=max,'INVALID_LIST',p);
function jsonInput(raw){require(typeof raw==='string'&&raw.length<=LIMITS.bytes,'INPUT_LIMIT','$');let x;try{x=JSON.parse(raw);}catch{throw new Fault('INVALID_JSON','$');}let nodes=0;function check(v,d){require(++nodes<=LIMITS.nodes&&d<=LIMITS.depth,'STRUCTURE_LIMIT','$');if(Array.isArray(v))v.forEach(c=>check(c,d+1));else if(plain(v))for(const [k,c] of Object.entries(v)){require(!['__proto__','constructor','prototype'].includes(k),'FORBIDDEN_KEY','$');check(c,d+1);}else require(v===null||['string','boolean'].includes(typeof v)||(typeof v==='number'&&Number.isSafeInteger(v)),'INVALID_VALUE','$');}check(x,0);return x;}
function index(xs,p,fn){const map=new Map();for(const [i,x] of xs.entries()){const path=p+'['+i+']';fn(x,path);id(x.id,path+'.id');require(!map.has(x.id),'DUPLICATE_ID',path);map.set(x.id,x);}return map;}
function refs(xs,map,p,min=1){list(xs,p,300,min);const seen=new Set();for(const k of xs){id(k,p);require(map.has(k),'UNKNOWN_REFERENCE',p);require(!seen.has(k),'DUPLICATE_REFERENCE',p);seen.add(k);}}
function texts(xs,p,min=1){list(xs,p,30,min);xs.forEach((x,i)=>str(x,p+'['+i+']'));}
const categories=['core','bridge','supplemental'];
const itemKinds=['fluency','reasoning','application'];
function freeze(v){if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.values(v).forEach(freeze);Object.freeze(v);}return v;}
function validate(raw){
 const m=jsonInput(raw);shape(m,['schemaVersion','edition','version','status','sources','clauses','objectives','lessons','items','tests','reviews'],'$');
 require(m.schemaVersion===SCHEMA_VERSION&&m.edition===EDITION.id,'INCOMPATIBLE_EDITION','$');version(m.version,'version');
 // Even a caller-provided "approved" record has no trusted authority at this stage.
 require(m.status==='draft','PUBLICATION_DISABLED','status');
 for(const [k,max] of Object.entries({sources:20,clauses:600,objectives:LIMITS.objectives,lessons:LIMITS.lessons,items:LIMITS.items,tests:6000,reviews:900}))list(m[k],k,max,k==='reviews'?0:1);
 const sources=index(m.sources,'sources',(x,p)=>{shape(x,['id','title','edition','url','rights','authority'],p);for(const k of ['title','edition','rights'])str(x[k],p+'.'+k);require(typeof x.url==='string'&&x.url.length<=500&&/^https:\/\/[A-Za-z0-9.-]+(?:\/[^\s<>]*)?$/.test(x.url),'INVALID_SOURCE_URL',p);require(['statutory','guidance','project','synthetic'].includes(x.authority),'INVALID_AUTHORITY',p);});
 const clauses=index(m.clauses,'clauses',(x,p)=>{shape(x,['id','sourceId','locator','disposition','rationale'],p);require(sources.has(x.sourceId),'UNKNOWN_SOURCE',p);str(x.locator,p);str(x.rationale,p);require(['core','bridge','supplemental','later','not-applicable'].includes(x.disposition),'INVALID_DISPOSITION',p);});
 const objectives=index(m.objectives,'objectives',(x,p)=>{shape(x,['id','group','category','title','clauseIds','prerequisites'],p);require(categories.includes(x.category),'INVALID_CATEGORY',p);const groupPattern=x.category==='core'?/^U0[1-9]$/:x.category==='bridge'?/^CUR-B0[1-6]$/:/^S0[1-5]$/;require(typeof x.group==='string'&&groupPattern.test(x.group),'INVALID_GROUP',p);str(x.title,p);refs(x.clauseIds,clauses,p);for(const c of x.clauseIds)require(clauses.get(c).disposition===x.category,'CLAUSE_DEPTH_MISMATCH',p);list(x.prerequisites,p,30);});
 for(const o of objectives.values())refs(o.prerequisites,objectives,'prerequisites:'+o.id,0);
 // Iterative cycle detection is bounded by the objective limit.
 const counts=new Map([...objectives].map(([k,o])=>[k,o.prerequisites.length]));const queue=[...counts].filter(([,v])=>v===0).map(([k])=>k);let visited=0;while(queue.length){const k=queue.pop();visited++;for(const o of objectives.values())if(o.prerequisites.includes(k)){const v=counts.get(o.id)-1;counts.set(o.id,v);if(v===0)queue.push(o.id);}}require(visited===objectives.size,'PREREQUISITE_CYCLE','objectives');
 const tests=index(m.tests,'tests',(x,p)=>{shape(x,['id','objectiveId','reference','status'],p);require(objectives.has(x.objectiveId),'UNKNOWN_OBJECTIVE',p);str(x.reference,p);require(x.status==='pending','UNVERIFIED_TEST_CLAIM',p);});
 const items=index(m.items,'items',(x,p)=>{shape(x,['id','objectiveId','kind','phase','prompt','expected','reason','responsePolicy','testIds'],p);require(objectives.has(x.objectiveId),'UNKNOWN_OBJECTIVE',p);require(itemKinds.includes(x.kind)&&['practice','independent'].includes(x.phase),'INVALID_ITEM_KIND',p);for(const k of ['prompt','expected','reason'])str(x[k],p+'.'+k);require(['exact-candidate','symbolic-candidate','reviewer-rubric-unscored'].includes(x.responsePolicy),'INVALID_RESPONSE_POLICY',p);refs(x.testIds,tests,p);for(const k of x.testIds)require(tests.get(k).objectiveId===x.objectiveId,'CROSS_OBJECTIVE_TEST',p);});
 const lessons=index(m.lessons,'lessons',(x,p)=>{shape(x,['id','version','objectiveId','status','vocabulary','concept','workedExamples','activity','practiceIds','assessmentIds','misconceptionFeedback','recap','methodRefs'],p);version(x.version,p);require(x.status==='draft','PUBLICATION_DISABLED',p);require(objectives.has(x.objectiveId),'UNKNOWN_OBJECTIVE',p);texts(x.vocabulary,p);str(x.concept,p);list(x.workedExamples,p,20,1);for(const e of x.workedExamples){shape(e,['prompt','answer','reason','testIds'],p);for(const k of ['prompt','answer','reason'])str(e[k],p);refs(e.testIds,tests,p);for(const k of e.testIds)require(tests.get(k).objectiveId===x.objectiveId,'CROSS_OBJECTIVE_TEST',p);}
 shape(x.activity,['objective','variables','domains','independent','dependent','units','initial','actions','invariants','outputs','reset','accessibleEquivalent','semanticEquivalent','explanationPrompt','testIds'],p+'.activity');for(const k of ['objective','domains','units','initial','reset','accessibleEquivalent','semanticEquivalent','explanationPrompt'])str(x.activity[k],p+'.activity.'+k);for(const k of ['variables','independent','dependent','actions','invariants','outputs'])texts(x.activity[k],p+'.activity.'+k);refs(x.activity.testIds,tests,p);for(const k of x.activity.testIds)require(tests.get(k).objectiveId===x.objectiveId,'CROSS_OBJECTIVE_TEST',p);
 for(const [k,phase] of [['practiceIds','practice'],['assessmentIds','independent']]){refs(x[k],items,p,3);const selected=x[k].map(k=>items.get(k));require(selected.every(i=>i.objectiveId===x.objectiveId&&i.phase===phase),'ITEM_PHASE_OR_OBJECTIVE_MISMATCH',p);require(itemKinds.every(k=>selected.some(i=>i.kind===k)),'ITEM_VARIATION_MISSING',p);}
 texts(x.misconceptionFeedback,p);str(x.recap,p);list(x.methodRefs,p,25,1);const seen=new Set();for(const r of x.methodRefs){shape(r,['id','version'],p);require(typeof r.id==='string'&&own(METHODS,r.id)&&METHODS[r.id].version===r.version,'METHOD_VERSION_MISMATCH',p);require(!seen.has(r.id),'DUPLICATE_METHOD',p);seen.add(r.id);}
 });
 const reviews=index(m.reviews,'reviews',(x,p)=>{shape(x,['id','lessonId','lessonVersion','discipline','status'],p);require(lessons.has(x.lessonId)&&lessons.get(x.lessonId).version===x.lessonVersion,'REVIEW_VERSION_MISMATCH',p);require(['mathematics','pedagogy','accessibility'].includes(x.discipline)&&x.status==='pending','UNVERIFIED_REVIEW_CLAIM',p);});
 const used=new Set([...lessons.values()].flatMap(l=>[...l.practiceIds,...l.assessmentIds]));require(used.size===items.size,'ORPHAN_ITEM','items');
 for(const c of clauses.values())if(categories.includes(c.disposition))require([...objectives.values()].some(o=>o.clauseIds.includes(c.id)),'UNMAPPED_CLAUSE',c.id);
 const coverage={candidateObjectives:objectives.size,authoredObjectives:[...objectives.keys()].filter(k=>[...lessons.values()].some(l=>l.objectiveId===k)).length,lessons:lessons.size,items:items.size,verifiedObjectives:0,reviewedObjectives:0,approvedObjectives:0,publishedObjectives:0};
 return {manifest:freeze(m),coverage:freeze(coverage),publicationEligible:false};
}
export function validateManifest(raw){try{return {status:'valid',value:validate(raw)};}catch(e){if(e instanceof Fault)return {status:'invalid',code:e.code,path:e.path};throw e;}}
export function resolveEdition(id){return id===EDITION.id?{status:'valid',value:EDITION}:{status:'unsupported',code:'UNKNOWN_EDITION'};}
// Public reads must not accept a caller-supplied draft or trust self-declared approval.
export function listObjectives(edition){return edition===EDITION.id?{status:'valid',value:Object.freeze([]),code:'NO_APPROVED_RELEASE'}:{status:'unsupported',code:'UNKNOWN_EDITION'};}
export function getLesson(edition,lessonId,version){return edition!==EDITION.id?{status:'unsupported',code:'UNKNOWN_EDITION'}:{status:'unavailable',code:'NO_APPROVED_RELEASE'};}
