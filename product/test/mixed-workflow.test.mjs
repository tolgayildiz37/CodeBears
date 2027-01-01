import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob,setDraftSpec,getJob} from '../dist/store.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {checkoutLocalWorktree} from '../dist/linked-checkout.mjs';
import {readConfig,setRoute} from '../dist/config.mjs';
import {manualPacket,recordManualStage} from '../dist/manual-handoff.mjs';
import {recordManualReview,manualReviewReport} from '../dist/manual-review.mjs';
import {completeManualJob} from '../dist/manual-completion.mjs';
import {acceptLocalCodexJob} from '../dist/live-codex.mjs';
import {runRoutedJob} from '../dist/routed-job.mjs';

function setup(){
 const root=mkdtempSync(join(tmpdir(),'cb-mixed-')),repo=join(root,'repo'),home=join(root,'home');
 execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'a.txt'),'base');execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Test','-c','user.email=test@example.invalid','commit','--quiet','-m','base']);
 const db=openStore(home),project=registerProject(db,repo),job=createJob(db,project.id,'Mixed job');setDraftSpec(db,job.id,0,{scope:'Change a.txt',acceptanceCriteria:['a.txt equals done']});createEmptyWorktree(db,home,job.id);const wt=checkoutLocalWorktree(db,home,job.id);
 return {db,home,job,wt};
}
const command=[process.execPath,'-e','if(require("node:fs").readFileSync("a.txt","utf8")!=="done")process.exit(1)'];

test('manual cross-host handoff requires current artifact, reported separate sessions and real local test before human acceptance',()=>{
 const {db,home,job,wt}=setup();try{
  recordManualStage(db,job.id,1,'planning','codex','Plan the change');
  assert.equal(manualPacket(db,job.id,'implementation',readConfig(home)).runtime,'opencode');
  writeFileSync(join(wt.path,'a.txt'),'done');recordManualStage(db,job.id,1,'implementation','opencode','Changed file');
  const packet=manualPacket(db,job.id,'review',readConfig(home));assert.match(packet.artifact,/^[a-f0-9]{64}$/);
  recordManualStage(db,job.id,1,'review','codex','Reviewed changes');
  recordManualReview(db,job.id,1,{round:1,artifactHash:packet.artifact,producer:'opencode:producer',reviewer:'codex:reviewer',result:'PASS',findings:[]},5);
  assert.throws(()=>completeManualJob(db,home,job.id,1,{allowLocalTests:false,testCommand:command,timeoutSeconds:30}));
  writeFileSync(join(wt.path,'a.txt'),'stale');assert.throws(()=>completeManualJob(db,home,job.id,1,{allowLocalTests:true,testCommand:command,timeoutSeconds:30}));writeFileSync(join(wt.path,'a.txt'),'done');
  const failed=completeManualJob(db,home,job.id,1,{allowLocalTests:true,testCommand:[process.execPath,'-e','process.exit(1)'],timeoutSeconds:30});assert.equal(failed.status,'TEST_FAILED');
  const passed=completeManualJob(db,home,job.id,1,{allowLocalTests:true,testCommand:command,timeoutSeconds:30});assert.equal(passed.status,'AWAITING_HUMAN');assert.equal(passed.reviewSource,'USER_REPORTED');assert.equal(passed.tests.exitCode,0);
  writeFileSync(join(wt.path,'a.txt'),'stale');assert.throws(()=>acceptLocalCodexJob(db,job.id,2));writeFileSync(join(wt.path,'a.txt'),'done');
  const accepted=acceptLocalCodexJob(db,job.id,2);assert.equal(accepted.status,'ACCEPTED');assert.equal(accepted.reviewSource,'USER_REPORTED');
  assert.equal(manualReviewReport(db,job.id,5).rounds.length,1);assert.equal(manualReviewReport(db,job.id,5).acceptanceGranted,true);
 }finally{db.close();}
});

