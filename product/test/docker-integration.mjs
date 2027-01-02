import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { openStore,registerProject,createJob,setDraftSpec } from '../dist/store.mjs';
import { createEmptyWorktree } from '../dist/worktree.mjs';
import { isolatedCheckout } from '../dist/isolated-checkout.mjs';
import { runFixtureAdapter } from '../dist/fixture-adapter-runner.mjs';
import { probePlatform } from '../dist/platform-probe.mjs';
import { checkoutLinkedWorktree } from '../dist/linked-checkout.mjs';
import { existsSync } from 'node:fs';
import { CliRuntimeAdapter, NetworklessDockerRunner } from '../dist/runtime-adapters.mjs';
import { fileURLToPath } from 'node:url';
import { randomUUID,createHash } from 'node:crypto';
import {setPlanningReadiness,advanceJobTransition} from '../dist/workflow-check.mjs';
import {setRoute} from '../dist/config.mjs';
import {runOfflineAdapter,compareOfflineSessions,reconcileOfflineAdapter,authorizeOfflineWrite,cancelOfflineAdapter} from '../dist/offline-adapter.mjs';
import {snapshotWorktree} from '../dist/workspace-artifact.mjs';
import {runOfflinePipeline} from '../dist/offline-pipeline.mjs';
import {executeVerificationGates} from '../dist/verification-gates.mjs';
import {runIsolatedAgent} from '../dist/isolated-live-runtime.mjs';
import {reconcileLiveCodex} from '../dist/live-codex.mjs';
import {executeStoryWave} from '../dist/story-wave-execution.mjs';
import {saveFeaturePrd,saveFeatureDesign,createFeatureStories} from '../dist/feature-plan.mjs';

// These tests create synthetic repositories below private mkdtemp roots. On Linux,
// Docker's fixed non-root UID needs access to the fixture worktree and Git metadata.
// Keep this fixture umask local to the test process; do not change production permissions.
if(process.platform==='linux'){
 const previousUmask=process.umask(0);
 test.after(()=>process.umask(previousUmask));
}

