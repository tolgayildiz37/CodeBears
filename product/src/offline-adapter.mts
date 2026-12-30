import {createHash,randomUUID} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {realpathSync,statSync,readFileSync} from 'node:fs';
import {isAbsolute,join,relative,resolve,sep} from 'node:path';
import type {DatabaseSync} from 'node:sqlite';
import {readConfig} from './config.mjs';
import {NetworklessDockerRunner,parseRuntimeOutput,extractRuntimeUsage,type RuntimeRunner,type RuntimeRequest} from './runtime-adapters.mjs';
import {saveUsageObservation} from './usage-observations.mjs';
import {captureUsageTelemetry} from './telemetry.mjs';
import {recordManualReview} from './manual-review.mjs';

const hash=(v:string)=>createHash('sha256').update(v).digest('hex');
function currentCommit(path:string,expected:string) {
 const opts={encoding:'utf8' as const,stdio:['ignore','pipe','pipe'] as ['ignore','pipe','pipe'],timeout:10000,windowsHide:true,maxBuffer:1024*1024};
 const git=(...args:string[])=>execFileSync('git',['-C',path,'-c','core.fsmonitor=false',...args],opts);
 const commit=git('rev-parse','--verify','HEAD^{commit}').trim();
 if(commit!==expected||git('status','--porcelain=v1','--untracked-files=all').length)throw new Error('Worktree temiz değil veya commit değişmiş');
 return commit;
}
function lookup(db:DatabaseSync,id:string) {
 const row=db.prepare('SELECT * FROM offline_adapter_runs WHERE id=?').get(id);if(!row)throw new Error('Adaptör işlemi bulunamadı');return row;
}
const containerName=(id:string)=>{
 if(!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id))throw new Error('Geçersiz işlem kimliği');
 return `codebears-run-${id}`;
};
function removeFinishedContainer(id:string) {
 try {
  const name=containerName(id),info=JSON.parse(execFileSync('docker',['inspect','--format','{{json .}}',name],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore'],windowsHide:true,maxBuffer:1024*1024}));
  if(info.Config?.Labels?.['io.codebears.run']===id&&info.State?.Status==='exited')execFileSync('docker',['rm',name],{timeout:5000,stdio:'ignore',windowsHide:true});
 }catch{/* Missing container or daemon; no destructive retry. */}
}
export function offlineRunStatus(db:DatabaseSync,id:string) {
 const r=lookup(db,id);return {id:r.id,jobId:r.job_id,revision:r.job_revision,stage:r.stage,runtime:r.runtime,state:r.state,sessionId:r.session_id,commit:r.commit_hash,outputHash:r.output_hash,usage:r.usage_json?JSON.parse(String(r.usage_json)):'UNKNOWN',createdAt:r.created_at,finishedAt:r.finished_at,network:'NONE',modelExecutionVerified:false,reviewVerified:false,acceptanceGranted:false} as const;
}
/** Import replay is idempotent, including after a process crash between journal and import. */
export async function importOfflineUsage(db:DatabaseSync,id:string) {
 const r=lookup(db,id);if(r.state!=='COMPLETED_UNVERIFIED'||typeof r.usage_json!=='string'||typeof r.job_id!=='string'||typeof r.session_id!=='string'||typeof r.stage!=='string')return {status:'UNKNOWN',modelCallVerified:false} as const;
 const job=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(r.job_id);
 if(!job||job.state!=='READY'||job.revision!==r.job_revision)return {status:'STALE',modelCallVerified:false} as const;
 const observationId=`runtime:${id}`;
 const saved=saveUsageObservation(db,{id:observationId,jobId:r.job_id,granularity:'turn_total',sessionId:r.session_id,turnId:id,provider:'runtime_unknown',model:'UNKNOWN',stage:r.stage as 'planning'|'review',source:'RUNTIME_REPORTED',usage:JSON.parse(r.usage_json)});
 let telemetry='UNAVAILABLE';try {telemetry=(await captureUsageTelemetry(db,observationId)).status;}catch{/* Persisted usage can be replayed. */}
 return {status:saved.status,observationId,telemetry,modelCallVerified:false} as const;
}
/** Local-only, read-only CLI process invocation; it does not authorize a network or a paid call. */
export async function runOfflineAdapter(db:DatabaseSync,home:string,jobId:string,revision:number,stage:string,imageId:string,contextFile:string,prompt:string,runner?:RuntimeRunner) {
 if(!Number.isSafeInteger(revision)||revision<0||!['planning','review'].includes(stage)||!/^sha256:[a-f0-9]{64}$/.test(imageId)||typeof contextFile!=='string'||!contextFile||typeof prompt!=='string'||!prompt.trim()||Buffer.byteLength(prompt)>256*1024)throw new Error('Geçerli revision, planning/review, sabit imaj, context ve prompt gerekli');
 const config=readConfig(home),runtime=config.routes[stage as 'planning'|'review'];
 if(runtime!=='codex'&&runtime!=='opencode')throw new Error('Bu aşamada Codex veya OpenCode yönlendirmesi gerekli');
 const job=db.prepare('SELECT j.state,j.revision,w.path,w.state AS wt_state,w.commit_hash,r.job_revision,r.limits_json,r.created_at AS limits_created FROM jobs j JOIN worktrees w ON w.job_id=j.id JOIN job_readiness r ON r.job_id=j.id WHERE j.id=?').get(jobId);
 if(!job||job.state!=='READY'||job.revision!==revision||job.job_revision!==revision-1||job.wt_state!=='CHECKED_OUT_LINKED'||typeof job.path!=='string'||typeof job.commit_hash!=='string'||typeof job.limits_json!=='string'||typeof job.limits_created!=='string')throw new Error('Güncel READY iş, planlama limitleri ve bağlı checkout gerekli');
 const limits=JSON.parse(job.limits_json);if(limits.maxCost!==0||limits.network!=='NOT_AUTHORIZED'||!Number.isSafeInteger(limits.maxMinutes)||limits.maxMinutes<=0||!Number.isSafeInteger(limits.maxOperations)||limits.maxOperations<=0||!Number.isFinite(Date.parse(job.limits_created))||Date.now()>Date.parse(job.limits_created)+limits.maxMinutes*60000)throw new Error('Ağsız planlama limiti eksik veya süresi dolmuş');
 const root=realpathSync(join(realpathSync(resolve(home)),'worktrees')),workspace=realpathSync(job.path),rel=relative(root,workspace);
 if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('Worktree sınırı dışında');
 if(isAbsolute(contextFile)||contextFile.split(/[\\/]/).includes('..')||prompt.includes('\0'))throw new Error('Geçersiz prompt veya context yolu');
 const context=realpathSync(join(workspace,contextFile)),contextRel=relative(workspace,context);
 if(!contextRel||contextRel==='..'||contextRel.startsWith('..'+sep)||isAbsolute(contextRel)||!statSync(context).isFile()||statSync(context).size>256*1024||readFileSync(context,'utf8').includes('\0'))throw new Error('Context sınır dışında veya geçersiz');
 const commit=currentCommit(workspace,job.commit_hash);
 if(!runner){const actual=execFileSync('docker',['image','inspect','--format','{{.Id}}',imageId],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,windowsHide:true}).trim();if(actual!==imageId)throw new Error('Yerel imaj kimliği uyuşmuyor');}
 const id=randomUUID(),sessionId=randomUUID(),request:RuntimeRequest={jobId,stage:stage as 'planning'|'review',principalRef:`local-session:${sessionId}`,policyVersion:'LOCAL_OFFLINE_READONLY_V1',workspace,contextFile,prompt,executionId:id};
 db.exec('BEGIN IMMEDIATE');try {
  const now=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);if(!now||now.state!=='READY'||now.revision!==revision)throw new Error('İş revision değişti');
  if(db.prepare("SELECT 1 FROM offline_adapter_runs WHERE job_id=? AND state IN ('RUNNING','UNKNOWN')").get(jobId))throw new Error('Önceki adaptör sonucu belirsiz; otomatik tekrar kapalı');
  const count=db.prepare('SELECT COUNT(*) AS n FROM offline_adapter_runs WHERE job_id=? AND job_revision=?').get(jobId,revision);
  if(Number(count?.n)>=limits.maxOperations)throw new Error('İşlem limiti doldu');
  db.prepare('INSERT INTO offline_adapter_runs VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,jobId,revision,stage,runtime,imageId,'RUNNING',sessionId,commit,null,null,new Date().toISOString(),null);db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 let output='',state='UNKNOWN',usage:ReturnType<typeof extractRuntimeUsage>=null,terminal=false;
 try {
  const observation=await (runner??new NetworklessDockerRunner(imageId,root)).run(runtime,request);output=observation.stdout;
  terminal=observation.exitCode===0&&parseRuntimeOutput(runtime,output);
 }catch{/* Unknown result blocks another attempt. */}
 db.exec('BEGIN IMMEDIATE');try {
  if(terminal){try{currentCommit(workspace,commit);const latest=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);if(latest?.state==='READY'&&latest.revision===revision){state='COMPLETED_UNVERIFIED';usage=extractRuntimeUsage(runtime,output);}else state='STALE';}catch{state='STALE';}}
  const changed=db.prepare("UPDATE offline_adapter_runs SET state=?,output_hash=?,usage_json=?,finished_at=? WHERE id=? AND state='RUNNING'").run(state,state==='COMPLETED_UNVERIFIED'?hash(output):null,usage?JSON.stringify(usage):null,new Date().toISOString(),id);
  if(changed.changes!==1)throw new Error('Adaptör işlem kaydı değişti; sonuç belirsiz');db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 let usageResult:unknown={status:'UNKNOWN'};
 if(state==='COMPLETED_UNVERIFIED'&&usage)try{usageResult=await importOfflineUsage(db,id);}catch{usageResult={status:'PENDING_REPLAY'};}
 if(!runner&&['COMPLETED_UNVERIFIED','STALE'].includes(state))removeFinishedContainer(id);
 return {...offlineRunStatus(db,id),usageImport:usageResult,output:state==='COMPLETED_UNVERIFIED'?output:null,automaticRetry:false};
}
/** Reconcile a retained Docker process only when identity, terminal state and output agree. */
export async function reconcileOfflineAdapter(db:DatabaseSync,id:string) {
 const r=lookup(db,id);if(!['RUNNING','UNKNOWN'].includes(String(r.state))||typeof r.image_id!=='string'||typeof r.job_id!=='string'||typeof r.commit_hash!=='string'||!['planning','review'].includes(String(r.stage))||!['codex','opencode'].includes(String(r.runtime)))throw new Error('Uzlaştırılabilir ağsız işlem gerekli');
 const name=containerName(id);let info:any;
 try {info=JSON.parse(execFileSync('docker',['inspect','--format','{{json .}}',name],{encoding:'utf8',timeout:10000,stdio:['ignore','pipe','pipe'],windowsHide:true,maxBuffer:1024*1024}));}
 catch{return {id,status:'UNKNOWN',reason:'CONTAINER_NOT_OBSERVABLE',automaticRetry:false} as const;}
 const mounts=Array.isArray(info.Mounts)?info.Mounts:[];
 const binding=db.prepare('SELECT path FROM worktrees WHERE job_id=?').get(r.job_id);let sourceMatches=false;
 try {if(typeof binding?.path==='string'&&typeof mounts[0]?.Source==='string'){const a=realpathSync(binding.path),b=realpathSync(mounts[0].Source);sourceMatches=process.platform==='win32'?a.toLowerCase()===b.toLowerCase():a===b;}}catch{/* Missing or changed path does not establish identity. */}
 if(info.Config?.Labels?.['io.codebears.run']!==id||info.Image!==r.image_id||info.Config?.User!=='65532:65532'||info.HostConfig?.Privileged!==false||info.HostConfig?.NetworkMode!=='none'||info.HostConfig?.ReadonlyRootfs!==true||!info.HostConfig?.CapDrop?.includes('ALL')||!info.HostConfig?.SecurityOpt?.includes('no-new-privileges')||mounts.length!==1||mounts[0]?.Type!=='bind'||mounts[0]?.Destination!=='/workspace'||mounts[0]?.RW!==false||!sourceMatches)throw new Error('Konteyner kimliği veya ağsız salt okunur sınır uyuşmuyor');
 if(info.State?.Status!=='exited')return {id,status:'UNKNOWN',reason:'PROCESS_NOT_TERMINAL',automaticRetry:false} as const;
 if(info.State.ExitCode!==0)return {id,status:'UNKNOWN',reason:'PROCESS_FAILED',automaticRetry:false} as const;
 let output:string;try {output=execFileSync('docker',['logs',name],{encoding:'utf8',timeout:10000,stdio:['ignore','pipe','pipe'],windowsHide:true,maxBuffer:1024*1024});}catch{return {id,status:'UNKNOWN',reason:'OUTPUT_UNAVAILABLE',automaticRetry:false} as const;}
 if(!parseRuntimeOutput(r.runtime as 'codex'|'opencode',output))return {id,status:'UNKNOWN',reason:'TERMINAL_EVENT_UNVERIFIED',automaticRetry:false} as const;
 let state='STALE',usage:ReturnType<typeof extractRuntimeUsage>=null;
 db.exec('BEGIN IMMEDIATE');try{
  const job=db.prepare('SELECT j.state,j.revision,w.path,w.state AS worktree_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(r.job_id);
  if(job&&job.state==='READY'&&job.revision===r.job_revision&&job.worktree_state==='CHECKED_OUT_LINKED'&&typeof job.path==='string')try{currentCommit(job.path,r.commit_hash);state='COMPLETED_UNVERIFIED';}catch{/* Stale or modified worktree. */}
  usage=state==='COMPLETED_UNVERIFIED'?extractRuntimeUsage(r.runtime as 'codex'|'opencode',output):null;
  const changed=db.prepare("UPDATE offline_adapter_runs SET state=?,output_hash=?,usage_json=?,finished_at=? WHERE id=? AND state IN ('RUNNING','UNKNOWN')").run(state,state==='COMPLETED_UNVERIFIED'?hash(output):null,usage?JSON.stringify(usage):null,new Date().toISOString(),id);
  if(changed.changes!==1)throw new Error('İşlem durumu değişti');db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 let usageResult:unknown={status:'UNKNOWN'};if(usage)try{usageResult=await importOfflineUsage(db,id);}catch{usageResult={status:'PENDING_REPLAY'};}
 removeFinishedContainer(id);return {...offlineRunStatus(db,id),reconciled:true,usageImport:usageResult,output:state==='COMPLETED_UNVERIFIED'?output:null,automaticRetry:false};
}
/** Distinct local invocations with a shared clean commit, not an identity or review proof. */
export function compareOfflineSessions(db:DatabaseSync,producerId:string,reviewerId:string) {
 const a=lookup(db,producerId),b=lookup(db,reviewerId);
 const job=typeof a.job_id==='string'?db.prepare('SELECT j.revision,j.state,w.path,w.state AS worktree_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(a.job_id):null;
 if(producerId===reviewerId||a.session_id===b.session_id||a.job_id!==b.job_id||a.job_revision!==b.job_revision||a.commit_hash!==b.commit_hash||a.state!=='COMPLETED_UNVERIFIED'||b.state!=='COMPLETED_UNVERIFIED'||a.stage!=='planning'||b.stage!=='review'||!job||job.state!=='READY'||job.revision!==a.job_revision||job.worktree_state!=='CHECKED_OUT_LINKED'||typeof job.path!=='string'||typeof a.commit_hash!=='string')throw new Error('Güncel, aynı commit üzerinde farklı planlama ve review işlemleri gerekli');
 currentCommit(job.path,a.commit_hash);
 return {jobId:a.job_id,revision:a.job_revision,commit:a.commit_hash,producerSession:a.session_id,reviewerSession:b.session_id,producerRuntime:a.runtime,reviewerRuntime:b.runtime,sessionSeparation:'DISTINCT_LOCAL_PROCESS_INVOCATIONS',modelIdentityVerified:false,reviewVerified:false,acceptanceGranted:false} as const;
}

/** Bind structured review text to the exact locally observed process output. */
export function recordOfflineReview(db:DatabaseSync,home:string,producerId:string,reviewerId:string,stdout:string) {
 const pair=compareOfflineSessions(db,producerId,reviewerId),reviewer=lookup(db,reviewerId);
 if(typeof stdout!=='string'||Buffer.byteLength(stdout)>1024*1024||hash(stdout)!==reviewer.output_hash||!['codex','opencode'].includes(String(reviewer.runtime))||!parseRuntimeOutput(reviewer.runtime as 'codex'|'opencode',stdout))throw new Error('Review süreç çıktısı eşleşmiyor');
 const events=stdout.split(/\r?\n/).filter(x=>x.trim()).map(x=>JSON.parse(x) as {type:string;item?:{type?:string;text?:unknown};part?:{text?:unknown}});
 const text=events.map(e=>reviewer.runtime==='codex'&&e.type==='item.completed'&&e.item?.type==='agent_message'?e.item.text:reviewer.runtime==='opencode'&&e.type==='text'?e.part?.text:null).filter((x):x is string=>typeof x==='string').join('\n');
 if(!text||Buffer.byteLength(text)>65536)throw new Error('Review JSON yanıtı yok veya çok büyük');
 let data:{result:'PASS'|'FAIL';findings:[]};try{data=JSON.parse(text) as typeof data;}catch{throw new Error('Review yanıtı geçerli JSON değil');}
 const rows=db.prepare('SELECT COUNT(*) AS n FROM manual_review_rounds WHERE job_id=? AND job_revision=?').get(pair.jobId,pair.revision);
 const result=recordManualReview(db,String(pair.jobId),Number(pair.revision),{round:Number(rows?.n)+1,artifactHash:hash(`git-commit:${String(pair.commit)}`),producer:`local-session:${String(pair.producerSession)}`,reviewer:`local-session:${String(pair.reviewerSession)}`,result:data?.result,findings:data?.findings},readConfig(home).findingWarningThreshold,{producerRunId:producerId,reviewerRunId:reviewerId});
 return {...result,source:'LOCAL_PROCESS_REPORTED',binding:'EXACT_PROCESS_OUTPUT_HASH',commit:pair.commit,commitBinding:'SHA256_OF_GIT_COMMIT_ID',modelIdentityVerified:false,reviewVerified:false,acceptanceGranted:false} as const;
}
