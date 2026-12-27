import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { openStore, registerProject, createJob, cancelDraft, getJob, setDraftSpec, getDraftSpec } from '../dist/store.mjs';
import { normalizeUsage, cacheReadRatio, recordImportedUsage, usageSummary } from '../dist/usage.mjs';
import { startDashboard } from '../dist/dashboard.mjs';
import { readConfig, setRoute } from '../dist/config.mjs';
import { DisabledAdapter } from '../dist/ports.mjs';
import { inspectProject } from '../dist/project-map.mjs';
import { draftHandoff } from '../dist/handoff.mjs';
import { createEmptyWorktree } from '../dist/worktree.mjs';
import { recordFixtureReview } from '../dist/fixture-review.mjs';
import { previewCliAdapter } from '../dist/cli-adapters.mjs';
import { evaluateIndependentReview, UnconfiguredIdentityAuthority } from '../dist/review-guard.mjs';
import { isolatedCheckout } from '../dist/isolated-checkout.mjs';
import { probePlatform } from '../dist/platform-probe.mjs';
import { CliRuntimeAdapter } from '../dist/runtime-adapters.mjs';
import { findingWarning, canAccept } from '../dist/review.mjs';

test('project registry and transactional revision guard', () => {
 const dir=mkdtempSync(join(tmpdir(),'codebears-')); const repo=join(dir,'repo');
 try {
  execFileSync('git',['init','--quiet',repo]); const db=openStore(join(dir,'home'));
  writeFileSync(join(repo,'feature.ts'),'export const x=1;');writeFileSync(join(repo,'.env'),'secret');
  const p=registerProject(db,repo,'Pilot');const map=inspectProject(db,p.id);
  assert.deepEqual(map.files,['feature.ts']);assert.equal(map.excludedCount,1);assert.equal(map.revision,null);assert.equal(map.contentsRead,false);
  const j=createJob(db,p.id,'Bir görev');
  assert.throws(()=>createEmptyWorktree(db,join(dir,'home'),j.id),/HEAD/);
  execFileSync('git',['-C',repo,'add','feature.ts']);
  execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-m','fixture','--quiet']);
  const wt=createEmptyWorktree(db,join(dir,'home'),j.id);assert.equal(wt.state,'PREPARED_NO_CHECKOUT');assert.equal(wt.sandboxVerified,false);assert.equal(existsSync(join(wt.path,'feature.ts')),false);
  assert.throws(()=>isolatedCheckout(db,join(dir,'home'),j.id,'node:latest'),/image ID/);
  assert.throws(()=>createEmptyWorktree(db,join(dir,'home'),j.id));
  assert.equal(db.prepare('SELECT state FROM worktrees WHERE job_id=?').get(j.id).state,'PREPARED_NO_CHECKOUT');
  assert.equal(j.state,'DRAFT');
  assert.throws(()=>setDraftSpec(db,j.id,0,{scope:'',acceptanceCriteria:[]}));
  assert.equal(setDraftSpec(db,j.id,0,{scope:'Only test',acceptanceCriteria:['Test passes']}).revision,1);
  assert.equal(getDraftSpec(db,j.id).scope,'Only test');
  const h=draftHandoff(db,j.id,readConfig(dir));assert.equal(h.execution,'DISABLED');assert.equal(h.approval,'NOT_GRANTED');assert.equal(h.contentHash,draftHandoff(db,j.id,readConfig(dir)).contentHash);
  const f=['a','b','c','d','e'].map(fingerprint=>({fingerprint,severity:'HIGH'}));
  assert.equal(recordFixtureReview(db,j.id,'a'.repeat(64),f.slice(0,3)).warning,false);
  const review=recordFixtureReview(db,j.id,'b'.repeat(64),[f[0],...f.slice(3)]);
  assert.equal(review.warning,true);assert.equal(review.distinctCount,5);assert.equal(review.acceptanceEligible,false);
  assert.throws(()=>recordFixtureReview(db,j.id,'c'.repeat(64),[]),/üst sınır/);
  assert.throws(()=>setDraftSpec(db,j.id,0,{scope:'Stale',acceptanceCriteria:['Test']}));
  assert.equal(cancelDraft(db,j.id,1).state,'CANCELLED');
  assert.throws(()=>cancelDraft(db,j.id,1)); assert.equal(getJob(db,j.id).revision,2);
  assert.throws(()=>registerProject(db,repo,'İkinci'));
  recordImportedUsage(db,{id:'event-1',jobId:j.id,provider:'openai',usage:{input_tokens:1000,output_tokens:100,input_tokens_details:{cached_tokens:400}}});
  assert.throws(()=>recordImportedUsage(db,{id:'event-1',jobId:j.id,provider:'openai',usage:{input_tokens:1000}}));
  assert.equal(usageSummary(db,'openai').cacheReadRatio,.4); assert.equal(usageSummary(db,'anthropic').input.value,null);db.close();
 } finally { /* Sandbox-managed temp directories are left for the OS to clean. */ }
});
test('local dashboard returns real empty coverage and rejects invalid filter',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'codebears-dashboard-'));const db=openStore(dir);const server=startDashboard(db);
 try {await new Promise(r=>server.once('listening',r));const port=server.address().port;const base=`http://127.0.0.1:${port}`;
  const data=await (await fetch(base+'/api/usage')).json();assert.equal(data.events,0);assert.equal(data.input.value,null);
  assert.equal((await fetch(base+'/api/usage?provider=invalid')).status,400);
 } finally {await new Promise((r,j)=>server.close(e=>e?j(e):r()));db.close();}
});
test('provider token accounting preserves unknown and avoids cache double count',()=>{
 const o=normalizeUsage('openai',{input_tokens:1000,output_tokens:100,input_tokens_details:{cached_tokens:400}});
 assert.equal(o.total,1100); assert.equal(cacheReadRatio([o]).ratio,.4);
 const a=normalizeUsage('anthropic',{input_tokens:500,cache_read_input_tokens:400,cache_creation_input_tokens:100,output_tokens:100});
 assert.equal(a.total,1100); assert.equal(normalizeUsage('anthropic',{input_tokens:500,output_tokens:100}).total,null);
 assert.throws(()=>normalizeUsage('openai',{input_tokens:2,input_tokens_details:{cached_tokens:3}}));
});
test('warning counts distinct confirmed findings, does not authorize acceptance',()=>{
 const findings=['a','b','c','d','e','a'].map(fingerprint=>({fingerprint,severity:'HIGH',status:'confirmed'}));
 const r=findingWarning(findings);assert.equal(r.distinctCount,5);assert.equal(r.warning,true);assert.equal(r.blocksWorkflow,false);
 assert.equal(canAccept({artifactHash:'new',reviewedHash:'old',independentPrincipalVerified:true,humanApprovalBound:true,mandatoryGatesVerified:true}),false);
 assert.equal(canAccept({artifactHash:'same',reviewedHash:'same',independentPrincipalVerified:false,humanApprovalBound:true,mandatoryGatesVerified:true}),false);
});
test('routing persists without granting execution or enabling paid calls',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'codebears-config-'));
 assert.equal(readConfig(dir).routes.review,'codex');
 assert.equal(setRoute(dir,'review','gemini_cli').routes.review,'gemini_cli');
 assert.equal(readConfig(dir).paidCallsEnabled,false);
 assert.throws(()=>setRoute(dir,'admin','codex'));
 const adapter=new DisabledAdapter('gemini_cli');
 assert.equal((await adapter.execute({jobId:'job',stage:'review',artifactRefs:[],principalRef:'p',policyVersion:'1'})).outcome,'BLOCKED');
 assert.equal(previewCliAdapter('codex').execution,'DISABLED');assert.equal(previewCliAdapter('opencode').execution,'DISABLED');
 assert.throws(()=>probePlatform('codex','latest'));
});
test('independent review requires trusted identity, distinct principals and current artifact',async()=>{
 const e={producerRef:'producer',producerEvidence:'p-proof',reviewerRef:'reviewer',reviewerEvidence:'r-proof',artifactHash:'a'.repeat(64),reviewedHash:'a'.repeat(64),policyVersion:'1',expectedPolicyVersion:'1',round:1,result:'PASS'};
 assert.equal((await evaluateIndependentReview(e,new UnconfiguredIdentityAuthority())).status,'BLOCKED');
 const fixture={verify:async()=>true};
 assert.equal((await evaluateIndependentReview({...e,reviewerRef:'producer'},fixture)).status,'BLOCKED');
 assert.equal((await evaluateIndependentReview({...e,reviewedHash:'b'.repeat(64)},fixture)).status,'BLOCKED');
 assert.equal((await evaluateIndependentReview({...e,round:3},fixture)).status,'BLOCKED');
 assert.equal((await evaluateIndependentReview(e,{verify:async()=>{throw Error('offline');}})).status,'BLOCKED');
 const r=await evaluateIndependentReview(e,fixture);assert.equal(r.status,'REVIEW_PRECONDITIONS_PASSED');assert.equal(r.acceptanceGranted,false);
});
test('real CLI adapters fail closed and process fixture terminal events without granting review',async()=>{
 let calls=0;const runner={run:async(runtime)=>{calls++;return {exitCode:0,stdout:JSON.stringify({type:runtime==='codex'?'turn.completed':'step_finish'})};}};
 const req={jobId:'1',stage:'review',principalRef:'p',policyVersion:'1',workspace:'fixture',contextFile:'spec.md',prompt:'fixture'};
 assert.equal((await new CliRuntimeAdapter('codex',runner).execute(req)).status,'BLOCKED');assert.equal(calls,0);
 const authority={authorize:async()=>true};
 for(const runtime of ['codex','opencode']) {const r=await new CliRuntimeAdapter(runtime,runner,authority).execute(req);assert.equal(r.status,'PROCESS_COMPLETED_UNVERIFIED');assert.equal(r.reviewVerified,false);}
 const failed={run:async()=>({exitCode:0,stdout:'{"type":"turn.failed"}\n{"type":"turn.completed"}'})};
 assert.equal((await new CliRuntimeAdapter('codex',failed,authority).execute(req)).status,'UNKNOWN');
});
