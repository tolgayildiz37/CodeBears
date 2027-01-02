import type {DatabaseSync} from 'node:sqlite';
import {selectUsageRows,summarizeSelectedUsage,type UsageRow} from './usage-observations.mjs';
import {fixtureEvaluationReport} from './fixture-evaluation.mjs';

type ReportRow=UsageRow & {project_id:string;project_name:string;job_title:string;live_stage:string|null;runtime:string|null;requested_model:string|null;started_at:string|null;finished_at:string|null};
type Filters={project:string;job:string;provider:string;model:string;stage:string;source:string;from:string;to:string};
const allowed=new Set(['project','job','provider','model','stage','source','from','to']);
export function parseDashboardFilters(search:URLSearchParams):Filters {
 for(const [key,value] of search)if(!allowed.has(key)||value.length>128||search.getAll(key).length>1)throw new Error('Geçersiz filtre');
 const f=Object.fromEntries([...allowed].map(k=>[k,search.get(k)??''])) as Filters;
 if(f.provider&&!['openai','anthropic','runtime_unknown'].includes(f.provider)||f.stage&&!['planning','implementation','review','unknown'].includes(f.stage)||f.source&&!['FIXTURE','USER_IMPORTED','RUNTIME_REPORTED'].includes(f.source))throw new Error('Geçersiz filtre');
 for(const date of [f.from,f.to])if(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date))throw new Error('Geçersiz tarih');
 if(f.from&&f.to&&f.from>f.to)throw new Error('Tarih aralığı geçersiz');
 return f;
}
export function buildDashboardReport(db:DatabaseSync,filters:Filters) {
 const all=db.prepare("SELECT u.*,j.title AS job_title,p.id AS project_id,p.name AS project_name,r.stage AS live_stage,r.runtime,r.requested_model,r.started_at,r.finished_at FROM usage_observations u JOIN jobs j ON j.id=u.job_id JOIN projects p ON p.id=j.project_id LEFT JOIN (SELECT id,job_id,platform_session,stage,runtime,requested_model,created_at AS started_at,finished_at FROM live_codex_runs WHERE state='COMPLETED_UNVERIFIED') r ON u.id='live:'||r.id AND u.job_id=r.job_id AND u.session_id=r.platform_session AND u.stage=r.stage AND u.source='RUNTIME_REPORTED' ORDER BY u.recorded_at DESC,u.id LIMIT 10001").all() as ReportRow[];
 if(all.length>10000)throw new Error('Çok fazla kayıt; rapor oluşturulamadı');
 const old=db.prepare('SELECT u.*,j.title AS job_title,p.id AS project_id,p.name AS project_name FROM usage_events u JOIN jobs j ON j.id=u.job_id JOIN projects p ON p.id=j.project_id ORDER BY u.created_at DESC,u.id LIMIT 10001').all();
 if(old.length>10000)throw new Error('Çok fazla eski kayıt; rapor oluşturulamadı');
 // The old ledger has no request identity or granularity. It cannot safely be merged
 // with newer observations: either ledger may describe the same underlying usage.
 const legacyBase=old.filter(r=>(!filters.project||r.project_id===filters.project)&&(!filters.job||r.job_id===filters.job)&&(!filters.provider||r.provider===filters.provider)&&(!filters.from||String(r.created_at).slice(0,10)>=filters.from)&&(!filters.to||String(r.created_at).slice(0,10)<=filters.to));
 const legacyFiltered=!!(filters.model||filters.stage||(filters.source&&filters.source!=='USER_IMPORTED'));
 const legacyRows=legacyFiltered?[]:legacyBase;
 const legacy={source:'USER_IMPORTED',separateFromTotals:true,overlapUnknown:true,excludedForUnknownDimensions:legacyFiltered?legacyBase.length:0,rows:legacyRows.map(r=>({id:r.id,jobId:r.job_id,jobTitle:r.job_title,projectId:r.project_id,projectName:r.project_name,provider:r.provider,input:r.input_tokens,output:r.output_tokens,cacheRead:r.cache_read,cacheWrite:r.cache_write,recordedAt:r.created_at}))};
 const {chosen,ignored}=selectUsageRows(all);
 const coarse=Boolean(filters.provider||filters.model||filters.stage);
 const within=(r:ReportRow)=> (!filters.project||r.project_id===filters.project)&&(!filters.job||r.job_id===filters.job)&&(!filters.from||r.recorded_at.slice(0,10)>=filters.from)&&(!filters.to||r.recorded_at.slice(0,10)<=filters.to);
 const base=chosen.filter(r=>within(r as ReportRow)) as ReportRow[];
 const attributable=(row:ReportRow)=>row.granularity==='per_model_call'||(row.granularity==='turn_total'&&!!row.live_stage);
 const unattributable=coarse?base.filter(r=>!attributable(r)).length:0;
 const selected=base.filter(r=>(!coarse||attributable(r))&&(!filters.provider||r.provider===filters.provider)&&(!filters.model||r.model===filters.model)&&(!filters.stage||r.stage===filters.stage)&&(!filters.source||r.source===filters.source));
 const scopedIgnored=ignored.filter(r=>within(r as ReportRow));
 const summary=summarizeSelectedUsage(selected,selected.length+scopedIgnored.length,scopedIgnored.length);
 const group=(key:'recorded_at'|'stage')=>{
  const map=new Map<string,ReportRow[]>();for(const row of selected){const label=key==='recorded_at'?row.recorded_at.slice(0,10):attributable(row)?row.stage:'unknown';map.set(label,[...(map.get(label)??[]),row]);}
  return [...map].sort(([a],[b])=>a.localeCompare(b)).map(([label,rows])=>({label,...summarizeSelectedUsage(rows,rows.length,0)}));
 };
 const projects=db.prepare('SELECT id,name FROM projects ORDER BY name').all();
 const jobs=db.prepare('SELECT id,title AS name FROM jobs ORDER BY title').all();
 const evaluationModels=db.prepare('SELECT DISTINCT model FROM fixture_evaluations').all().map(r=>String(r.model));
 const models=[...new Set([...all.filter(attributable).map(r=>r.model),...evaluationModels])].sort();
 const quality=(filters.source&&filters.source!=='FIXTURE')||(filters.stage&&filters.stage!=='review')?[]:fixtureEvaluationReport(db,filters).groups;
 const liveReviews=(filters.source&&filters.source!=='RUNTIME_REPORTED')||(filters.stage&&filters.stage!=='review')||(filters.provider&&filters.provider!=='runtime_unknown')||(filters.model&&filters.model!=='UNKNOWN')?[]:db.prepare('SELECT r.job_id,j.title AS job_title,j.state AS job_state,p.id AS project_id,p.name AS project_name,r.result,r.findings_json,r.recorded_at FROM live_review_observations r JOIN jobs j ON j.id=r.job_id JOIN projects p ON p.id=j.project_id ORDER BY r.recorded_at DESC LIMIT 10000').all().filter(r=>(!filters.project||r.project_id===filters.project)&&(!filters.job||r.job_id===filters.job)&&(!filters.from||String(r.recorded_at).slice(0,10)>=filters.from)&&(!filters.to||String(r.recorded_at).slice(0,10)<=filters.to)).map(r=>({jobId:r.job_id,jobTitle:r.job_title,projectName:r.project_name,jobState:r.job_state,result:r.result,findings:JSON.parse(String(r.findings_json)).length,recordedAt:r.recorded_at}));
 const executionTrace=(filters.source&&filters.source!=='RUNTIME_REPORTED')||(filters.provider&&filters.provider!=='runtime_unknown')||(filters.model&&filters.model!=='UNKNOWN')?[]:db.prepare("SELECT r.id,r.job_id,r.job_revision,r.stage,r.runtime,r.requested_model,r.state,r.failure_code,r.artifact_before,r.artifact_after,r.created_at,r.finished_at,j.title AS job_title,p.id AS project_id,p.name AS project_name,c.prompt_version,c.prompt_hash,c.manifest_json,u.input_tokens,u.output_tokens,v.all_passed,v.gates_json,tools.summary_json AS tool_summary_json FROM live_codex_runs r JOIN jobs j ON j.id=r.job_id JOIN projects p ON p.id=j.project_id LEFT JOIN stage_context_evidence c ON c.run_id=r.id LEFT JOIN usage_observations u ON u.id='live:'||r.id LEFT JOIN live_verification_evidence v ON v.producer_run_id=r.id LEFT JOIN live_tool_observations tools ON tools.run_id=r.id AND tools.output_hash=r.output_hash ORDER BY r.created_at DESC,r.id LIMIT 10001").all().filter(r=>(!filters.project||r.project_id===filters.project)&&(!filters.job||r.job_id===filters.job)&&(!filters.stage||r.stage===filters.stage)&&(!filters.from||String(r.created_at).slice(0,10)>=filters.from)&&(!filters.to||String(r.created_at).slice(0,10)<=filters.to)).map(r=>{
  const manifest=typeof r.manifest_json==='string'?JSON.parse(r.manifest_json):null;
  return {runId:r.id,jobId:r.job_id,revision:r.job_revision,jobTitle:r.job_title,projectName:r.project_name,stage:r.stage,runtime:r.runtime,requestedModel:r.requested_model,actualModel:null,state:r.state,failureCode:r.failure_code,artifactBefore:r.artifact_before,artifactAfter:r.artifact_after,createdAt:r.created_at,durationMs:r.finished_at?Date.parse(String(r.finished_at))-Date.parse(String(r.created_at)):null,promptVersion:r.prompt_version,promptHash:r.prompt_hash,contextHash:manifest?.contextHash??null,contextBytes:manifest?.bytes??null,contextBudget:manifest?.byteBudget??null,inputTokens:r.input_tokens,outputTokens:r.output_tokens,verificationPassed:r.all_passed===null?null:r.all_passed===1,gateCount:typeof r.gates_json==='string'?JSON.parse(r.gates_json).length:null,toolSummary:typeof r.tool_summary_json==='string'?JSON.parse(r.tool_summary_json):null};
 });
 const calls=selected.filter(r=>r.granularity==='per_model_call'),eligible=calls.filter(r=>r.cache_read!==null),hits=eligible.filter(r=>(r.cache_read??0)>0).length;
 const cacheRequests={hits,eligible:eligible.length,total:calls.length,ratio:eligible.length?hits/eligible.length:null};
 const heatmap=[...new Set(calls.map(r=>r.recorded_at.slice(0,10)))].sort().slice(-14).map(date=>({date,stages:['planning','implementation','review','unknown'].map(stage=>{const rows=calls.filter(r=>r.recorded_at.slice(0,10)===date&&r.stage===stage);return {stage,count:rows.length,input:summarizeSelectedUsage(rows,rows.length,0).input.value};})}));
 return {version:1,filters,summary,legacy,unattributable,cacheRequests,heatmap,updatedAt:selected.reduce<string|null>((a,r)=>!a||r.recorded_at>a?r.recorded_at:a,null),daily:group('recorded_at'),stages:group('stage'),projects,jobs,models,quality,liveReviews,executionTrace,rows:selected.map(r=>({id:r.id,jobId:r.job_id,jobTitle:r.job_title,projectId:r.project_id,projectName:r.project_name,granularity:r.granularity,runtime:r.runtime,requestedModel:r.requested_model,provider:attributable(r)?r.provider:null,model:attributable(r)?r.model:null,stage:attributable(r)?r.stage:null,source:r.source,input:r.input_tokens,output:r.output_tokens,cacheRead:r.cache_read,cacheWrite:r.cache_write,reasoning:r.reasoning,durationMs:r.started_at&&r.finished_at?Date.parse(r.finished_at)-Date.parse(r.started_at):null,recordedAt:r.recorded_at})),notice:'İçe aktarılan, fixture ve süreç bildirimidir; gerçek sağlayıcı/fatura kanıtı değildir. Eski defter toplamdan ayrıdır; tarih kayıt zamanıdır.'} as const;
}
export function reportCsv(report:ReturnType<typeof buildDashboardReport>) {
 const columns=['projectName','jobTitle','jobId','recordedAt','granularity','runtime','requestedModel','provider','model','stage','source','input','output','cacheRead','cacheWrite','reasoning','durationMs'] as const;
 const cell=(value:unknown)=>{let text=value===null||value===undefined?'':String(value);if(/^[\t\r\n]/.test(text)||/^[\t\r\n ]*[=+\-@]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
 return '\uFEFF'+columns.map(cell).join(',')+'\r\n'+report.rows.map(row=>columns.map(c=>cell(row[c])).join(',')).join('\r\n')+'\r\n';
}
