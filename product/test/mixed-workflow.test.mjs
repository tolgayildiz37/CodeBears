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
import {buildDashboardReport,parseDashboardFilters} from '../dist/dashboard-report.mjs';
import {recordLearningCandidate} from '../dist/engineering-learning.mjs';
import {getLesson} from '../dist/vault.mjs';
import {tokenEfficiencyReport,recommendTokenRoute} from '../dist/token-efficiency.mjs';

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
   const message=calls===1?'Plan':calls===3?JSON.stringify({result:'FAIL',findings:[{severity:'MEDIUM',summary:'Fix this',fingerprint:'fixture-finding',adjudication:'confirmed',evidence:'a.txt:1'}]}):calls===5?JSON.stringify({result:'PASS',findings:[]}):'Implemented';
   return [{type:'text',sessionID:`open-${calls}`,part:{text:message}},{type:'step_finish',sessionID:`open-${calls}`,part:{id:`step-${calls}`,reason:'stop'}}].map(JSON.stringify).join('\n');
  });
  assert.equal(calls,5);assert.equal(result.status,'AWAITING_HUMAN');assert.equal(result.reviewRecords.length,2);
  const accepted=acceptLocalCodexJob(db,job.id,result.revision);assert.equal(accepted.status,'ACCEPTED');
  const finding=db.prepare("SELECT reviewer_run_id FROM live_review_observations WHERE job_id=? AND result='FAIL'").get(job.id);
  const learningInput={reviewRunId:finding.reviewer_run_id,fingerprint:'fixture-finding',rootCause:'Missing boundary case',resolution:'Corrected implementation',regressionGateId:'primary-test'};
  const candidate=recordLearningCandidate(db,job.id,accepted.revision,learningInput);
  assert.equal(candidate.status,'CANDIDATE');assert.equal(recordLearningCandidate(db,job.id,accepted.revision,learningInput).created,false);
  assert.equal(getLesson(db,job.project_id,candidate.lessonId).reviewStatus,'UNREVIEWED');
 }finally{db.close();}
});

test('mixed live pipeline dispatches each role, parses OpenCode output, binds tests and review and records runtime provenance',async()=>{
 const {db,home,job,wt}=setup();try{
  const {generateKeyPairSync,sign}=await import('node:crypto');
  const {enrollReviewPolicy,reviewAttestationPacket,recordReviewAttestation}=await import('../dist/review-attestation.mjs');
  const producer=generateKeyPairSync('ed25519'),reviewer=generateKeyPairSync('ed25519');
  const publicPrincipal=(id,key)=>({id,publicKey:key.publicKey.export({type:'spki',format:'pem'})});
  const policy={producer:publicPrincipal('producer',producer),reviewer:publicPrincipal('reviewer',reviewer)};
  assert.throws(()=>enrollReviewPolicy(db,job.id,1,{...policy,reviewer:publicPrincipal('reviewer',producer)}));
  enrollReviewPolicy(db,job.id,1,policy);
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
  const manifests=db.prepare('SELECT prompt_role,prompt_version,manifest_json FROM stage_context_evidence ORDER BY rowid').all();
  assert.deepEqual(manifests.map(row=>row.prompt_role),['planning','implementation','review']);
  assert.ok(manifests.every(row=>row.prompt_version==='1.1.0'&&JSON.parse(row.manifest_json).contextHash.length===64));
  const trace=buildDashboardReport(db,parseDashboardFilters(new URLSearchParams({job:job.id}))).executionTrace;
  assert.equal(trace.length,3);assert.ok(trace.every(row=>row.contextHash&&row.promptVersion==='1.1.0'));assert.equal(trace.find(row=>row.stage==='implementation').verificationPassed,true);
  assert.ok(trace.every(row=>row.toolSummary&&row.toolSummary.total===0));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM usage_observations').get().n,3);
  assert.throws(()=>acceptLocalCodexJob(db,job.id,result.revision));
  const packet=reviewAttestationPacket(db,job.id,result.revision);
  const signatures={producer:sign(null,Buffer.from(packet.producerPayload),producer.privateKey).toString('base64'),reviewer:sign(null,Buffer.from(packet.reviewerPayload),reviewer.privateKey).toString('base64')};
  assert.throws(()=>recordReviewAttestation(db,job.id,result.revision,{...signatures,reviewer:signatures.producer}));
  assert.equal(recordReviewAttestation(db,job.id,result.revision,signatures).acceptanceGranted,false);
  assert.equal(acceptLocalCodexJob(db,job.id,result.revision).reviewSource,'LOCAL_DISTINCT_KEY_ATTESTATION');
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

test('mandatory verification gate failure stops before review and binds each outcome to the artifact',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command,verificationGates:[{id:'unicode-business-rule',kind:'test',environment:'HOST_TRUSTED',command:[process.execPath,'-e','if(require("node:fs").readFileSync("a.txt","utf8")!=="É")process.exit(2)'],requirementIds:['BR-1']}]};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,()=>{
   calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'done');
   return [{type:'thread.started',thread_id:`gate-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Plan'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
  });
  assert.equal(calls,2);assert.equal(result.status,'STOPPED');assert.equal(result.stage,'tests');
  const evidence=db.prepare('SELECT * FROM live_verification_evidence').get();
  assert.equal(evidence.all_passed,0);
  const gates=JSON.parse(evidence.gates_json);
  assert.deepEqual(gates.map(g=>g.exitCode),[0,2]);assert.ok(gates.every(g=>g.artifact===evidence.artifact_hash));
  assert.throws(()=>acceptLocalCodexJob(db,job.id,result.revision));
 }finally{db.close();}
});

test('planning checkpoint pauses and resumes exactly once without rerunning planning',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command};
  let calls=0;
  const runner=()=>{calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'done');return [{type:'thread.started',thread_id:`resume-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:calls===3?'{"result":"PASS","findings":[]}':'Plan'}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:1}}].map(JSON.stringify).join('\n');};
  const paused=await runRoutedJob(db,home,job.id,1,{...settings,pauseAfterPlanning:true},runner);
  assert.equal(paused.status,'PAUSED');assert.equal(calls,1);assert.equal(getJob(db,job.id).state,'RUNNING');
  await assert.rejects(()=>runRoutedJob(db,home,job.id,paused.revision,{...settings,resume:true,timeoutSeconds:60},runner));
  writeFileSync(join(wt.path,'a.txt'),'stale');
  await assert.rejects(()=>runRoutedJob(db,home,job.id,paused.revision,{...settings,resume:true},runner));
  writeFileSync(join(wt.path,'a.txt'),'base');
  assert.equal(calls,1);assert.equal(getJob(db,job.id).state,'RUNNING');
  const resumed=await runRoutedJob(db,home,job.id,paused.revision,{...settings,resume:true},runner);
  assert.equal(resumed.status,'AWAITING_HUMAN');assert.equal(calls,3);assert.equal(resumed.plan.resumed,true);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_loop_resume_claims').get().n,1);
 }finally{db.close();}
});

