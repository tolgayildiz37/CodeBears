import type {DatabaseSync} from 'node:sqlite';
import {getJob} from './store.mjs';
import {addLesson,getLesson} from './vault.mjs';
import {containsCredentialPattern} from './stage-context.mjs';
import {hashText} from './prompt-contract.mjs';

interface LearningInput {reviewRunId?:string;manualReviewRound?:number;fingerprint:string;rootCause:string;resolution:string;regressionGateId:string}
const text=(value:unknown,max=4000):value is string=>typeof value==='string'&&!!value.trim()&&value.length<=max&&!containsCredentialPattern(value);

/** Propose a lesson from an accepted artifact and an observed failed review, never promote it to policy. */
export function recordLearningCandidate(db:DatabaseSync,jobId:string,revision:number,input:LearningInput) {
  if(!input||!(text(input.reviewRunId,128)&&input.manualReviewRound===undefined||input.reviewRunId===undefined&&input.manualReviewRound===1)||!text(input.fingerprint,512)||!text(input.rootCause)||!text(input.resolution)||!text(input.regressionGateId,64))throw new Error('Bulgu, kök neden, çözüm ve doğrulama kapısı gerekli');
  db.exec('BEGIN IMMEDIATE');try{
    const job=getJob(db,jobId);
    if(!job||job.state!=='ACCEPTED'||job.revision!==revision||typeof job.project_id!=='string')throw new Error('Güncel kabul edilmiş iş gerekli');
    const manual=input.manualReviewRound!==undefined;
    const failed=manual?db.prepare("SELECT findings_json FROM manual_review_rounds WHERE job_id=? AND job_revision=? AND round=? AND result='FAIL'").get(jobId,revision-2,input.manualReviewRound!):db.prepare("SELECT findings_json FROM live_review_observations WHERE job_id=? AND job_revision=? AND reviewer_run_id=? AND result='FAIL'").get(jobId,revision-2,input.reviewRunId!);
    const final=manual?db.prepare("SELECT v.artifact_hash,v.gates_json FROM manual_verification_evidence v JOIN manual_completion_evidence m ON m.job_id=v.job_id AND m.job_revision=v.job_revision AND m.artifact_hash=v.artifact_hash WHERE v.job_id=? AND v.job_revision=? AND m.review_round=2 AND m.test_exit_code=0").get(jobId,revision-2):db.prepare("SELECT v.artifact_hash,v.gates_json FROM live_verification_evidence v JOIN live_test_results t ON t.producer_run_id=v.producer_run_id JOIN live_review_observations r ON r.producer_run_id=t.producer_run_id AND r.artifact_hash=t.artifact_hash WHERE t.job_id=? AND t.job_revision=? AND r.result='PASS' AND v.all_passed=1 AND t.exit_code=0").get(jobId,revision-2);
    if(!failed||!final)throw new Error('Başarısız review ve kabul edilmiş artifact doğrulaması gerekli');
    const finding=JSON.parse(String(failed.findings_json)).find((f:{fingerprint?:string;summary:string;adjudication?:string;evidence?:string})=>f.adjudication==='confirmed'&&(manual||typeof f.evidence==='string'&&f.evidence.trim())&&(f.fingerprint??hashText(f.summary.trim().toLowerCase()))===input.fingerprint);
    const gate=JSON.parse(String(final.gates_json)).find((g:{id:string;exitCode:number;artifact:string})=>g.id===input.regressionGateId&&g.exitCode===0&&g.artifact===final.artifact_hash);
    if(!finding||!gate)throw new Error('Doğrulanmış bulgu veya başarılı regression gate bulunamadı');
    const origin=hashText(JSON.stringify([jobId,revision,input.reviewRunId??input.manualReviewRound,input.fingerprint]));
    const source=`engineering-learning:${origin}`;
    const body=`Reviewer finding: ${finding.summary}\nReview source: ${manual?'USER_REPORTED':'LOCAL_PROCESS_REPORTED'}\nReviewer evidence: ${finding.evidence??'User-reported finding'}\nOperator-proposed root cause: ${input.rootCause}\nOperator-proposed resolution: ${input.resolution}\nAccepted artifact: ${final.artifact_hash}\nPassing regression gate: ${gate.id}, output hash: ${gate.outputHash}`;
    if(containsCredentialPattern(body))throw new Error('Ders hassas veri içeriyor');
    const existing=db.prepare('SELECT id FROM vault_lessons WHERE project_id=? AND source=?').get(job.project_id,source);
    if(existing){const lesson=getLesson(db,job.project_id,String(existing.id));if(lesson.body!==body)throw new Error('Bu bulgu farklı öğrenme içeriğiyle kayıtlı');db.exec('COMMIT');return {lessonId:lesson.id,created:false,status:lesson.status,trust:'UNTRUSTED_REFERENCE'};}
    const lesson=addLesson(db,job.project_id,{title:`Engineering learning: ${String(finding.severity)} finding`,body,source,keywords:['review','regression','root-cause',String(finding.severity).toLowerCase()]});
    db.exec('COMMIT');return {lessonId:lesson.id,created:true,status:'CANDIDATE',trust:'UNTRUSTED_REFERENCE',artifact:final.artifact_hash};
  }catch(e){db.exec('ROLLBACK');throw e;}
}

