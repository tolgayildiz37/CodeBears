import type { DatabaseSync } from 'node:sqlite';

function digest(value:string):boolean{return /^[a-f0-9]{64}$/.test(value);}
function ref(value:string):boolean{return typeof value==='string' && /^[a-zA-Z0-9._:@/-]{1,128}$/.test(value);}
function transaction<T>(db:DatabaseSync,fn:()=>T):T {db.exec('BEGIN IMMEDIATE');try {const r=fn();db.exec('COMMIT');return r;}catch(e){db.exec('ROLLBACK');throw e;}}
function currentRevision(db:DatabaseSync,jobId:string,revision:number):void {
 const job=db.prepare('SELECT state,revision FROM jobs WHERE id=?').get(jobId);
 if(!job || job.state!=='DRAFT' || job.revision!==revision)throw new Error('İş bulunamadı veya revision güncel değil');
}
export interface FixtureReviewStart { jobId:string; revision:number; artifactHash:string; policyHash:string; producer:string; reviewer:string }
/** Fixture-only lifecycle. No operation here authenticates an identity or accepts a job. */
export function startFixtureReviewFlow(db:DatabaseSync,s:FixtureReviewStart) {
 if(!s || !digest(s.artifactHash) || !digest(s.policyHash) || !ref(s.producer) || !ref(s.reviewer) || s.producer===s.reviewer || !Number.isSafeInteger(s.revision) || s.revision<0)throw new Error('Geçersiz fixture review veya bağımsız olmayan kimlik');
 return transaction(db,()=>{
  currentRevision(db,s.jobId,s.revision);
  if(db.prepare('SELECT 1 FROM fixture_reviews WHERE job_id=? LIMIT 1').get(s.jobId))throw new Error('Bu iş başka fixture review defteri kullanıyor');
  const rows=db.prepare('SELECT round,review_state,human_decision FROM fixture_review_flow WHERE job_id=? ORDER BY round').all(s.jobId);
  if(rows.length>=2)throw new Error('En fazla iki review turu');
  if(rows.some(r=>r.review_state==='PENDING' || r.human_decision!==null))throw new Error('Önceki fixture review sonuçlandırılmalı');
  const round=rows.length+1;
  db.prepare('INSERT INTO fixture_review_flow VALUES (?,?,?,?,?,?,?,?,?,?,?,?)').run(s.jobId,round,s.revision,s.artifactHash,s.policyHash,s.producer,s.reviewer,'PENDING',null,null,null,new Date().toISOString());
  return {source:'FIXTURE',jobId:s.jobId,round,state:'PENDING',identityVerified:false,acceptanceGranted:false} as const;
 });
}
export function finishFixtureReviewFlow(db:DatabaseSync,jobId:string,round:number,reviewer:string,artifactHash:string,policyHash:string,result:'PASS'|'FAIL',evidence:string) {
 if(!ref(reviewer) || !ref(evidence) || !digest(artifactHash) || !digest(policyHash) || !['PASS','FAIL'].includes(result))throw new Error('Geçersiz fixture review sonucu');
 return transaction(db,()=>{
  const r=db.prepare('SELECT * FROM fixture_review_flow WHERE job_id=? AND round=?').get(jobId,round);
  if(!r || r.review_state!=='PENDING' || r.reviewer!==reviewer || r.artifact_hash!==artifactHash || r.policy_hash!==policyHash || typeof r.job_revision!=='number')throw new Error('Review kanıtı güncel kayıtla eşleşmiyor');
  currentRevision(db,jobId,r.job_revision);
  db.prepare('UPDATE fixture_review_flow SET review_state=?,review_evidence=? WHERE job_id=? AND round=?').run(result,evidence,jobId,round);
  return {source:'FIXTURE',round,state:result,identityVerified:false,acceptanceGranted:false} as const;
 });
}
export function decideFixtureReviewFlow(db:DatabaseSync,jobId:string,round:number,humanRef:string,artifactHash:string,policyHash:string,decision:'APPROVE'|'REJECT') {
 if(!ref(humanRef) || !digest(artifactHash) || !digest(policyHash) || !['APPROVE','REJECT'].includes(decision))throw new Error('Geçersiz fixture insan kararı');
 return transaction(db,()=>{
  const r=db.prepare('SELECT * FROM fixture_review_flow WHERE job_id=? AND round=?').get(jobId,round);
  if(!r || r.review_state!=='PASS' || r.human_decision!==null || r.artifact_hash!==artifactHash || r.policy_hash!==policyHash || typeof r.job_revision!=='number')throw new Error('Güncel başarılı fixture review gerekli');
  const latest=db.prepare('SELECT MAX(round) AS n FROM fixture_review_flow WHERE job_id=?').get(jobId);
  if(latest?.n!==round)throw new Error('Son review turu gerekli');
  currentRevision(db,jobId,r.job_revision);
  db.prepare('UPDATE fixture_review_flow SET human_decision=?,human_ref=? WHERE job_id=? AND round=?').run(decision,humanRef,jobId,round);
  return {source:'FIXTURE',round,decision,humanVerified:false,acceptanceGranted:false} as const;
 });
}
