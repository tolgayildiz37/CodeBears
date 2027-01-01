import type {DatabaseSync} from 'node:sqlite';
import {getJob} from './store.mjs';
import {addLesson} from './vault.mjs';

export interface Finding {fingerprint:string;severity:'LOW'|'MEDIUM'|'HIGH'|'CRITICAL';adjudication:'confirmed'|'disputed'|'false_positive'|'unverified';summary:string}
interface Review {round:number;artifactHash:string;producer:string;reviewer:string;result:'PASS'|'FAIL';findings:Finding[]}
const label=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()&&x.length<=128&&!/[\r\n\0]/.test(x);
export function recordManualReview(db:DatabaseSync,jobId:string,revision:number,input:Review,threshold:number,processBinding?:{producerRunId:string;reviewerRunId:string}) {
 if(!Number.isSafeInteger(revision)||revision<0||!input||![1,2].includes(input.round)||! /^[a-f0-9]{64}$/.test(input.artifactHash??'')||!label(input.producer)||!label(input.reviewer)||input.producer.trim()===input.reviewer.trim()||!['PASS','FAIL'].includes(input.result)||!Number.isSafeInteger(threshold)||threshold<1||!Array.isArray(input.findings)||input.findings.length>1000||input.findings.some(f=>!f||typeof f.fingerprint!=='string'||! /^[a-zA-Z0-9._:-]{1,128}$/.test(f.fingerprint)||!['LOW','MEDIUM','HIGH','CRITICAL'].includes(f.severity)||!['confirmed','disputed','false_positive','unverified'].includes(f.adjudication)||typeof f.summary!=='string'||!f.summary.trim()||f.summary.length>4000)||new Set(input.findings.map(f=>f.fingerprint)).size!==input.findings.length)throw new Error('Geçersiz manuel review veya bulgular');
 db.exec('BEGIN IMMEDIATE');try {
  const job=getJob(db,jobId);if(!job||!['DRAFT','READY'].includes(String(job.state))||job.revision!==revision)throw new Error('Güncel DRAFT veya READY iş gerekli');
  const previous=db.prepare('SELECT round FROM manual_review_rounds WHERE job_id=? AND job_revision=? ORDER BY round').all(jobId,revision);
  if(input.round!==previous.length+1)throw new Error('Review sırası yanlış veya tur zaten kayıtlı');
  db.prepare('INSERT INTO manual_review_rounds VALUES(?,?,?,?,?,?,?,?,?)').run(jobId,revision,input.round,input.artifactHash,input.producer.trim(),input.reviewer.trim(),input.result,JSON.stringify(input.findings),new Date().toISOString());
  if(processBinding)db.prepare('INSERT INTO offline_review_bindings VALUES(?,?,?,?,?)').run(processBinding.reviewerRunId,processBinding.producerRunId,jobId,revision,input.round);
  const candidates:string[]=[];
  for(const f of input.findings) {
   const existing=db.prepare('SELECT lesson_id FROM vault_manual_origins WHERE job_id=? AND job_revision=? AND fingerprint=?').get(jobId,revision,f.fingerprint);
   if(existing&&typeof existing.lesson_id==='string') {
    if(f.adjudication!=='confirmed'||!['HIGH','CRITICAL'].includes(f.severity))db.prepare('UPDATE vault_lessons SET body=body||? WHERE id=?').run(`\n\nLater user report: ${f.adjudication}, ${f.severity}; previous review is stale.`,existing.lesson_id);
    candidates.push(existing.lesson_id);continue;
   }
   if(f.adjudication==='confirmed'&&['HIGH','CRITICAL'].includes(f.severity)&&typeof job.project_id==='string') {
    const lesson=addLesson(db,job.project_id,{title:`Review finding ${f.fingerprint}`,body:`User-reported ${f.severity} finding (not independently verified):\n${f.summary}`,keywords:['review',f.severity.toLowerCase(),f.fingerprint.slice(0,80)],source:`manual-review:${jobId}/revision:${revision}/round:${input.round}/finding:${f.fingerprint}`});
    db.prepare('INSERT INTO vault_manual_origins VALUES(?,?,?,?)').run(jobId,revision,f.fingerprint,lesson.id);candidates.push(lesson.id);
   }
  }
  const report=manualReviewReport(db,jobId,threshold);db.exec('COMMIT');return {...report,recordedRound:input.round,lessonCandidates:candidates};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function manualReviewReport(db:DatabaseSync,jobId:string,threshold:number) {
 if(!Number.isSafeInteger(threshold)||threshold<1)throw new Error('Geçersiz uyarı limiti');
 const job=getJob(db,jobId);if(!job)throw new Error('İş bulunamadı');
 const evidence=['AWAITING_HUMAN','ACCEPTED','REJECTED'].includes(String(job.state))?db.prepare('SELECT * FROM manual_completion_evidence WHERE job_id=? ORDER BY job_revision DESC LIMIT 1').get(jobId):undefined;
 const reviewRevision=evidence?.job_revision??job.revision;
 const rows=db.prepare('SELECT round,artifact_hash,producer,reviewer,result,findings_json,created_at FROM manual_review_rounds WHERE job_id=? AND job_revision=? ORDER BY round').all(jobId,reviewRevision);
 const latest=new Map<string,Finding>();
 const rounds=rows.map(r=>{const findings=JSON.parse(String(r.findings_json)) as Finding[];for(const f of findings)latest.set(f.fingerprint,f);return {round:r.round,artifactHash:r.artifact_hash,producer:r.producer,reviewer:r.reviewer,result:r.result,findings,createdAt:r.created_at};});
 const confirmed=[...latest.values()].filter(f=>f.adjudication==='confirmed'&&['HIGH','CRITICAL'].includes(f.severity));
 return {jobId,revision:job.revision,source:'USER_REPORTED',rounds,highCriticalCount:confirmed.length,warning:confirmed.length>=threshold,threshold,independentIdentityVerified:false,artifactVerified:!!evidence,artifactCheckedAt:evidence?.created_at??null,acceptanceGranted:!!evidence&&job.state==='ACCEPTED'} as const;
}
