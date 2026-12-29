import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { realpathSync } from 'node:fs';
import { isAbsolute, join, relative, sep } from 'node:path';
import type { Stage } from './config.mjs';

export interface RuntimeRequest { jobId:string; stage:Stage; principalRef:string; policyVersion:string; workspace:string; contextFile:string; prompt:string }
export interface RuntimeAuthority { authorize(request:RuntimeRequest):Promise<boolean> }
export class DenyRuntimeAuthority implements RuntimeAuthority { async authorize():Promise<boolean>{return false;} }
export interface ProcessObservation { exitCode:number|null; stdout:string }
export interface RuntimeRunner { run(runtime:'codex'|'opencode',request:RuntimeRequest):Promise<ProcessObservation> }

/** Docker runner never exposes network, credentials, host root, or Docker socket to the agent. */
export class NetworklessDockerRunner implements RuntimeRunner {
 constructor(private readonly imageId:string,private readonly allowedRoot:string,private readonly timeoutMs=60000) {
  if(!/^sha256:[a-f0-9]{64}$/.test(imageId))throw new Error('Sabit image ID gerekli');
  if(!Number.isSafeInteger(timeoutMs)||timeoutMs<1000||timeoutMs>60000)throw new Error('Geçersiz süre sınırı');
 }
 async run(runtime:'codex'|'opencode',request:RuntimeRequest):Promise<ProcessObservation> {
  const root=realpathSync(this.allowedRoot),workspace=realpathSync(request.workspace),rel=relative(root,workspace);
  if(!rel || rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||workspace.includes(','))throw new Error('Workspace sınırı dışında');
  if(isAbsolute(request.contextFile) || request.contextFile.split(/[\\/]/).includes('..'))throw new Error('Geçersiz context yolu');
  const context=realpathSync(join(workspace,request.contextFile)), contextRel=relative(workspace,context);
  if(!contextRel||contextRel==='..'||contextRel.startsWith('..'+sep)||isAbsolute(contextRel))throw new Error('Context workspace dışında');
  const readonly=request.stage==='review'?',readonly':'';
  const cliArgs=runtime==='codex'?['exec','--json','-']:['run','--format','json','--standalone','--file',`/workspace/${contextRel.replaceAll('\\','/')}`,'Follow the attached task specification.'];
  const runId=randomUUID(),name=`codebears-run-${runId}`;
  const args=['run','--rm','--name',name,'--label',`io.codebears.run=${runId}`,'--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','512m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--mount',`type=bind,src=${workspace},dst=/workspace${readonly}`,'--workdir','/workspace','--entrypoint',runtime,this.imageId,...cliArgs];
  try {
   const stdout=execFileSync('docker',args,{encoding:'utf8',input:runtime==='codex'?request.prompt:'',timeout:this.timeoutMs,maxBuffer:1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe']});
   return {exitCode:0,stdout};
  }catch{
   // Stop only a still-existing container carrying this invocation's random label.
   try {const label=execFileSync('docker',['inspect','--format','{{index .Config.Labels "io.codebears.run"}}',name],{encoding:'utf8',timeout:5000,stdio:['ignore','pipe','ignore'],windowsHide:true}).trim();if(label===runId)execFileSync('docker',['rm','--force',name],{timeout:5000,stdio:'ignore',windowsHide:true});}catch{/* outcome remains unknown */}
   return {exitCode:null,stdout:''};
  }
 }
}

export class CliRuntimeAdapter {
 constructor(readonly runtime:'codex'|'opencode',private readonly runner:RuntimeRunner,private readonly authority:RuntimeAuthority=new DenyRuntimeAuthority()){}
 async execute(request:RuntimeRequest) {
  try {if(!await this.authority.authorize(request))return {status:'BLOCKED',reason:'AUTHORIZATION_NOT_VERIFIED'} as const;}
  catch{return {status:'BLOCKED',reason:'AUTHORITY_UNAVAILABLE'} as const;}
  let output:ProcessObservation;
  try {output=await this.runner.run(this.runtime,request);}catch{return {status:'UNKNOWN',reason:'PROCESS_OUTCOME_UNKNOWN'} as const;}
  if(output.exitCode!==0)return {status:'UNKNOWN',reason:'PROCESS_OUTCOME_UNKNOWN'} as const;
  try {
   const events=output.stdout.split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line) as {type?:unknown});
   const terminal=this.runtime==='codex'?'turn.completed':'step_finish';
   if(events.some(e=>e.type==='turn.failed'||e.type==='error')||!events.some(e=>e.type===terminal))return {status:'UNKNOWN',reason:'TERMINAL_EVENT_UNVERIFIED'} as const;
   return {status:'PROCESS_COMPLETED_UNVERIFIED',runtime:this.runtime,reviewVerified:false,acceptanceGranted:false,usage:'UNKNOWN'} as const;
  } catch {return {status:'UNKNOWN',reason:'OUTPUT_INVALID'} as const;}
 }
}
