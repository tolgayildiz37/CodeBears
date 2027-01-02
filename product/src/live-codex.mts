import {createHash,randomUUID} from 'node:crypto';
import {isAbsolute,join,relative,resolve,sep} from 'node:path';
import {realpathSync,statSync} from 'node:fs';
import type {DatabaseSync} from 'node:sqlite';
import {snapshotWorktree} from './workspace-artifact.mjs';
import {extractRuntimeDiagnostics,extractRuntimeUsage,parseRuntimeOutput,summarizeRuntimeTools} from './runtime-adapters.mjs';
import {saveUsageObservation} from './usage-observations.mjs';
import {captureUsageTelemetry} from './telemetry.mjs';
import {evaluateIndependentReview,UnconfiguredIdentityAuthority} from './review-guard.mjs';
import {auditWindowsExecutable} from './executable-audit.mjs';
import {assertCurrentStory} from './feature-plan.mjs';
import {getDraftPlan} from './store.mjs';
import {addLesson,suggestLessons} from './vault.mjs';
import {readConfig} from './config.mjs';
import {executeVerificationGates,validateVerificationGates,assertGateImages,assertRequirementCoverage,type VerificationGate} from './verification-gates.mjs';
import {defaultLiveRunner,liveAdapter,type LiveRuntime,type LiveRunner} from './live-adapters.mjs';
import {promptContract,renderPrompt,runtimeInstruction,parseReviewResponse,type PromptRole,type ReviewFinding} from './prompt-contract.mjs';
import {assembleStageContext,containsCredentialPattern} from './stage-context.mjs';
import {loopConfigurationHash,savePlanningCheckpoint,saveVerificationCheckpoint,loadResumableCheckpoint,claimResumableCheckpoint,validateLoopPolicy,remainingStageSeconds,enforceReportedTokenBudget,type LoopPolicy} from './loop-checkpoint.mjs';
import {retrieveRepoContext,type RepoContextOptions} from './repo-context.mjs';
import {runIsolatedAgent,preflightIsolatedRuntime,reconcileIsolatedAgent,assertIsolatedWorkspace,isolatedDiffReference,type IsolatedRuntimeProfile} from './isolated-live-runtime.mjs';
import {assertWorktreeWriteScope} from './story-waves.mjs';
import {loadMcpReferences} from './mcp-references.mjs';
import {runtimeTuningOptions,type RuntimeTuning} from './runtime-tuning.mjs';
import {requireReviewAttestation} from './review-attestation.mjs';

type Stage='planning'|'implementation'|'review';
export interface LiveInput extends LoopPolicy {stage:Stage;prompt:string;executable:string;allowNetwork:boolean;allowPaid:boolean;allowWrite:boolean;maxOperations:number;timeoutSeconds:number;expectedExecutableSha256?:string;expectedSignerThumbprint?:string;contextByteBudget?:number;codexModel?:string;stageModels?:Partial<Record<Stage,string>>;runtimeTuning?:Partial<Record<Stage,RuntimeTuning>>;contextMode?:'FOCUSED'|'FULL';modelContextTokens?:number;reservedContextTokens?:number;repoContext?:RepoContextOptions;isolatedRuntime?:IsolatedRuntimeProfile;allowedWritePaths?:string[];mcpReferenceIds?:string[]}
type Runner=LiveRunner;
const sha=(x:string)=>createHash('sha256').update(x).digest('hex');

/** Explicit live host execution. It does not grant acceptance or verify an independent principal. */
export async function runLiveCodex(db:DatabaseSync,home:string,jobId:string,revision:number,input:LiveInput,runner:Runner=defaultLiveRunner) {
 return runLiveStage(db,home,jobId,revision,input,'codex',runner);
}

