import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob,setDraftSpec} from '../dist/store.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {runLiveCodex,compareLiveCodex,runLiveCodexPipeline,reconcileLiveCodex,recordLiveCodexReview,acceptLocalCodexJob} from '../dist/live-codex.mjs';
import {auditWindowsExecutable} from '../dist/executable-audit.mjs';

function setup(){const root=mkdtempSync(join(tmpdir(),'cb-live-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'a.txt'),'original');execFileSync('git',['-C',repo,'add','a.txt']);execFileSync('git',['-C',repo,'-c','user.name=Test','-c','user.email=test@example.invalid','commit','--quiet','-m','base']);const db=openStore(home),project=registerProject(db,repo),job=createJob(db,project.id,'test');setDraftSpec(db,job.id,0,{scope:'synthetic',acceptanceCriteria:['tests']});const wt=createEmptyWorktree(db,home,job.id);execFileSync('git',['-C',wt.path,'reset','--hard','--quiet','HEAD']);db.prepare("UPDATE worktrees SET state='CHECKED_OUT_LINKED' WHERE id=?").run(wt.id);return {db,home,job,wt};}
const base={prompt:'synthetic',executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,maxOperations:3,timeoutSeconds:30};
const output=id=>[{type:'thread.started',thread_id:id},{type:'turn.completed',usage:{input_tokens:10,output_tokens:2}}].map(JSON.stringify).join('\n');
test('live runs require permission, bound artifacts, ordered distinct sessions and never grant acceptance',async()=>{
 const {db,home,job,wt}=setup();try{
  await assert.rejects(()=>runLiveCodex(db,home,job.id,1,{...base,stage:'planning',allowPaid:false},()=>output('plan')));
  const plan=await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},(_exe,args)=>{assert.ok(args.includes('approval_policy="never"'));assert.ok(args.includes('windows.sandbox=mxc'));return output('plan');});
  assert.equal(plan.state,'COMPLETED_UNVERIFIED');
  await assert.rejects(()=>runLiveCodex(db,home,job.id,1,{...base,stage:'implementation',allowWrite:false},()=>output('producer')));
  const impl=await runLiveCodex(db,home,job.id,1,{...base,stage:'implementation'},()=>{writeFileSync(join(wt.path,'a.txt'),'changed');return output('producer');});
  assert.equal(impl.state,'COMPLETED_UNVERIFIED');
  const review=await runLiveCodex(db,home,job.id,1,{...base,stage:'review'},()=>output('reviewer'));
  assert.equal(review.state,'COMPLETED_UNVERIFIED');const pair=compareLiveCodex(db,job.id,1);
  assert.equal(pair.status,'DISTINCT_REPORTED_SESSIONS');assert.equal(pair.independentIdentityVerified,false);assert.equal(pair.acceptanceGranted,false);
  writeFileSync(join(wt.path,'a.txt'),'tampered');assert.throws(()=>compareLiveCodex(db,job.id,1));
 }finally{db.close();}
});
test('uncertain process outcome blocks another invocation',async()=>{
 const {db,home,job}=setup();try{
  const run=await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>{throw new Error('timeout');});assert.equal(run.state,'UNKNOWN');
  await assert.rejects(()=>runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('new')));
 }finally{db.close();}
});
test('live pipeline carries a bounded plan and stops without accepting on ambiguous review',async()=>{
 const {db,home,job,wt}=setup();try{
  let calls=0;const runner=(_exe,_args,_workspace,prompt)=>{calls++;if(calls===1)return [{type:'thread.started',thread_id:'plan'},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Inspect and test'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');if(calls===2){assert.match(prompt,/Inspect and test/);writeFileSync(join(wt.path,'a.txt'),'changed');return output('producer');}throw new Error('unknown review');};
  const result=await runLiveCodexPipeline(db,home,job.id,1,{...base,prompts:{planning:'plan',implementation:'implement',review:'review'}},runner);
  assert.equal(result.status,'STOPPED');assert.equal(result.stage,'review');assert.equal(result.acceptanceGranted,false);assert.equal(calls,3);
 }finally{db.close();}
});
test('same reported producer and reviewer session cannot pass separation',async()=>{
 const {db,home,job}=setup();try{
  await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('plan'));
  await runLiveCodex(db,home,job.id,1,{...base,stage:'implementation'},()=>output('same'));
  await runLiveCodex(db,home,job.id,1,{...base,stage:'review'},()=>output('same'));
  assert.throws(()=>compareLiveCodex(db,job.id,1));
 }finally{db.close();}
});

