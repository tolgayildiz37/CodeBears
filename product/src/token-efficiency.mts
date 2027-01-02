import type {DatabaseSync} from 'node:sqlite';
import {selectUsageRows,summarizeSelectedUsage,type UsageRow} from './usage-observations.mjs';
import {estimateUsageCost,type PriceQuote} from './usage-pricing.mjs';

export function tokenEfficiencyReport(db:DatabaseSync,jobId:string,prices:PriceQuote[]=[]){
 const job=db.prepare('SELECT id,state FROM jobs WHERE id=?').get(jobId);
 if(!job)throw new Error('Kayıtlı iş gerekli');
 if(!Array.isArray(prices))throw new Error('Fiyat listesi gerekli');
 const rows=db.prepare('SELECT * FROM usage_observations WHERE job_id=? ORDER BY id').all(jobId) as UsageRow[];
 const {chosen,ignored}=selectUsageRows(rows);
 const usage=summarizeSelectedUsage(chosen,rows.length,ignored.length);
 const runs=db.prepare(`SELECT r.id,r.stage,r.runtime,r.requested_model,r.state,r.created_at,r.finished_at,
 e.manifest_json,t.summary_json FROM live_codex_runs r LEFT JOIN stage_context_evidence e ON e.run_id=r.id
 LEFT JOIN live_tool_observations t ON t.run_id=r.id WHERE r.job_id=? ORDER BY r.rowid`).all(jobId);
 const stages=runs.map(({manifest_json,summary_json,...run})=>{
  const observed=rows.find(row=>row.id==='live:'+run.id);
  const context=typeof manifest_json==='string'?JSON.parse(manifest_json):null;
  const tools=typeof summary_json==='string'?JSON.parse(summary_json):null;
  return {...run,context,tools,durationMs:typeof run.created_at==='string'&&typeof run.finished_at==='string'?Date.parse(run.finished_at)-Date.parse(run.created_at):null,usage:observed?{
   input:observed.input_tokens,output:observed.output_tokens,cacheRead:observed.cache_read,cacheWrite:observed.cache_write,reasoning:observed.reasoning,inputMinusCacheRead:observed.input_tokens===null||observed.cache_read===null?null:observed.input_tokens-observed.cache_read
  }:null};
 });
 const missingRuns=stages.filter(stage=>stage.usage?.input==null||stage.usage?.output==null).length;
 const total=usage.input.value===null||usage.output.value===null?null:usage.input.value+usage.output.value;
 const costs=chosen.map(row=>{
  const matches=prices.filter(price=>price.provider===row.provider&&price.model===row.model&&Date.parse(price.validFrom)<=Date.parse(row.recorded_at)&&Date.parse(price.validUntil)>Date.parse(row.recorded_at));
  return matches.length===1?estimateUsageCost(db,row.id,matches[0]):null;
 });
 const knownCosts=costs.filter(cost=>cost?.value!=null);
 const currency=knownCosts[0]?.currency??null;
 const complete=chosen.length>0&&missingRuns===0&&knownCosts.length===chosen.length&&knownCosts.every(cost=>cost!.currency===currency);
 return {jobId,state:job.state,usage,stages,missingRuns,totalReportedTokens:total,
  acceptedJobTokens:job.state==='ACCEPTED'&&missingRuns===0?total:null,
  acceptedJobCost:job.state==='ACCEPTED'&&complete?knownCosts.reduce((sum,cost)=>sum+cost!.value!,0):null,
  costCoverage:{known:knownCosts.length,total:chosen.length,currency},billingVerified:false};
}
type Candidate={runtime:'codex'|'opencode';model:string};
type RecommendationInput={stage:'planning'|'implementation'|'review';risk:'low'|'medium'|'high';candidates:Candidate[]};

export function recommendTokenRoute(db:DatabaseSync,input:RecommendationInput){
 if(!input||!['planning','implementation','review'].includes(input.stage)||!['low','medium','high'].includes(input.risk)||!Array.isArray(input.candidates)||!input.candidates.length||input.candidates.length>20||input.candidates.some(candidate=>!candidate||!['codex','opencode'].includes(candidate.runtime)||typeof candidate.model!=='string'||! /^[a-zA-Z0-9._/#-]{1,128}$/.test(candidate.model)))throw new Error('Açık risk, aşama ve model listesi gerekli');
 const candidates=input.candidates.map(candidate=>{
  const rows=db.prepare(`SELECT r.job_id,r.state AS run_state,j.state AS job_state,u.input_tokens,u.output_tokens
   FROM live_codex_runs r JOIN jobs j ON j.id=r.job_id LEFT JOIN usage_observations u ON u.id='live:'||r.id
   WHERE r.runtime=? AND r.requested_model=? AND r.stage=? AND j.state IN ('ACCEPTED','REJECTED','NEEDS_ATTENTION','CANCELLED')`).all(candidate.runtime,candidate.model,input.stage);
  const jobs=[...new Set(rows.map(row=>row.job_id))];
  const acceptedJobs=jobs.filter(job=>rows.some(row=>row.job_id===job&&row.job_state==='ACCEPTED')&&rows.filter(row=>row.job_id===job).length===1&&rows.some(row=>row.job_id===job&&row.run_state==='COMPLETED_UNVERIFIED')).length;
  const complete=rows.every(row=>typeof row.input_tokens==='number'&&typeof row.output_tokens==='number');
  const totals=jobs.map(job=>rows.filter(row=>row.job_id===job).reduce((sum,row)=>sum+Number(row.input_tokens??0)+Number(row.output_tokens??0),0)).sort((a,b)=>a-b);
  const median=complete&&totals.length?(totals[Math.floor((totals.length-1)/2)]+totals[Math.ceil((totals.length-1)/2)])/2:null;
  return {...candidate,samples:jobs.length,acceptedFirstPass:acceptedJobs,acceptanceRate:jobs.length?acceptedJobs/jobs.length:null,medianReportedTokens:median};
 });
 const threshold=input.risk==='low'&&input.stage!=='review'?0.8:1;
 const suitable=candidates.filter(candidate=>candidate.samples>=3&&candidate.acceptanceRate!==null&&candidate.acceptanceRate>=threshold&&candidate.medianReportedTokens!==null)
  .sort((a,b)=>a.medianReportedTokens!-b.medianReportedTokens!||b.acceptanceRate!-a.acceptanceRate!);
 return {stage:input.stage,risk:input.risk,candidates,source:'LOCAL_OUTCOMES_REQUESTED_MODEL',recommendation:suitable[0]??null,
  suggestedEffort:input.risk==='high'||input.stage==='review'?'high':input.risk==='low'&&suitable.length?'low':'medium',
  reason:suitable.length?'MEASURED_TOKEN_EFFICIENCY':'INSUFFICIENT_QUALITY_OR_USAGE_EVIDENCE',automaticRouteChange:false,providerModelVerified:false};
}
