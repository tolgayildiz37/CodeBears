import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { openStore,registerProject,createJob } from '../dist/store.mjs';
import { createEmptyWorktree } from '../dist/worktree.mjs';
import { isolatedCheckout } from '../dist/isolated-checkout.mjs';
import { runFixtureAdapter } from '../dist/fixture-adapter-runner.mjs';
import { probePlatform } from '../dist/platform-probe.mjs';
import { checkoutLinkedWorktree } from '../dist/linked-checkout.mjs';
import { existsSync } from 'node:fs';
import { CliRuntimeAdapter, NetworklessDockerRunner } from '../dist/runtime-adapters.mjs';

const checkoutImage=process.env.CODEBEARS_CHECKOUT_IMAGE;
const fixtureImage=process.env.CODEBEARS_FIXTURE_IMAGE;
const platformImage=process.env.CODEBEARS_PLATFORM_IMAGE;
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
