import type {DatabaseSync,SQLInputValue} from 'node:sqlite';
import {normalizeUsage} from './usage.mjs';

type Grain='job_total'|'session_total'|'turn_total'|'per_model_call'|'unknown';
export interface UsageObservationInput {id:string;jobId:string;granularity:Grain;sessionId?:string;turnId?:string;requestId?:string;provider:'openai'|'anthropic'|'runtime_unknown';model:string;stage:'planning'|'implementation'|'review'|'unknown';source:'USER_IMPORTED'|'FIXTURE'|'RUNTIME_REPORTED';usage:Parameters<typeof normalizeUsage>[1];expectedRevision?:number}
export type UsageRow={id:string;job_id:string;granularity:Grain;session_id:string;turn_id:string;request_id:string;provider:string;model:string;stage:string;source:string;revision:number;input_tokens:number|null;output_tokens:number|null;cache_read:number|null;cache_write:number|null;reasoning:number|null;recorded_at:string};
type Row=UsageRow;
const identifier=(x:unknown):x is string=>typeof x==='string' && /^[a-zA-Z0-9._:@/-]{1,128}$/.test(x);
function sanitize(input:UsageObservationInput) {
 if(!input||!identifier(input.id)||!identifier(input.jobId)||!['job_total','session_total','turn_total','per_model_call','unknown'].includes(input.granularity)||!['openai','anthropic','runtime_unknown'].includes(input.provider)||!identifier(input.model)||!['planning','implementation','review','unknown'].includes(input.stage)||!['USER_IMPORTED','FIXTURE','RUNTIME_REPORTED'].includes(input.source))throw new Error('Geçersiz kullanım kaydı');
 const session=input.sessionId??'',turn=input.turnId??'',request=input.requestId??'';
 if([session,turn,request].some(x=>x!==''&&!identifier(x)))throw new Error('Geçersiz ilişki kimliği');
 if(input.granularity==='job_total'&&(session||turn||request) || input.granularity==='session_total'&&(!session||turn||request) || input.granularity==='turn_total'&&(!session||!turn||request) || input.granularity==='per_model_call'&&(!session||!turn||!request)) throw new Error('Granularity ve ilişki kimlikleri uyuşmuyor');
 const u=normalizeUsage(input.provider,input.usage);
 if(u.input===null&&u.output===null&&u.cacheRead===null&&u.cacheWrite===null)throw new Error('Bilinen kullanım alanı yok');
 const details=input.usage as {output_tokens_details?:{reasoning_tokens?:unknown}}|null;
 const value=details?.output_tokens_details?.reasoning_tokens;
 const reasoning=typeof value==='number'&&Number.isSafeInteger(value)&&value>=0?value:null;
 if(reasoning!==null && u.output!==null && reasoning>u.output)throw new Error('Reasoning output toplamını aşamaz');
 return {session,turn,request,u,reasoning};
}
export function saveUsageObservation(db:DatabaseSync,input:UsageObservationInput) {
 const {session,turn,request,u,reasoning}=sanitize(input),now=new Date().toISOString();
 const values={input:u.input,output:u.output,cacheRead:u.cacheRead,cacheWrite:u.cacheWrite,reasoning};
 db.exec('BEGIN IMMEDIATE');
 try {
  if(!db.prepare('SELECT 1 FROM jobs WHERE id=?').get(input.jobId))throw new Error('İş bulunamadı');
  const previous=db.prepare('SELECT * FROM usage_observations WHERE id=?').get(input.id) as Row|undefined;
  if(previous) {
   if(previous.job_id!==input.jobId||previous.granularity!==input.granularity||previous.session_id!==session||previous.turn_id!==turn||previous.request_id!==request||previous.provider!==input.provider||previous.model!==input.model||previous.stage!==input.stage||previous.source!==input.source)throw new Error('Kullanım kimliği başka kapsamla eşleşiyor');
   const same=previous.input_tokens===u.input&&previous.output_tokens===u.output&&previous.cache_read===u.cacheRead&&previous.cache_write===u.cacheWrite&&previous.reasoning===reasoning;
   if(same){db.exec('COMMIT');return {status:'DUPLICATE',id:input.id,revision:previous.revision,values} as const;}
   if(input.expectedRevision!==previous.revision)throw new Error('Kullanım revision eski veya eksik');
   const updated=db.prepare('UPDATE usage_observations SET revision=revision+1,input_tokens=?,output_tokens=?,cache_read=?,cache_write=?,reasoning=?,recorded_at=? WHERE id=? AND revision=?').run(u.input,u.output,u.cacheRead,u.cacheWrite,reasoning,now,input.id,previous.revision);
   if(updated.changes!==1)throw new Error('Kullanım revision değişti');
   db.prepare('INSERT INTO usage_observation_history VALUES(?,?,?,?)').run(input.id,previous.revision+1,JSON.stringify(values),now);db.exec('COMMIT');
   return {status:'CORRECTED',id:input.id,revision:previous.revision+1,values} as const;
  }
  if(input.expectedRevision!==undefined)throw new Error('Yeni kullanım kaydında revision verilmemeli');
  db.prepare('INSERT INTO usage_observations VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(input.id,input.jobId,input.granularity,session,turn,request,input.provider,input.model,input.stage,input.source,0,u.input,u.output,u.cacheRead,u.cacheWrite,reasoning,now);
  db.prepare('INSERT INTO usage_observation_history VALUES(?,?,?,?)').run(input.id,0,JSON.stringify(values),now);db.exec('COMMIT');return {status:'RECORDED',id:input.id,revision:0,values} as const;
 }catch(e){db.exec('ROLLBACK');throw e;}
}

/** Prefer the broadest reported total within each hierarchy; never add parent and child. */
export function selectUsageRows(rows:Row[]) {
 const chosen:Row[]=[],ignored:Row[]=[];
 for(const job of new Set(rows.map(r=>r.job_id))) {
  const all=rows.filter(r=>r.job_id===job),jobTotal=all.find(r=>r.granularity==='job_total');
  if(jobTotal){chosen.push(jobTotal);ignored.push(...all.filter(r=>r!==jobTotal));continue;}
  ignored.push(...all.filter(r=>r.granularity==='unknown'));
  for(const session of new Set(all.filter(r=>r.session_id&&r.granularity!=='unknown').map(r=>r.session_id))) {
   const s=all.filter(r=>r.session_id===session&&r.granularity!=='unknown'),sessionTotal=s.find(r=>r.granularity==='session_total');
   if(sessionTotal){chosen.push(sessionTotal);ignored.push(...s.filter(r=>r!==sessionTotal));continue;}
   for(const turn of new Set(s.map(r=>r.turn_id).filter(Boolean))) {
    const t=s.filter(r=>r.turn_id===turn),turnTotal=t.find(r=>r.granularity==='turn_total');
    if(turnTotal){chosen.push(turnTotal);ignored.push(...t.filter(r=>r!==turnTotal));}else chosen.push(...t.filter(r=>r.granularity==='per_model_call'));
   }
  }
 }
 return {chosen,ignored};
}
export function summarizeSelectedUsage(chosen:Row[],observations:number,ignored:number) {
 const sum=(field:'input_tokens'|'output_tokens'|'cache_read'|'cache_write'|'reasoning')=>{
  const known=chosen.filter(r=>r[field]!==null),n=known.reduce((v,r)=>v+(r[field]??0),0);
  if(!Number.isSafeInteger(n))throw new Error('Kullanım toplamı güvenli sayı aralığını aşıyor');
  return {value:known.length===chosen.length&&chosen.length?n:null,knownValue:known.length?n:null,known:known.length,total:chosen.length};
 };
 const eligible=chosen.filter(r=>r.input_tokens!==null&&r.input_tokens>0&&r.cache_read!==null);
 const input=eligible.reduce((a,r)=>a+(r.input_tokens??0),0),cached=eligible.reduce((a,r)=>a+(r.cache_read??0),0);
 return {source:'LOCAL_USAGE_RECORDS',observations,selected:chosen.length,excludedOverlappingOrUnknown:ignored,selection:'BROADEST_REPORTED_TOTAL',input:sum('input_tokens'),output:sum('output_tokens'),cacheRead:sum('cache_read'),cacheWrite:sum('cache_write'),reasoning:sum('reasoning'),cacheReadRatio:input?cached/input:null,cacheRatioCoverage:{eligible:eligible.length,total:chosen.length},estimatedCost:null,costReason:'Fiyat veya fatura koşulları doğrulanmadı'} as const;
}
export function summarizeUsageObservations(db:DatabaseSync,jobId?:string) {
 const rows=(jobId?db.prepare('SELECT * FROM usage_observations WHERE job_id=? ORDER BY id').all(jobId):db.prepare('SELECT * FROM usage_observations ORDER BY id').all()) as Row[];
 const {chosen,ignored}=selectUsageRows(rows);
 return summarizeSelectedUsage(chosen,rows.length,ignored.length);
}
export function getUsageObservation(db:DatabaseSync,id:string) {return db.prepare('SELECT * FROM usage_observations WHERE id=?').get(id) as Row|undefined;}