const checkoutImage=process.env.CODEBEARS_CHECKOUT_IMAGE;
const fixtureImage=process.env.CODEBEARS_FIXTURE_IMAGE;
const platformImage=process.env.CODEBEARS_PLATFORM_IMAGE;
const isolationFixtureImage=process.env.CODEBEARS_ISOLATION_FIXTURE_IMAGE;
test('isolated live runner binds a networkless agent and separate HTTPS socket broker to the current worktree', {skip:!checkoutImage||!fixtureImage}, ()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-live-isolation-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'fixture.txt'),'synthetic data');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);try{
  const p=registerProject(db,repo),job=createJob(db,p.id,'Isolated live fixture');setDraftSpec(db,job.id,0,{scope:'fixture',acceptanceCriteria:['write']});
  const tree=createEmptyWorktree(db,home,job.id);checkoutLinkedWorktree(db,home,job.id,checkoutImage);
  const id=randomUUID(),before=snapshotWorktree(tree.path,tree.commit,true).digest;
  db.prepare('INSERT INTO live_codex_runs(id,job_id,job_revision,stage,state,worktree_id,commit_hash,artifact_before,created_at,runtime) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,job.id,1,'implementation','RUNNING',tree.id,tree.commit,before,new Date().toISOString(),'codex');
  const result=runIsolatedAgent(db,id,'codex','implementation',tree.path,'fixture-write synthetic data',{imageId:fixtureImage,brokerImageId:checkoutImage,allowedHosts:['example.com']},30000);
  assert.equal(result.terminalVerified,true);assert.equal(result.exitCode,0);assert.equal(result.cleanupStatus,'REMOVED');assert.equal(readFileSync(join(tree.path,'codex-generated.txt'),'utf8'),'synthetic codex implementation\n');assert.notEqual(snapshotWorktree(tree.path,tree.commit,false).digest,before);
  const evidence=db.prepare('SELECT * FROM live_isolation_evidence WHERE run_id=?').get(id);assert.equal(evidence.state,'TERMINAL_OBSERVED');assert.equal(evidence.terminal_verified,1);
 }finally{db.close();}
});
test('isolated agent cannot connect directly or use the broker for an unapproved destination', {skip:!checkoutImage||!isolationFixtureImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-live-egress-fixture-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'fixture.txt'),'synthetic data');execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);try{
  const p=registerProject(db,repo),job=createJob(db,p.id,'Isolated egress fixture');setDraftSpec(db,job.id,0,{scope:'fixture',acceptanceCriteria:['write']});const tree=createEmptyWorktree(db,home,job.id);checkoutLinkedWorktree(db,home,job.id,checkoutImage);
  const id=randomUUID(),before=snapshotWorktree(tree.path,tree.commit,true).digest;
  db.prepare('INSERT INTO live_codex_runs(id,job_id,job_revision,stage,state,worktree_id,commit_hash,artifact_before,created_at,runtime) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,job.id,1,'implementation','RUNNING',tree.id,tree.commit,before,new Date().toISOString(),'codex');
  const result=runIsolatedAgent(db,id,'codex','implementation',tree.path,'fixture',{imageId:isolationFixtureImage,brokerImageId:checkoutImage,allowedHosts:['example.com']},30000);
  assert.equal(result.terminalVerified,true);assert.equal(result.exitCode,0);assert.equal(readFileSync(join(tree.path,'isolated-generated.txt'),'utf8'),'verified fixture\n');assert.equal(result.cleanupStatus,'REMOVED');
  const after=snapshotWorktree(tree.path,tree.commit,false).digest;
  db.prepare('INSERT INTO live_codex_receipts VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,job.id,1,'implementation',tree.id,tree.commit,before,after,'isolated-fixture',createHash('sha256').update(result.stdout).digest('hex'),null,0,new Date().toISOString());
  const recovered=await reconcileLiveCodex(db,home,id);assert.equal(recovered.status,'COMPLETED_UNVERIFIED');assert.equal(recovered.scope,'ISOLATED_TERMINAL_RECEIPT');assert.equal(recovered.processTreeTerminationVerified,true);
 }finally{db.close();}
});
test('failed isolated writer has a terminal partial-artifact outcome and cannot silently retry', {skip:!checkoutImage||!isolationFixtureImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-live-write-recovery-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'fixture.txt'),'synthetic data');execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);try{
  const p=registerProject(db,repo),job=createJob(db,p.id,'Write recovery fixture');setDraftSpec(db,job.id,0,{scope:'fixture',acceptanceCriteria:['write']});const tree=createEmptyWorktree(db,home,job.id);checkoutLinkedWorktree(db,home,job.id,checkoutImage);
  const id=randomUUID(),before=snapshotWorktree(tree.path,tree.commit,true).digest;
  db.prepare('INSERT INTO live_codex_runs(id,job_id,job_revision,stage,state,worktree_id,commit_hash,artifact_before,created_at,runtime) VALUES(?,?,?,?,?,?,?,?,?,?)').run(id,job.id,1,'implementation','RUNNING',tree.id,tree.commit,before,new Date().toISOString(),'codex');
  const result=runIsolatedAgent(db,id,'codex','implementation',tree.path,'fixture-fail',{imageId:isolationFixtureImage,brokerImageId:checkoutImage,allowedHosts:['example.com']},30000);
  assert.equal(result.terminalVerified,true);assert.equal(result.exitCode,7);
  const recovery=await reconcileLiveCodex(db,home,id);assert.equal(recovery.status,'FAILED_WITH_WORKTREE_CHANGE');assert.equal(recovery.processTreeTerminationVerified,true);assert.equal(recovery.automaticRetry,false);assert.notEqual(recovery.artifact,before);
 }finally{db.close();}
});
test('two independent stories execute concurrently in distinct isolated worktrees with individual budgets', {skip:!checkoutImage||!isolationFixtureImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-parallel-wave-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'a.txt'),'base');writeFileSync(join(repo,'b.txt'),'base');execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);try{
  const p=registerProject(db,repo);
  saveFeaturePrd(db,p.id,'wave',0,{title:'Parallel fixture',goal:'Independent files',businessRules:[],requirements:[{id:'FR-A',text:'A done'},{id:'FR-B',text:'B done'}]});
  saveFeatureDesign(db,p.id,'wave',1,{summary:'Separate files',implementationNotes:['Modify assigned file'],testStrategy:['Check file']});
  const stories=createFeatureStories(db,p.id,'wave',2,['a','b'].map(name=>({id:name,title:`Change ${name}`,userValue:'Independent change',scope:`WAVE_FIXTURE ${name}.txt`,requirementIds:[`FR-${name.toUpperCase()}`],acceptanceCriteria:[`${name}.txt done`]}))).stories;
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const profile={imageId:isolationFixtureImage,brokerImageId:checkoutImage,allowedHosts:['example.com']},trees=[];
  const items=stories.map((story,index)=>{const name=index===0?'a':'b',tree=createEmptyWorktree(db,home,story.jobId);checkoutLinkedWorktree(db,home,story.jobId,checkoutImage);trees.push(tree);
   return {jobId:story.jobId,revision:1,dependsOn:[],writePaths:[`${name}.txt`],maxOperations:3,maxTokens:100,settings:{allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,requireVerifiedRuntimeIsolation:true,isolatedProfiles:{planning:profile,implementation:profile,review:profile},maxOperations:3,maxReportedTokens:100,timeoutSeconds:60,testImageId:checkoutImage,testCommand:['/usr/local/bin/node','-e',`if(require('node:fs').readFileSync('${name}.txt','utf8')!=='done')process.exit(1)`]}};});
  const result=await executeStoryWave(db,home,{items,maxConcurrency:2,maxOperations:6,maxTokens:200,allowParallel:true});
  assert.equal(result.status,'AWAITING_HUMAN');assert.equal(result.jobs.length,2);assert.ok(result.jobs.every(job=>job.jobState==='AWAITING_HUMAN'));assert.equal(result.acceptanceGranted,false);
  assert.equal(readFileSync(join(trees[0].path,'a.txt'),'utf8'),'done');assert.equal(readFileSync(join(trees[0].path,'b.txt'),'utf8'),'base');assert.equal(readFileSync(join(trees[1].path,'a.txt'),'utf8'),'base');assert.equal(readFileSync(join(trees[1].path,'b.txt'),'utf8'),'done');
  const runs=db.prepare("SELECT created_at,finished_at FROM live_codex_runs WHERE stage='planning' ORDER BY created_at").all();assert.equal(runs.length,2);assert.ok(Date.parse(runs[1].created_at)<Date.parse(runs[0].finished_at));
 }finally{db.close();}
});
test('networkless verification gate observes real read-only artifact and blocked writes', {skip:!checkoutImage}, ()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-gate-docker-')),repo=join(root,'repo');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'fixture.txt'),'expected');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const commit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),artifact=snapshotWorktree(repo,commit,true).digest;
 const command=['/usr/local/bin/node','-e',"const fs=require('node:fs');if(fs.readFileSync('fixture.txt','utf8')!=='expected')process.exit(2);if(Object.keys(require('node:os').networkInterfaces()).some(k=>k!=='lo'))process.exit(3);try{fs.writeFileSync('fixture.txt','changed');process.exit(4)}catch{}"];
 const result=executeVerificationGates(repo,commit,artifact,command,[],30,checkoutImage);
 assert.equal(result.allGatesPassed,true);assert.equal(result.gates[0].environment,'DOCKER_NETWORKLESS');assert.equal(snapshotWorktree(repo,commit,true).digest,artifact);
});
test('explicit offline cancellation terminates a bound container with a child process and reconciles unchanged artifact', {skip:!checkoutImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-cancel-docker-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'fixture.txt'),'unchanged');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home),id=randomUUID(),name=`codebears-run-${id}`;
 try {
  const p=registerProject(db,repo),job=createJob(db,p.id,'Cancel fixture');setDraftSpec(db,job.id,0,{scope:'read',acceptanceCriteria:['unchanged']});setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:20,maxOperations:5});advanceJobTransition(db,job.id,1,'READY');
  const tree=createEmptyWorktree(db,home,job.id);checkoutLinkedWorktree(db,home,job.id,checkoutImage);
  const artifact=snapshotWorktree(tree.path,tree.commit,true).digest;
  db.prepare('INSERT INTO offline_adapter_runs(id,job_id,job_revision,stage,runtime,image_id,state,session_id,commit_hash,output_hash,usage_json,created_at,finished_at,artifact_before) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,job.id,2,'planning','codex',checkoutImage,'RUNNING',randomUUID(),tree.commit,null,null,new Date().toISOString(),null,artifact);
  execFileSync('docker',['run','-d','--name',name,'--label',`io.codebears.run=${id}`,'--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--user','65532:65532','--mount',`type=bind,src=${tree.path},dst=/workspace,readonly`,'--entrypoint','/bin/sh',checkoutImage,'-c','sleep 300 & wait'],{encoding:'utf8',timeout:10000});
  const result=await cancelOfflineAdapter(db,id);
  assert.equal(result.status,'FAILED_NO_WORKTREE_CHANGE');assert.equal(result.cancellationRequested,true);assert.equal(result.automaticRetry,false);assert.equal(snapshotWorktree(tree.path,tree.commit,true).digest,artifact);
 }finally{
  try{const label=execFileSync('docker',['inspect','--format','{{index .Config.Labels "io.codebears.run"}}',name],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();if(label===id)execFileSync('docker',['rm','--force',name],{stdio:'ignore'});}catch{/* already cleaned */}
  db.close();
 }
});
test('offline adapter orchestrator runs isolated fixture CLIs and records separate sessions', {skip:!checkoutImage || !fixtureImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-offline-adapter-docker-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);
 writeFileSync(join(repo,'fixture.txt'),'synthetic data\n');execFileSync('git',['-C',repo,'add','fixture.txt']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);try{
  const p=registerProject(db,repo),job=createJob(db,p.id,'Offline');setDraftSpec(db,job.id,0,{scope:'plan and review',acceptanceCriteria:['fixture']});setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:20,maxOperations:10});advanceJobTransition(db,job.id,1,'READY');
  const tree=createEmptyWorktree(db,home,job.id);checkoutLinkedWorktree(db,home,job.id,checkoutImage);setRoute(home,'review','opencode');
  const plan=await runOfflineAdapter(db,home,job.id,2,'planning',fixtureImage,'fixture.txt','fixture');
  const review=await runOfflineAdapter(db,home,job.id,2,'review',fixtureImage,'fixture.txt','fixture');
  assert.equal(plan.state,'COMPLETED_UNVERIFIED');assert.equal(review.state,'COMPLETED_UNVERIFIED');assert.equal(compareOfflineSessions(db,plan.id,review.id).modelIdentityVerified,false);
  const promptFile=join(root,'prompt.txt'),cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));writeFileSync(promptFile,'fixture');
  const cliRun=JSON.parse(execFileSync(process.execPath,[cli,'--home',home,'adapter-offline-run',job.id,'2','planning',fixtureImage,'fixture.txt',promptFile],{encoding:'utf8',timeout:90000}));assert.equal(cliRun.state,'COMPLETED_UNVERIFIED');
  const interrupted=randomUUID(),session=randomUUID(),runner=new NetworklessDockerRunner(fixtureImage,join(home,'worktrees'));
  db.prepare('INSERT INTO offline_adapter_runs(id,job_id,job_revision,stage,runtime,image_id,state,session_id,commit_hash,output_hash,usage_json,created_at,finished_at,artifact_before) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(interrupted,job.id,2,'planning','codex',fixtureImage,'RUNNING',session,tree.commit,null,null,new Date().toISOString(),null,snapshotWorktree(tree.path,tree.commit,true).digest);
  const processResult=await runner.run('codex',{jobId:job.id,stage:'planning',principalRef:'fixture',policyVersion:'fixture',workspace:tree.path,contextFile:'fixture.txt',prompt:'fixture',executionId:interrupted});assert.equal(processResult.exitCode,0);
  const recovered=await reconcileOfflineAdapter(db,interrupted);assert.equal(recovered.state,'COMPLETED_UNVERIFIED');assert.equal(recovered.reconciled,true);
  const failedId=randomUUID(),beforeFailure=snapshotWorktree(tree.path,tree.commit,true).digest;
  db.prepare('INSERT INTO offline_adapter_runs(id,job_id,job_revision,stage,runtime,image_id,state,session_id,commit_hash,output_hash,usage_json,created_at,finished_at,artifact_before) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(failedId,job.id,2,'planning','opencode',fixtureImage,'RUNNING',randomUUID(),tree.commit,null,null,new Date().toISOString(),null,beforeFailure);
  const failedProcess=await runner.run('opencode',{jobId:job.id,stage:'planning',principalRef:'fixture',policyVersion:'fixture',workspace:tree.path,contextFile:'fixture.txt',prompt:'invalid fixture prompt',executionId:failedId});assert.equal(failedProcess.exitCode,2);
  const failedRecovery=await reconcileOfflineAdapter(db,failedId);assert.equal(failedRecovery.status,'FAILED_NO_WORKTREE_CHANGE');assert.equal(failedRecovery.automaticRetry,false);
  setRoute(home,'planning','opencode');const directFailure=await runOfflineAdapter(db,home,job.id,2,'planning',fixtureImage,'fixture.txt','invalid fixture prompt');assert.equal(directFailure.state,'FAILED_NO_WORKTREE_CHANGE');setRoute(home,'planning','codex');
  authorizeOfflineWrite(db,home,job.id,2,{allowWrite:true});
  const implementation=await runOfflineAdapter(db,home,job.id,2,'implementation',fixtureImage,'fixture.txt','fixture-write');
  assert.equal(implementation.state,'COMPLETED_UNVERIFIED');assert.notEqual(implementation.artifactBefore,implementation.artifactAfter);assert.equal(readFileSync(join(tree.path,'generated.txt'),'utf8'),'synthetic implementation\n');
  const postReview=await runOfflineAdapter(db,home,job.id,2,'review',fixtureImage,'fixture.txt','fixture');assert.equal(compareOfflineSessions(db,implementation.id,postReview.id).artifactHash,implementation.artifactAfter);
  setRoute(home,'implementation','codex');authorizeOfflineWrite(db,home,job.id,2,{allowWrite:true});
  const codexWrite=await runOfflineAdapter(db,home,job.id,2,'implementation',fixtureImage,'fixture.txt','fixture-write');assert.equal(codexWrite.state,'COMPLETED_UNVERIFIED');assert.equal(readFileSync(join(tree.path,'codex-generated.txt'),'utf8'),'synthetic codex implementation\n');
  unlinkSync(join(tree.path,'codex-generated.txt'));const writeBefore=snapshotWorktree(tree.path,tree.commit,false).digest,writeInterrupted=randomUUID();
  db.prepare('INSERT INTO offline_adapter_runs(id,job_id,job_revision,stage,runtime,image_id,state,session_id,commit_hash,output_hash,usage_json,created_at,finished_at,artifact_before) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(writeInterrupted,job.id,2,'implementation','codex',fixtureImage,'RUNNING',randomUUID(),tree.commit,null,null,new Date().toISOString(),null,writeBefore);
  const interruptedWrite=await runner.run('codex',{jobId:job.id,stage:'implementation',principalRef:'fixture',policyVersion:'fixture',workspace:tree.path,contextFile:'fixture.txt',prompt:'fixture-write',executionId:writeInterrupted});assert.equal(interruptedWrite.exitCode,0);
  const recoveredWrite=await reconcileOfflineAdapter(db,writeInterrupted);assert.equal(recoveredWrite.state,'COMPLETED_UNVERIFIED');assert.notEqual(recoveredWrite.artifactAfter,writeBefore);
  const pipelineJob=createJob(db,p.id,'Pipeline');setDraftSpec(db,pipelineJob.id,0,{scope:'fixture pipeline',acceptanceCriteria:['review']});setPlanningReadiness(db,pipelineJob.id,1,{risk:'R2',maxMinutes:20,maxOperations:5});advanceJobTransition(db,pipelineJob.id,1,'READY');const pipelineTree=createEmptyWorktree(db,home,pipelineJob.id);checkoutLinkedWorktree(db,home,pipelineJob.id,checkoutImage);setRoute(home,'planning','codex');setRoute(home,'implementation','opencode');setRoute(home,'review','opencode');
  const pipeline=await runOfflinePipeline(db,home,pipelineJob.id,2,{imageId:fixtureImage,contextFile:'fixture.txt',allowWrite:true,fixOnReviewFailure:true,prompts:{planning:'fixture',implementation:'fixture-write',review:'fixture-review',fix:'fixture-write'}});assert.equal(pipeline.status,'REVIEW_RECORDED_UNVERIFIED');assert.equal(pipeline.acceptanceGranted,false);assert.equal(pipeline.review.rounds.length,2);assert.equal(pipeline.results.length,5);assert.equal(readFileSync(join(pipelineTree.path,'generated.txt'),'utf8'),'synthetic implementation\n');
  if(platformImage){const realJob=createJob(db,p.id,'Real CLI offline');setDraftSpec(db,realJob.id,0,{scope:'offline',acceptanceCriteria:['no network']});setPlanningReadiness(db,realJob.id,1,{risk:'R2',maxMinutes:20,maxOperations:5});advanceJobTransition(db,realJob.id,1,'READY');createEmptyWorktree(db,home,realJob.id);checkoutLinkedWorktree(db,home,realJob.id,checkoutImage);const actual=await runOfflineAdapter(db,home,realJob.id,2,'planning',platformImage,'fixture.txt','fixture');try{assert.ok(['UNKNOWN','FAILED_NO_WORKTREE_CHANGE'].includes(actual.state));assert.equal(actual.network,'NONE');}finally{try{const name=`codebears-run-${actual.id}`,label=execFileSync('docker',['inspect','--format','{{index .Config.Labels "io.codebears.run"}}',name],{encoding:'utf8',timeout:5000}).trim();if(label===actual.id)execFileSync('docker',['rm','--force',name],{timeout:5000,stdio:'ignore'});}catch{/* fixture cleanup */}}}
 }finally{db.close();}
});
test('networkless checkout and both fixture adapter processes', {skip:!checkoutImage || !fixtureImage}, async()=>{
 const root=mkdtempSync(join(tmpdir(),'codebears-docker-')), repo=join(root,'repo'), home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);
 writeFileSync(join(repo,'fixture.txt'),'synthetic data\n');
 execFileSync('git',['-C',repo,'add','fixture.txt']);
 execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const db=openStore(home);
 try {
  const p=registerProject(db,repo,'Fixture');const j=createJob(db,p.id,'Fixture task');
  createEmptyWorktree(db,home,j.id);
  const checkout=isolatedCheckout(db,home,j.id,checkoutImage);
  assert.equal(checkout.network,'none');assert.equal(checkout.agentIsolationVerified,false);
  assert.equal(runFixtureAdapter(db,home,j.id,'codex',fixtureImage).status,'COMPLETED_FIXTURE');
  assert.equal(runFixtureAdapter(db,home,j.id,'opencode',fixtureImage).reviewVerified,false);
  const runner=new NetworklessDockerRunner(fixtureImage,join(home,'worktrees'));
  const request={jobId:j.id,stage:'review',principalRef:'fixture',policyVersion:'fixture',workspace:checkout.path,contextFile:'fixture.txt',prompt:'fixture'};
  for(const runtime of ['codex','opencode']) {
   const result=await new CliRuntimeAdapter(runtime,runner,{authorize:async()=>true}).execute(request);
   assert.equal(result.status,'PROCESS_COMPLETED_UNVERIFIED');assert.equal(result.reviewVerified,false);
  }
  if(platformImage) {
   const offlineRunner=new NetworklessDockerRunner(platformImage,join(home,'worktrees'),8000);
   for(const runtime of ['codex','opencode']) {
    const result=await new CliRuntimeAdapter(runtime,offlineRunner,{authorize:async()=>true}).execute(request);
    assert.equal(result.status,'UNKNOWN');
   }
  }
  assert.throws(()=>isolatedCheckout(db,home,j.id,checkoutImage));
  const linkedJob=createJob(db,p.id,'Linked checkout fixture');
  const linked=createEmptyWorktree(db,home,linkedJob.id);
  const checked=checkoutLinkedWorktree(db,home,linkedJob.id,checkoutImage);
  assert.equal(checked.state,'CHECKED_OUT_LINKED');assert.equal(checked.agentIsolationVerified,false);
  assert.equal(existsSync(join(linked.path,'fixture.txt')),true);
  assert.equal(execFileSync('git',['-C',linked.path,'status','--porcelain'],{encoding:'utf8'}).trim(),'');
  const blob=execFileSync('git',['-C',repo,'hash-object','-w','--stdin'],{input:'../outside',encoding:'utf8'}).trim();
  execFileSync('git',['-C',repo,'update-index','--add','--cacheinfo',`120000,${blob},unsafe-link`]);
  execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','symlink fixture']);
  const risky=createJob(db,p.id,'Symlink rejection fixture');createEmptyWorktree(db,home,risky.id);
  assert.throws(()=>checkoutLinkedWorktree(db,home,risky.id,checkoutImage),/Symlink/);
  const occupied=createJob(db,p.id,'Occupied worktree fixture');const occupiedTree=createEmptyWorktree(db,home,occupied.id);
  writeFileSync(join(occupiedTree.path,'keep.txt'),'do not overwrite');
  assert.throws(()=>checkoutLinkedWorktree(db,home,occupied.id,checkoutImage),/boş değil/);
 } finally { db.close(); }
});
test('real platform CLI version probes remain networkless and do not run tasks', {skip:!platformImage}, ()=>{
 for(const runtime of ['codex','opencode']) {
  const result=probePlatform(runtime,platformImage);
  assert.equal(result.network,'none');assert.equal(result.operation,'VERSION_ONLY');assert.equal(result.taskExecution,'NOT_RUN');
 }
});
test('real Codex and OpenCode CLIs expose the configured command options offline', {skip:!platformImage}, ()=>{
 const run=(runtime,...args)=>execFileSync('docker',['run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--entrypoint',runtime,platformImage,...args],{encoding:'utf8',timeout:30000,windowsHide:true});
 const codex=run('codex','exec','--help'),opencode=run('opencode','run','--help');
 for(const option of ['--json','--sandbox']) assert.ok(codex.includes(option),`codex missing ${option}`);
 for(const option of ['--format','--file','--standalone']) assert.ok(opencode.includes(option),`opencode missing ${option}`);
});
test('real OpenCode CLI discovers the packaged skill without model calls', {skip:!platformImage}, ()=>{
 const skill=fileURLToPath(new URL('../skills/codebears',import.meta.url));
 if(skill.includes(','))throw new Error('Docker mount does not support comma in skill path');
 const script=readFileSync(new URL('./opencode-skill-probe.cjs',import.meta.url),'utf8');
 const runId=randomUUID(),name=`codebears-skill-probe-${runId}`;
 const args=['run','--rm','--interactive','--name',name,'--label',`io.codebears.run=${runId}`,'--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','128','--memory','512m','--user','65532:65532','--tmpfs','/tmp:rw,nosuid,size=128m','--mount',`type=bind,src=${skill},dst=/bundle,readonly`,'--entrypoint','node',platformImage,'-'];
 try {
  const result=JSON.parse(execFileSync('docker',args,{input:script,encoding:'utf8',timeout:20000,windowsHide:true}));
  assert.equal(result.httpStatus,200);assert.equal(result.codebearsSkill,'DISCOVERED');assert.equal(result.modelCalls,'NONE');assert.equal(result.network,'none');
 } finally {
  try {const label=execFileSync('docker',['inspect','--format','{{index .Config.Labels "io.codebears.run"}}',name],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore'],windowsHide:true}).trim();if(label===runId)execFileSync('docker',['rm','--force',name],{timeout:5000,stdio:'ignore',windowsHide:true});}catch{/* already removed */}
 }
});
