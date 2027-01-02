import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { openStore, registerProject, createJob, setDraftSpec } from '../dist/store.mjs';
import { createEmptyWorktree } from '../dist/worktree.mjs';
import { isolatedCheckout } from '../dist/isolated-checkout.mjs';
import { runFixtureAdapter } from '../dist/fixture-adapter-runner.mjs';
import { probePlatform } from '../dist/platform-probe.mjs';
import { checkoutLinkedWorktree } from '../dist/linked-checkout.mjs';
import { existsSync } from 'node:fs';
import { CliRuntimeAdapter, NetworklessDockerRunner } from '../dist/runtime-adapters.mjs';
import { fileURLToPath } from 'node:url';
import { randomUUID, createHash } from 'node:crypto';
import { snapshotWorktree } from '../dist/workspace-artifact.mjs';
import { runIsolatedAgent } from '../dist/isolated-live-runtime.mjs';
import { reconcileLiveCodex } from '../dist/live-codex.mjs';
import { checkoutImage, fixtureImage, platformImage, isolationFixtureImage } from './docker-integration-context.mjs';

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
