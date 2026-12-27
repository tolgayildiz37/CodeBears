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

const checkoutImage=process.env.CODEBEARS_CHECKOUT_IMAGE;
const fixtureImage=process.env.CODEBEARS_FIXTURE_IMAGE;
const platformImage=process.env.CODEBEARS_PLATFORM_IMAGE;
test('networkless checkout and both fixture adapter processes', {skip:!checkoutImage || !fixtureImage}, ()=>{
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
  assert.throws(()=>isolatedCheckout(db,home,j.id,checkoutImage));
 } finally { db.close(); }
});
test('real platform CLI version probes remain networkless and do not run tasks', {skip:!platformImage}, ()=>{
 for(const runtime of ['codex','opencode']) {
  const result=probePlatform(runtime,platformImage);
  assert.equal(result.network,'none');assert.equal(result.operation,'VERSION_ONLY');assert.equal(result.taskExecution,'NOT_RUN');
 }
});
