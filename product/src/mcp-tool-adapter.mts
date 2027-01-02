import {containsCredentialPattern} from './stage-context.mjs';
import {hashText} from './prompt-contract.mjs';

type Stage='planning'|'implementation'|'review';
export interface McpToolPolicy {serverId:string;endpoint:string;protocolVersion:string;acceptedVersions?:string[];tools:Array<{name:string;stages:Stage[];requireReadOnlyHint?:boolean}>;maxResponseBytes:number;timeoutSeconds:number;auth:'NONE'|'ENV_BEARER'}
export interface McpInvocation {serverId:string;tool:string;stage:Stage;arguments:Record<string,unknown>;allowNetwork:boolean;allowTool:boolean}

export function authorizeMcpInvocation(policy:McpToolPolicy,request:McpInvocation) {
  if(!policy||!request||typeof policy.serverId!=='string'||! /^[A-Za-z0-9._-]{1,80}$/.test(policy.serverId)||policy.serverId!==request.serverId||!/^\d{4}-\d{2}-\d{2}$/.test(policy.protocolVersion)||!['NONE','ENV_BEARER'].includes(policy.auth)||!Number.isSafeInteger(policy.maxResponseBytes)||policy.maxResponseBytes<1024||policy.maxResponseBytes>262144||!Number.isSafeInteger(policy.timeoutSeconds)||policy.timeoutSeconds<1||policy.timeoutSeconds>60)throw new Error('Geçerli MCP policy gerekli');
  const endpoint=new URL(policy.endpoint);
  if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password||endpoint.hash||endpoint.search)throw new Error('Açık HTTPS MCP endpoint gerekli');
  if(!Array.isArray(policy.tools)||!policy.tools.length||policy.tools.length>30||policy.tools.some(tool=>!tool||typeof tool.name!=='string'||! /^[A-Za-z0-9._-]{1,128}$/.test(tool.name)||!Array.isArray(tool.stages)||!tool.stages.length||tool.stages.some(stage=>!['planning','implementation','review'].includes(stage)))||new Set(policy.tools.map(tool=>tool.name)).size!==policy.tools.length)throw new Error('Geçerli MCP tool allowlist gerekli');
 if(policy.acceptedVersions!==undefined&&(!Array.isArray(policy.acceptedVersions)||policy.acceptedVersions.length>5||policy.acceptedVersions.some(version=>typeof version!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(version))))throw new Error('Geçerli açık MCP sürüm listesi gerekli');
 if(policy.tools.some(tool=>tool.requireReadOnlyHint!==undefined&&typeof tool.requireReadOnlyHint!=='boolean'))throw new Error('Geçerli MCP read-only politikası gerekli');
  if(request.allowNetwork!==true||request.allowTool!==true||!policy.tools.some(tool=>tool.name===request.tool&&tool.stages.includes(request.stage)))throw new Error('MCP tool veya aşama yetkili değil');
  if(!request.arguments||typeof request.arguments!=='object'||Array.isArray(request.arguments))throw new Error('MCP arguments nesnesi gerekli');
  const serialized=JSON.stringify(request.arguments);
  if(Buffer.byteLength(serialized)>32768||containsCredentialPattern(serialized))throw new Error('MCP arguments büyük veya hassas');
  return {endpoint:endpoint.href,argumentsHash:hashText(serialized),policyHash:hashText(JSON.stringify(policy))};
}

