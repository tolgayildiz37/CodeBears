import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob,setDraftSpec,getJob,getJobHistory,cancelDraft} from '../dist/store.mjs';
import {advanceJobTransition,inspectTransition,setPlanningReadiness} from '../dist/workflow-check.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {manualPacket} from '../dist/manual-handoff.mjs';
import {defaultConfig} from '../dist/config.mjs';
import {reconcileWorktree} from '../dist/worktree-reconcile.mjs';
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-real-wf-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'test.txt'),'sample');execFileSync('git',['-C',repo,'add','test.txt']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','base']);const db=openStore(home),project=registerProject(db,repo),job=createJob(db,project.id,'Test worktree');return {root,repo,home,db,project,job};}
test('real job state transition uses CAS and unknown cannot become success',()=>{
 const {db,job}=setup();try{
  setDraftSpec(db,job.id,0,{scope:'scope',acceptanceCriteria:['check']});
  assert.throws(()=>advanceJobTransition(db,job.id,1,'READY'),/engellendi/);assert.equal(getJob(db,job.id).state,'DRAFT');
  // Seed an interrupted job: the transition below changes the actual job ledger.
  db.prepare("UPDATE jobs SET state='OUTCOME_UNKNOWN' WHERE id=?").run(job.id);
  assert.equal(inspectTransition(db,job.id,1,'BLOCKED').status,'ALLOWED');
  assert.throws(()=>advanceJobTransition(db,job.id,0,'BLOCKED'),/engellendi/);
  assert.throws(()=>advanceJobTransition(db,job.id,1,'REVIEW_READY'),/engellendi/);
  const blocked=advanceJobTransition(db,job.id,1,'BLOCKED');assert.equal(blocked.effectReconciled,false);assert.equal(getJob(db,job.id).state,'BLOCKED');assert.equal(getJob(db,job.id).revision,2);
  assert.equal(getJobHistory(db,job.id).events.at(-1).event,'TR-14');assert.throws(()=>advanceJobTransition(db,job.id,1,'READY'));
  assert.equal(cancelDraft(db,job.id,2).state,'CANCELLED');assert.throws(()=>cancelDraft(db,job.id,3));
 }finally{db.close();}
});
test('all nonterminal job cancellations preserve unresolved worktree state',()=>{
 const {db,project}=setup();try{
  for(const state of ['DRAFT','READY','RUNNING','REVIEW_READY','REVIEWING','AWAITING_HUMAN','BLOCKED','OUTCOME_UNKNOWN']){
   const j=createJob(db,project.id,state);db.prepare('UPDATE jobs SET state=? WHERE id=?').run(state,j.id);
   assert.equal(cancelDraft(db,j.id,0).state,'CANCELLED');assert.throws(()=>cancelDraft(db,j.id,0));
  }
  for(const state of ['ACCEPTED','REJECTED','CANCELLED']){const j=createJob(db,project.id,state);db.prepare('UPDATE jobs SET state=? WHERE id=?').run(state,j.id);assert.throws(()=>cancelDraft(db,j.id,0));}
 }finally{db.close();}
});
test('real Git worktree recovery needs a terminal receipt and matching registered metadata',()=>{
 const {db,home,job}=setup();try {
  const wt=createEmptyWorktree(db,home,job.id);db.prepare("UPDATE worktrees SET state='UNKNOWN' WHERE id=?").run(wt.id);
  cancelDraft(db,job.id,0);assert.equal(db.prepare('SELECT state FROM worktrees WHERE id=?').get(wt.id).state,'UNKNOWN');
  writeFileSync(join(wt.path,'unexpected'),'unsafe');assert.throws(()=>reconcileWorktree(db,home,job.id),/boş değil/);rmSync(join(wt.path,'unexpected'));
  db.prepare("UPDATE worktree_operation_receipts SET commit_hash=? WHERE worktree_id=?").run('0'.repeat(40),wt.id);assert.throws(()=>reconcileWorktree(db,home,job.id),/terminal başarı/);
  db.prepare('UPDATE worktree_operation_receipts SET commit_hash=? WHERE worktree_id=?').run(wt.commit,wt.id);
  assert.equal(reconcileWorktree(db,home,job.id).state,'PREPARED_NO_CHECKOUT');assert.equal(db.prepare('SELECT COUNT(*) AS n FROM worktree_reconciliations').get().n,1);
  assert.throws(()=>reconcileWorktree(db,home,job.id));
  db.prepare("UPDATE worktrees SET state='UNKNOWN' WHERE id=?").run(wt.id);db.prepare('DELETE FROM worktree_operation_receipts WHERE worktree_id=?').run(wt.id);
  assert.throws(()=>reconcileWorktree(db,home,job.id),/terminal başarı/);assert.equal(db.prepare('SELECT state FROM worktrees WHERE id=?').get(wt.id).state,'UNKNOWN');
 }finally{db.close();}
});
test('CLI persists a real safe transition and its cancellation',()=>{
 const {db,home,job}=setup();db.prepare("UPDATE jobs SET state='OUTCOME_UNKNOWN' WHERE id=?").run(job.id);db.close();
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,'--home',home,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 assert.equal(run('job-transition',job.id,'0','BLOCKED').to,'BLOCKED');
 assert.equal(run('cancel-job',job.id,'1').state,'CANCELLED');assert.equal(run('job',job.id).revision,2);
});

test('local planning readiness moves a real job to READY without authorizing execution',()=>{
 const {db,job}=setup();try{
  setDraftSpec(db,job.id,0,{scope:'Analyze registered project',acceptanceCriteria:['Plan created']});
  assert.throws(()=>setPlanningReadiness(db,job.id,1,{risk:'LOW',maxMinutes:10,maxOperations:5}));
  assert.throws(()=>setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:0,maxOperations:5}));
  const r=setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:30,maxOperations:5});assert.equal(r.limits.maxCost,0);assert.equal(r.executionAuthorized,false);
  assert.equal(inspectTransition(db,job.id,1,'READY').status,'ALLOWED');
  assert.throws(()=>advanceJobTransition(db,job.id,0,'READY'));
  const moved=advanceJobTransition(db,job.id,1,'READY');assert.equal(moved.planningOnly,true);assert.equal(moved.executionAuthorized,false);assert.equal(getJob(db,job.id).state,'READY');
  const packet=manualPacket(db,job.id,'planning',defaultConfig());assert.equal(packet.runtime,'codex');assert.equal(packet.planningReadiness.limits.maxCost,0);assert.equal(packet.planningReadiness.executionAuthorized,false);
  assert.throws(()=>advanceJobTransition(db,job.id,2,'RUNNING'),/engellendi/);
  setDraftSpec(db,job.id,2,{scope:'Changed scope',acceptanceCriteria:['Review change']});assert.equal(getJob(db,job.id).state,'DRAFT');assert.equal(inspectTransition(db,job.id,3,'READY').status,'BLOCKED');
 }finally{db.close();}
});
test('CLI prepares planning and hands off a READY job',()=>{
 const {root,db,home,job}=setup();setDraftSpec(db,job.id,0,{scope:'Review project',acceptanceCriteria:['Plan']});db.close();
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url)),file=join(root,'limits.json');writeFileSync(file,JSON.stringify({risk:'R2',maxMinutes:30,maxOperations:5}));
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,'--home',home,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 assert.equal(run('job-plan-ready',job.id,'1',file).planningOnly,true);
 assert.equal(run('job-transition',job.id,'1','READY').executionAuthorized,false);
 assert.equal(run('manual-packet',job.id,'planning').job.revision,2);
 assert.throws(()=>run('job-transition',job.id,'2','RUNNING'));
});