test('verification checkpoint resumes directly at review with the existing successful test evidence',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command};
  let calls=0;
  const runner=()=>{calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'done');return [{type:'thread.started',thread_id:`verification-resume-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:calls===3?'{"result":"PASS","findings":[]}':'Plan'}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:1}}].map(JSON.stringify).join('\n');};
  const planned=await runRoutedJob(db,home,job.id,1,{...settings,pauseAfterPlanning:true},runner);
  assert.equal(planned.status,'PAUSED');assert.equal(calls,1);
  const verified=await runRoutedJob(db,home,job.id,planned.revision,{...settings,resume:true,pauseAfterVerification:true},runner);
  assert.equal(verified.checkpoint,'VERIFICATION_COMPLETE');assert.equal(calls,2);
  writeFileSync(join(wt.path,'a.txt'),'stale');
  await assert.rejects(()=>runRoutedJob(db,home,job.id,verified.revision,{...settings,resume:true},runner));
  writeFileSync(join(wt.path,'a.txt'),'done');
  const resumed=await runRoutedJob(db,home,job.id,verified.revision,{...settings,resume:true},runner);
  assert.equal(resumed.status,'AWAITING_HUMAN');assert.equal(calls,3);assert.equal(resumed.implementation.resumed,true);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_test_results').get().n,1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_verification_resume_claims').get().n,1);
 }finally{db.close();}
});

test('one authorized test repair uses a separate operation without consuming review rounds',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:4,timeoutSeconds:30,testCommand:command,allowTestFix:true,enableProgressGuard:true};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,(_exe,_args,_cwd,prompt)=>{
   calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'wrong');if(calls===3){assert.match(prompt,/TEST_FAILURE/);writeFileSync(join(wt.path,'a.txt'),'done');}
   return [{type:'thread.started',thread_id:`test-fix-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:calls===4?'{"result":"PASS","findings":[]}':'Plan'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');
  });
  assert.equal(calls,4);assert.equal(result.status,'AWAITING_HUMAN');assert.equal(result.reviewRecords.length,1);
  assert.deepEqual(db.prepare('SELECT prompt_role FROM stage_context_evidence ORDER BY rowid').all().map(r=>r.prompt_role),['planning','implementation','test-fix','review']);
  assert.deepEqual(db.prepare('SELECT exit_code FROM live_test_results ORDER BY rowid').all().map(r=>r.exit_code),[1,0]);
 }finally{db.close();}
});