/** A deliberately small schema subset; unfamiliar validation keywords fail closed. */
export function validateMcpArguments(schema:unknown,value:unknown,depth=0):boolean {
  if(!schema||typeof schema!=='object'||Array.isArray(schema)||depth>8)return false;
  const s=schema as Record<string,unknown>;
  const keys=new Set(['type','properties','required','additionalProperties','items','enum','description','title','default','$schema','minLength','maxLength','minimum','maximum','minItems','maxItems','const']);
  if(Object.keys(s).some(key=>!keys.has(key)))return false;
  if(s.enum!==undefined&&(!Array.isArray(s.enum)||!s.enum.some(item=>JSON.stringify(item)===JSON.stringify(value))))return false;
  if(s.const!==undefined&&JSON.stringify(value)!==JSON.stringify(s.const))return false;
  if(s.type==='object'){
    if(!value||typeof value!=='object'||Array.isArray(value)||!s.properties||typeof s.properties!=='object'||Array.isArray(s.properties)||s.additionalProperties!==undefined&&s.additionalProperties!==false)return false;
    const data=value as Record<string,unknown>,properties=s.properties as Record<string,unknown>;
    if(s.required!==undefined&&(!Array.isArray(s.required)||s.required.some(key=>typeof key!=='string'||!Object.hasOwn(data,key))))return false;
    return Object.entries(data).every(([key,item])=>Object.hasOwn(properties,key)&&validateMcpArguments(properties[key],item,depth+1));
  }
  const within=(n:number,min:unknown,max:unknown)=>(min===undefined||typeof min==='number'&&Number.isFinite(min)&&n>=min)&&(max===undefined||typeof max==='number'&&Number.isFinite(max)&&n<=max);
  if(s.type==='array')return Array.isArray(value)&&value.length<=100&&within(value.length,s.minItems,s.maxItems)&&value.every(item=>validateMcpArguments(s.items,item,depth+1));
  if(s.type==='integer')return typeof value==='number'&&Number.isSafeInteger(value)&&within(value,s.minimum,s.maximum);
  if(s.type==='number')return typeof value==='number'&&Number.isFinite(value)&&within(value,s.minimum,s.maximum);
  if(s.type==='null')return value===null;
  if(s.type==='string')return typeof value==='string'&&within([...value].length,s.minLength,s.maxLength);
  return s.type==='boolean'&&typeof value==='boolean';
}

/** Read bounded JSON or a finite response event from a Streamable HTTP SSE stream. */
export async function readMcpResponse(response:Response,id:unknown,maxBytes:number) {
 const contentType=response.headers.get('content-type')??'';
 const sse=contentType.includes('text/event-stream');
 if(!response.ok||!response.body||!sse&&!contentType.includes('application/json'))throw new Error('MCP JSON veya SSE yanıtı gerekli');
 const reader=response.body.getReader(),decoder=new TextDecoder();let size=0,buffer='',events=0;
 const decode=(text:string)=>{
  const message=JSON.parse(text);if(!message||message.jsonrpc!=='2.0')throw new Error('MCP JSON-RPC şeması uyuşmuyor');
  if(message.id===undefined&&typeof message.method==='string')return {notification:true as const};
  if(message.id!==id||message.error||!Object.hasOwn(message,'result'))throw new Error('MCP response sözleşmesi uyuşmuyor');
  return {notification:false as const,result:message.result};
 };
 const event=(frame:string)=>frame.split(/\r?\n/).filter(line=>line.startsWith('data:')).map(line=>line.slice(5).replace(/^ /,'')).join('\n');
 try{
  while(true){
   const item=await reader.read();if(item.done)break;size+=item.value.length;if(size>maxBytes)throw new Error('MCP response bütçesi aşıldı');buffer+=decoder.decode(item.value,{stream:true});
   if(sse){let match:RegExpExecArray|null;while((match=/\r?\n\r?\n/.exec(buffer))){const frame=buffer.slice(0,match.index);buffer=buffer.slice(match.index+match[0].length);const payload=event(frame);if(!payload)continue;if(++events>100)throw new Error('MCP SSE event bütçesi aşıldı');const decoded=decode(payload);if(!decoded.notification)return decoded.result;}}
  }
  buffer+=decoder.decode();const payload=sse?event(buffer):buffer;
  if(payload.trim()){const decoded=decode(payload);if(!decoded.notification)return decoded.result;}
  throw new Error('MCP terminal response eksik');
 }finally{await reader.cancel().catch(()=>{});}
}

