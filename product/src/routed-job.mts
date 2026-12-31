import type {DatabaseSync} from 'node:sqlite';
import {readConfig} from './config.mjs';
import {runLiveCodexPipeline,type LiveInput} from './live-codex.mjs';
import {assertCurrentStory} from './feature-plan.mjs';
import {isAbsolute} from 'node:path';

type RoutedInput=Omit<LiveInput,'stage'|'prompt'> & {allowLocalTests:boolean;testCommand:string[]};

/** The first live route uses the existing Codex adapter and shared workflow. */
export async function runRoutedJob(db:DatabaseSync,home:string,jobId:string,revision:number,input:RoutedInput,runner?:Parameters<typeof runLiveCodexPipeline>[5]){
 const routes=readConfig(home).routes;
 const unavailable=Object.entries(routes).filter(([,runtime])=>runtime!=='codex');
 if(unavailable.length)return {status:'BLOCKED',reason:'Bu MVP sürümünde canlı yürütme yalnız Codex route için hazır. Manuel devir veya set-route kullanılabilir.',routes,unavailable} as const;
 if(!input||input.allowNetwork!==true||input.allowPaid!==true||input.allowWrite!==true||input.allowLocalTests!==true||!Array.isArray(input.testCommand)||!input.testCommand.length||typeof input.testCommand[0]!=='string'||!isAbsolute(input.testCommand[0])||typeof input.executable!=='string'||!isAbsolute(input.executable)||!Number.isSafeInteger(input.maxOperations)||input.maxOperations<3||input.maxOperations>5||!Number.isSafeInteger(input.timeoutSeconds)||input.timeoutSeconds<10||input.timeoutSeconds>180)throw new Error('Normal iş yürütme için açık ağ, ücret, yazma ve test izinleri, komutlar ve limitler gerekli');
 const prompts={
  planning:'Act as Planner. Inspect the registered worktree read-only. Produce a concise implementation and verification plan for the task and relevant PRD, technical design, story and acceptance criteria. Avoid unrelated changes.',
  implementation:'Act as Developer. Implement the task and its acceptance criteria using the prior plan. Make minimal changes in the assigned worktree; include appropriate tests and report what changed. Do not commit, push or deploy.',
  review:'Act as Reviewer in a fresh, read-only session. Inspect the actual worktree diff and task acceptance criteria; assess correctness, regression risks and required tests. Return exactly one final JSON object {"result":"PASS" or "FAIL","findings":[{"severity":"LOW" or "MEDIUM" or "HIGH" or "CRITICAL","summary":"specific finding","fingerprint":"stable identifier","adjudication":"confirmed or unverified","evidence":"specific code or test evidence"}]}. A material unresolved finding requires FAIL. Use confirmed only when you can cite actual evidence.',
  ...(input.maxOperations>=5?{fix:'Act as Developer. Address the first review findings within task scope. Preserve unrelated behavior, update relevant tests and report changes. Do not commit, push or deploy.'}:{})
 };
 db.exec('BEGIN IMMEDIATE');try{
  assertCurrentStory(db,jobId);
  if(!db.prepare("SELECT 1 FROM worktrees w JOIN job_specs s ON s.job_id=w.job_id WHERE w.job_id=? AND w.state='CHECKED_OUT_LINKED'").get(jobId))throw new Error('Kayıtlı spec ve checkout gerekli');
  if(db.prepare("SELECT 1 FROM live_codex_runs WHERE job_id=? AND state IN ('RUNNING','UNKNOWN')").get(jobId))throw new Error('Önceki canlı işlem belirsiz');
  const changed=db.prepare("UPDATE jobs SET state='RUNNING',revision=revision+1 WHERE id=? AND revision=? AND state IN ('READY','DRAFT')").run(jobId,revision);
  if(changed.changes!==1)throw new Error('Güncel hazır iş gerekli');
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'LOCAL_RUN_STARTED',new Date().toISOString());
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 const runningRevision=revision+1;
 try{
  const result=await runLiveCodexPipeline(db,home,jobId,runningRevision,{...input,prompts},runner);
  if(result.status==='AWAITING_HUMAN')return result;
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
