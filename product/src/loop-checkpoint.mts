import type {DatabaseSync} from 'node:sqlite';
import {hashText,RUNTIME_INSTRUCTION_VERSION} from './prompt-contract.mjs';
import {containsCredentialPattern,CONTEXT_VERSION} from './stage-context.mjs';
import {snapshotWorktree} from './workspace-artifact.mjs';

function canonical(value:unknown):unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value==='object') return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b)).map(([key,item])=>[key,canonical(item)]));
  return value;
}

export function loopConfigurationHash(settings:Record<string,unknown>):string {
  const {resume:_,pauseAfterPlanning:__,pauseAfterVerification:___,...execution}=settings;
  return hashText(JSON.stringify(canonical({execution,contextVersion:CONTEXT_VERSION,runtimeInstructionVersion:RUNTIME_INSTRUCTION_VERSION})));
}

export function savePlanningCheckpoint(db:DatabaseSync,jobId:string,revision:number,runId:string,artifact:string,summary:string,configHash:string,startedAt:string) {
  if (!summary.trim() || Buffer.byteLength(summary)>16384 || containsCredentialPattern(summary)) throw new Error('Güvenli plan checkpoint içeriği gerekli');
  const run=db.prepare("SELECT artifact_after,stage,state FROM live_codex_runs WHERE id=? AND job_id=? AND job_revision=?").get(runId,jobId,revision);
  if (run?.artifact_after!==artifact||run.stage!=='planning'||run.state!=='COMPLETED_UNVERIFIED') throw new Error('Güncel planning terminal kanıtı gerekli');
  db.prepare('INSERT INTO live_planning_checkpoints VALUES(?,?,?,?,?,?,?,?,?)').run(jobId,revision,runId,artifact,summary,hashText(summary),configHash,startedAt,new Date().toISOString());
}

export function loadPlanningCheckpoint(db:DatabaseSync,jobId:string,revision:number,configHash:string) {
  const checkpoint=db.prepare('SELECT * FROM live_planning_checkpoints WHERE job_id=? AND job_revision=?').get(jobId,revision);
  const runs=db.prepare('SELECT id,state,stage,artifact_after FROM live_codex_runs WHERE job_id=? AND job_revision=? ORDER BY rowid').all(jobId,revision);
  const worktree=db.prepare('SELECT path,commit_hash,state FROM worktrees WHERE job_id=?').get(jobId);
  if (!checkpoint||checkpoint.config_hash!==configHash||typeof checkpoint.summary!=='string'||hashText(checkpoint.summary)!==checkpoint.summary_hash||containsCredentialPattern(checkpoint.summary)||runs.length!==1||runs[0].id!==checkpoint.run_id||runs[0].stage!=='planning'||runs[0].state!=='COMPLETED_UNVERIFIED'||runs[0].artifact_after!==checkpoint.artifact_hash||typeof worktree?.path!=='string'||typeof worktree.commit_hash!=='string'||worktree.state!=='CHECKED_OUT_LINKED'||snapshotWorktree(worktree.path,worktree.commit_hash,false,true).digest!==checkpoint.artifact_hash) throw new Error('Güvenli planning checkpoint veya aynı yürütme ayarı yok');
  return {runId:String(checkpoint.run_id),artifact:String(checkpoint.artifact_hash),summary:checkpoint.summary,startedAt:String(checkpoint.started_at)};
}

export function claimPlanningResume(db:DatabaseSync,jobId:string,revision:number):void {
  if(db.prepare('INSERT OR IGNORE INTO live_loop_resume_claims VALUES(?,?,?)').run(jobId,revision,new Date().toISOString()).changes!==1)throw new Error('Checkpoint devam işlemi zaten talep edildi');
}

