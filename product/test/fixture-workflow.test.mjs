import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob,setDraftSpec,getJob} from '../dist/store.mjs';
import {TRANSITIONS} from '../dist/workflow-check.mjs';
import {startFixtureWorkflow,advanceFixtureWorkflow,observeFixtureEffect,cancelFixtureWorkflow,getFixtureWorkflow} from '../dist/fixture-workflow.mjs';

function context() {
 const root=mkdtempSync(join(tmpdir(),'cb-workflow-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home')),p=registerProject(db,repo),job=createJob(db,p.id,'fixture workflow');
 setDraftSpec(db,job.id,0,{scope:'Test',acceptanceCriteria:['Check']});
 const run=startFixtureWorkflow(db,job.id,1);
 return {db,job,run};
}
function step(db,run,to) {
 const edge=TRANSITIONS.find(e=>e.from===run.state&&e.to===to);assert.ok(edge);
 const guards=Object.fromEntries(edge.guards.filter(x=>x!=='revision_current').map(x=>[x,true]));
 return advanceFixtureWorkflow(db,run.id,run.revision,to,guards);
}
function path(db,run,states){for(const state of states)run=step(db,run,state);return run;}
test('all approved transition edges run only in a separate fixture ledger',()=>{
 const {db,job,run:initial}=context(),covered=new Set();
 try {
  const runPath=(states)=>{let run=startFixtureWorkflow(db,job.id,1);for(const state of states){const edge=TRANSITIONS.find(x=>x.from===run.state&&x.to===state);covered.add(edge.id);run=step(db,run,state);}return run;};
  let r=path(db,initial,['READY','RUNNING','REVIEW_READY','REVIEWING','AWAITING_HUMAN','ACCEPTED']);
  assert.equal(r.acceptanceGranted,false);assert.equal(getJob(db,job.id).state,'DRAFT');
  for(const e of getFixtureWorkflow(db,r.id).events)covered.add(e.event);
  runPath(['READY','RUNNING','BLOCKED','READY']);
  runPath(['READY','RUNNING','REVIEW_READY','REVIEWING','BLOCKED','READY']);
  runPath(['READY','RUNNING','REVIEW_READY','REVIEWING','AWAITING_HUMAN','REJECTED']);
  r=runPath(['READY','RUNNING','OUTCOME_UNKNOWN']);
  r=observeFixtureEffect(db,r.id,r.revision,{result:'COMPLETED',terminal:true,consistent:true,evidence:'fixture:done'});covered.add('TR-12');step(db,r,'REVIEW_READY');
  r=runPath(['READY','RUNNING','OUTCOME_UNKNOWN']);
  r=observeFixtureEffect(db,r.id,r.revision,{result:'ABSENT',terminal:true,consistent:true,evidence:'fixture:absent'});covered.add('TR-13');step(db,r,'READY');
  r=runPath(['READY','RUNNING','OUTCOME_UNKNOWN','BLOCKED']);
  assert.throws(()=>step(db,r,'READY'),/uzlaştırılmalı/);
  r=observeFixtureEffect(db,r.id,r.revision,{result:'ABSENT',terminal:true,consistent:true,evidence:'fixture:absent'});step(db,r,'READY');
  assert.deepEqual([...covered].filter(x=>x.startsWith('TR-')).sort(),TRANSITIONS.map(x=>x.id).sort());
 } finally {db.close();}
});
test('unknown outcomes cannot retry without terminal consistent absence and CAS revision',()=>{
 const {db,job,run:initial}=context();
 try {
  let run=path(db,initial,['READY','RUNNING','OUTCOME_UNKNOWN']);
  assert.throws(()=>step(db,run,'READY'),/etkisiz/);
  run=observeFixtureEffect(db,run.id,run.revision,{result:'ABSENT',terminal:false,consistent:true,evidence:'fixture:not-terminal'});
  assert.equal(run.effectState,'UNKNOWN');assert.throws(()=>step(db,run,'READY'),/etkisiz/);
  run=observeFixtureEffect(db,run.id,run.revision,{result:'ABSENT',terminal:true,consistent:false,evidence:'fixture:inconsistent'});
  assert.equal(run.effectState,'UNKNOWN');
  assert.throws(()=>observeFixtureEffect(db,run.id,run.revision,{result:'ABSENT',terminal:true,consistent:true,evidence:'real:claim'}));
  run=observeFixtureEffect(db,run.id,run.revision,{result:'ABSENT',terminal:true,consistent:true,evidence:'fixture:absent'});
  const ready=step(db,run,'READY');assert.throws(()=>step(db,run,'READY'),/revision/);
  const next=step(db,ready,'RUNNING');assert.equal(next.operation,2);assert.equal(next.automaticRetry,false);
  assert.equal(getJob(db,job.id).state,'DRAFT');
 } finally {db.close();}
});
test('fixture rejects missing guards and changed jobs; cancellation preserves unknown',()=>{
 const {db,job,run:initial}=context();
 try {
  assert.throws(()=>advanceFixtureWorkflow(db,initial.id,0,'READY',{}),/guard/);
  const unknown=path(db,initial,['READY','RUNNING','OUTCOME_UNKNOWN']);
  const cancelled=cancelFixtureWorkflow(db,unknown.id,unknown.revision);assert.equal(cancelled.effectState,'UNKNOWN');
  assert.throws(()=>cancelFixtureWorkflow(db,cancelled.id,cancelled.revision),/son durumda/);
  const stale=startFixtureWorkflow(db,job.id,1);setDraftSpec(db,job.id,1,{scope:'Changed',acceptanceCriteria:['Check']});
  assert.throws(()=>step(db,stale,'READY'),/iş değişti/);
 } finally {db.close();}
});
test('fixture workflow CLI saves transitions without changing the source job',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-workflow-cli-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(home),p=registerProject(db,repo),job=createJob(db,p.id,'CLI workflow');setDraftSpec(db,job.id,0,{scope:'Scope',acceptanceCriteria:['Pass']});db.close();
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,'--home',home,...args],{encoding:'utf8'}));
 const f=run('fixture-workflow-start',job.id,'1'),edge=TRANSITIONS.find(x=>x.id==='TR-01');
 const input=join(root,'step.json');writeFileSync(input,JSON.stringify({id:f.id,revision:0,to:'READY',guards:Object.fromEntries(edge.guards.filter(x=>x!=='revision_current').map(x=>[x,true]))}));
 assert.equal(run('fixture-workflow-step',input).state,'READY');assert.equal(run('fixture-workflow',f.id).events.length,2);assert.equal(run('job',job.id).state,'DRAFT');
});
