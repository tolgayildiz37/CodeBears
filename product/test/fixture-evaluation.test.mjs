import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob,setDraftSpec,getJob} from '../dist/store.mjs';
import {startFixtureEvaluation,recordFixtureEvaluationRound,finishFixtureEvaluation,fixtureEvaluationReport} from '../dist/fixture-evaluation.mjs';
import {getLesson,candidateFromFixtureFinding} from '../dist/vault.mjs';

const a='a'.repeat(64),b='b'.repeat(64),policy='c'.repeat(64);
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-eval-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);const db=openStore(join(root,'home'));return {root,db,project:registerProject(db,repo)};}
function start(db,p,opts={}){const j=createJob(db,p.id,'Fixture evaluation');const input={jobId:j.id,revision:0,initialArtifactHash:a,policyHash:policy,category:'bugfix',model:'model-x',modelVersion:'v1',provider:'provider-x',runtime:'codex',rubricVersion:'1',harnessVersion:'1',producer:'agent:writer',reviewer:'agent:reviewer',...opts};return {j,e:startFixtureEvaluation(db,input,5)};}
const f=(fingerprint,severity='HIGH',adjudication='confirmed',lifecycle='OPEN')=>({fingerprint,severity,adjudication,lifecycle});
test('fixture findings create isolated, deduplicated, untrusted lesson candidates',()=>{
 const {db,project}=setup();try {
  const {e}=start(db,project);
  const first=recordFixtureEvaluationRound(db,e.id,a,policy,'FAIL',[f('high'),f('disputed','CRITICAL','disputed'),f('low','LOW')]);
  assert.equal(first.lessonCandidates.length,1);assert.equal(first.lessonCandidates[0].status,'CREATED');
  const id=first.lessonCandidates[0].lessonId,lesson=getLesson(db,project.id,id);
  assert.equal(lesson.reviewStatus,'UNREVIEWED');assert.equal(lesson.trustedPolicy,false);assert.match(lesson.source,/^fixture-evaluation:/);
  assert.throws(()=>candidateFromFixtureFinding(db,e.id,1,'disputed'),/fixture High\/Critical/);
  const second=recordFixtureEvaluationRound(db,e.id,b,policy,'PASS',[f('high'),f('critical','CRITICAL')]);
  assert.equal(second.lessonCandidates[0].lessonId,id);assert.equal(second.lessonCandidates[0].status,'EXISTING');assert.equal(second.lessonCandidates[1].status,'CREATED');
  assert.equal(candidateFromFixtureFinding(db,e.id,1,'high').lessonId,id);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM vault_lessons').get().n,2);
 }finally{db.close();}
});
test('two rounds deduplicate confirmed findings and warn without granting acceptance',()=>{
 const {db,project}=setup();try{
  const {j,e}=start(db,project);
  const first=recordFixtureEvaluationRound(db,e.id,a,policy,'FAIL',[f('1'),f('2'),f('3'),f('unknown','HIGH','unverified')]);assert.equal(first.findings.warning,false);
  const second=recordFixtureEvaluationRound(db,e.id,b,policy,'PASS',[f('1','HIGH','confirmed','RESOLVED'),f('4','CRITICAL'),f('5'),f('disputed','HIGH','disputed')]);
  assert.equal(second.findings.distinctCount,5);assert.equal(second.findings.high,4);assert.equal(second.findings.critical,1);assert.equal(second.findings.criticalPresent,true);assert.equal(second.findings.warning,true);assert.equal(second.findings.blocksWorkflow,false);assert.equal(second.findings.continuedInLatest,1);assert.equal(second.findings.resolvedInLatest,1);assert.equal(second.findings.unverified,1);assert.equal(second.findings.disputed,1);
  assert.throws(()=>recordFixtureEvaluationRound(db,e.id,b,policy,'PASS',[]),/iki review/);
  const end=finishFixtureEvaluation(db,e.id,{outcome:'PASS',artifactHash:'d'.repeat(64),policyHash:policy,checksPassed:true,humanApproved:true});
  assert.equal(end.outcome,'BLOCKED');assert.equal(end.acceptanceGranted,false);assert.equal(getJob(db,j.id).state,'DRAFT');
 }finally{db.close();}
});
test('latest adjudication handles false positives; policy, stale revision and identity fail closed',()=>{
 const {db,project}=setup();try{
  assert.throws(()=>start(db,project,{reviewer:'agent:writer'}),/reviewer/);
  const {j,e}=start(db,project);
  assert.throws(()=>recordFixtureEvaluationRound(db,e.id,a,'d'.repeat(64),'FAIL',[]),/Policy/);
  assert.throws(()=>recordFixtureEvaluationRound(db,e.id,a,policy,'FAIL',[f('x'),f('x')]),/fingerprint/);
  recordFixtureEvaluationRound(db,e.id,a,policy,'FAIL',[f('x')]);
  const r=recordFixtureEvaluationRound(db,e.id,b,policy,'PASS',[f('x','HIGH','false_positive')]);assert.equal(r.findings.distinctCount,0);assert.equal(r.findings.falsePositive,1);
  setDraftSpec(db,j.id,0,{scope:'changed',acceptanceCriteria:['check']});
  assert.throws(()=>finishFixtureEvaluation(db,e.id,{outcome:'PASS',artifactHash:b,policyHash:policy,checksPassed:true,humanApproved:true}),/revision/);
 }finally{db.close();}
});
test('model and category statistics count only evaluated PASS and FAIL',()=>{
 const {db,project}=setup();try{
  let passJob;
  for(const outcome of ['PASS','FAIL','BLOCKED','CANCELLED','NOT_EVALUATED']) {
   const {j,e}=start(db,project);if(outcome==='PASS')passJob=j;recordFixtureEvaluationRound(db,e.id,a,policy,outcome==='FAIL'?'FAIL':'PASS',[]);
   const r=finishFixtureEvaluation(db,e.id,{outcome,artifactHash:a,policyHash:policy,checksPassed:true,humanApproved:true});assert.equal(r.outcome,outcome);
  }
  start(db,project,{category:'refactor'});
  const report=fixtureEvaluationReport(db),g=report.groups.find(x=>x.category==='bugfix'),empty=report.groups.find(x=>x.category==='refactor');
  assert.equal(g.pass,1);assert.equal(g.fail,1);assert.equal(g.blocked,1);assert.equal(g.cancelled,1);assert.equal(g.notEvaluated,1);assert.equal(g.evaluated,2);assert.equal(g.successRate,.5);assert.equal(g.confidence,'NOT_CALIBRATED');
  assert.equal(empty.inProgress,1);assert.equal(empty.successRate,null);assert.equal(report.source,'FIXTURE');
  setDraftSpec(db,passJob.id,0,{scope:'changed later',acceptanceCriteria:['check']});const stale=fixtureEvaluationReport(db).groups.find(x=>x.category==='bugfix');assert.equal(stale.stale,1);assert.equal(stale.pass,0);assert.equal(stale.evaluated,1);assert.equal(stale.successRate,0);
 }finally{db.close();}
});
test('fixture evaluation is accessible through CLI and cannot accept a real job',()=>{
 const {root,db,project}=setup(),j=createJob(db,project.id,'CLI evaluation');db.close();
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url)),home=join(root,'home');
 const run=(cmd,data)=>{const args=[cli,'--home',home,cmd];if(data){const path=join(root,cmd+'.json');writeFileSync(path,JSON.stringify(data));args.push(path);}return JSON.parse(execFileSync(process.execPath,args,{encoding:'utf8'}));};
 const e=run('fixture-eval-start',{jobId:j.id,revision:0,initialArtifactHash:a,policyHash:policy,category:'bugfix',model:'m',modelVersion:'UNKNOWN',provider:'UNKNOWN',runtime:'codex',rubricVersion:'1',harnessVersion:'UNKNOWN',producer:'writer',reviewer:'reviewer'});
 assert.equal(run('fixture-eval-round',{id:e.id,artifactHash:a,policyHash:policy,result:'PASS',findings:[]}).round,1);
 assert.equal(run('fixture-eval-finish',{id:e.id,outcome:'PASS',artifactHash:a,policyHash:policy,checksPassed:true,humanApproved:true}).acceptanceGranted,false);
 assert.equal(run('fixture-eval-report').groups[0].successRate,1);
});