export async function runLiveStage(db:DatabaseSync,home:string,jobId:string,revision:number,input:LiveInput,runtime:LiveRuntime,runner:Runner=defaultLiveRunner,model?:string,priorStage?:unknown) {
 const adapter=liveAdapter(runtime);
 model=model??input.stageModels?.[input.stage]??(runtime==='codex'?input.codexModel:undefined);
 if(model!==undefined&&(typeof model!=='string'||! /^[a-zA-Z0-9._/#-]{1,128}$/.test(model)))throw new Error('Geçerli model kimliği gerekli');
 const tuning=input.runtimeTuning?.[input.stage];
 const tuningOptions=runtimeTuningOptions(runtime,tuning);
 if(runtime==='codex'&&process.platform!=='win32'&&!runnerIsTest(runner)&&!input?.isolatedRuntime)throw new Error('Bu Codex canlı adaptörü Windows MXC için uygulanmıştır');
 if(runtime==='opencode'&&(typeof model!=='string'||! /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._#-]+$/.test(model)))throw new Error('OpenCode için açık provider/model gerekli');
 if(!input||!['planning','implementation','review'].includes(input.stage)||input.allowNetwork!==true||input.allowPaid!==true||typeof input.allowWrite!=='boolean'||(input.stage==='implementation'&&input.allowWrite!==true)||!Number.isSafeInteger(input.timeoutSeconds)||input.timeoutSeconds<10||input.timeoutSeconds>180||typeof input.prompt!=='string'||!input.prompt.trim()||Buffer.byteLength(input.prompt)>32768||input.prompt.includes('\0')||!input.isolatedRuntime&&(typeof input.executable!=='string'||!isAbsolute(input.executable))||!Number.isSafeInteger(revision)||revision<0)throw new Error('Açık ağ/ücret izni, sınırlı işlem ve geçerli parametreler gerekli');
 validateLoopPolicy(input,input.maxOperations);
 const executable=input.isolatedRuntime?'':realpathSync(input.executable);if(!input.isolatedRuntime&&(!statSync(executable).isFile()||(process.platform==='win32'&&!executable.toLowerCase().endsWith('.exe')&&!runnerIsTest(runner))))throw new Error('Yerel runtime executable gerekli');
 if(input.isolatedRuntime)preflightIsolatedRuntime(input.isolatedRuntime,runtime);
 const pinned=input.expectedExecutableSha256!==undefined||input.expectedSignerThumbprint!==undefined;
 if(pinned&&(!/^[a-f0-9]{64}$/i.test(input.expectedExecutableSha256??'')||!/^([a-f0-9]{40}|[a-f0-9]{64})$/i.test(input.expectedSignerThumbprint??'')))throw new Error('Birlikte geçerli exe SHA-256 ve imza parmak izi gerekli');
 if(pinned&&input.isolatedRuntime)throw new Error('Docker runtime imaj kimliği kullanır; host executable pin uygulanamaz');
 const priorAudit=pinned?auditWindowsExecutable(executable):null;
 if(priorAudit&&(priorAudit.signatureStatus!=='Valid'||priorAudit.sha256!==input.expectedExecutableSha256!.toLowerCase()||priorAudit.signerThumbprint!==input.expectedSignerThumbprint!.toLowerCase()))throw new Error('Executable imzası veya sabit kimliği uyuşmuyor');
 const row=db.prepare('SELECT j.state,j.revision,j.project_id,w.id AS wid,w.path,w.commit_hash,w.state AS wt_state,s.scope,s.acceptance_json FROM jobs j JOIN worktrees w ON w.job_id=j.id JOIN job_specs s ON s.job_id=j.id WHERE j.id=?').get(jobId);
 if(!row||!['DRAFT','READY','RUNNING'].includes(String(row.state))||row.revision!==revision||row.wt_state!=='CHECKED_OUT_LINKED'||typeof row.path!=='string'||typeof row.wid!=='string'||typeof row.commit_hash!=='string'||typeof row.scope!=='string'||typeof row.acceptance_json!=='string')throw new Error('Güncel iş, spec ve kayıtlı checkout gerekli');
 const root=realpathSync(join(resolve(home),'worktrees')),workspace=realpathSync(row.path),rel=relative(root,workspace);
 if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('Worktree sınırı dışında');
 const before=snapshotWorktree(workspace,row.commit_hash,input.stage==='planning',!input.isolatedRuntime);
 if(input.isolatedRuntime)assertIsolatedWorkspace(workspace);
 if(input.allowedWritePaths!==undefined)assertWorktreeWriteScope(workspace,input.allowedWritePaths);
 const story=assertCurrentStory(db,jobId);
 const repoReferences=input.repoContext===undefined?undefined:retrieveRepoContext(workspace,row.commit_hash,`${row.scope}\n${row.acceptance_json}`,{...input.repoContext,mode:input.repoContext.mode??(input.contextMode==='FULL'?'FULL':'EXCERPTS')},input.repoContext.semantic?db:undefined,input.repoContext.semantic?String(row.project_id):undefined);
 const stageReference=input.isolatedRuntime&&input.stage==='review'?{prior:priorStage??null,reviewDiff:isolatedDiffReference(workspace)}:priorStage;
 const mcpReferences=input.mcpReferenceIds===undefined?undefined:loadMcpReferences(db,jobId,input.stage,input.mcpReferenceIds);
 const guidance=runtimeInstruction(runtime,input.stage,!!input.isolatedRuntime);
 const overhead=Buffer.byteLength(renderPrompt(input.prompt,'',guidance.instruction));
 const context=assembleStageContext({jobId,revision,stage:input.stage,commit:row.commit_hash,artifact:before.digest,scope:row.scope,acceptanceCriteria:JSON.parse(row.acceptance_json),story,plan:getDraftPlan(db,jobId),vaultReferences:suggestLessons(db,jobId),repoReferences,mcpReferences,priorStage:stageReference,byteBudget:input.contextByteBudget,modelContextTokens:input.modelContextTokens,reservedTokens:input.reservedContextTokens,promptByteOverhead:overhead,contextMode:input.contextMode});
 const prompt=renderPrompt(input.prompt,context.text,guidance.instruction);
 if(input.modelContextTokens!==undefined&&Buffer.byteLength(prompt)+(input.reservedContextTokens??0)>input.modelContextTokens)throw new Error('Render edilen prompt model context bütçesini aşıyor');
 const id=randomUUID();
 db.exec('BEGIN IMMEDIATE');try{
  const current=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);if(!current||current.revision!==revision||!['DRAFT','READY','RUNNING'].includes(String(current.state)))throw new Error('İş revision değişti');
  const previous=db.prepare('SELECT id,stage,state,artifact_after FROM live_codex_runs WHERE job_id=? AND job_revision=? ORDER BY rowid').all(jobId,revision);
  if(previous.some(r=>r.state!=='COMPLETED_UNVERIFIED'))throw new Error('Önceki işlem belirsiz; tekrar engellendi');
  enforceReportedTokenBudget(db,jobId,revision,input,false,input.stage==='review'?0:input.reviewReserveTokens??0);
  if(previous.length>=input.maxOperations)throw new Error('İşlem limiti doldu');
  const sequence=['planning','implementation','review','implementation','review'];
  const last=previous.at(-1);
  const repairingTests=last?.stage==='implementation'&&input.stage==='implementation'&&input.allowTestFix===true;
  if(input.allowTestFix===true){
   const reviews=previous.filter(r=>r.stage==='review');
   const lastTest=last?.stage==='implementation'?db.prepare('SELECT exit_code FROM live_test_results WHERE producer_run_id=?').get(last.id):null;
   const reviewResult=last?.stage==='review'?db.prepare('SELECT result FROM live_review_observations WHERE reviewer_run_id=?').get(last.id):null;
   const testFixes=previous.filter((r,i)=>i>0&&r.stage==='implementation'&&previous[i-1]?.stage==='implementation').length;
   const valid=!last?input.stage==='planning':last.stage==='planning'?input.stage==='implementation':last.stage==='implementation'?lastTest?.exit_code===0&&input.stage==='review'&&reviews.length<2:reviewResult?.result==='FAIL'&&input.stage==='implementation'&&reviews.length<2&&input.maxOperations-previous.length>=2;
   if(!valid&&!(repairingTests&&typeof lastTest?.exit_code==='number'&&lastTest.exit_code!==0&&testFixes===0&&input.maxOperations-previous.length>=2))throw new Error('Aşama sırası veya düzeltme bütçesi yanlış');
  }else if(sequence[previous.length]!==input.stage||previous.some((r,i)=>r.stage!==sequence[i]))throw new Error('Aşama sırası yanlış');
  if(input.allowTestFix!==true&&previous.length===3){
   const first=db.prepare('SELECT result FROM live_review_observations WHERE job_id=? AND job_revision=?').get(jobId,revision);
   if(first?.result!=='FAIL'||input.maxOperations<5)throw new Error('Düzeltme ve ikinci review için ilk FAIL ve iki işlem hakkı gerekli');
  }
  if(previous.length&&previous.at(-1)?.artifact_after!==before.digest)throw new Error('Önceki aşamadan sonra artifact değişti');
  db.prepare('INSERT INTO live_codex_runs(id,job_id,job_revision,stage,state,worktree_id,commit_hash,artifact_before,created_at,runtime,requested_model) VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,jobId,revision,input.stage,'RUNNING',row.wid,row.commit_hash,before.digest,new Date().toISOString(),runtime,model??null);
  const role:PromptRole=repairingTests?'test-fix':input.stage==='implementation'&&previous.length>1?'fix':input.stage;
  const contract=promptContract(role);
  db.prepare('INSERT INTO stage_context_evidence VALUES(?,?,?,?,?,?,?)').run(id,role,input.prompt===contract.instruction?contract.version:'CUSTOM',sha(input.prompt),sha(prompt),JSON.stringify({...context.manifest,renderedPromptBytes:Buffer.byteLength(prompt),renderedPromptTokenProxy:Buffer.byteLength(prompt),reviewReserveTokens:input.reviewReserveTokens??null,providerTokenLimitEnforced:false,runtimeTuning:tuningOptions.requested,runtimeInstruction:{version:guidance.version,runtime,stage:input.stage,hash:guidance.hash}}),new Date().toISOString());
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 let output='';
 try{
  if(input.isolatedRuntime){
   const isolated=runIsolatedAgent(db,id,runtime,input.stage,workspace,prompt,input.isolatedRuntime,input.timeoutSeconds*1000,model,tuning);
   output=isolated.stdout;
   if(!isolated.terminalVerified||isolated.exitCode!==0||isolated.cleanupStatus!=='REMOVED')throw new Error('İzole runtime terminal veya cleanup kanıtı eksik');
  }else output=adapter.execute(executable,input.stage,workspace,prompt,input.timeoutSeconds*1000,runner,model,tuning);
  const diagnostics=extractRuntimeDiagnostics(runtime,output);
  if(!parseRuntimeOutput(runtime,output)||!diagnostics.platformSession)throw new Error('Terminal veya oturum kanıtı eksik');
  const after=snapshotWorktree(workspace,row.commit_hash,false,!input.isolatedRuntime);
  if(input.allowedWritePaths!==undefined)assertWorktreeWriteScope(workspace,input.allowedWritePaths);
  const latest=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);
  assertCurrentStory(db,jobId);
  if(!latest||latest.revision!==revision||!['DRAFT','READY','RUNNING'].includes(String(latest.state))||(input.stage!=='implementation'&&before.digest!==after.digest))throw new Error('İş veya salt okunur artifact değişti');
  if(priorAudit){const lastAudit=auditWindowsExecutable(executable);if(lastAudit.signatureStatus!=='Valid'||lastAudit.sha256!==priorAudit.sha256||lastAudit.signerThumbprint!==priorAudit.signerThumbprint)throw new Error('Executable kimliği değişti');db.prepare('INSERT INTO live_codex_executable_evidence VALUES(?,?,?,?,?,?)').run(id,priorAudit.path,priorAudit.sha256,priorAudit.signerThumbprint,priorAudit.observedAt,lastAudit.observedAt);}
  const usage=extractRuntimeUsage(runtime,output);
  // The parent observed a successful exit and a valid terminal output. Persist
  // before finalizing the run so this narrow interruption can be reconciled.
  db.prepare('INSERT INTO live_codex_receipts VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,jobId,revision,input.stage,row.wid,row.commit_hash,before.digest,after.digest,diagnostics.platformSession,sha(output),usage?JSON.stringify(usage):null,0,new Date().toISOString());
  const toolSummary=summarizeRuntimeTools(runtime,output);
  if(toolSummary)db.prepare('INSERT INTO live_tool_observations VALUES(?,?,?,?)').run(id,sha(output),JSON.stringify(toolSummary),new Date().toISOString());
  const changed=db.prepare("UPDATE live_codex_runs SET state='COMPLETED_UNVERIFIED',artifact_after=?,platform_session=?,output_hash=?,finished_at=? WHERE id=? AND state='RUNNING'").run(after.digest,diagnostics.platformSession,sha(output),new Date().toISOString(),id);
  if(changed.changes!==1)throw new Error('İşlem kaydı değişti');
  let telemetry:unknown='UNKNOWN';
  if(usage)try{const observation=`live:${id}`;saveUsageObservation(db,{id:observation,jobId,granularity:'turn_total',sessionId:diagnostics.platformSession,turnId:id,provider:'runtime_unknown',model:'UNKNOWN',stage:input.stage,source:'RUNTIME_REPORTED',usage});telemetry=(await captureUsageTelemetry(db,observation)).status;}catch{telemetry='UNAVAILABLE';}
  return {id,state:'COMPLETED_UNVERIFIED',runtime,stage:input.stage,platformSession:diagnostics.platformSession,artifact:after.digest,output,usage:usage??'UNKNOWN',toolSummary,telemetry,network:input.isolatedRuntime?'NONE_WITH_HTTPS_SOCKET_BROKER':'AUTHORIZED',independentIdentityVerified:false,acceptanceGranted:false} as const;
 }catch(e){
  const failedOutput=typeof (e as {stdout?:unknown})?.stdout==='string'?(e as {stdout:string}).stdout:output;
  const diagnostics=extractRuntimeDiagnostics(runtime,failedOutput);
  // A valid terminal observation may survive a later artifact or process failure.
  const failedUsage=extractRuntimeUsage(runtime,failedOutput);
  if(failedUsage&&diagnostics.platformSession)try{
   saveUsageObservation(db,{id:'live:'+id,jobId,granularity:'turn_total',sessionId:diagnostics.platformSession,turnId:id,provider:'runtime_unknown',model:'UNKNOWN',stage:input.stage,source:'RUNTIME_REPORTED',usage:failedUsage});
  }catch{/* Unknown usage remains visible in the report. */}
  const failedTools=summarizeRuntimeTools(runtime,failedOutput);
  if(failedTools)db.prepare('INSERT OR IGNORE INTO live_tool_observations VALUES(?,?,?,?)').run(id,sha(failedOutput),JSON.stringify(failedTools),new Date().toISOString());
  db.prepare("UPDATE live_codex_runs SET state='UNKNOWN',finished_at=?,failure_code=?,retry_after_ms=? WHERE id=? AND state='RUNNING'").run(new Date().toISOString(),diagnostics.failureCode,diagnostics.retryAfterMs,id);
  return {id,state:'UNKNOWN',runtime,stage:input.stage,failureCode:diagnostics.failureCode,retryAfterMs:diagnostics.retryAfterMs,automaticRetry:false,acceptanceGranted:false} as const;
 }
}
function runnerIsTest(runner:Runner){return runner!==defaultLiveRunner;}

/** Reconcile only the receipt-before-finalization gap for read-only stages. */
export async function reconcileLiveCodex(db:DatabaseSync,home:string,id:string,cancelIsolated=false){
 const run=db.prepare('SELECT * FROM live_codex_runs WHERE id=?').get(id);
 if(!run)throw new Error('Canlı işlem bulunamadı');
 if(run.state==='COMPLETED_UNVERIFIED')return {id,status:'ALREADY_FINALIZED',acceptanceGranted:false} as const;
 if(!['RUNNING','UNKNOWN'].includes(String(run.state)))throw new Error('Uzlaştırılabilir canlı işlem gerekli');
 const writable=run.stage==='implementation';
 const isolation=db.prepare('SELECT 1 FROM live_isolation_evidence WHERE run_id=?').get(id);
 let isolatedTerminal=false;
 if(isolation){
  const binding=db.prepare('SELECT j.state,j.revision,w.id,w.path,w.commit_hash,w.state AS worktree_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(run.job_id);
  if(!binding||binding.id!==run.worktree_id||binding.commit_hash!==run.commit_hash||binding.worktree_state!=='CHECKED_OUT_LINKED'||typeof binding.path!=='string'||typeof binding.commit_hash!=='string')return {id,status:'UNKNOWN',reason:'JOB_OR_WORKTREE_STALE',automaticRetry:false,acceptanceGranted:false} as const;
  let artifact:string;try{const root=realpathSync(join(resolve(home),'worktrees')),workspace=realpathSync(binding.path),rel=relative(root,workspace);if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('boundary');
   const observation=reconcileIsolatedAgent(db,id,workspace,String(run.stage),cancelIsolated);if(!observation?.terminalVerified)return {id,status:'UNKNOWN',reason:observation?.reason??'CONTAINER_NOT_OBSERVABLE',automaticRetry:false,acceptanceGranted:false} as const;
   isolatedTerminal=observation.cleanupStatus==='REMOVED';
   if(!isolatedTerminal)return {id,status:'UNKNOWN',reason:'ISOLATED_CLEANUP_PENDING',automaticRetry:false,acceptanceGranted:false} as const;
   artifact=snapshotWorktree(workspace,binding.commit_hash,false,true).digest;
   if(observation.exitCode!==0){
    const status=artifact===run.artifact_before?'FAILED_NO_WORKTREE_CHANGE':'FAILED_WITH_WORKTREE_CHANGE';
    db.prepare("UPDATE live_codex_runs SET state=?,artifact_after=?,finished_at=? WHERE id=? AND state IN ('RUNNING','UNKNOWN')").run(status,artifact,new Date().toISOString(),id);
    return {id,status,artifact,processTreeTerminationVerified:true,effectReconciled:true,automaticRetry:false,acceptanceGranted:false} as const;
   }
  }catch{return {id,status:'UNKNOWN',reason:'ISOLATED_EFFECT_NOT_OBSERVABLE',automaticRetry:false,acceptanceGranted:false} as const;}
 }
 if(writable&&!isolatedTerminal)return {id,status:'UNKNOWN',reason:'WRITABLE_PROCESS_TERMINATION_NOT_PROVEN',automaticRetry:false,acceptanceGranted:false} as const;
 const receipt=db.prepare('SELECT * FROM live_codex_receipts WHERE run_id=?').get(id);
 if(!receipt)return {id,status:'UNKNOWN',reason:'TERMINAL_RECEIPT_MISSING',automaticRetry:false,acceptanceGranted:false} as const;
 if(receipt.exit_code!==0||receipt.job_id!==run.job_id||receipt.job_revision!==run.job_revision||receipt.stage!==run.stage||receipt.worktree_id!==run.worktree_id||receipt.commit_hash!==run.commit_hash||receipt.artifact_before!==run.artifact_before||!writable&&receipt.artifact_after!==run.artifact_before||typeof receipt.platform_session!=='string'||!/^[a-zA-Z0-9_-]{1,128}$/.test(receipt.platform_session)||typeof receipt.output_hash!=='string'||!/^[a-f0-9]{64}$/.test(receipt.output_hash))return {id,status:'UNKNOWN',reason:'RECEIPT_MISMATCH',automaticRetry:false,acceptanceGranted:false} as const;
 const row=db.prepare('SELECT j.state,j.revision,w.id AS wid,w.path,w.commit_hash,w.state AS wt_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(run.job_id);
 if(!row||!['DRAFT','READY','RUNNING'].includes(String(row.state))||row.revision!==run.job_revision||row.wid!==run.worktree_id||row.commit_hash!==run.commit_hash||row.wt_state!=='CHECKED_OUT_LINKED'||typeof row.path!=='string'||typeof row.commit_hash!=='string')return {id,status:'UNKNOWN',reason:'JOB_OR_WORKTREE_STALE',automaticRetry:false,acceptanceGranted:false} as const;
 try{const root=realpathSync(join(resolve(home),'worktrees')),workspace=realpathSync(row.path),rel=relative(root,workspace);if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||snapshotWorktree(workspace,row.commit_hash,false,true).digest!==receipt.artifact_after)throw new Error('stale');}
 catch{return {id,status:'UNKNOWN',reason:'ARTIFACT_NOT_CURRENT',automaticRetry:false,acceptanceGranted:false} as const;}
 db.exec('BEGIN IMMEDIATE');try{
  const current=db.prepare('SELECT j.state,j.revision,w.id AS wid,w.state AS wt_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(run.job_id);
  if(!current||!['DRAFT','READY','RUNNING'].includes(String(current.state))||current.revision!==run.job_revision||current.wid!==run.worktree_id||current.wt_state!=='CHECKED_OUT_LINKED')throw new Error('İş veya worktree değişti');
  const changed=db.prepare("UPDATE live_codex_runs SET state='COMPLETED_UNVERIFIED',artifact_after=?,platform_session=?,output_hash=?,finished_at=? WHERE id=? AND state IN ('RUNNING','UNKNOWN')").run(receipt.artifact_after,receipt.platform_session,receipt.output_hash,receipt.observed_at,id);
  if(changed.changes!==1)throw new Error('Canlı işlem durumu değişti');db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 let telemetry:unknown='UNKNOWN';
 if(typeof receipt.usage_json==='string'&&typeof run.job_id==='string'&&typeof run.stage==='string')try{const observation=`live:${id}`;saveUsageObservation(db,{id:observation,jobId:run.job_id,granularity:'turn_total',sessionId:receipt.platform_session as string,turnId:id,provider:'runtime_unknown',model:'UNKNOWN',stage:run.stage as Stage,source:'RUNTIME_REPORTED',usage:JSON.parse(receipt.usage_json)});telemetry=(await captureUsageTelemetry(db,observation)).status;}catch{telemetry='UNAVAILABLE';}
 return {id,status:'COMPLETED_UNVERIFIED',reconciled:true,scope:isolatedTerminal?'ISOLATED_TERMINAL_RECEIPT':'READ_ONLY_TERMINAL_RECEIPT',outputAvailable:false,telemetry,automaticRetry:false,effectReconciled:isolatedTerminal,processTreeTerminationVerified:isolatedTerminal,independentIdentityVerified:false,acceptanceGranted:false} as const;
}

/** Distinct local invocations and reported sessions are not a trusted principal authority. */
export function compareLiveCodex(db:DatabaseSync,jobId:string,revision:number){
 assertCurrentStory(db,jobId);
 const rows=db.prepare('SELECT * FROM live_codex_runs WHERE job_id=? AND job_revision=? ORDER BY rowid').all(jobId,revision);
 const a=rows.at(-2),b=rows.at(-1);
 const row=db.prepare('SELECT j.revision,w.path,w.commit_hash,w.state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(jobId);
 if(!a||!b||a.stage!=='implementation'||b.stage!=='review'||a.state!=='COMPLETED_UNVERIFIED'||b.state!=='COMPLETED_UNVERIFIED'||!a.platform_session||!b.platform_session||rows.slice(0,-1).some(r=>r.runtime===b.runtime&&r.platform_session===b.platform_session)||a.artifact_after!==b.artifact_before||b.artifact_before!==b.artifact_after||!row||row.revision!==revision||row.state!=='CHECKED_OUT_LINKED'||typeof row.path!=='string'||typeof row.commit_hash!=='string'||snapshotWorktree(row.path,row.commit_hash,false,true).digest!==b.artifact_after)throw new Error('Farklı süreç/oturum ve güncel artifact kanıtı gerekli');
 const producerExe=db.prepare('SELECT sha256,signer_thumbprint FROM live_codex_executable_evidence WHERE run_id=?').get(a.id);
 const reviewerExe=db.prepare('SELECT sha256,signer_thumbprint FROM live_codex_executable_evidence WHERE run_id=?').get(b.id);
 const executableObservation=producerExe&&reviewerExe?(producerExe.sha256===reviewerExe.sha256&&producerExe.signer_thumbprint===reviewerExe.signer_thumbprint?'SAME_PIN_OBSERVED':'DIFFERENT_PINS_OBSERVED'):'NOT_OBSERVED';
 return {status:'DISTINCT_REPORTED_SESSIONS',producerRun:a.id,reviewerRun:b.id,producerRuntime:a.runtime,reviewerRuntime:b.runtime,artifact:b.artifact_after,executableObservation,independentIdentityVerified:false,reviewVerified:false,acceptanceGranted:false} as const;
}

/** Bind a structured review to observed output; absent authority never verifies identity. */
export async function recordLiveCodexReview(db:DatabaseSync,jobId:string,revision:number,stdout:string){
 const pair=compareLiveCodex(db,jobId,revision);
 const runtime=pair.reviewerRuntime as LiveRuntime;
 if(typeof stdout!=='string'||Buffer.byteLength(stdout)>1024*1024||!parseRuntimeOutput(runtime,stdout))throw new Error('Geçerli terminal review JSONL gerekli');
 const reviewer=db.prepare('SELECT * FROM live_codex_runs WHERE id=?').get(pair.reviewerRun),producer=db.prepare('SELECT * FROM live_codex_runs WHERE id=?').get(pair.producerRun);
 if(!reviewer||!producer||sha(stdout)!==reviewer.output_hash||typeof reviewer.platform_session!=='string'||typeof producer.platform_session!=='string'||typeof pair.artifact!=='string')throw new Error('Review süreç çıktısı eşleşmiyor');
 let result:'PASS'|'FAIL';let findings:ReviewFinding[];
 try {
  ({result,findings}=parseReviewResponse(liveAdapter(runtime).finalText(stdout)));
 }catch{throw new Error('Review son yanıtı geçerli yapılandırılmış JSON değil');}
 const recorded=db.prepare('SELECT * FROM live_review_observations WHERE reviewer_run_id=?').get(pair.reviewerRun);
 if(recorded){if(recorded.output_hash!==reviewer.output_hash||recorded.artifact_hash!==pair.artifact)throw new Error('Önceki review kaydı uyuşmuyor');}
 else db.prepare('INSERT INTO live_review_observations VALUES(?,?,?,?,?,?,?,?,?)').run(pair.reviewerRun,pair.producerRun,jobId,revision,pair.artifact,reviewer.output_hash,result,JSON.stringify(findings),new Date().toISOString());
 const round=Number(db.prepare('SELECT COUNT(*) AS count FROM live_review_observations WHERE job_id=? AND job_revision=?').get(jobId,revision)?.count);
 const project=db.prepare('SELECT project_id FROM jobs WHERE id=?').get(jobId);
 const lessonCandidates:string[]=[];
 if(typeof project?.project_id==='string'){
  for(const finding of findings.filter(f=>['HIGH','CRITICAL'].includes(f.severity))){
   const fingerprint=typeof finding.fingerprint==='string'&&finding.fingerprint.trim()?sha(finding.fingerprint):sha(finding.summary.trim().toLowerCase());
   const source=`live-review:${jobId}:${revision}:${fingerprint}`;
   const existing=db.prepare('SELECT id FROM vault_lessons WHERE project_id=? AND source=?').get(project.project_id,source);
   const id=existing?String(existing.id):addLesson(db,project.project_id,{title:`Review finding ${fingerprint.slice(0,12)}`,body:`${finding.severity} reviewer report: ${finding.summary}\nEvidence: ${typeof finding.evidence==='string'?finding.evidence.slice(0,4000):'Not supplied'}`,keywords:['review',finding.severity.toLowerCase()],source}).id;
   lessonCandidates.push(id);
  }
 }
 const confirmedFingerprints=new Set<string>();
 for(const observation of db.prepare('SELECT findings_json FROM live_review_observations WHERE job_id=? AND job_revision=?').all(jobId,revision)){
  for(const f of JSON.parse(String(observation.findings_json)) as typeof findings){
   if(f.adjudication==='confirmed'&&['HIGH','CRITICAL'].includes(f.severity)&&typeof f.evidence==='string'&&f.evidence.trim())confirmedFingerprints.add(typeof f.fingerprint==='string'&&f.fingerprint.trim()?sha(f.fingerprint):sha(f.summary.trim().toLowerCase()));
  }
 }
 const gate=await evaluateIndependentReview({producerRef:`${producer.runtime}-session:${producer.platform_session}`,producerEvidence:String(pair.producerRun),reviewerRef:`${reviewer.runtime}-session:${reviewer.platform_session}`,reviewerEvidence:String(pair.reviewerRun),artifactHash:pair.artifact,reviewedHash:pair.artifact,policyVersion:'LOCAL_CODEX_REVIEW_V1',expectedPolicyVersion:'LOCAL_CODEX_REVIEW_V1',reviewEvidenceRef:String(reviewer.output_hash),round,result},new UnconfiguredIdentityAuthority());
 // The local MVP trusts its own invocations and the runtime-reported sessions.
 // The stronger organizational identity gate is retained for historical evidence.
 const localReviewStatus=result==='PASS'?'PASSED':'FAILED';
 return {source:'LOCAL_PROCESS_REPORTED',round,result,findings,artifact:pair.artifact,outputBinding:'EXACT_OUTPUT_HASH',localReviewStatus,lessonCandidates,reviewerConfirmedHighCriticalCount:confirmedFingerprints.size,gate,independentIdentityVerified:false,reviewVerified:false,acceptanceGranted:false} as const;
}

function runLocalTests(db:DatabaseSync,jobId:string,revision:number,producerRunId:string,command:string[],timeoutSeconds:number,gates:VerificationGate[],primaryImageId?:string,primaryRequirementIds?:string[]){
 const producer=db.prepare('SELECT r.artifact_after,w.path,w.commit_hash FROM live_codex_runs r JOIN worktrees w ON w.id=r.worktree_id WHERE r.id=? AND r.job_id=? AND r.job_revision=? AND r.state=?').get(producerRunId,jobId,revision,'COMPLETED_UNVERIFIED');
 if(!producer||typeof producer.path!=='string'||typeof producer.commit_hash!=='string'||typeof producer.artifact_after!=='string')throw new Error('Güncel development işlemi gerekli');
 const result=executeVerificationGates(producer.path,producer.commit_hash,producer.artifact_after,command,gates,timeoutSeconds,primaryImageId,primaryRequirementIds);
 db.exec('BEGIN IMMEDIATE');try{
  db.prepare('INSERT INTO live_test_results VALUES(?,?,?,?,?,?,?,?)').run(jobId,revision,producerRunId,result.artifact,JSON.stringify(command),result.exitCode,result.output,new Date().toISOString());
  db.prepare('INSERT INTO live_verification_evidence VALUES(?,?,?,?,?,?)').run(producerRunId,result.artifact,result.manifestHash,JSON.stringify(result.gates),result.allGatesPassed?1:0,new Date().toISOString());
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 return {...result,producerRunId};
}

function markAwaitingHuman(db:DatabaseSync,jobId:string,revision:number,producerRunId:string,artifact:string){
 db.exec('BEGIN IMMEDIATE');try{
  assertCurrentStory(db,jobId);
  const result=db.prepare("UPDATE jobs SET state='AWAITING_HUMAN',revision=revision+1 WHERE id=? AND revision=? AND state IN ('DRAFT','READY','RUNNING')").run(jobId,revision);
  if(result.changes!==1)throw new Error('İş revision değişti');
  const evidence=db.prepare("SELECT 1 FROM live_test_results t JOIN live_review_observations r ON r.producer_run_id=t.producer_run_id AND r.artifact_hash=t.artifact_hash JOIN live_verification_evidence v ON v.producer_run_id=t.producer_run_id AND v.artifact_hash=t.artifact_hash AND v.all_passed=1 WHERE t.job_id=? AND t.job_revision=? AND t.producer_run_id=? AND t.artifact_hash=? AND t.exit_code=0 AND r.result='PASS'").get(jobId,revision,producerRunId,artifact);
  if(!evidence)throw new Error('Başarılı güncel test ve review gerekli');
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'LOCAL_TEST_AND_REVIEW_PASSED',new Date().toISOString());
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function acceptLocalCodexJob(db:DatabaseSync,jobId:string,revision:number){
 db.exec('BEGIN IMMEDIATE');try{
  assertCurrentStory(db,jobId);
  const live=db.prepare("SELECT j.state,j.revision,w.path,w.commit_hash,w.state AS worktree_state,t.artifact_hash FROM jobs j JOIN worktrees w ON w.job_id=j.id JOIN live_test_results t ON t.job_id=j.id AND t.job_revision=j.revision-1 JOIN live_review_observations r ON r.producer_run_id=t.producer_run_id AND r.artifact_hash=t.artifact_hash AND r.job_revision=t.job_revision WHERE j.id=? AND t.exit_code=0 AND r.result='PASS'").get(jobId);
  const row=live??db.prepare("SELECT j.state,j.revision,w.path,w.commit_hash,w.state AS worktree_state,m.artifact_hash FROM jobs j JOIN worktrees w ON w.job_id=j.id JOIN manual_completion_evidence m ON m.job_id=j.id AND m.job_revision=j.revision-1 JOIN manual_review_rounds r ON r.job_id=m.job_id AND r.job_revision=m.job_revision AND r.round=m.review_round AND r.artifact_hash=m.artifact_hash AND r.producer=m.producer AND r.reviewer=m.reviewer WHERE j.id=? AND m.test_exit_code=0 AND r.result='PASS'").get(jobId);
  if(!row||row.state!=='AWAITING_HUMAN'||row.revision!==revision||row.worktree_state!=='CHECKED_OUT_LINKED'||typeof row.path!=='string'||typeof row.commit_hash!=='string'||snapshotWorktree(row.path,row.commit_hash,false,true).digest!==row.artifact_hash)throw new Error('Güncel başarılı yerel test ve review gerekli');
  const attested=requireReviewAttestation(db,jobId,revision,String(row.artifact_hash));
  const updated=db.prepare("UPDATE jobs SET state='ACCEPTED',revision=revision+1 WHERE id=? AND revision=? AND state='AWAITING_HUMAN'").run(jobId,revision);
  if(updated.changes!==1)throw new Error('İş revision değişti');
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'LOCAL_OPERATOR_ACCEPTED',new Date().toISOString());
  db.exec('COMMIT');return {jobId,revision:revision+1,status:'ACCEPTED',approvalSource:'LOCAL_OPERATOR',reviewSource:attested?'LOCAL_DISTINCT_KEY_ATTESTATION':live?'LOCAL_PROCESS_REPORTED':'USER_REPORTED',artifact:row.artifact_hash} as const;
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function rejectLocalJob(db:DatabaseSync,jobId:string,revision:number){
 db.exec('BEGIN IMMEDIATE');try{
  const updated=db.prepare("UPDATE jobs SET state='REJECTED',revision=revision+1 WHERE id=? AND revision=? AND state IN ('AWAITING_HUMAN','NEEDS_ATTENTION')").run(jobId,revision);
  if(updated.changes!==1)throw new Error('Güncel kullanıcı kararı bekleyen iş gerekli');
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'LOCAL_OPERATOR_REJECTED',new Date().toISOString());
  db.exec('COMMIT');return {jobId,revision:revision+1,status:'REJECTED',approvalSource:'LOCAL_OPERATOR'} as const;
 }catch(e){db.exec('ROLLBACK');throw e;}
}

/** Run once in sequence; failed or ambiguous stages stop the pipeline without retry. */
export async function runLivePipeline(db:DatabaseSync,home:string,jobId:string,revision:number,input:Omit<LiveInput,'stage'|'prompt'|'allowWrite'>&{allowWrite:boolean;allowLocalTests?:boolean;testCommand?:string[];testImageId?:string;verificationGates?:VerificationGate[];requireVerifiedRuntimeIsolation?:boolean;requireAcceptanceCoverage?:boolean;primaryRequirementIds?:string[];prompts:{planning:string;implementation:string;review:string;fix?:string};runtimeRoutes?:Record<Stage,LiveRuntime>;openCodeExecutable?:string;openCodeModel?:string;isolatedProfiles?:Partial<Record<Stage,IsolatedRuntimeProfile>>},runner?:Runner,resumeClaimed=false){
 if(!input||input.allowWrite!==true||!input.prompts||![input.prompts.planning,input.prompts.implementation,input.prompts.review].every(x=>typeof x==='string'&&!!x.trim()&&Buffer.byteLength(x)<=8192))throw new Error('Açık yazma izni ve üç sınırlı prompt gerekli');
 if(input.testCommand!==undefined&&(input.allowLocalTests!==true||!Array.isArray(input.testCommand)||!input.testCommand.length||!isAbsolute(input.testCommand[0])||input.testCommand.some(x=>typeof x!=='string'||!x.trim()||x.includes('\0'))))throw new Error('Açık yerel test izni ve mutlak test executable yolu gerekli');
 if(input.prompts.fix!==undefined&&(typeof input.prompts.fix!=='string'||!input.prompts.fix.trim()||Buffer.byteLength(input.prompts.fix)>8192||input.maxOperations<5))throw new Error('Düzeltme için geçerli prompt ve beş işlem hakkı gerekli');
 const gates=validateVerificationGates(input.verificationGates);
 const primaryRequirementIds=assertRequirementCoverage(assertCurrentStory(db,jobId)?.story.requirementIds??[],input.primaryRequirementIds,gates,input.requireAcceptanceCoverage);
 validateLoopPolicy(input,input.maxOperations);
 if((input.allowTestFix===true||input.pauseAfterVerification===true)&&!input.testCommand)throw new Error('Test düzeltme döngüsü veya verification checkpoint için test komutu gerekli');
 if((gates.length||input.testImageId!==undefined)&&!input.testCommand)throw new Error('Doğrulama profili için açık test komutu gerekli');
 const primaryImage=input.testImageId===undefined?[]:validateVerificationGates([{id:'isolated-test',kind:'test',command:input.testCommand,environment:'DOCKER_NETWORKLESS',imageId:input.testImageId}]);
 assertGateImages([...primaryImage,...gates]);
 const routes=input.runtimeRoutes??{planning:'codex',implementation:'codex',review:'codex'};
 if(input.requireVerifiedRuntimeIsolation===true&&(!input.isolatedProfiles||!(['planning','implementation','review'] as const).every(stage=>input.isolatedProfiles?.[stage])))return {status:'STOPPED',stage:'preflight',reason:'Her aşama için açık izole runtime profili gerekli',acceptanceGranted:false} as const;
 for(const stage of ['planning','implementation','review'] as const){
  runtimeTuningOptions(routes[stage],input.runtimeTuning?.[stage]);
  if(input.isolatedProfiles?.[stage])preflightIsolatedRuntime(input.isolatedProfiles[stage]!,routes[stage]);
 }
 const configHash=loopConfigurationHash(input);
 const checkpoint=input.resume===true?loadResumableCheckpoint(db,jobId,revision,configHash):null;
 if(checkpoint&&!resumeClaimed)claimResumableCheckpoint(db,jobId,revision,checkpoint.kind);
 const startedAt=checkpoint?.startedAt??new Date().toISOString();
 const run=(stage:Stage,prompt:string,priorStage?:unknown)=>{
  const runtime=routes[stage];
  const settings=runtime==='opencode'?{...input,executable:input.openCodeExecutable??'',expectedExecutableSha256:undefined,expectedSignerThumbprint:undefined}:{...input};
  const timeoutSeconds=remainingStageSeconds(db,jobId,revision,input,startedAt,input.timeoutSeconds);
  return runLiveStage(db,home,jobId,revision,{...settings,isolatedRuntime:input.isolatedProfiles?.[stage]??input.isolatedRuntime,stage,prompt,timeoutSeconds,allowWrite:stage==='implementation'},runtime,runner,input.stageModels?.[stage]??(runtime==='opencode'?input.openCodeModel:input.codexModel),priorStage);
 };
 const plan=checkpoint?{id:checkpoint.runId,state:'COMPLETED_UNVERIFIED',artifact:checkpoint.artifact,resumed:true} as const:await run('planning',input.prompts.planning);
 if(plan.state!=='COMPLETED_UNVERIFIED')return {status:'STOPPED',stage:'planning',plan,acceptanceGranted:false} as const;
 let summary=checkpoint?.summary??'';
 if(!checkpoint&&'output' in plan)try{summary=liveAdapter(routes.planning).finalText(plan.output);}catch{/* Invalid planning output is not forwarded. */}
 if(typeof summary!=='string'||!summary.trim()||Buffer.byteLength(summary)>16384||containsCredentialPattern(summary))return {status:'STOPPED',stage:'planning',reason:'Plan özeti eksik, büyük veya hassas',acceptanceGranted:false} as const;
 if(!checkpoint)savePlanningCheckpoint(db,jobId,revision,plan.id,plan.artifact,summary,configHash,startedAt);
 if(!checkpoint&&input.pauseAfterPlanning===true)return {status:'PAUSED',stage:'planning',revision,plan,checkpoint:'PLANNING_COMPLETE',acceptanceGranted:false} as const;
 let prompt=input.prompts.implementation;
 let priorStage:unknown={kind:'PLAN',summary};
 let testFixed=checkpoint?.kind==='VERIFICATION'&&checkpoint.testFixed;
 const operationsUsed=()=>Number(db.prepare('SELECT COUNT(*) AS n FROM live_codex_runs WHERE job_id=? AND job_revision=?').get(jobId,revision)?.n);
 const reviewRecords:Array<Awaited<ReturnType<typeof recordLiveCodexReview>>> = [];
 for(const round of [1,2]){
  const verified=round===1&&checkpoint?.kind==='VERIFICATION'?checkpoint:null;
  let implementation=verified?verified.implementation:await run('implementation',prompt,priorStage);
  if(implementation.state!=='COMPLETED_UNVERIFIED')return {status:'STOPPED',stage:'implementation',implementation,acceptanceGranted:false} as const;
  let tests:ReturnType<typeof runLocalTests>|undefined=verified?.tests;
  if(input.testCommand&&!verified){
   while(true){
    if(input.enableProgressGuard===true&&(round>1||testFixed)&&db.prepare('SELECT artifact_before FROM live_codex_runs WHERE id=?').get(implementation.id)?.artifact_before===implementation.artifact)return {status:'STOPPED',stage:'implementation',reason:'NO_ARTIFACT_PROGRESS',implementation,acceptanceGranted:false} as const;
    try{tests=runLocalTests(db,jobId,revision,implementation.id,input.testCommand,remainingStageSeconds(db,jobId,revision,{maxRunSeconds:input.maxRunSeconds},startedAt,input.timeoutSeconds),gates,input.testImageId,primaryRequirementIds);}
    catch{return {status:'STOPPED',stage:'tests',reason:'Test veya artifact sonucu belirsiz',acceptanceGranted:false} as const;}
    if(tests.exitCode===0)break;
    if(input.allowTestFix!==true||testFixed||input.maxOperations-operationsUsed()<2)return {status:'STOPPED',stage:'tests',tests,acceptanceGranted:false} as const;
    testFixed=true;
    const failureOutput=tests.output.slice(0,8192);
    implementation=await run('implementation',promptContract('test-fix').instruction,{kind:'TEST_FAILURE',gates:tests.gates,...(containsCredentialPattern(failureOutput)?{}:{output:failureOutput})});
    if(implementation.state!=='COMPLETED_UNVERIFIED')return {status:'STOPPED',stage:'implementation',implementation,acceptanceGranted:false} as const;
   }
  }
  if(round===1&&tests&&!verified){
   saveVerificationCheckpoint(db,jobId,revision,implementation.id,implementation.artifact,configHash);
   if(input.pauseAfterVerification===true)return {status:'PAUSED',stage:'verification',revision,plan,implementation,tests,checkpoint:'VERIFICATION_COMPLETE',acceptanceGranted:false} as const;
  }
  const review=await run('review',input.prompts.review);if(review.state!=='COMPLETED_UNVERIFIED')return {status:'STOPPED',stage:'review',review,acceptanceGranted:false} as const;
  try{
   const reviewRecord=await recordLiveCodexReview(db,jobId,revision,review.output);
   reviewRecords.push(reviewRecord);
   const warningThreshold=readConfig(home).findingWarningThreshold;
   const reviewWarning=reviewRecord.reviewerConfirmedHighCriticalCount>=warningThreshold;
   if(tests&&reviewRecord.localReviewStatus==='PASSED'){
    try{enforceReportedTokenBudget(db,jobId,revision,input,true);if(input.maxRunSeconds!==undefined&&Date.now()>Date.parse(startedAt)+input.maxRunSeconds*1000)throw new Error('Toplam süre bütçesi doldu');}
    catch(e){return {status:'STOPPED',stage:'budget',reason:e instanceof Error?e.message:'Bütçe doğrulanamadı',acceptanceGranted:false} as const;}
    markAwaitingHuman(db,jobId,revision,implementation.id,reviewRecord.artifact);
    return {status:'AWAITING_HUMAN',revision:revision+1,plan,implementation,tests,review,reviewRecord,reviewRecords,reviewWarning,warningThreshold,acceptanceGranted:false} as const;
   }
   if(round===1&&reviewRecord.localReviewStatus==='FAILED'&&input.prompts.fix&&input.maxOperations-operationsUsed()>=2){
    prompt=input.prompts.fix;
    priorStage={kind:'REVIEW_FINDINGS',findings:reviewRecord.findings};
    continue;
   }
   return {status:reviewRecord.localReviewStatus==='PASSED'?'LOCAL_REVIEW_PASSED':'LOCAL_REVIEW_FAILED',plan,implementation,tests,review,reviewRecord,reviewRecords,reviewWarning,warningThreshold,separation:compareLiveCodex(db,jobId,revision),acceptanceGranted:false} as const;
  }
  catch{return {status:'STOPPED',stage:'review',reason:'Oturum veya artifact bağı doğrulanamadı',acceptanceGranted:false} as const;}
 }
 throw new Error('Review sınırı aşıldı');
}

/** Compatibility entry point used by older Codex-only callers. */
export const runLiveCodexPipeline=runLivePipeline;