test('all OpenCode routes use the same two-round workflow without a Codex executable',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'opencode');
  const settings={openCodeExecutable:process.execPath,openCodeModel:'opencode/example-free',allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:5,timeoutSeconds:30,testCommand:command};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,(_exe,args,_cwd,prompt)=>{
   calls++;assert.equal(args[0],'run');
   if(calls===2||calls===4)writeFileSync(join(wt.path,'a.txt'),'done');
   if(calls===4)assert.match(prompt,/Fix this/);
   const message=calls===1?'Plan':calls===3?JSON.stringify({result:'FAIL',findings:[{severity:'MEDIUM',summary:'Fix this'}]}):calls===5?JSON.stringify({result:'PASS',findings:[]}):'Implemented';
   return [{type:'text',sessionID:`open-${calls}`,part:{text:message}},{type:'step_finish',sessionID:`open-${calls}`,part:{id:`step-${calls}`,reason:'stop'}}].map(JSON.stringify).join('\n');
  });
  assert.equal(calls,5);assert.equal(result.status,'AWAITING_HUMAN');assert.equal(result.reviewRecords.length,2);
  assert.equal(acceptLocalCodexJob(db,job.id,result.revision).status,'ACCEPTED');
 }finally{db.close();}
});

test('mixed live pipeline dispatches each role, parses OpenCode output, binds tests and review and records runtime provenance',async()=>{
 const {db,home,job,wt}=setup();try{
  const settings={executable:process.execPath,openCodeExecutable:process.execPath,openCodeModel:'opencode/example-free',allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command};
  const calls=[];
  const codex=(id,text)=>[{type:'thread.started',thread_id:id},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:1}}].map(JSON.stringify).join('\n');
  const result=await runRoutedJob(db,home,job.id,1,settings,(_exe,args,_cwd,prompt,_timeout,env)=>{
   calls.push(args[0]==='run'?'opencode':'codex');
   if(calls.length===1)return codex('plan','Change a.txt');
   if(calls.length===2){assert.ok(args.includes('opencode/example-free'));assert.match(prompt,/Change a.txt/);assert.match(readFileSync(join(env.XDG_CONFIG_HOME,'opencode','opencode.json'),'utf8'),/shell/);writeFileSync(join(wt.path,'a.txt'),'done');return [{type:'text',sessionID:'oc-dev',part:{text:'Implemented'}},{type:'step_finish',sessionID:'oc-dev',part:{id:'s1',reason:'stop',tokens:{input:4,output:1,reasoning:0,cache:{read:0,write:0},total:5}}}].map(JSON.stringify).join('\n');}
   return codex('review',JSON.stringify({result:'PASS',findings:[]}));
  });
  assert.deepEqual(calls,['codex','opencode','codex']);assert.equal(result.status,'AWAITING_HUMAN');
  assert.deepEqual(db.prepare('SELECT runtime FROM live_codex_runs ORDER BY rowid').all().map(r=>r.runtime),calls);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM usage_observations').get().n,3);
  assert.equal(acceptLocalCodexJob(db,job.id,result.revision).status,'ACCEPTED');
 }finally{db.close();}
});

test('OpenCode quota failure remains visible and never routes to another model or review',async()=>{
 const {db,home,job}=setup();try{
  const settings={executable:process.execPath,openCodeExecutable:process.execPath,openCodeModel:'opencode/example-free',allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command};
  let calls=0;const result=await runRoutedJob(db,home,job.id,1,settings,()=>{
   calls++;if(calls===1)return [{type:'thread.started',thread_id:'plan'},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Plan'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
   return JSON.stringify({type:'error',sessionID:'oc',error:{type:'provider.free-limit',retryAfterMs:60000}});
  });
  assert.equal(calls,2);assert.equal(result.status,'STOPPED');assert.equal(result.implementation.failureCode,'FREE_USAGE_LIMIT');assert.equal(getJob(db,job.id).state,'NEEDS_ATTENTION');
  assert.equal(db.prepare("SELECT retry_after_ms FROM live_codex_runs WHERE runtime='opencode'").get().retry_after_ms,60000);
 }finally{db.close();}
});
