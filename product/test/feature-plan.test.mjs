import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,getJob,getDraftSpec,setDraftSpec} from '../dist/store.mjs';
import {featurePacket,saveFeaturePrd,saveFeatureDesign,createFeatureStories,getStoryContext,getFeaturePlan,assertCurrentStory} from '../dist/feature-plan.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {checkoutLocalWorktree} from '../dist/linked-checkout.mjs';
import {setRoute,defaultConfig} from '../dist/config.mjs';
import {manualPacket} from '../dist/manual-handoff.mjs';
import {runRoutedJob} from '../dist/routed-job.mjs';
import {acceptLocalCodexJob,rejectLocalJob} from '../dist/live-codex.mjs';
import {buildDashboardReport,parseDashboardFilters} from '../dist/dashboard-report.mjs';
import {searchLessons} from '../dist/vault.mjs';

const prd={title:'Tag',goal:'Consistent tag',businessRules:[{id:'BR-1',text:'Lowercase tag'}],requirements:[{id:'FR-1',text:'Normalize tag'}]};
const design={summary:'Modify the existing module',implementationNotes:['Keep exported API'],testStrategy:['Check lowercase output']};
const story={id:'S-1',title:'Normalize tag',userValue:'Consistent display',scope:'Normalize lower case',requirementIds:['BR-1','FR-1'],acceptanceCriteria:['Tag returns tag']};

function setup(){
 const root=mkdtempSync(join(tmpdir(),'cb-feature-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'tag.txt'),'Tag');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Test','-c','user.email=test@example.invalid','commit','--quiet','-m','base']);
 const db=openStore(home),project=registerProject(db,repo);return {db,home,project};
}

test('feature documents are versioned, stories create existing jobs atomically and retain PRD traceability',()=>{
 const {db,project}=setup();try{
  const id=project.id;
  assert.equal(featurePacket(db,id,'tag','prd','Normalize tags').expectedRevision,0);
  assert.throws(()=>featurePacket(db,id,'tag','stories'));
  assert.equal(saveFeaturePrd(db,id,'tag',0,prd).revision,1);
  assert.throws(()=>saveFeaturePrd(db,id,'tag',0,prd));
  assert.equal(saveFeatureDesign(db,id,'tag',1,design).revision,2);
  assert.throws(()=>createFeatureStories(db,id,'tag',2,[story,{...story,id:'S-2',requirementIds:['MISSING']} ]));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM jobs').get().n,0);
  const first=createFeatureStories(db,id,'tag',2,[story]).stories[0];
  assert.equal(first.created,true);assert.equal(getJob(db,first.jobId).revision,1);
  assert.deepEqual(getDraftSpec(db,first.jobId).acceptanceCriteria,story.acceptanceCriteria);
  assert.equal(createFeatureStories(db,id,'tag',2,[story]).stories[0].jobId,first.jobId);
  assert.throws(()=>createFeatureStories(db,id,'tag',2,[{...story,scope:'different'}]));
  assert.equal(manualPacket(db,first.jobId,'planning',defaultConfig()).storyContext.prd.businessRules[0].id,'BR-1');
  assert.throws(()=>setDraftSpec(db,first.jobId,1,{scope:'changed',acceptanceCriteria:['x']}));
  saveFeaturePrd(db,id,'tag',2,{...prd,goal:'New requirement'});
  assert.equal(getFeaturePlan(db,id,'tag').design,null);
  assert.equal(getStoryContext(db,first.jobId).current,false);
  assert.equal(getStoryContext(db,first.jobId).prd.goal,'Consistent tag');
  assert.throws(()=>assertCurrentStory(db,first.jobId));
  assert.throws(()=>manualPacket(db,first.jobId,'planning',defaultConfig()));
 }finally{db.close();}
});

test('routed story uses linked feature context, real tests, separate review and real usage stage attribution',async()=>{
 const {db,home,project}=setup();try{
  saveFeaturePrd(db,project.id,'tag',0,prd);saveFeatureDesign(db,project.id,'tag',1,design);
  const id=createFeatureStories(db,project.id,'tag',2,[story]).stories[0].jobId;
  createEmptyWorktree(db,home,id);const checkout=checkoutLocalWorktree(db,home,id);
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:5,timeoutSeconds:30,testCommand:[process.execPath,'-e','if(require("node:fs").readFileSync("tag.txt","utf8")!=="tag")process.exit(1)']};
  assert.equal((await runRoutedJob(db,home,id,1,settings,()=>{throw new Error('should not execute')})).status,'BLOCKED');
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  let calls=0;const output=(id,text)=>[{type:'thread.started',thread_id:id},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text}},{type:'turn.completed',usage:{input_tokens:100,output_tokens:10,input_tokens_details:{cached_tokens:60}}}].map(JSON.stringify).join('\n');
  const findings=Array.from({length:5},(_,i)=>({severity:'HIGH',summary:`Finding ${i}`,fingerprint:`finding-${i}`,adjudication:'confirmed',evidence:`specific code line ${i}`}));
  const result=await runRoutedJob(db,home,id,1,settings,(_exe,_args,_cwd,prompt)=>{
   calls++;assert.equal(getJob(db,id).state,'RUNNING');assert.match(prompt,/BR-1/);assert.match(prompt,/Lowercase tag/);
   if(calls===1)return output('plan','Modify tag');
   if(calls===2||calls===4){writeFileSync(join(checkout.path,'tag.txt'),'tag');return output(`developer-${calls}`,'Implemented');}
   return calls===3?output('review-1',JSON.stringify({result:'FAIL',findings})):output('review-2',JSON.stringify({result:'PASS',findings:[]}));
  });
  assert.equal(result.status,'AWAITING_HUMAN');assert.equal(calls,5);assert.equal(result.reviewWarning,true);
  assert.equal(result.reviewRecords[0].lessonCandidates.length,5);assert.equal(searchLessons(db,project.id,'review').length,5);
  assert.equal(acceptLocalCodexJob(db,id,result.revision).status,'ACCEPTED');
  const report=buildDashboardReport(db,parseDashboardFilters(new URLSearchParams('stage=review')));
  assert.equal(report.rows.length,2);assert.equal(report.summary.input.value,200);assert.ok(report.rows.every(row=>row.stage==='review'&&row.durationMs>=0));
 }finally{db.close();}
});

test('normal failed job moves to NEEDS_ATTENTION and can be explicitly rejected',async()=>{
 const {db,home,project}=setup();try{
  saveFeaturePrd(db,project.id,'tag',0,prd);saveFeatureDesign(db,project.id,'tag',1,design);
  const id=createFeatureStories(db,project.id,'tag',2,[story]).stories[0].jobId;
  createEmptyWorktree(db,home,id);checkoutLocalWorktree(db,home,id);
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:[process.execPath,'-e','process.exit(1)']};
  let calls=0;const result=await runRoutedJob(db,home,id,1,settings,()=>{
   calls++;return [{type:'thread.started',thread_id:`session-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Planning or implementation'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
  });
  assert.equal(calls,2);assert.equal(result.status,'STOPPED');assert.equal(result.jobState.state,'NEEDS_ATTENTION');
  assert.throws(()=>acceptLocalCodexJob(db,id,result.jobState.revision));
  assert.equal(rejectLocalJob(db,id,result.jobState.revision).status,'REJECTED');
 }finally{db.close();}
});
