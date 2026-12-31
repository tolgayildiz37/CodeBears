import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob,setDraftSpec,cancelDraft} from '../dist/store.mjs';
import {setPlanningReadiness,advanceJobTransition} from '../dist/workflow-check.mjs';
import {createEmptyWorktree} from '../dist/worktree.mjs';
import {setRoute} from '../dist/config.mjs';
import {runOfflineAdapter,offlineRunStatus,importOfflineUsage,compareOfflineSessions,recordOfflineReview,reconcileOfflineAdapter,authorizeOfflineWrite} from '../dist/offline-adapter.mjs';
import {summarizeUsageObservations} from '../dist/usage-observations.mjs';
import {usageTelemetryHistory} from '../dist/telemetry.mjs';
import {extractRuntimeUsage,extractRuntimeDiagnostics,parseRuntimeOutput,inspectRuntimeOutput} from '../dist/runtime-adapters.mjs';
import {importRuntimeUsage} from '../dist/import-runtime-usage.mjs';
import {buildDashboardReport,parseDashboardFilters} from '../dist/dashboard-report.mjs';
import {getLesson} from '../dist/vault.mjs';
import {runOfflinePipeline} from '../dist/offline-pipeline.mjs';
import {fileURLToPath} from 'node:url';
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-offline-run-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'context.txt'),'synthetic data');execFileSync('git',['-C',repo,'add','context.txt']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','base']);const db=openStore(home),project=registerProject(db,repo),job=createJob(db,project.id,'Offline run');setDraftSpec(db,job.id,0,{scope:'test',acceptanceCriteria:['review']});setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:30,maxOperations:5});advanceJobTransition(db,job.id,1,'READY');const wt=createEmptyWorktree(db,home,job.id);execFileSync('git',['-C',wt.path,'reset','--hard','--quiet','HEAD']);db.prepare("UPDATE worktrees SET state='CHECKED_OUT_LINKED' WHERE id=?").run(wt.id);setRoute(home,'review','opencode');return {root,db,home,job,wt};}
const image='sha256:'+'a'.repeat(64);
const codex=JSON.stringify({type:'turn.completed',usage:{input_tokens:100,cached_input_tokens:30,output_tokens:20}});
const opencode=JSON.stringify({type:'step_finish',part:{reason:'stop'}});
const runner={run:async(runtime)=>({exitCode:0,stdout:runtime==='codex'?codex:opencode})};
test('offline sessions use configured adapters, journal output and collect usage without claiming identity',async()=>{
 const {db,home,job}=setup();try {
  const one=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner);
  assert.equal(one.state,'COMPLETED_UNVERIFIED');assert.equal(one.runtime,'codex');assert.equal(one.modelExecutionVerified,false);assert.equal(one.usageImport.status,'RECORDED');assert.equal(one.output,codex);
  assert.equal(summarizeUsageObservations(db,job.id).input.value,100);assert.equal(summarizeUsageObservations(db,job.id).cacheReadRatio,.3);
  assert.equal(usageTelemetryHistory(db,'runtime:'+one.id).samples.length,1);assert.equal((await importOfflineUsage(db,one.id)).status,'DUPLICATE');
  const two=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',runner);assert.equal(two.runtime,'opencode');assert.equal(two.usage,'UNKNOWN');
  const pair=compareOfflineSessions(db,one.id,two.id);assert.notEqual(pair.producerSession,pair.reviewerSession);assert.equal(pair.modelIdentityVerified,false);assert.equal(pair.reviewVerified,false);
  assert.throws(()=>compareOfflineSessions(db,one.id,one.id));assert.equal(offlineRunStatus(db,one.id).outputHash.length,64);
  const report=buildDashboardReport(db,parseDashboardFilters(new URLSearchParams('source=RUNTIME_REPORTED')));assert.equal(report.summary.input.value,100);assert.equal(report.rows[0].source,'RUNTIME_REPORTED');
 }finally{db.close();}
});
test('unknown outcome blocks repeat; dirty worktrees and unplanned stages cannot run',async()=>{
 const {db,home,job,wt}=setup();try {
  let invoked=0;const bad={run:async()=>{invoked++;return {exitCode:null,stdout:''};}};
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',bad));
  writeFileSync(join(wt.path,'untracked.txt'),'modified');await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad),/temiz değil/);assert.equal(invoked,0);
  execFileSync('git',['-C',wt.path,'clean','-f','--quiet']);const first=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad);assert.equal(first.state,'UNKNOWN');
  assert.equal((await reconcileOfflineAdapter(db,first.id)).status,'UNKNOWN');assert.equal(offlineRunStatus(db,first.id).state,'UNKNOWN');
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',bad),/belirsiz/);assert.equal(invoked,1);
 }finally{db.close();}
});
test('review output is tied to two actual local invocations and creates an untrusted lesson',async()=>{
 const {db,home,job}=setup();try{
  const response={result:'FAIL',findings:[{fingerprint:'x',severity:'HIGH',adjudication:'confirmed',summary:'Review finding'}]};
  const reviewOutput=[JSON.stringify({type:'text',part:{text:JSON.stringify(response)}}),opencode].join('\n');
  const implementation={run:async(runtime)=>({exitCode:0,stdout:runtime==='codex'?codex:reviewOutput})};
  const plan=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',implementation),review=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',implementation);
  assert.throws(()=>recordOfflineReview(db,home,plan.id,review.id,reviewOutput+' '),/eşleşmiyor/);
  const recorded=recordOfflineReview(db,home,plan.id,review.id,reviewOutput);
  assert.equal(recorded.source,'LOCAL_PROCESS_REPORTED');assert.equal(recorded.modelIdentityVerified,false);assert.equal(recorded.reviewVerified,false);
  assert.equal(recorded.commitBinding,'SHA256_WORKTREE_SNAPSHOT_V1');assert.equal(getLesson(db,job.project_id,recorded.lessonCandidates[0]).reviewStatus,'UNREVIEWED');
  assert.throws(()=>recordOfflineReview(db,home,plan.id,review.id,reviewOutput));
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM manual_review_rounds WHERE job_id=?').get(job.id).n,1);
 }finally{db.close();}
});
test('offline implementation requires a bound write grant and review detects later changes',async()=>{
 const {db,home,job,wt}=setup();try {
  const response={result:'FAIL',findings:[{fingerprint:'x',severity:'HIGH',adjudication:'confirmed',summary:'Review finding'}]};
  const reviewOutput=[JSON.stringify({type:'text',part:{text:JSON.stringify(response)}}),opencode].join('\n');
  const runtime={run:async(_runtime,request)=>{if(request.stage==='implementation')writeFileSync(join(wt.path,'feature.txt'),'new code');return {exitCode:0,stdout:request.stage==='review'?reviewOutput:opencode};}};
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',runtime),/yetkisi/);
  assert.throws(()=>authorizeOfflineWrite(db,home,job.id,2,{allowWrite:false}));authorizeOfflineWrite(db,home,job.id,2,{allowWrite:true});
  const implementation=await runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',runtime);
  assert.equal(implementation.state,'COMPLETED_UNVERIFIED');assert.notEqual(implementation.artifactBefore,implementation.artifactAfter);
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',runtime),/yetkisi/);
  const review=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',runtime);
  assert.equal(compareOfflineSessions(db,implementation.id,review.id).artifactHash,implementation.artifactAfter);
  assert.equal(recordOfflineReview(db,home,implementation.id,review.id,reviewOutput).reviewVerified,false);
  writeFileSync(join(wt.path,'feature.txt'),'changed after review');assert.throws(()=>compareOfflineSessions(db,implementation.id,review.id),/değişti/);
 }finally{db.close();}
});
test('cancellation during a running process makes its result stale and prevents usage import',async()=>{
 const {db,home,job}=setup();let finish,start;const started=new Promise(r=>start=r),runner={run:()=>{start();return new Promise(r=>finish=r);}};
 try {const pending=runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner);await started;cancelDraft(db,job.id,2);finish({exitCode:0,stdout:codex});const result=await pending;assert.equal(result.state,'STALE');assert.equal(result.usageImport.status,'UNKNOWN');assert.equal(summarizeUsageObservations(db,job.id).observations,0);}finally{db.close();}
});
test('runtime usage extraction rejects missing, invalid or unsupported values',()=>{
 assert.equal(extractRuntimeUsage('opencode',opencode),null);assert.equal(extractRuntimeUsage('codex',JSON.stringify({type:'turn.completed'})),null);
 assert.equal(extractRuntimeUsage('codex',JSON.stringify({type:'turn.completed',usage:{input_tokens:5,cached_input_tokens:6}})),null);
 assert.equal(extractRuntimeUsage('codex','{"type":"turn.failed"}'),null);
});
test('actual provider free-limit event shape is sanitized without implying success or retry',async()=>{
 const event=[{type:'step_start',sessionID:'ses_test_real_shape',part:{type:'step-start'}},{type:'error',sessionID:'ses_test_real_shape',error:{type:'provider.free-limit',message:'sensitive text must not persist',retryAfterMs:4294000}}].map(JSON.stringify).join('\n');
 const parsed=extractRuntimeDiagnostics('opencode',event);assert.deepEqual(parsed,{platformSession:'ses_test_real_shape',failureCode:'FREE_USAGE_LIMIT',retryAfterMs:4294000});
 assert.equal(JSON.stringify(parsed).includes('sensitive'),false);
 const {db,home,job}=setup();try{
  setRoute(home,'planning','opencode');const r=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',{run:async()=>({exitCode:1,stdout:event,terminalVerified:true})});
  assert.equal(r.state,'FAILED_NO_WORKTREE_CHANGE');assert.equal(r.platformSession,'ses_test_real_shape');assert.equal(r.failureCode,'FREE_USAGE_LIMIT');assert.equal(r.retryAfterMs,4294000);assert.equal(r.output,null);assert.equal(r.usage,'UNKNOWN');
  assert.equal(JSON.stringify(offlineRunStatus(db,r.id)).includes('sensitive'),false);
  const retry=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner);assert.equal(retry.state,'COMPLETED_UNVERIFIED');
 }finally{db.close();}
});
test('failed write with changed worktree remains unknown and blocks retry',async()=>{
 const {db,home,job,wt}=setup();try{
  authorizeOfflineWrite(db,home,job.id,2,{allowWrite:true});
  const failing={run:async()=>{writeFileSync(join(wt.path,'partial.txt'),'partial output');return {exitCode:1,stdout:'',terminalVerified:true};}};
  const result=await runOfflineAdapter(db,home,job.id,2,'implementation',image,'context.txt','fixture',failing);
  assert.equal(result.state,'UNKNOWN');assert.equal(result.automaticRetry,false);
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',runner),/belirsiz/);
 }finally{db.close();}
});
test('a failed client without proof of terminal container remains unknown',async()=>{
 const {db,home,job}=setup();try{
  const result=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',{run:async()=>({exitCode:125,stdout:''})});
  assert.equal(result.state,'UNKNOWN');
  await assert.rejects(()=>runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',runner),/belirsiz/);
 }finally{db.close();}
});
test('CLI inspects user-supplied provider output without exposing provider message',()=>{
 const {root,db,home}=setup();db.close();const file=join(root,'events.jsonl'),cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 writeFileSync(file,[{type:'step_start',sessionID:'ses_test'},{type:'error',sessionID:'ses_test',error:{type:'provider.free-limit',message:'do not expose',retryAfterMs:1200}}].map(JSON.stringify).join('\n'));
 const raw=execFileSync(process.execPath,[cli,'--home',home,'adapter-inspect-output','opencode',file],{encoding:'utf8',stdio:['ignore','pipe','pipe']}),result=JSON.parse(raw);
 assert.equal(result.source,'USER_SUPPLIED');assert.equal(result.failureCode,'FREE_USAGE_LIMIT');assert.equal(result.retryAfterMs,1200);assert.equal(result.usage,'UNKNOWN');assert.equal(raw.includes('do not expose'),false);
});
test('same reported platform session cannot be treated as independent reviewer',async()=>{
 const {db,home,job}=setup();try{
  const output=JSON.stringify({type:'turn.completed'}),r={run:async()=>({exitCode:0,stdout:output})};setRoute(home,'review','codex');
  const a=await runOfflineAdapter(db,home,job.id,2,'planning',image,'context.txt','fixture',r),b=await runOfflineAdapter(db,home,job.id,2,'review',image,'context.txt','fixture',r);
  db.prepare('UPDATE offline_adapter_runs SET platform_session=? WHERE id IN (?,?)').run('same-session',a.id,b.id);
  assert.throws(()=>compareOfflineSessions(db,a.id,b.id),/aynı platform/);
 }finally{db.close();}
});
test('session diagnostics reject inconsistent IDs and bound retry delays',()=>{
 const conflicting=[{type:'step_start',sessionID:'ses_one'},{type:'error',sessionID:'ses_two',error:{type:'provider.free-limit',retryAfterMs:999999999}}].map(JSON.stringify).join('\n');
 assert.deepEqual(extractRuntimeDiagnostics('opencode',conflicting),{platformSession:null,failureCode:'SESSION_MISMATCH',retryAfterMs:null});
 assert.equal(extractRuntimeDiagnostics('codex',JSON.stringify({type:'thread.started',thread_id:'thread-1'})).platformSession,'thread-1');
 assert.equal(extractRuntimeDiagnostics('opencode','not-json').failureCode,null);
});
test('terminal events from conflicting platform sessions cannot be accepted or counted',()=>{
 const codexOutput=[{type:'thread.started',thread_id:'thread-one'},{type:'thread.started',thread_id:'thread-two'},{type:'turn.completed',usage:{input_tokens:10,output_tokens:2}}].map(JSON.stringify).join('\n');
 const opencodeOutput=[{type:'step_start',sessionID:'session-one'},{type:'step_finish',sessionID:'session-two',part:{reason:'stop',tokens:{input:10,output:2}}}].map(JSON.stringify).join('\n');
 for(const [runtime,output] of [['codex',codexOutput],['opencode',opencodeOutput]]){
  assert.equal(parseRuntimeOutput(runtime,output),false);
  assert.equal(extractRuntimeUsage(runtime,output),null);
 }
});
test('completed Codex turns report failed tools without claiming task failure',()=>{
 const output=[{type:'thread.started',thread_id:'thread-one'},{type:'item.completed',item:{type:'command_execution',exit_code:1}},{type:'item.completed',item:{type:'mcp_tool_call',status:'failed'}},{type:'item.completed',item:{type:'command_execution',exit_code:0}},{type:'turn.completed',usage:{input_tokens:10,output_tokens:2}}].map(JSON.stringify).join('\n');
 const result=inspectRuntimeOutput('codex',output);
 assert.equal(result.terminalSuccess,true);assert.equal(result.failedToolCalls,2);assert.equal(result.acceptanceGranted,false);
 assert.equal(inspectRuntimeOutput('codex','invalid').failedToolCalls,null);
 assert.equal(inspectRuntimeOutput('opencode',opencode).failedToolCalls,null);
});
test('user-provided runtime usage requires a terminal session and imports idempotently',async()=>{
 const {db,job}=setup();try{
  const output=[{type:'thread.started',thread_id:'thread-one'},{type:'turn.completed',usage:{input_tokens:10,output_tokens:2,cached_input_tokens:3}}].map(JSON.stringify).join('\n');
  const first=await importRuntimeUsage(db,job.id,'planning','codex',output);
  assert.equal(first.status,'RECORDED');assert.equal(first.source,'USER_IMPORTED');assert.equal(first.modelCallVerified,false);
  assert.equal((await importRuntimeUsage(db,job.id,'planning','codex',output)).status,'DUPLICATE');
  await assert.rejects(()=>importRuntimeUsage(db,job.id,'review','codex',output));
  await assert.rejects(()=>importRuntimeUsage(db,job.id,'planning','codex',JSON.stringify({type:'turn.completed',usage:{input_tokens:10}})));
  assert.equal(summarizeUsageObservations(db,job.id).input.value,10);
 }finally{db.close();}
});
test('OpenCode step usage handles cache, reasoning, missing fields and duplicate event IDs',()=>{
 const step=(id,reason,tokens)=>JSON.stringify({type:'step_finish',part:{id,reason,tokens}});
 const a={input:100,output:12,reasoning:3,cache:{read:30,write:5}},b={input:20,output:2,reasoning:1,cache:{read:4,write:1}};
 const usage=extractRuntimeUsage('opencode',[step('a','tool-calls',a),step('b','stop',b)].join('\n'));
 assert.deepEqual(usage,{input_tokens:160,output_tokens:18,input_tokens_details:{cached_tokens:34,cache_write_tokens:6},output_tokens_details:{reasoning_tokens:4}});
 assert.equal(extractRuntimeUsage('opencode',[step('a','tool-calls',a),step('a','stop',b)].join('\n')),null);
 assert.equal(extractRuntimeUsage('opencode',step('a','stop',{...a,total:999})),null);
 assert.equal(extractRuntimeUsage('opencode',[step(undefined,'tool-calls',a),step(undefined,'stop',b)].join('\n')),null);
 const partial=extractRuntimeUsage('opencode',step('a','stop',{input:10,output:2,cache:{read:4}}));assert.equal(partial.input_tokens,null);assert.equal(partial.output_tokens,null);assert.equal(partial.input_tokens_details.cached_tokens,4);
});
test('offline pipeline routes planning, write and review, carrying plan data and stopping on failure',async()=>{
 const {db,home,job,wt}=setup();try {
  const output=[JSON.stringify({type:'text',part:{text:JSON.stringify({result:'FAIL',findings:[{fingerprint:'pipeline',severity:'HIGH',adjudication:'confirmed',summary:'finding'}]})}}),opencode].join('\n'),calls=[];
  const pipelineRunner={run:async(runtime,request)=>{calls.push([runtime,request.stage]);if(request.stage==='implementation'){assert.match(request.prompt,/Previous planning output/);writeFileSync(join(wt.path,'pipeline.txt'),'result');}return {exitCode:0,stdout:request.stage==='planning'?codex:request.stage==='review'?output:opencode};}};
  const input={imageId:image,contextFile:'context.txt',allowWrite:true,prompts:{planning:'plan',implementation:'implement',review:'review'}};
  const r=await runOfflinePipeline(db,home,job.id,2,input,pipelineRunner);
  assert.equal(r.status,'REVIEW_RECORDED_UNVERIFIED');assert.equal(r.acceptanceGranted,false);assert.deepEqual(calls,[['codex','planning'],['opencode','implementation'],['opencode','review']]);assert.equal(r.review.lessonCandidates.length,1);
  assert.equal(getLesson(db,job.project_id,r.review.lessonCandidates[0]).reviewStatus,'UNREVIEWED');
 }finally{db.close();}
 const fresh=setup();try {
  let calls=0;const bad={run:async()=>{calls++;return {exitCode:null,stdout:''};}};
  const result=await runOfflinePipeline(fresh.db,fresh.home,fresh.job.id,2,{imageId:image,contextFile:'context.txt',allowWrite:true,prompts:{planning:'x',implementation:'x',review:'x'}},bad);
  assert.equal(result.status,'STOPPED');assert.equal(result.stage,'planning');assert.equal(calls,1);
 }finally{fresh.db.close();}
 const next=setup();try {
  const stages=[],badImpl={run:async(_runtime,request)=>{stages.push(request.stage);return request.stage==='planning'?{exitCode:0,stdout:codex}:{exitCode:null,stdout:''};}};
  const result=await runOfflinePipeline(next.db,next.home,next.job.id,2,{imageId:image,contextFile:'context.txt',allowWrite:true,prompts:{planning:'x',implementation:'x',review:'x'}},badImpl);
  assert.equal(result.status,'STOPPED');assert.equal(result.stage,'implementation');assert.deepEqual(stages,['planning','implementation']);
 }finally{next.db.close();}
});
test('optional review fix loop stops after two reviews and binds the fixed artifact',async()=>{
 const {db,home,job,wt}=setup();try{
  const calls=[];let writes=0,reviews=0;
  const runtime={run:async(_runtime,request)=>{
   calls.push(request.stage);
   if(request.stage==='implementation'){writes++;if(writes===2)assert.match(request.prompt,/first finding/);writeFileSync(join(wt.path,'feature.txt'),`version ${writes}`);}
   if(request.stage==='review'){reviews++;const findings=reviews===1?[{fingerprint:'first',severity:'HIGH',adjudication:'confirmed',summary:'first finding'}]:[];return {exitCode:0,stdout:[JSON.stringify({type:'text',part:{text:JSON.stringify({result:reviews===1?'FAIL':'PASS',findings})}}),opencode].join('\n')};}
   return {exitCode:0,stdout:request.stage==='planning'?codex:opencode};
  }};
  const result=await runOfflinePipeline(db,home,job.id,2,{imageId:image,contextFile:'context.txt',allowWrite:true,fixOnReviewFailure:true,prompts:{planning:'plan',implementation:'implement',review:'review',fix:'fix findings'}},runtime);
  assert.equal(result.status,'REVIEW_RECORDED_UNVERIFIED');assert.deepEqual(calls,['planning','implementation','review','implementation','review']);
  assert.deepEqual(result.review.rounds.map(r=>r.result),['FAIL','PASS']);assert.equal(result.acceptanceGranted,false);
  assert.equal(readFileSync(join(wt.path,'feature.txt'),'utf8'),'version 2');
 }finally{db.close();}
});
test('fix is not started without budget for the second review',async()=>{
 const {db,home,job}=setup();try{
  const row=db.prepare('SELECT limits_json FROM job_readiness WHERE job_id=?').get(job.id),limits=JSON.parse(row.limits_json);limits.maxOperations=3;db.prepare('UPDATE job_readiness SET limits_json=? WHERE job_id=?').run(JSON.stringify(limits),job.id);
  const calls=[],review=[JSON.stringify({type:'text',part:{text:JSON.stringify({result:'FAIL',findings:[]})}}),opencode].join('\n');
  const runtime={run:async(_runtime,request)=>{calls.push(request.stage);return {exitCode:0,stdout:request.stage==='review'?review:request.stage==='planning'?codex:opencode};}};
  const result=await runOfflinePipeline(db,home,job.id,2,{imageId:image,contextFile:'context.txt',allowWrite:true,fixOnReviewFailure:true,prompts:{planning:'plan',implementation:'implement',review:'review',fix:'fix'}},runtime);
  assert.equal(result.status,'BLOCKED');assert.equal(result.stage,'fix');assert.deepEqual(calls,['planning','implementation','review']);
 }finally{db.close();}
});