export function saveVerificationCheckpoint(db:DatabaseSync,jobId:string,revision:number,producerRunId:string,artifact:string,configHash:string) {
  const runs=db.prepare('SELECT id,stage,state,artifact_after FROM live_codex_runs WHERE job_id=? AND job_revision=? ORDER BY rowid').all(jobId,revision);
  const last=runs.at(-1);
  const evidence=db.prepare('SELECT v.manifest_hash FROM live_verification_evidence v JOIN live_test_results t ON t.producer_run_id=v.producer_run_id AND t.artifact_hash=v.artifact_hash WHERE v.producer_run_id=? AND v.artifact_hash=? AND v.all_passed=1 AND t.exit_code=0').get(producerRunId,artifact);
  if(!evidence||last?.id!==producerRunId||last.stage!=='implementation'||last.artifact_after!==artifact||runs.length<2||runs.length>3||runs[0].stage!=='planning'||runs.slice(1).some(r=>r.stage!=='implementation')||runs.some(r=>r.state!=='COMPLETED_UNVERIFIED'))throw new Error('İlk review öncesi güncel başarılı doğrulama gerekli');
  db.prepare('INSERT INTO live_verification_checkpoints VALUES(?,?,?,?,?,?,?,?)').run(jobId,revision,producerRunId,artifact,String(evidence.manifest_hash),runs.length,configHash,new Date().toISOString());
}

export function loadResumableCheckpoint(db:DatabaseSync,jobId:string,revision:number,configHash:string) {
  const verified=db.prepare('SELECT * FROM live_verification_checkpoints WHERE job_id=? AND job_revision=?').get(jobId,revision);
  if(!verified)return {kind:'PLANNING' as const,...loadPlanningCheckpoint(db,jobId,revision,configHash)};
  const plan=db.prepare('SELECT * FROM live_planning_checkpoints WHERE job_id=? AND job_revision=?').get(jobId,revision);
  const runs=db.prepare('SELECT id,runtime,stage,state,artifact_after FROM live_codex_runs WHERE job_id=? AND job_revision=? ORDER BY rowid').all(jobId,revision);
  const latest=runs.at(-1);
  const worktree=db.prepare('SELECT path,commit_hash,state FROM worktrees WHERE job_id=?').get(jobId);
  const evidence=db.prepare('SELECT t.output,t.exit_code,t.artifact_hash,v.manifest_hash,v.gates_json,v.all_passed FROM live_test_results t JOIN live_verification_evidence v ON v.producer_run_id=t.producer_run_id AND v.artifact_hash=t.artifact_hash WHERE t.producer_run_id=? AND t.job_id=? AND t.job_revision=?').get(verified.producer_run_id,jobId,revision);
  if(!plan||plan.config_hash!==configHash||verified.config_hash!==configHash||typeof plan.summary!=='string'||hashText(plan.summary)!==plan.summary_hash||containsCredentialPattern(plan.summary)||runs.length!==verified.run_count||runs.length<2||runs.length>3||runs[0].id!==plan.run_id||runs[0].stage!=='planning'||runs[0].artifact_after!==plan.artifact_hash||runs.slice(1).some(r=>r.stage!=='implementation')||runs.some(r=>r.state!=='COMPLETED_UNVERIFIED')||latest?.id!==verified.producer_run_id||latest.artifact_after!==verified.artifact_hash||evidence?.artifact_hash!==verified.artifact_hash||evidence.manifest_hash!==verified.manifest_hash||evidence.exit_code!==0||evidence.all_passed!==1||typeof worktree?.path!=='string'||typeof worktree.commit_hash!=='string'||worktree.state!=='CHECKED_OUT_LINKED'||snapshotWorktree(worktree.path,worktree.commit_hash,false,true).digest!==verified.artifact_hash)throw new Error('Güvenli verification checkpoint veya aynı yürütme ayarı yok');
  const gates=JSON.parse(String(evidence.gates_json));
  if(!Array.isArray(gates)||!gates.length||gates.some(g=>g.exitCode!==0||g.artifact!==verified.artifact_hash))throw new Error('Verification checkpoint kapı kanıtı geçersiz');
  const artifact=String(verified.artifact_hash),producerRunId=String(verified.producer_run_id);
  return {kind:'VERIFICATION' as const,runId:String(plan.run_id),artifact:String(plan.artifact_hash),summary:plan.summary,startedAt:String(plan.started_at),implementation:{id:producerRunId,state:'COMPLETED_UNVERIFIED' as const,runtime:String(latest.runtime),stage:'implementation' as const,artifact,resumed:true},tests:{exitCode:0,artifact,output:String(evidence.output),gates,manifestHash:String(evidence.manifest_hash),allGatesPassed:true,producerRunId},testFixed:runs.length===3};
}

