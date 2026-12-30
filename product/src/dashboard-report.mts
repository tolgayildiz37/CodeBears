import type {DatabaseSync} from 'node:sqlite';
import {selectUsageRows,summarizeSelectedUsage,type UsageRow} from './usage-observations.mjs';
import {fixtureEvaluationReport} from './fixture-evaluation.mjs';

type ReportRow=UsageRow & {project_id:string;project_name:string;job_title:string};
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
 const all=db.prepare('SELECT u.*,j.title AS job_title,p.id AS project_id,p.name AS project_name FROM usage_observations u JOIN jobs j ON j.id=u.job_id JOIN projects p ON p.id=j.project_id ORDER BY u.recorded_at DESC,u.id LIMIT 10001').all() as ReportRow[];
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
 const unattributable=coarse?base.filter(r=>r.granularity!=='per_model_call').length:0;
 const selected=base.filter(r=>(!coarse||r.granularity==='per_model_call')&&(!filters.provider||r.provider===filters.provider)&&(!filters.model||r.model===filters.model)&&(!filters.stage||r.stage===filters.stage)&&(!filters.source||r.source===filters.source));
 const scopedIgnored=ignored.filter(r=>within(r as ReportRow));
 const summary=summarizeSelectedUsage(selected,selected.length+scopedIgnored.length,scopedIgnored.length);
 const group=(key:'recorded_at'|'stage')=>{
  const map=new Map<string,ReportRow[]>();for(const row of selected){const label=key==='recorded_at'?row.recorded_at.slice(0,10):row.granularity==='per_model_call'?row.stage:'unknown';map.set(label,[...(map.get(label)??[]),row]);}
  return [...map].sort(([a],[b])=>a.localeCompare(b)).map(([label,rows])=>({label,...summarizeSelectedUsage(rows,rows.length,0)}));
 };
 const projects=db.prepare('SELECT id,name FROM projects ORDER BY name').all();
 const jobs=db.prepare('SELECT id,title AS name FROM jobs ORDER BY title').all();
 const evaluationModels=db.prepare('SELECT DISTINCT model FROM fixture_evaluations').all().map(r=>String(r.model));
 const models=[...new Set([...all.filter(r=>r.granularity==='per_model_call').map(r=>r.model),...evaluationModels])].sort();
 const quality=(filters.source&&filters.source!=='FIXTURE')||(filters.stage&&filters.stage!=='review')?[]:fixtureEvaluationReport(db,filters).groups;
 const calls=selected.filter(r=>r.granularity==='per_model_call'),eligible=calls.filter(r=>r.cache_read!==null),hits=eligible.filter(r=>(r.cache_read??0)>0).length;
 const cacheRequests={hits,eligible:eligible.length,total:calls.length,ratio:eligible.length?hits/eligible.length:null};
 const heatmap=[...new Set(calls.map(r=>r.recorded_at.slice(0,10)))].sort().slice(-14).map(date=>({date,stages:['planning','implementation','review','unknown'].map(stage=>{const rows=calls.filter(r=>r.recorded_at.slice(0,10)===date&&r.stage===stage);return {stage,count:rows.length,input:summarizeSelectedUsage(rows,rows.length,0).input.value};})}));
 return {version:1,filters,summary,legacy,unattributable,cacheRequests,heatmap,updatedAt:selected.reduce<string|null>((a,r)=>!a||r.recorded_at>a?r.recorded_at:a,null),daily:group('recorded_at'),stages:group('stage'),projects,jobs,models,quality,rows:selected.map(r=>({id:r.id,jobId:r.job_id,jobTitle:r.job_title,projectId:r.project_id,projectName:r.project_name,granularity:r.granularity,provider:r.granularity==='per_model_call'?r.provider:null,model:r.granularity==='per_model_call'?r.model:null,stage:r.granularity==='per_model_call'?r.stage:null,source:r.source,input:r.input_tokens,output:r.output_tokens,cacheRead:r.cache_read,cacheWrite:r.cache_write,reasoning:r.reasoning,recordedAt:r.recorded_at})),notice:'İçe aktarılan, fixture ve süreç bildirimidir; gerçek sağlayıcı/fatura kanıtı değildir. Eski defter toplamdan ayrıdır; tarih kayıt zamanıdır.'} as const;
}
export function reportCsv(report:ReturnType<typeof buildDashboardReport>) {
 const columns=['projectName','jobTitle','jobId','recordedAt','granularity','provider','model','stage','source','input','output','cacheRead','cacheWrite','reasoning'] as const;
 const cell=(value:unknown)=>{let text=value===null||value===undefined?'':String(value);if(/^[\t\r\n]/.test(text)||/^[\t\r\n ]*[=+\-@]/.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';};
 return '\uFEFF'+columns.map(cell).join(',')+'\r\n'+report.rows.map(row=>columns.map(c=>cell(row[c])).join(',')).join('\r\n')+'\r\n';
}
