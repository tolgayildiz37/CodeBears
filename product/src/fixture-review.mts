import type { DatabaseSync } from 'node:sqlite';
import { findingWarning } from './review.mjs';

interface FixtureFinding { fingerprint:string; severity:'HIGH'|'CRITICAL'|'MEDIUM'|'LOW' }
/** Fixture ledger only. Records cannot establish reviewer identity or acceptance. */
export function recordFixtureReview(db:DatabaseSync, jobId:string, artifactHash:string, findings:FixtureFinding[]) {
  if (!/^[a-f0-9]{64}$/.test(artifactHash) || !Array.isArray(findings) || findings.length>1000 || findings.some(f=>!f || typeof f.fingerprint!=='string' || !/^[a-zA-Z0-9._:-]{1,128}$/.test(f.fingerprint) || !['LOW','MEDIUM','HIGH','CRITICAL'].includes(f.severity))) throw new Error('Geçersiz fixture review');
  db.exec('BEGIN IMMEDIATE');
  try {
    const job=db.prepare('SELECT state FROM jobs WHERE id=?').get(jobId);
    if (!job || job.state!=='DRAFT') throw new Error('DRAFT fixture işi gerekli');
    if(db.prepare('SELECT 1 FROM fixture_review_flow WHERE job_id=? LIMIT 1').get(jobId)) throw new Error('Bu iş başka fixture review defteri kullanıyor');
    const previous=db.prepare('SELECT round, findings_json FROM fixture_reviews WHERE job_id=? ORDER BY round').all(jobId);
    if(previous.length>=2) throw new Error('Review turu üst sınırına ulaşıldı');
    const round=previous.length+1;
    db.prepare('INSERT INTO fixture_reviews VALUES (?, ?, ?, ?, ?)').run(jobId,round,artifactHash,JSON.stringify(findings),new Date().toISOString());
    const all:FixtureFinding[]=previous.flatMap(r=>JSON.parse(String(r.findings_json)) as FixtureFinding[]).concat(findings);
    const result=findingWarning(all.map(f=>({...f,status:'confirmed'})));
    db.exec('COMMIT');
    return {source:'FIXTURE',round,warning:result.warning,distinctCount:result.distinctCount,independentReviewVerified:false,acceptanceEligible:false} as const;
  }catch(e){db.exec('ROLLBACK');throw e;}
}