export function claimResumableCheckpoint(db:DatabaseSync,jobId:string,revision:number,kind:'PLANNING'|'VERIFICATION'):void {
  if(kind==='PLANNING'){claimPlanningResume(db,jobId,revision);return;}
  if(db.prepare('INSERT OR IGNORE INTO live_verification_resume_claims VALUES(?,?,?)').run(jobId,revision,new Date().toISOString()).changes!==1)throw new Error('Verification checkpoint devam işlemi zaten talep edildi');
}

export interface LoopPolicy {maxRunSeconds?:number;maxReportedTokens?:number;reviewReserveTokens?:number;enableProgressGuard?:boolean;allowTestFix?:boolean;pauseAfterPlanning?:boolean;pauseAfterVerification?:boolean;resume?:boolean}

export function validateLoopPolicy(input:LoopPolicy,operations:number):void {
  if(input.maxRunSeconds!==undefined&&(!Number.isSafeInteger(input.maxRunSeconds)||input.maxRunSeconds<10||input.maxRunSeconds>3600))throw new Error('Geçerli toplam süre bütçesi gerekli');
  if(input.maxReportedTokens!==undefined&&(!Number.isSafeInteger(input.maxReportedTokens)||input.maxReportedTokens<1))throw new Error('Geçerli raporlanan token bütçesi gerekli');
  if(input.reviewReserveTokens!==undefined&&(!Number.isSafeInteger(input.reviewReserveTokens)||input.reviewReserveTokens<1||input.maxReportedTokens===undefined||input.reviewReserveTokens>=input.maxReportedTokens))throw new Error('Review rezervi toplam token bütçesinden küçük olmalı');
  if(!Number.isSafeInteger(operations)||operations<3||operations>(input.allowTestFix===true?6:5)||input.allowTestFix===true&&operations<4)throw new Error('Geçerli model işlem bütçesi gerekli');
}

export function enforceReportedTokenBudget(db:DatabaseSync,jobId:string,revision:number,policy:LoopPolicy,allowExactLimit=false,reserve=0):void {
  if(policy.maxReportedTokens!==undefined){
    const rows=db.prepare("SELECT r.id,u.input_tokens,u.output_tokens FROM live_codex_runs r LEFT JOIN usage_observations u ON u.id='live:'||r.id WHERE r.job_id=? AND r.job_revision=? ").all(jobId,revision);
    if(rows.some(row=>typeof row.input_tokens!=='number'||typeof row.output_tokens!=='number'))throw new Error('Token bütçesinde bilinmeyen kullanım var');
    const used=rows.reduce((total,row)=>total+Number(row.input_tokens)+Number(row.output_tokens),0);
    if(used+reserve>policy.maxReportedTokens||(!allowExactLimit&&used+reserve===policy.maxReportedTokens))throw new Error('Raporlanan token bütçesi doldu');
  }
}

export function remainingStageSeconds(db:DatabaseSync,jobId:string,revision:number,policy:LoopPolicy,startedAt:string,defaultTimeout:number):number {
  enforceReportedTokenBudget(db,jobId,revision,policy);
  if(policy.maxRunSeconds===undefined)return defaultTimeout;
  const remaining=Math.floor((Date.parse(startedAt)+policy.maxRunSeconds*1000-Date.now())/1000);
  if(!Number.isSafeInteger(remaining)||remaining<10)throw new Error('Toplam süre bütçesi doldu');
  return Math.min(defaultTimeout,remaining);
}