interface Trial {taskId:string;trial:number;split:'TRAIN'|'HOLDOUT';baseline:{passed:boolean;tokens:number|null};candidate:{passed:boolean;tokens:number|null}}
export interface ExperimentInput {datasetId:string;datasetHash:string;graderVersion:string;runtime:string;model:string;baselineHash:string;candidateHash:string;source:'FIXTURE'|'USER_REPORTED';trials:Trial[]}
const digest=(value:unknown):value is string=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);

export function compareEngineeringExperiment(input:ExperimentInput) {
  if(!input||![input.datasetHash,input.baselineHash,input.candidateHash].every(digest)||input.baselineHash===input.candidateHash||![input.datasetId,input.graderVersion,input.runtime,input.model].every(value=>text(value,128))||!['FIXTURE','USER_REPORTED'].includes(input.source)||!Array.isArray(input.trials)||!input.trials.length||input.trials.length>1000)throw new Error('Geçerli deney tanımı gerekli');
  const seen=new Set<string>(),splits=new Map<string,string>();
  for(const row of input.trials){
    const valid=(value:Trial['baseline'])=>!!value&&typeof value.passed==='boolean'&&(value.tokens===null||Number.isSafeInteger(value.tokens)&&value.tokens>=0);
    if(!row||!text(row.taskId,128)||!Number.isSafeInteger(row.trial)||row.trial<1||!['TRAIN','HOLDOUT'].includes(row.split)||!valid(row.baseline)||!valid(row.candidate))throw new Error('Geçerli eşleşmiş trial gerekli');
    const key=JSON.stringify([row.taskId,row.trial]);if(seen.has(key)||splits.has(row.taskId)&&splits.get(row.taskId)!==row.split)throw new Error('Duplicate trial veya holdout sızıntısı');
    seen.add(key);splits.set(row.taskId,row.split);
  }
  const holdout=input.trials.filter(row=>row.split==='HOLDOUT');
  if(!holdout.length)throw new Error('Bağımsız holdout gerekli');
  function summarize(side:'baseline'|'candidate'){
    const pass=holdout.filter(row=>row[side].passed).length;
    const tokens=holdout.every(row=>row[side].tokens!==null)?holdout.reduce((sum,row)=>sum+Number(row[side].tokens),0):null;
    return {pass,fail:holdout.length-pass,successRate:pass/holdout.length,tokens:Number.isSafeInteger(tokens)?tokens:null};
  }
  const baseline=summarize('baseline'),candidate=summarize('candidate');
  const holdoutTasks=new Set(holdout.map(row=>row.taskId)).size;
  const improvement=candidate.pass>baseline.pass||candidate.pass===baseline.pass&&candidate.tokens!==null&&baseline.tokens!==null&&candidate.tokens<baseline.tokens;
  const regressions=holdout.filter(row=>row.baseline.passed&&!row.candidate.passed).length;
  return {datasetId:input.datasetId,datasetHash:input.datasetHash,graderVersion:input.graderVersion,runtime:input.runtime,model:input.model,baselineHash:input.baselineHash,candidateHash:input.candidateHash,source:input.source,holdoutTasks,holdoutTrials:holdout.length,trainTrials:input.trials.length-holdout.length,baseline,candidate,regressions,recommendation:holdoutTasks>=3&&regressions===0&&improvement?'REVIEW_CANDIDATE':'RETAIN_BASELINE',automaticPromotion:false,liveBenchmarkVerified:false};
}

export function recordEngineeringExperiment(db:DatabaseSync,input:ExperimentInput) {
  const report=compareEngineeringExperiment(input),id=hashText(JSON.stringify(input));
  db.prepare('INSERT OR IGNORE INTO engineering_experiments VALUES(?,?,?)').run(id,JSON.stringify(report),new Date().toISOString());
  return {id,...report};
}