test('live pipeline records a structured local review in the normal execution path',async()=>{
 for(const result of ['PASS','FAIL']){
  const {db,home,job,wt}=setup();try{
   const response=(id,text)=>[{type:'thread.started',thread_id:id},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
   let calls=0;
   const runner=()=>{
    calls++;
    if(calls===1)return response('plan','Inspect and test');
    if(calls===2){writeFileSync(join(wt.path,'a.txt'),'changed');return output('producer');}
    return response('reviewer',JSON.stringify({result,findings:[]}));
   };
   const pipeline=await runLiveCodexPipeline(db,home,job.id,1,{...base,prompts:{planning:'plan',implementation:'implement',review:'review'}},runner);
   assert.equal(pipeline.status,result==='PASS'?'LOCAL_REVIEW_PASSED':'LOCAL_REVIEW_FAILED');
   assert.equal(pipeline.reviewRecord.result,result);
   assert.equal(pipeline.acceptanceGranted,false);
   assert.equal(db.prepare('SELECT result FROM live_review_observations WHERE job_id=?').get(job.id).result,result);
  }finally{db.close();}
 }
});

test('local acceptance requires a real passing test, current review and explicit operator decision',async()=>{
 for(const scenario of ['pass','failed-test','stale']){
  const {db,home,job,wt}=setup();try{
   const response=(id,text)=>[{type:'thread.started',thread_id:id},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
   let calls=0;
   const runner=()=>{
    calls++;
    if(calls===1)return response('plan','Inspect and test');
    if(calls===2){writeFileSync(join(wt.path,'a.txt'),'changed');return output('producer');}
    return response('reviewer',JSON.stringify({result:'PASS',findings:[]}));
   };
   const script=scenario==='failed-test'?'process.exit(1)':'if(require("node:fs").readFileSync("a.txt","utf8")!=="changed")process.exit(1)';
   const pipeline=await runLiveCodexPipeline(db,home,job.id,1,{...base,allowLocalTests:true,testCommand:[process.execPath,'-e',script],prompts:{planning:'plan',implementation:'implement',review:'review'}},runner);
   if(scenario==='failed-test'){
    assert.equal(pipeline.status,'STOPPED');assert.equal(pipeline.stage,'tests');assert.equal(calls,2);
    assert.throws(()=>acceptLocalCodexJob(db,job.id,1));continue;
   }
   assert.equal(pipeline.status,'AWAITING_HUMAN');assert.equal(pipeline.acceptanceGranted,false);
   assert.equal(db.prepare('SELECT state FROM jobs WHERE id=?').get(job.id).state,'AWAITING_HUMAN');
   if(scenario==='stale'){
    writeFileSync(join(wt.path,'a.txt'),'changed after review');assert.throws(()=>acceptLocalCodexJob(db,job.id,2));
   }else{
    assert.equal(acceptLocalCodexJob(db,job.id,2).status,'ACCEPTED');assert.throws(()=>acceptLocalCodexJob(db,job.id,2));
   }
  }finally{db.close();}
 }
});

test('live fix loop runs tests on both artifacts and stops after two reviews',async()=>{
 for(const finalResult of ['PASS','FAIL']){
  const {db,home,job,wt}=setup();try{
   const response=(id,text)=>[{type:'thread.started',thread_id:id},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
   let calls=0;
   const runner=(_exe,_args,_workspace,prompt)=>{
    calls++;
    if(calls===1)return response('plan','Inspect and test');
    if(calls===2){writeFileSync(join(wt.path,'a.txt'),'first');return output('producer');}
    if(calls===3)return response('reviewer',JSON.stringify({result:'FAIL',findings:[{severity:'HIGH',summary:'Fix the value'}]}));
    if(calls===4){assert.match(prompt,/Fix the value/);writeFileSync(join(wt.path,'a.txt'),'fixed');return output('fix');}
    return response('reviewer-2',JSON.stringify({result:finalResult,findings:[]}));
   };
   const pipeline=await runLiveCodexPipeline(db,home,job.id,1,{...base,maxOperations:5,allowLocalTests:true,testCommand:[process.execPath,'-e','if(!["first","fixed"].includes(require("node:fs").readFileSync("a.txt","utf8")))process.exit(1)'],prompts:{planning:'plan',implementation:'implement',review:'review',fix:'fix'}},runner);
   assert.equal(calls,5);assert.equal(pipeline.status,finalResult==='PASS'?'AWAITING_HUMAN':'LOCAL_REVIEW_FAILED');
   assert.equal(pipeline.reviewRecords.length,2);
   assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_test_results WHERE job_id=?').get(job.id).n,2);
   if(finalResult==='PASS')assert.equal(acceptLocalCodexJob(db,job.id,2).status,'ACCEPTED');
   else assert.throws(()=>acceptLocalCodexJob(db,job.id,1));
  }finally{db.close();}
 }
});
test('read-only terminal receipt reconciles a finalization interruption exactly once',async()=>{
 const {db,home,job}=setup();try{
  const run=await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('plan'));
  db.prepare("UPDATE live_codex_runs SET state='UNKNOWN',artifact_after=NULL,platform_session=NULL,output_hash=NULL WHERE id=?").run(run.id);
  const recovered=await reconcileLiveCodex(db,home,run.id);
  assert.equal(recovered.status,'COMPLETED_UNVERIFIED');assert.equal(recovered.outputAvailable,false);assert.equal(recovered.acceptanceGranted,false);
  assert.equal((await reconcileLiveCodex(db,home,run.id)).status,'ALREADY_FINALIZED');
 }finally{db.close();}
});
test('reconciliation blocks missing or altered evidence and a changed worktree',async()=>{
 const {db,home,job,wt}=setup();try{
  const run=await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('plan'));
  db.prepare("UPDATE live_codex_runs SET state='UNKNOWN' WHERE id=?").run(run.id);
  db.prepare('UPDATE live_codex_receipts SET output_hash=? WHERE run_id=?').run('bad',run.id);
  assert.equal((await reconcileLiveCodex(db,home,run.id)).reason,'RECEIPT_MISMATCH');
  db.prepare('UPDATE live_codex_receipts SET output_hash=? WHERE run_id=?').run('a'.repeat(64),run.id);
  writeFileSync(join(wt.path,'a.txt'),'different');
  assert.equal((await reconcileLiveCodex(db,home,run.id)).reason,'ARTIFACT_NOT_CURRENT');
  db.prepare('DELETE FROM live_codex_receipts WHERE run_id=?').run(run.id);
  assert.equal((await reconcileLiveCodex(db,home,run.id)).reason,'TERMINAL_RECEIPT_MISSING');
 }finally{db.close();}
});
test('write-stage outcome remains unknown even if a receipt exists',async()=>{
 const {db,home,job}=setup();try{
  await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('plan'));
  const run=await runLiveCodex(db,home,job.id,1,{...base,stage:'implementation'},()=>output('producer'));
  db.prepare("UPDATE live_codex_runs SET state='UNKNOWN' WHERE id=?").run(run.id);
  assert.equal((await reconcileLiveCodex(db,home,run.id)).reason,'WRITABLE_PROCESS_TERMINATION_NOT_PROVEN');
 }finally{db.close();}
});
test('structured review is bound to the observed output but identity remains blocked',async()=>{
 const {db,home,job,wt}=setup();try{
  await runLiveCodex(db,home,job.id,1,{...base,stage:'planning'},()=>output('plan'));
  await runLiveCodex(db,home,job.id,1,{...base,stage:'implementation'},()=>output('producer'));
  const review=[{type:'thread.started',thread_id:'reviewer'},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:JSON.stringify({result:'PASS',findings:[]})}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
  await runLiveCodex(db,home,job.id,1,{...base,stage:'review'},()=>review);
  await assert.rejects(()=>recordLiveCodexReview(db,job.id,1,review.replace('PASS','FAIL')));
  const result=await recordLiveCodexReview(db,job.id,1,review);
  assert.equal(result.result,'PASS');assert.equal(result.gate.status,'BLOCKED');assert.ok(result.gate.reasons.includes('IDENTITY_NOT_VERIFIED'));assert.equal(result.acceptanceGranted,false);
  assert.equal((await recordLiveCodexReview(db,job.id,1,review)).result,'PASS');
  writeFileSync(join(wt.path,'a.txt'),'changed');await assert.rejects(()=>recordLiveCodexReview(db,job.id,1,review));
 }finally{db.close();}
});
test('incomplete or mismatching executable pins fail before a runner starts',{skip:process.platform!=='win32'},async()=>{
 const {db,home,job}=setup();try{
  const exe=join(home,'unsigned.exe');writeFileSync(exe,'not a real executable');let started=false;
  const runner=()=>{started=true;return output('plan');};
  await assert.rejects(()=>runLiveCodex(db,home,job.id,1,{...base,stage:'planning',executable:exe,expectedExecutableSha256:'a'.repeat(64)},runner));
  await assert.rejects(()=>runLiveCodex(db,home,job.id,1,{...base,stage:'planning',executable:exe,expectedExecutableSha256:'a'.repeat(64),expectedSignerThumbprint:'b'.repeat(40)},runner));
  assert.equal(started,false);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_codex_runs').get().n,0);
 }finally{db.close();}
});
test('signed executable pin is observed around a run without asserting agent identity',{skip:process.platform!=='win32'},async(t)=>{
 const audit=auditWindowsExecutable(process.execPath);if(audit.signatureStatus!=='Valid'||!audit.signerThumbprint){t.skip('Node executable is not signed');return;}
 const {db,home,job}=setup();try{
  const run=await runLiveCodex(db,home,job.id,1,{...base,stage:'planning',expectedExecutableSha256:audit.sha256,expectedSignerThumbprint:audit.signerThumbprint},()=>output('plan'));
  assert.equal(run.state,'COMPLETED_UNVERIFIED');assert.equal(run.independentIdentityVerified,false);
  const evidence=db.prepare('SELECT * FROM live_codex_executable_evidence WHERE run_id=?').get(run.id);
  assert.equal(evidence.sha256,audit.sha256);assert.equal(evidence.signer_thumbprint,audit.signerThumbprint);
 }finally{db.close();}
});