/** Explicit, bounded Streamable HTTP JSON/SSE transport; redirects fail closed. */
export async function invokeMcpTool(policy:McpToolPolicy,request:McpInvocation,fetcher:typeof fetch=fetch) {
  const authorization=authorizeMcpInvocation(policy,request);
  const timeout=AbortSignal.timeout(policy.timeoutSeconds*1000);
  const headers:Record<string,string>={'Content-Type':'application/json','Accept':'application/json, text/event-stream'};
  if(policy.auth==='ENV_BEARER'){
    const token=process.env.CODEBEARS_MCP_TOKEN;if(!token||/[\r\n]/.test(token))throw new Error('Açık MCP bearer credential gerekli');headers.Authorization=`Bearer ${token}`;
  }
  async function send(message:Record<string,unknown>,notification=false) {
    const response=await fetcher(authorization.endpoint,{method:'POST',headers:{...headers},body:JSON.stringify(message),redirect:'error',signal:timeout});
    if(notification){if(response.status!==202&&response.status!==204)throw new Error('MCP notification kabul edilmedi');return null;}
    const session=response.headers.get('mcp-session-id');if(session){if(!/^[\x21-\x7e]{1,256}$/.test(session))throw new Error('Geçersiz MCP session');if(headers['Mcp-Session-Id']&&headers['Mcp-Session-Id']!==session)throw new Error('MCP session değişti');headers['Mcp-Session-Id']=session;}
    return readMcpResponse(response,message.id,policy.maxResponseBytes);
  }
  const initial=await send({jsonrpc:'2.0',id:1,method:'initialize',params:{protocolVersion:policy.protocolVersion,capabilities:{},clientInfo:{name:'CodeBears',version:'0.11.0'}}});
  if(![policy.protocolVersion,...(policy.acceptedVersions??[])].includes(initial?.protocolVersion)||!initial?.capabilities?.tools)throw new Error('MCP tool yeteneği veya sürümü uyuşmuyor');
  headers['MCP-Protocol-Version']=initial.protocolVersion;
  await send({jsonrpc:'2.0',method:'notifications/initialized'},true);
  let tool:any,cursor:string|undefined,requestId=2;const cursors=new Set<string>();
  for(let page=0;page<5;page++){
    const listed=await send({jsonrpc:'2.0',id:requestId++,method:'tools/list',params:cursor?{cursor}:{}});
    if(!Array.isArray(listed?.tools)||listed.tools.length>500)throw new Error('Geçerli MCP tool listesi gerekli');
    tool=listed.tools.find((entry:{name:string})=>entry?.name===request.tool);if(tool)break;
    cursor=listed.nextCursor;if(!cursor)break;if(typeof cursor!=='string'||cursor.length>512||cursors.has(cursor))throw new Error('MCP pagination cursor geçersiz');cursors.add(cursor);
  }
  const requiredHint=policy.tools.find(entry=>entry.name===request.tool)?.requireReadOnlyHint!==false;
  if(!tool||requiredHint&&tool.annotations?.readOnlyHint!==true)throw new Error('MCP tool keşfi veya read-only bildirimi uyuşmuyor');
  if(!validateMcpArguments(tool.inputSchema,request.arguments))throw new Error('MCP tool input schema uyuşmuyor veya desteklenmiyor');
  const result=await send({jsonrpc:'2.0',id:requestId,method:'tools/call',params:{name:request.tool,arguments:request.arguments}});
  const serialized=JSON.stringify(result);
  if(containsCredentialPattern(serialized))throw new Error('MCP çıktı bilinen credential deseni içeriyor');
  return {serverId:policy.serverId,tool:request.tool,stage:request.stage,protocolVersion:initial.protocolVersion,policyHash:authorization.policyHash,argumentsHash:authorization.argumentsHash,resultHash:hashText(serialized),result,toolError:result?.isError===true,readOnlyHint:tool.annotations?.readOnlyHint===true,trust:'UNTRUSTED_REFERENCE',readOnlyExecutionVerified:false,acceptanceGranted:false};
}
