import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob,setDraftSpec,cancelDraft} from '../dist/store.mjs';
import {setPlanningReadiness,advanceJobTransition} from '../dist/workflow-check.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {setRoute} from '../dist/config.mjs';
import {runOfflineAdapter,offlineRunStatus,importOfflineUsage,compareOfflineSessions,recordOfflineReview,reconcileOfflineAdapter} from '../dist/offline-adapter.mjs';
import {summarizeUsageObservations} from '../dist/usage-observations.mjs';
import {usageTelemetryHistory} from '../dist/telemetry.mjs';
import {extractRuntimeUsage} from '../dist/runtime-adapters.mjs';
import {buildDashboardReport,parseDashboardFilters} from '../dist/dashboard-report.mjs';
import {getLesson} from '../dist/vault.mjs';
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-offline-run-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'context.txt'),'synthetic data');execFileSync('git',['-C',repo,'add','context.txt']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','base']);const db=openStore(home),project=registerProject(db,repo),job=createJob(db,project.id,'Offline run');setDraftSpec(db,job.id,0,{scope:'test',acceptanceCriteria:['review']});setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:30,maxOperations:5});advanceJobTransition(db,job.id,1,'READY');const wt=createEmptyWorktree(db,home,job.id);execFileSync('git',['-C',wt.path,'reset','--hard','--quiet','HEAD']);db.prepare("UPDATE worktrees SET state='CHECKED_OUT_LINKED' WHERE id=?").run(wt.id);setRoute(home,'review','opencode');return {root,db,home,job,wt};}
const image='sha256:'+'a'.repeat(64);
const codex=JSON.stringify({type:'turn.completed',usage:{input_tokens:100,cached_input_tokens:30,output_tokens:20}});
const opencode=JSON.stringify({type:'step_finish',part:{reason:'stop'}});
const runner={run:async(runtime)=>({exitCode:0,stdout:runtime==='codex'?codex:opencode})};
test('offline sessions use configured adapters, journal output and collect usage without claiming identity',async()=>{
 const {db,home,job}=setup();try {
  const one=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner);
  assert.equal(one.state,'COMPLETED_UNVERIFIED');assert.equal(one.runtime,'codex');assert.equal(one.modelExecutionVerified,false);assert.equal(one.usageImport.status,'RECORDED');assert.equal(one.output,codex);
  assert.equal(summarizeUsageObservations(db,job.id).input.value,100);assert.equal(summarizeUsageObservations(db,job.id).cacheReadRatio,.3);
  assert.equal(usageTelemetryHistory(db,'runtime:'+one.id).samples.length,1);assert.equal((await importOfflineUsage(db,one.id)).status,'DUPLICATE');
  const two=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',runner);assert.equal(two.runtime,'opencode');assert.equal(two.usage,'UNKNOWN');
  const pair=compareOfflineSessions(db,one.id,two.id);assert.notEqual(pair.producerSession,pair.reviewerSession);assert.equal(pair.modelIdentityVerified,false);assert.equal(pair.reviewVerified,false);
  assert.throws(()=>compareOfflineSessions(db,one.id,one.id));assert.equal(offlineRunStatus(db,one.id).outputHash.length,64);
  const report=buildDashboardReport(db,parseDashboardFilters(new URLSearchParams('source=RUNTIME_REPORTED')));assert.equal(report.summary.input.value,100);assert.equal(report.rows[0].source,'RUNTIME_REPORTED');
 }finally{db.close();}
});
test('unknown outcome blocks repeat; dirty worktrees and unplanned stages cannot run',async()=>{
 const {db,home,job,wt}=setup();try {
  let invoked=0;const bad={run:async()=>{invoked++;return {exitCode:null,stdout:''};}};
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',bad));
  writeFileSync(join(wt.path,'untracked.txt'),'modified');await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad),/temiz değil/);assert.equal(invoked,0);
  execFileSync('git',['-C',wt.path,'clean','-f','--quiet']);const first=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad);assert.equal(first.state,'UNKNOWN');
  assert.equal((await reconcileOfflineAdapter(db,first.id)).status,'UNKNOWN');assert.equal(offlineRunStatus(db,first.id).state,'UNKNOWN');
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad),/belirsiz/);assert.equal(invoked,1);
 }finally{db.close();}
});
test('review output is tied to two actual local invocations and creates an untrusted lesson',async()=>{
 const {db,home,job}=setup();try{
  const response={result:'FAIL',findings:[{fingerprint:'x',severity:'HIGH',adjudication:'confirmed',summary:'Review finding'}]};
  const reviewOutput=[JSON.stringify({type:'text',part:{text:JSON.stringify(response)}}),opencode].join('\n');
  const implementation={run:async(runtime)=>({exitCode:0,stdout:runtime==='codex'?codex:reviewOutput})};
  const plan=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',implementation),review=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',implementation);
  assert.throws(()=>recordOfflineReview(db,home,plan.id,review.id,reviewOutput+' '),/eşleşmiyor/);
  const recorded=recordOfflineReview(db,home,plan.id,review.id,reviewOutput);
  assert.equal(recorded.source,'LOCAL_PROCESS_REPORTED');assert.equal(recorded.modelIdentityVerified,false);assert.equal(recorded.reviewVerified,false);
  assert.equal(recorded.commitBinding,'SHA256_OF_GIT_COMMIT_ID');assert.equal(getLesson(db,job.project_id,recorded.lessonCandidates[0]).reviewStatus,'UNREVIEWED');
  assert.throws(()=>recordOfflineReview(db,home,plan.id,review.id,reviewOutput));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM manual_review_rounds WHERE job_id=?').get(job.id).n,1);
 }finally{db.close();}
});
test('cancellation during a running process makes its result stale and prevents usage import',async()=>{
 const {db,home,job}=setup();let finish,start;const started=new Promise(r=>start=r),runner={run:()=>{start();return new Promise(r=>finish=r);}};
 try {const pending=runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner);await started;cancelDraft(db,job.id,2);finish({exitCode:0,stdout:codex});const result=await pending;assert.equal(result.state,'STALE');assert.equal(result.usageImport.status,'UNKNOWN');assert.equal(summarizeUsageObservations(db,job.id).observations,0);}finally{db.close();}
});
test('runtime usage extraction rejects missing, invalid or unsupported values',()=>{
 assert.equal(extractRuntimeUsage('opencode',opencode),null);assert.equal(extractRuntimeUsage('codex',JSON.stringify({type:'turn.completed'})),null);
 assert.equal(extractRuntimeUsage('codex',JSON.stringify({type:'turn.completed',usage:{input_tokens:5,cached_input_tokens:6}})),null);
 assert.equal(extractRuntimeUsage('codex','{"type":"turn.failed"}'),null);
});
