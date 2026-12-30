import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {getJob} from './store.mjs';
import {createFixtureFindingCandidate} from './vault.mjs';

const hash=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
const label=(v:unknown):v is string=>typeof v==='string'&&!!v.trim()&&v.length<=128&&!/[\r\n\0]/.test(v);
const tx=<T,>(db:DatabaseSync,fn:()=>T):T=>{db.exec('BEGIN IMMEDIATE');try{const v=fn();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e;}};
export interface EvalStart {jobId:string; revision:number; initialArtifactHash:string; policyHash:string; category:string; model:string; modelVersion:string; provider:string; runtime:string; rubricVersion:string; harnessVersion:string; producer:string; reviewer:string}
export interface EvalFinding {fingerprint:string; severity:'LOW'|'MEDIUM'|'HIGH'|'CRITICAL'; adjudication:'confirmed'|'disputed'|'false_positive'|'unverified'; lifecycle:'OPEN'|'RESOLVED'}
function current(db:DatabaseSync,id:string) {
 const e=db.prepare('SELECT * FROM fixture_evaluations WHERE id=?').get(id);if(!e||typeof e.job_id!=='string')throw new Error('Fixture değerlendirme bulunamadı');
 const job=getJob(db,e.job_id);if(!job||job.state!=='DRAFT'||job.revision!==e.job_revision)throw new Error('İş revision değişti; değerlendirme geçersiz');
 if(e.outcome!==null)throw new Error('Fixture değerlendirme zaten tamamlandı');return e;
}
export function startFixtureEvaluation(db:DatabaseSync,input:EvalStart,threshold:number) {
 if(!input||!hash(input.initialArtifactHash)||!hash(input.policyHash)||!Number.isSafeInteger(input.revision)||input.revision<0||!Number.isSafeInteger(threshold)||threshold<1||![input.category,input.model,input.modelVersion,input.provider,input.runtime,input.rubricVersion,input.harnessVersion,input.producer,input.reviewer].every(label)||input.producer.trim()===input.reviewer.trim())throw new Error('Geçersiz fixture değerlendirme veya bağımsız olmayan reviewer');
 return tx(db,()=>{
  const j=getJob(db,input.jobId);if(!j||j.state!=='DRAFT'||j.revision!==input.revision)throw new Error('Güncel DRAFT iş gerekli');
  const id=randomUUID();db.prepare('INSERT INTO fixture_evaluations VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(id,input.jobId,input.revision,input.initialArtifactHash,input.policyHash,input.category.trim(),input.model.trim(),input.modelVersion.trim(),input.provider.trim(),input.runtime.trim(),input.rubricVersion.trim(),input.harnessVersion.trim(),input.producer.trim(),input.reviewer.trim(),threshold,null,new Date().toISOString(),null);
  return {id,source:'FIXTURE',reviewerIdentityVerified:false,acceptanceGranted:false} as const;
 });
}
function rounds(db:DatabaseSync,id:string) {return db.prepare('SELECT * FROM fixture_evaluation_rounds WHERE evaluation_id=? ORDER BY round').all(id);}
function findingsSummary(rows:ReturnType<typeof rounds>,threshold:number) {
 const latest=new Map<string,EvalFinding>(),first=new Map<string,number>();
 for(const row of rows){const list=JSON.parse(String(row.findings_json)) as EvalFinding[];for(const f of list){if(!first.has(f.fingerprint))first.set(f.fingerprint,Number(row.round));latest.set(f.fingerprint,f);}}
 const confirmed=[...latest.values()].filter(f=>f.adjudication==='confirmed'),high=confirmed.filter(f=>f.severity==='HIGH').length,critical=confirmed.filter(f=>f.severity==='CRITICAL').length;
 const latestRound=rows.length;const latestFindings=latestRound?JSON.parse(String(rows.at(-1)?.findings_json)) as EvalFinding[]:[];
 return {distinctCount:high+critical,high,critical,criticalPresent:critical>0,warning:high+critical>=threshold,threshold,blocksWorkflow:false,
  newInLatest:latestFindings.filter(f=>first.get(f.fingerprint)===latestRound).length,continuedInLatest:latestFindings.filter(f=>first.get(f.fingerprint)!==latestRound).length,resolvedInLatest:latestFindings.filter(f=>f.lifecycle==='RESOLVED').length,
  disputed:[...latest.values()].filter(f=>f.adjudication==='disputed').length,falsePositive:[...latest.values()].filter(f=>f.adjudication==='false_positive').length,unverified:[...latest.values()].filter(f=>f.adjudication==='unverified').length};
}
export function recordFixtureEvaluationRound(db:DatabaseSync,id:string,artifactHash:string,policyHash:string,result:string,findings:EvalFinding[]) {
 if(!hash(artifactHash)||!hash(policyHash)||!['PASS','FAIL'].includes(result)||!Array.isArray(findings)||findings.length>1000||findings.some(f=>!f||typeof f.fingerprint!=='string'||! /^[a-zA-Z0-9._:-]{1,128}$/.test(f.fingerprint)||!['LOW','MEDIUM','HIGH','CRITICAL'].includes(f.severity)||!['confirmed','disputed','false_positive','unverified'].includes(f.adjudication)||!['OPEN','RESOLVED'].includes(f.lifecycle))||new Set(findings.map(f=>f.fingerprint)).size!==findings.length)throw new Error('Geçersiz fixture review veya tekrar eden fingerprint');
 return tx(db,()=>{
  const e=current(db,id);if(e.policy_hash!==policyHash)throw new Error('Policy değişti; review geçersiz');
  const previous=rounds(db,id);if(previous.length>=2)throw new Error('En fazla iki review turu');
  const round=previous.length+1;
  if(round===1&&artifactHash!==e.initial_artifact)throw new Error('İlk review artifact eşleşmiyor');
  db.prepare('INSERT INTO fixture_evaluation_rounds VALUES(?,?,?,?,?,?)').run(id,round,artifactHash,result,JSON.stringify(findings),new Date().toISOString());
  const lessons=findings.filter(f=>f.adjudication==='confirmed'&&['HIGH','CRITICAL'].includes(f.severity)).map(f=>createFixtureFindingCandidate(db,id,round,f.fingerprint));
  return {source:'FIXTURE',round,findings:findingsSummary(rounds(db,id),Number(e.threshold)),lessonCandidates:lessons,reviewerIdentityVerified:false,acceptanceGranted:false} as const;
 });
}
export function finishFixtureEvaluation(db:DatabaseSync,id:string,input:{outcome:string;artifactHash:string;policyHash:string;checksPassed:boolean;humanApproved:boolean}) {
 if(!input||!['PASS','FAIL','BLOCKED','CANCELLED','NOT_EVALUATED'].includes(input.outcome)||!hash(input.artifactHash)||!hash(input.policyHash)||typeof input.checksPassed!=='boolean'||typeof input.humanApproved!=='boolean')throw new Error('Geçersiz fixture outcome');
 return tx(db,()=>{
  const e=current(db,id),all=rounds(db,id),latest=all.at(-1);let outcome=input.outcome,reason='USER_REPORTED_FIXTURE';
  if(outcome==='PASS'&&(!latest||latest.result!=='PASS'||latest.artifact_hash!==input.artifactHash||e.policy_hash!==input.policyHash||!input.checksPassed||!input.humanApproved)){outcome='BLOCKED';reason='CURRENT_REVIEW_OR_GATES_MISSING';}
  if(outcome==='FAIL'&&!latest){outcome='NOT_EVALUATED';reason='REVIEW_MISSING';}
  db.prepare('UPDATE fixture_evaluations SET outcome=?,completed_at=? WHERE id=? AND outcome IS NULL').run(outcome,new Date().toISOString(),id);
  return {source:'FIXTURE',outcome,reason,rounds:all.length,findings:findingsSummary(all,Number(e.threshold)),realOutcomeVerified:false,acceptanceGranted:false} as const;
 });
}
export function fixtureEvaluationReport(db:DatabaseSync,filter:{project?:string;job?:string;provider?:string;model?:string;from?:string;to?:string}={}) {
 const rows=db.prepare('SELECT e.category,e.model,e.model_version,e.provider,e.runtime,e.rubric_version,e.harness_version,e.outcome,e.job_revision,e.job_id,e.created_at,j.project_id,j.revision AS current_revision,j.state AS job_state FROM fixture_evaluations e JOIN jobs j ON j.id=e.job_id ORDER BY e.category,e.model,e.model_version,e.provider,e.runtime,e.rubric_version,e.harness_version').all().filter(r=>(!filter.project||r.project_id===filter.project)&&(!filter.job||r.job_id===filter.job)&&(!filter.provider||r.provider===filter.provider)&&(!filter.model||r.model===filter.model)&&(!filter.from||String(r.created_at).slice(0,10)>=filter.from)&&(!filter.to||String(r.created_at).slice(0,10)<=filter.to));
 const groups=new Map<string,{category:string;model:string;modelVersion:string;provider:string;runtime:string;rubricVersion:string;harnessVersion:string;pass:number;fail:number;blocked:number;cancelled:number;notEvaluated:number;inProgress:number;stale:number}>();
 for(const row of rows){const dims=[row.category,row.model,row.model_version,row.provider,row.runtime,row.rubric_version,row.harness_version].map(String),key=JSON.stringify(dims);let g=groups.get(key);if(!g){g={category:dims[0],model:dims[1],modelVersion:dims[2],provider:dims[3],runtime:dims[4],rubricVersion:dims[5],harnessVersion:dims[6],pass:0,fail:0,blocked:0,cancelled:0,notEvaluated:0,inProgress:0,stale:0};groups.set(key,g);}
  if(row.job_revision!==row.current_revision || row.job_state!=='DRAFT'){g.stale++;continue;}
  switch(row.outcome){case 'PASS':g.pass++;break;case 'FAIL':g.fail++;break;case 'BLOCKED':g.blocked++;break;case 'CANCELLED':g.cancelled++;break;case 'NOT_EVALUATED':g.notEvaluated++;break;default:g.inProgress++;}}
 return {source:'FIXTURE',attribution:'SINGLE_RECORDED_RUN_NOT_MODEL_CERTIFICATION',groups:[...groups.values()].map(g=>({...g,evaluated:g.pass+g.fail,successRate:g.pass+g.fail?g.pass/(g.pass+g.fail):null,confidence:'NOT_CALIBRATED'}))} as const;
}
