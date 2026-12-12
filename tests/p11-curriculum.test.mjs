import test from 'node:test';import assert from 'node:assert/strict';import {validateManifest,resolveEdition,listObjectives,getLesson} from '../packages/curriculum/engine.mjs';import {syntheticManifest} from './fixtures/p11-synthetic.mjs';
const check=m=>validateManifest(JSON.stringify(m));
test('P11 candidate authoring structure and fail-closed public API',()=>{
 const raw=syntheticManifest(),r=check(raw);assert.equal(r.status,'valid',JSON.stringify(r));assert.equal(r.value.publicationEligible,false);assert.deepEqual(r.value.coverage,{candidateObjectives:1,authoredObjectives:1,lessons:1,items:6,verifiedObjectives:0,reviewedObjectives:0,approvedObjectives:0,publishedObjectives:0});assert.ok(Object.isFrozen(r.value.manifest.lessons[0].activity));assert.equal(resolveEdition('eng-y7').value.scopeStatus,'pending-approval');assert.equal(resolveEdition('eng-y8').status,'unsupported');assert.deepEqual(listObjectives('eng-y7',raw).value,[]);assert.equal(getLesson('eng-y7','L-SYNTHETIC','0.0.1',raw).code,'NO_APPROVED_RELEASE');
});
test('P11 adversarial manifest rejection and cross-reference integrity',()=>{
 const controls=[
 [m=>m.status='published','PUBLICATION_DISABLED'],
 [m=>m.lessons[0].status='approved','PUBLICATION_DISABLED'],
 [m=>m.reviews[0].status='approved','UNVERIFIED_REVIEW_CLAIM'],
 [m=>m.tests[0].status='passed','UNVERIFIED_TEST_CLAIM'],
 [m=>m.reviews[0].lessonVersion='0.0.2','REVIEW_VERSION_MISMATCH'],
 [m=>m.lessons[0].methodRefs[0].version='9.0.0','METHOD_VERSION_MISMATCH'],
 [m=>m.objectives[0].prerequisites=['U01-SYNTHETIC'],'PREREQUISITE_CYCLE'],
 [m=>m.objectives[0].clauseIds=['C-ABSENT'],'UNKNOWN_REFERENCE'],
 [m=>m.clauses[0].disposition='later','CLAUSE_DEPTH_MISMATCH'],
 [m=>m.objectives[0].group='U10','INVALID_GROUP'],
 [m=>m.items.push({...m.items[0]}),'DUPLICATE_ID'],
 [m=>m.items.push({...m.items[0],id:'extra-item'}),'ORPHAN_ITEM'],
 [m=>m.lessons[0].assessmentIds=m.lessons[0].practiceIds,'ITEM_PHASE_OR_OBJECTIVE_MISMATCH'],
 [m=>m.items.find(i=>i.id==='independent-application').kind='fluency','ITEM_VARIATION_MISSING'],
 [m=>m.lessons[0].activity.accessibleEquivalent='','INVALID_TEXT'],
 [m=>m.lessons[0].concept='<script>bad</script>','INVALID_TEXT'],
 [m=>m.sources[0].url='javascript:alert(1)','INVALID_SOURCE_URL'],
 [m=>m.clauses.push({...m.clauses[0],id:'unmapped'}),'UNMAPPED_CLAUSE'],
 [m=>m.lessons[0].workedExamples[0].testIds=['missing'],'UNKNOWN_REFERENCE'],
 [m=>m.edition='eng-y8','INCOMPATIBLE_EDITION']
 ];
 for(const [mutate,code] of controls){const m=syntheticManifest();mutate(m);assert.equal(check(m).code,code,JSON.stringify(check(m)));}
 assert.equal(validateManifest('{"__proto__":{}}').code,'FORBIDDEN_KEY');assert.equal(validateManifest('{').code,'INVALID_JSON');assert.equal(validateManifest(' '.repeat(2000001)).code,'INPUT_LIMIT');assert.equal(validateManifest(JSON.stringify(Array.from({length:50001},()=>0))).code,'STRUCTURE_LIMIT');console.log(JSON.stringify({scope:'synthetic authoring schema, no actual lesson or approval',negativeControls:24,status:'PASS'}));
});

test('P11 draft scope, mathematical comparison notation and explicit method gaps',()=>{
 const m=syntheticManifest();m.lessons[0].concept='Compare 2 < 3 and 7 > 5.';assert.equal(check(m).status,'valid');
 m.lessons[0].methodRefs=[];m.lessons[0].methodGaps=['Additional qualified method required before assessment'];assert.equal(check(m).status,'valid');assert.equal(check(m).value.publicationEligible,false);
 m.lessons[0].methodGaps=[];assert.equal(check(m).code,'MISSING_METHOD_DISPOSITION');
 const scope=syntheticManifest();for(const k of ['lessons','items','tests','reviews'])scope[k]=[];const r=check(scope);assert.equal(r.status,'valid');assert.equal(r.value.coverage.authoredObjectives,0);assert.equal(r.value.coverage.approvedObjectives,0);
 const orphan=syntheticManifest();orphan.tests.push({...orphan.tests[0],id:'T-unused'});assert.equal(check(orphan).code,'ORPHAN_TEST');
 assert.equal(validateManifest('"'+ '£'.repeat(1000000)+'"').code,'INPUT_LIMIT');
});
