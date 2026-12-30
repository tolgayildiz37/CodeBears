import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob,setDraftSpec,setDraftPlan,getDraftPlan,getJob,getJobHistory} from '../dist/store.mjs';
import {inspectProject} from '../dist/project-map.mjs';
import {draftHandoff} from '../dist/handoff.mjs';
import {defaultConfig} from '../dist/config.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {inspectWorktree} from '../dist/worktree-status.mjs';
import {TRANSITIONS,inspectTransition} from '../dist/workflow-check.mjs';

test('project map observes branch and dirty state; worktree records committed base only',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-project-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'a.txt'),'one');
 execFileSync('git',['-C',repo,'add','a.txt']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=f@example.invalid','commit','--quiet','-m','initial']);
 const db=openStore(home);
 try {
  const p=registerProject(db,repo),clean=inspectProject(db,p.id);assert.equal(clean.dirty,false);assert.equal(clean.contentsRead,false);
  writeFileSync(join(repo,'a.txt'),'changed');const dirty=inspectProject(db,p.id);assert.equal(dirty.dirty,true);assert.notEqual(dirty.mapHash,clean.mapHash);
  const job=createJob(db,p.id,'work');const wt=createEmptyWorktree(db,home,job.id);
  assert.equal(wt.source.dirty,true);assert.equal(wt.source.uncommittedChangesIncluded,false);assert.equal(wt.commit,clean.revision);
  const observation=inspectWorktree(db,home,job.id);assert.equal(observation.sourceDirty,true);assert.equal(observation.reconciled,false);assert.equal(observation.automaticRetry,false);
  db.prepare("UPDATE worktrees SET state='UNKNOWN' WHERE job_id=?").run(job.id);
  assert.equal(inspectWorktree(db,home,job.id).recordedState,'UNKNOWN');
  assert.throws(()=>createEmptyWorktree(db,home,job.id));
  execFileSync('git',['-C',repo,'checkout','--detach','--quiet']);assert.equal(inspectProject(db,p.id).branch,null);
 } finally {db.close();}
});
test('draft plan uses revision CAS, is included in handoff and invalidated by spec edits',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-job-plan-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home'));
 try {
  const p=registerProject(db,repo),j=createJob(db,p.id,'Plan test');
  assert.equal(inspectTransition(db,j.id,0,'READY').guards.find(g=>g.guard==='scope_defined').result,'FAIL');
  assert.throws(()=>setDraftPlan(db,j.id,0,{steps:['step']}),/kapsam/);
  setDraftSpec(db,j.id,0,{scope:'Scope',acceptanceCriteria:['Pass']});
  const checked=inspectTransition(db,j.id,1,'READY');assert.equal(checked.status,'BLOCKED');assert.equal(checked.stateChanged,false);assert.ok(checked.guards.some(g=>g.result==='UNKNOWN'));
  assert.equal(checked.guards.find(g=>g.guard==='scope_defined').result,'PASS');assert.equal(getJob(db,j.id).state,'DRAFT');
  assert.equal(inspectTransition(db,j.id,0,'READY').guards[0].result,'FAIL');assert.throws(()=>inspectTransition(db,j.id,1,'ACCEPTED'));
  assert.throws(()=>setDraftPlan(db,j.id,0,{steps:['stale']}),/revision/);
  assert.throws(()=>setDraftPlan(db,j.id,1,{steps:[]}));
  assert.equal(setDraftPlan(db,j.id,1,{steps:[' Implement ','Test']}).revision,2);
  assert.deepEqual(getDraftPlan(db,j.id),{steps:['Implement','Test']});
  assert.deepEqual(draftHandoff(db,j.id,defaultConfig()).plan.steps,['Implement','Test']);
  setDraftSpec(db,j.id,2,{scope:'Changed',acceptanceCriteria:['Pass']});assert.equal(getDraftPlan(db,j.id),null);assert.equal(getJob(db,j.id).revision,3);
  const history=getJobHistory(db,j.id);assert.ok(history.artifacts.some(a=>a.kind==='PLAN'&&a.content.steps[0]==='Implement'));assert.ok(history.artifacts.some(a=>a.kind==='SPEC'&&a.content.scope==='Scope'));assert.deepEqual(history.events.map(e=>e.revision),[0,1,2,3]);
 } finally {db.close();}
});
const approvedMachine=new URL('../../stages/10-workflow-collaboration/TASK-STATE-MACHINE.yaml',import.meta.url);
test('transition preview tracks every approved state-machine edge and guard',{skip:!existsSync(approvedMachine)},()=>{
 const approved=JSON.parse(readFileSync(approvedMachine,'utf8'));
 assert.deepEqual(TRANSITIONS,approved.transitions.map(t=>({id:t.id,from:t.from,to:t.to,guards:t.all_guards})));
});
test('different profile databases keep registries separate',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-registry-scope-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const a=openStore(join(root,'user')),b=openStore(join(root,'workspace'));
 try {registerProject(a,repo);assert.equal(a.prepare('SELECT COUNT(*) AS n FROM projects').get().n,1);assert.equal(b.prepare('SELECT COUNT(*) AS n FROM projects').get().n,0);}finally{a.close();b.close();}
});
test('map denies a project whose registered git metadata no longer matches',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-project-identity-')),a=join(root,'a'),b=join(root,'b');
 for(const path of [a,b])execFileSync('git',['init','--quiet',path]);
 const db=openStore(join(root,'home'));
 try {const p=registerProject(db,a);db.prepare('UPDATE projects SET git_common_dir=? WHERE id=?').run(join(b,'.git'),p.id);assert.throws(()=>inspectProject(db,p.id),/kimliği değişmiş/);}finally{db.close();}
});
