import type {DatabaseSync} from 'node:sqlite';
import {readConfig} from './config.mjs';
import {runLivePipeline,type LiveInput} from './live-codex.mjs';
import {assertCurrentStory} from './feature-plan.mjs';
import {isAbsolute} from 'node:path';
import type {LiveRuntime} from './live-adapters.mjs';
import type {Stage} from './config.mjs';
import {promptContract,hashText} from './prompt-contract.mjs';
import type {VerificationGate} from './verification-gates.mjs';
import type {IsolatedRuntimeProfile} from './isolated-live-runtime.mjs';
import {runtimeTuningOptions} from './runtime-tuning.mjs';
import {validateLoopPolicy,loadResumableCheckpoint,claimResumableCheckpoint,loopConfigurationHash} from './loop-checkpoint.mjs';

export type RoutedInput=Omit<LiveInput,'stage'|'prompt'|'executable'> & {executable?:string;allowLocalTests:boolean;testCommand:string[];testImageId?:string;verificationGates?:VerificationGate[];requireVerifiedRuntimeIsolation?:boolean;requireAcceptanceCoverage?:boolean;primaryRequirementIds?:string[];openCodeExecutable?:string;openCodeModel?:string;isolatedProfiles?:Partial<Record<Stage,IsolatedRuntimeProfile>>;expectedRoutesHash?:string};

export function stageRoutesHash(routes:Record<Stage,string>){return hashText(JSON.stringify([routes.planning,routes.implementation,routes.review]));}

/** Dispatch a fixed route snapshot into the shared live workflow. */
export async function runRoutedJob(db:DatabaseSync,home:string,jobId:string,revision:number,input:RoutedInput,runner?:Parameters<typeof runLivePipeline>[5]){
 const routes=readConfig(home).routes;
 if(input?.expectedRoutesHash!==undefined&&input.expectedRoutesHash!==stageRoutesHash(routes))throw new Error('Stage route snapshot değişti');
 const unavailable=Object.entries(routes).filter(([stage,runtime])=>runtime!=='codex'&&runtime!=='opencode'||runtime==='opencode'&&(!input||!input.isolatedProfiles?.[stage as Stage]&&(typeof input.openCodeExecutable!=='string'||!isAbsolute(input.openCodeExecutable))||typeof (input.stageModels?.[stage as Stage]??input.openCodeModel)!=='string'||! /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._#-]+$/.test((input.stageModels?.[stage as Stage]??input.openCodeModel)!)));
 if(unavailable.length)return {status:'BLOCKED',reason:'Canlı route için desteklenen runtime ve OpenCode kullanılıyorsa açık executable/model gerekli. Manuel devir kullanılabilir.',routes,unavailable} as const;
 if(!input||input.allowNetwork!==true||input.allowPaid!==true||input.allowWrite!==true||input.allowLocalTests!==true||!Array.isArray(input.testCommand)||!input.testCommand.length||typeof input.testCommand[0]!=='string'||!isAbsolute(input.testCommand[0])||(Object.entries(routes).some(([stage,runtime])=>runtime==='codex'&&!input.isolatedProfiles?.[stage as Stage])&&(typeof input.executable!=='string'||!isAbsolute(input.executable)))||!Number.isSafeInteger(input.timeoutSeconds)||input.timeoutSeconds<10||input.timeoutSeconds>180)throw new Error('Normal iş yürütme için açık ağ, ücret, yazma ve test izinleri, komutlar ve limitler gerekli');
 validateLoopPolicy(input,input.maxOperations);
 for(const stage of ['planning','implementation','review'] as const)runtimeTuningOptions(routes[stage] as LiveRuntime,input.runtimeTuning?.[stage]);
 const prompts={
  planning:promptContract('planning').instruction,
  implementation:promptContract('implementation').instruction,
  review:promptContract('review').instruction,
  ...(input.maxOperations>=5?{fix:promptContract('fix').instruction}:{})
 };
 const pipelineInput={...input,executable:input.executable??'',prompts,runtimeRoutes:routes as Record<Stage,LiveRuntime>};
 const runningRevision=input.resume===true?revision:revision+1;
 db.exec('BEGIN IMMEDIATE');try{
  assertCurrentStory(db,jobId);
  if(!db.prepare("SELECT 1 FROM worktrees w JOIN job_specs s ON s.job_id=w.job_id WHERE w.job_id=? AND w.state='CHECKED_OUT_LINKED'").get(jobId))throw new Error('Kayıtlı spec ve checkout gerekli');
  if(db.prepare("SELECT 1 FROM live_codex_runs WHERE job_id=? AND state IN ('RUNNING','UNKNOWN')").get(jobId))throw new Error('Önceki canlı işlem belirsiz');
  if(input.resume===true){
   if(!db.prepare("SELECT 1 FROM jobs WHERE id=? AND revision=? AND state='RUNNING'").get(jobId,revision))throw new Error('Güncel duraklatılmış RUNNING iş gerekli');
   const checkpoint=loadResumableCheckpoint(db,jobId,revision,loopConfigurationHash(pipelineInput));
   claimResumableCheckpoint(db,jobId,revision,checkpoint.kind);
  }else{
   const changed=db.prepare("UPDATE jobs SET state='RUNNING',revision=revision+1 WHERE id=? AND revision=? AND state IN ('READY','DRAFT')").run(jobId,revision);
   if(changed.changes!==1)throw new Error('Güncel hazır iş gerekli');
   db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,runningRevision,'LOCAL_RUN_STARTED',new Date().toISOString());
  }
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 try{
  const result=await runLivePipeline(db,home,jobId,runningRevision,pipelineInput,runner,input.resume===true);
  if(result.status==='AWAITING_HUMAN'||result.status==='PAUSED')return result;
  return {...result,jobState:markNeedsAttention(db,jobId,runningRevision)};
 }catch(e){return {status:'STOPPED',reason:e instanceof Error?e.message:'İş çalıştırma hatası',jobState:markNeedsAttention(db,jobId,runningRevision),acceptanceGranted:false} as const;}
}

function markNeedsAttention(db:DatabaseSync,jobId:string,revision:number){
 db.exec('BEGIN IMMEDIATE');try{
  const changed=db.prepare("UPDATE jobs SET state='NEEDS_ATTENTION',revision=revision+1 WHERE id=? AND revision=? AND state='RUNNING'").run(jobId,revision);
  if(changed.changes===1)db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'LOCAL_RUN_NEEDS_ATTENTION',new Date().toISOString());
  const row=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);
  db.exec('COMMIT');return row;
 }catch(e){db.exec('ROLLBACK');throw e;}
}
