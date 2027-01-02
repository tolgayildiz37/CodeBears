import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {getJob,getDraftSpec} from './store.mjs';
import {assertCurrentStory} from './feature-plan.mjs';
import {invokeMcpTool,type McpInvocation,type McpToolPolicy} from './mcp-tool-adapter.mjs';
import {hashText} from './prompt-contract.mjs';
import {containsCredentialPattern} from './stage-context.mjs';

function taskBinding(db:DatabaseSync,jobId:string){
 const job=getJob(db,jobId),spec=getDraftSpec(db,jobId),story=assertCurrentStory(db,jobId);
 if(!job||!spec||typeof job.revision!=='number')throw new Error('Kayıtlı güncel story ve spec gerekli');
 return {job,specHash:hashText(JSON.stringify({spec,story}))};
}

export async function fetchMcpReference(db:DatabaseSync,jobId:string,revision:number,policy:McpToolPolicy,request:McpInvocation,fetcher?:typeof fetch){
 const before=taskBinding(db,jobId);
 if(before.job.revision!==revision||!['DRAFT','READY'].includes(String(before.job.state)))throw new Error('MCP referansı için güncel DRAFT/READY iş gerekli');
 const response=await invokeMcpTool(policy,request,fetcher);
 if(response.toolError)throw new Error('MCP tool error; görev bağlamı kaydedilmedi');
 const content=JSON.stringify(response.result);
 if(Buffer.byteLength(content)>262144||containsCredentialPattern(content)||hashText(content)!==response.resultHash)throw new Error('MCP referans veri sınırı geçersiz');
 db.exec('BEGIN IMMEDIATE');try{
  const current=taskBinding(db,jobId);
  if(current.job.revision!==revision||current.specHash!==before.specHash||!['DRAFT','READY'].includes(String(current.job.state)))throw new Error('MCP çağrısı sırasında iş değişti');
  const id=randomUUID();db.prepare('INSERT INTO job_mcp_references VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(id,jobId,revision,before.specHash,request.stage,response.serverId,response.tool,response.policyHash,response.resultHash,content,new Date().toISOString());db.exec('COMMIT');
  return {id,jobId,revision,stage:request.stage,serverId:response.serverId,tool:response.tool,protocolVersion:response.protocolVersion,resultHash:response.resultHash,trust:'UNTRUSTED_REFERENCE',acceptanceGranted:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function loadMcpReferences(db:DatabaseSync,jobId:string,stage:string,ids:string[]){
 if(!Array.isArray(ids)||ids.length>12||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'||! /^[a-f0-9-]{36}$/.test(id)))throw new Error('Geçerli MCP referans kimlikleri gerekli');
 const {job,specHash}=taskBinding(db,jobId);
 const started=job.state==='RUNNING'&&db.prepare("SELECT 1 FROM events WHERE job_id=? AND revision=? AND event='LOCAL_RUN_STARTED'").get(jobId,job.revision);
 const items=[];
 for(const id of ids){
  const row=db.prepare('SELECT * FROM job_mcp_references WHERE id=? AND job_id=?').get(id,jobId);
  if(!row||row.spec_hash!==specHash||!(row.job_revision===job.revision||started&&Number(row.job_revision)===Number(job.revision)-1)||typeof row.content_json!=='string'||hashText(row.content_json)!==row.result_hash||containsCredentialPattern(row.content_json))throw new Error('MCP referansı eksik, eski veya değişmiş');
  if(row.stage!==stage)continue;
  items.push({id,serverId:row.server_id,tool:row.tool,resultHash:row.result_hash,content:JSON.parse(row.content_json),trust:'UNTRUSTED_REFERENCE'});
 }
 return {source:'MCP_TOOL',trust:'UNTRUSTED_REFERENCE',items};
}