test('reported token budget stops another model invocation when usage is exhausted',async()=>{
 const {db,home,job}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command,maxReportedTokens:10};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,()=>{calls++;return [{type:'thread.started',thread_id:'budget-plan'},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Plan'}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:1}}].map(JSON.stringify).join('\n');});
  assert.equal(calls,1);assert.equal(result.status,'STOPPED');assert.match(result.reason,/Token|token/);assert.equal(getJob(db,job.id).state,'NEEDS_ATTENTION');
 }finally{db.close();}
});

test('progress guard stops a repair with an unchanged artifact before another test or review',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:4,timeoutSeconds:30,testCommand:command,allowTestFix:true,enableProgressGuard:true};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,()=>{calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'wrong');return [{type:'thread.started',thread_id:`stagnant-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Plan'}},{type:'turn.completed'}].map(JSON.stringify).join('\n');});
  assert.equal(calls,3);assert.equal(result.status,'STOPPED');assert.equal(result.reason,'NO_ARTIFACT_PROGRESS');assert.equal(db.prepare('SELECT COUNT(*) AS n FROM live_test_results').get().n,1);
 }finally{db.close();}
});

test('a final successful review that exceeds reported token budget cannot enter human acceptance',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command,maxReportedTokens:25};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,()=>{calls++;if(calls===2)writeFileSync(join(wt.path,'a.txt'),'done');return [{type:'thread.started',thread_id:`budget-final-${calls}`},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:calls===3?'{"result":"PASS","findings":[]}':'Plan'}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:1}}].map(JSON.stringify).join('\n');});
  assert.equal(calls,3);assert.equal(result.status,'STOPPED');assert.equal(result.stage,'budget');assert.equal(getJob(db,job.id).state,'NEEDS_ATTENTION');
 }finally{db.close();}
});

test('review reserve blocks the next paid-stage fixture before invocation and usage report exposes coverage',async()=>{
 const {db,home,job}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command,maxReportedTokens:20,reviewReserveTokens:10,codexModel:'fixture-model',runtimeTuning:{planning:{effort:'low',toolOutputTokens:512}}};
  let calls=0;
  const result=await runRoutedJob(db,home,job.id,1,settings,(_exe,args)=>{calls++;assert.ok(args.includes('model="fixture-model"'));assert.ok(args.includes('tool_output_token_limit=512'));return [{type:'thread.started',thread_id:'reserve-plan'},{type:'item.completed',item:{type:'agent_message',phase:'final_answer',text:'Plan'}},{type:'turn.completed',usage:{input_tokens:9,output_tokens:1,cached_input_tokens:3}}].map(JSON.stringify).join('\n');});
  assert.equal(calls,1);assert.equal(result.status,'STOPPED');
  const report=tokenEfficiencyReport(db,job.id);
  assert.equal(report.missingRuns,0);assert.equal(report.totalReportedTokens,10);assert.equal(report.acceptedJobTokens,null);
  assert.equal(report.stages[0].context.reviewReserveTokens,10);assert.equal(report.stages[0].requested_model,'fixture-model');
  const recommendation=recommendTokenRoute(db,{stage:'planning',risk:'low',candidates:[{runtime:'codex',model:'fixture-model'}]});
  assert.equal(recommendation.recommendation,null);assert.equal(recommendation.automaticRouteChange,false);
 }finally{db.close();}
});

test('unknown stage usage remains unknown while terminal usage surviving an artifact failure is retained',async()=>{
 const {db,home,job,wt}=setup();try{
  for(const stage of ['planning','implementation','review'])setRoute(home,stage,'codex');
  const settings={executable:process.execPath,allowNetwork:true,allowPaid:true,allowWrite:true,allowLocalTests:true,maxOperations:3,timeoutSeconds:30,testCommand:command};
  const result=await runRoutedJob(db,home,job.id,1,settings,()=>{writeFileSync(join(wt.path,'a.txt'),'unexpected write');return [{type:'thread.started',thread_id:'bad-plan'},{type:'turn.completed',usage:{input_tokens:8,output_tokens:1}}].map(JSON.stringify).join('\n');});
  assert.equal(result.status,'STOPPED');
  const report=tokenEfficiencyReport(db,job.id);
  assert.equal(report.stages[0].state,'UNKNOWN');assert.equal(report.totalReportedTokens,9);
  db.prepare('DELETE FROM usage_observation_history').run();db.prepare('DELETE FROM usage_observations').run();
  assert.equal(tokenEfficiencyReport(db,job.id).missingRuns,1);assert.equal(tokenEfficiencyReport(db,job.id).totalReportedTokens,null);
 }finally{db.close();}
});
