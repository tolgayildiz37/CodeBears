import type { DatabaseSync } from 'node:sqlite';
type UsagePayload = { input_tokens?: unknown; output_tokens?: unknown; input_tokens_details?: {cached_tokens?: unknown; cache_write_tokens?: unknown}; output_tokens_details?: {reasoning_tokens?: unknown}; cache_read_input_tokens?: unknown; cache_creation_input_tokens?: unknown };
export type NormalizedUsage = { source:string; input:number|null; output:number|null; cacheRead:number|null; cacheWrite:number|null; total:number|null };
type UsageRow = { input_tokens:number|null; output_tokens:number|null; cache_read:number|null; cache_write:number|null };
type UsageImport = {id:string; jobId:string; provider:string; usage:UsagePayload};
function count(value: unknown): number | null { return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0 ? value : null; }
export function normalizeUsage(provider: string, usage: UsagePayload | null): NormalizedUsage {
  if (!usage || typeof usage !== 'object') return { source:provider, input:null, output:null, cacheRead:null, cacheWrite:null, total:null };
  if (provider === 'openai' || provider === 'runtime_unknown') {
    const input=count(usage.input_tokens), output=count(usage.output_tokens), cacheRead=count(usage.input_tokens_details?.cached_tokens),cacheWrite=count(usage.input_tokens_details?.cache_write_tokens);
    if (input !== null && cacheRead !== null && cacheRead > input) throw new Error('Cache input toplamını aşamaz');
    if(input!==null&&cacheRead!==null&&cacheWrite!==null&&cacheRead+cacheWrite>input)throw new Error('Cache bileşenleri input toplamını aşamaz');
    if(input!==null&&output!==null&&!Number.isSafeInteger(input+output))throw new Error('Token toplamı sayı aralığını aşıyor');
    return { source:provider,input,output,cacheRead,cacheWrite,total:input === null || output === null ? null : input+output };
  }
  if (provider === 'anthropic') {
    const uncached=count(usage.input_tokens), read=count(usage.cache_read_input_tokens), write=count(usage.cache_creation_input_tokens), output=count(usage.output_tokens);
    const input=uncached !== null && read !== null && write !== null ? uncached+read+write : null;
    if(input!==null&&(!Number.isSafeInteger(input)||(output!==null&&!Number.isSafeInteger(input+output))))throw new Error('Token toplamı sayı aralığını aşıyor');
    return { source:provider,input,output,cacheRead:read,cacheWrite:write,total:input === null || output === null ? null : input+output };
  }
  return { source:provider,input:null,output:null,cacheRead:null,cacheWrite:null,total:null };
}
export function cacheReadRatio(rows: NormalizedUsage[]) {
  const eligible=rows.filter((x): x is NormalizedUsage & {input:number;cacheRead:number}=>x.input!==null && x.input>0 && x.cacheRead!==null);
  const input=eligible.reduce((a,x)=>a+x.input,0), read=eligible.reduce((a,x)=>a+x.cacheRead,0);
  return { ratio:input ? read/input : null, eligible:eligible.length, observed:rows.length };
}
export function recordImportedUsage(db: DatabaseSync, { id, jobId, provider, usage }: UsageImport) {
  if (!id || !jobId || !['openai','anthropic'].includes(provider)) throw new Error('id, jobId ve desteklenen provider gerekli');
  const u=normalizeUsage(provider,usage);
  if (u.input===null && u.output===null && u.cacheRead===null && u.cacheWrite===null) throw new Error('Bilinen kullanım alanı yok');
  db.prepare('INSERT INTO usage_events VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id,jobId,provider,'USER_IMPORTED',u.input,u.output,u.cacheRead,u.cacheWrite,new Date().toISOString());
  return u;
}
export function usageSummary(db: DatabaseSync, provider: string | null) {
  if (provider && !['openai','anthropic'].includes(provider)) throw new Error('Desteklenmeyen provider');
  const rows=(provider ? db.prepare('SELECT input_tokens,output_tokens,cache_read,cache_write FROM usage_events WHERE provider=?').all(provider) : db.prepare('SELECT input_tokens,output_tokens,cache_read,cache_write FROM usage_events').all()) as UsageRow[];
  const sum=(key: keyof UsageRow)=>{const known=rows.filter(r=>r[key]!==null);return {value:known.length ? known.reduce((a,r)=>a+(r[key] ?? 0),0) : null,known:known.length,total:rows.length};};
  const input=sum('input_tokens'), output=sum('output_tokens'), cacheRead=sum('cache_read');
  const eligible=rows.filter(r=>r.input_tokens!==null && r.input_tokens>0 && r.cache_read!==null);
  const total=eligible.reduce((a,r)=>a+(r.input_tokens??0),0), cached=eligible.reduce((a,r)=>a+(r.cache_read??0),0);
  return { events:rows.length,input,output,cacheRead,cacheReadRatio:total ? cached/total : null,cacheRatioCoverage:{eligible:eligible.length,total:rows.length},cost:null,costReason:'Fiyat ve fatura verisi yok' };
}
