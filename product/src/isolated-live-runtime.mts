import {execFileSync,spawnSync} from 'node:child_process';
import {realpathSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import type {DatabaseSync} from 'node:sqlite';
import {EGRESS_BROKER_PROGRAM,ISOLATED_AGENT_PROGRAM} from './isolated-egress.mjs';
import {containsCredentialPattern} from './stage-context.mjs';
import {runtimeTuningOptions,type RuntimeTuning} from './runtime-tuning.mjs';
import {hashText} from './prompt-contract.mjs';

export interface IsolatedRuntimeProfile {imageId:string;brokerImageId:string;allowedHosts:string[];credentialEnv?:'OPENAI_API_KEY'}
const IMAGE=/^sha256:[a-f0-9]{64}$/;
const ID=/^[a-f0-9]{64}$/;
const RUN=/^[a-f0-9-]{36}$/;
const outputOptions={encoding:'utf8' as const,windowsHide:true,timeout:10000,maxBuffer:1024*1024,stdio:['ignore','pipe','ignore'] as ['ignore','pipe','ignore']};
const docker=(...args:string[])=>execFileSync('docker',args,outputOptions).trim();
const inspect=(id:string)=>JSON.parse(docker('inspect','--format','{{json .}}',id));
const sleep=(ms:number)=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms);

export function validateIsolatedRuntimeProfile(value:unknown):IsolatedRuntimeProfile {
 const profile=value as IsolatedRuntimeProfile;
 if(!profile||!IMAGE.test(profile.imageId)||!IMAGE.test(profile.brokerImageId)||!Array.isArray(profile.allowedHosts)||!profile.allowedHosts.length||profile.allowedHosts.length>12||profile.allowedHosts.some(host=>typeof host!=='string'||! /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)||host.length>253)||new Set(profile.allowedHosts).size!==profile.allowedHosts.length||profile.credentialEnv!==undefined&&profile.credentialEnv!=='OPENAI_API_KEY')throw new Error('Sabit Docker imajı ve açık HTTPS hostname allowlist gerekli');
 return profile;
}

export function preflightIsolatedRuntime(profile:IsolatedRuntimeProfile,runtime:'codex'|'opencode') {
 validateIsolatedRuntimeProfile(profile);
 if(profile.credentialEnv&&runtime!=='codex')throw new Error('Codex API credential yalnız Codex için kullanılabilir');
 if(profile.credentialEnv&&!process.env[profile.credentialEnv])throw new Error('Açık API credential ortamda mevcut değil');
 for(const image of new Set([profile.imageId,profile.brokerImageId]))if(docker('image','inspect','--format','{{.Id}}',image)!==image)throw new Error('Yerel sabit imaj uyuşmuyor');
 return {status:'AVAILABLE',network:'NONE_WITH_HTTPS_SOCKET_BROKER',imageId:profile.imageId,brokerImageId:profile.brokerImageId} as const;
}

/** An isolated worktree must not mount common credential filenames. */
export function assertIsolatedWorkspace(workspace:string) {
 const paths=execFileSync('git',['-C',workspace,'ls-files','--cached','--others','--exclude-standard','-z'],outputOptions).split('\0').filter(Boolean);
 if(paths.some(path=>/(?:^|[\\/])(?:\.env(?:\.[^\\/]*)?|\.npmrc|\.pypirc|[Ii]_rsa|id_rsa|credentials?(?:\.[^\\/]*)?|secrets?(?:\.[^\\/]*)?)(?:[\\/]|$)|\.(?:pem|key|p12|pfx)$/i.test(path)))throw new Error('İzole worktree hassas dosya adı içeriyor; ayrı temiz snapshot gerekli');
 return paths.length;
}

/** Git metadata stays host-side; reviewers receive a bounded, explicitly untrusted diff reference. */
export function isolatedDiffReference(workspace:string) {
 const git=(args:string[])=>execFileSync('git',['-C',workspace,'-c','core.fsmonitor=false',...args],{...outputOptions,timeout:15000,maxBuffer:1024*1024});
 const names=git(['diff','--name-only','--no-renames','-z','HEAD']).split('\0').filter(Boolean);
 const untracked=git(['ls-files','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
 const diff=git(['diff','--no-ext-diff','--no-textconv','--no-renames','HEAD']);
 if(containsCredentialPattern(diff)||containsCredentialPattern(JSON.stringify([...names,...untracked])))throw new Error('İzole review diff hassas içerik deseni barındırıyor');
 return {kind:'HOST_GIT_DIFF',changedPaths:[...new Set([...names,...untracked])],hash:hashText(diff),diff:Buffer.byteLength(diff)<=32768?diff:null,truncated:Buffer.byteLength(diff)>32768,trust:'UNTRUSTED_REFERENCE'} as const;
}

const limits=['--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','128','--memory','768m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,nosuid,size=128m','--env','HOME=/tmp','--pull','never'];
function verifyBase(info:any,id:string,runId:string,image:string,role:string,network:string) {
 return info.Id===id&&info.Image===image&&info.Config?.Labels?.['io.codebears.live-run']===runId&&info.Config?.Labels?.['io.codebears.role']===role&&info.Config?.User==='65532:65532'&&info.HostConfig?.NetworkMode===network&&info.HostConfig?.Privileged===false&&info.HostConfig?.ReadonlyRootfs===true&&info.HostConfig?.CapDrop?.includes('ALL')&&info.HostConfig?.SecurityOpt?.includes('no-new-privileges')&&(!info.HostConfig?.CapAdd||info.HostConfig.CapAdd.length===0)&&Object.keys(info.HostConfig?.PortBindings??{}).length===0;
}

function samePath(source:unknown,expected:string):boolean {
 try{return typeof source==='string'&&realpathSync(source)===realpathSync(expected);}catch{return false;}
}

function verifyAgent(info:any,id:string,runId:string,profile:IsolatedRuntimeProfile,workspace:string,volume:string,stage:string) {
 const mounts=info.Mounts??[],workspaceMount=mounts.find((m:any)=>m.Destination==='/workspace'),metadata=mounts.find((m:any)=>m.Destination==='/workspace/.git'),broker=mounts.find((m:any)=>m.Destination==='/broker');
 const writable=stage==='implementation';
 return verifyBase(info,id,runId,profile.imageId,'agent','none')&&mounts.length===(writable?3:2)&&workspaceMount?.Type==='bind'&&samePath(workspaceMount.Source,workspace)&&workspaceMount.RW===writable&&broker?.Type==='volume'&&broker.Name===volume&&broker.RW===false&&(!writable||metadata?.Type==='bind'&&samePath(metadata.Source,join(workspace,'.git'))&&metadata.RW===false);
}

function verifyBroker(info:any,id:string,runId:string,profile:IsolatedRuntimeProfile,volume:string) {
 const mounts=info.Mounts??[];
 return verifyBase(info,id,runId,profile.brokerImageId,'broker','bridge')&&mounts.length===1&&mounts[0].Type==='volume'&&mounts[0].Name===volume&&mounts[0].Destination==='/broker'&&mounts[0].RW===true;
}

/** Run a Linux agent with network none, a bounded HTTPS CONNECT broker and an isolated worktree mount. */
export function runIsolatedAgent(db:DatabaseSync,runId:string,runtime:'codex'|'opencode',stage:'planning'|'implementation'|'review',workspace:string,prompt:string,profile:IsolatedRuntimeProfile,timeoutMs:number,model?:string,tuning?:RuntimeTuning) {
 if(!RUN.test(runId)||!Number.isSafeInteger(timeoutMs)||timeoutMs<10000||timeoutMs>180000||typeof prompt!=='string'||Buffer.byteLength(prompt)>256*1024)throw new Error('Geçerli izolasyon yürütmesi gerekli');
 preflightIsolatedRuntime(profile,runtime);
 const tuningOptions=runtimeTuningOptions(runtime,tuning);
 const root=realpathSync(workspace),metadata=join(root,'.git');
 if(root.includes(',')||stage==='implementation'&&(!lstatSync(metadata).isFile()||lstatSync(metadata).isSymbolicLink()))throw new Error('Bağlı çalışma ağacı gerekli');
 if(runtime==='opencode'&&(!model||! /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._#-]+$/.test(model)))throw new Error('Açık OpenCode modeli gerekli');
 const volume=`codebears-live-${runId}`,agentName=`${volume}-agent`,brokerName=`${volume}-broker`;
 let agentId:string|null=null,brokerId:string|null=null,terminalVerified=false,exitCode:number|null=null,stdout='',cleanupStatus='PENDING';
 const label=['--label',`io.codebears.live-run=${runId}`];
 db.prepare('INSERT INTO live_isolation_evidence(run_id,profile_json,volume_name,state,created_at) VALUES(?,?,?,?,?)').run(runId,JSON.stringify(profile),volume,'PREPARING',new Date().toISOString());
 try{
  if(docker('volume','create',...label,volume)!==volume||docker('volume','inspect','--format','{{index .Labels "io.codebears.live-run"}}',volume)!==runId)throw new Error('Broker volume doğrulanamadı');
  docker('run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--cap-add','CHOWN','--security-opt','no-new-privileges','--user','0:0','--mount',`type=volume,src=${volume},dst=/broker`,'--entrypoint','/bin/chown',profile.brokerImageId,'65532:65532','/broker');
  brokerId=docker('create','--name',brokerName,...label,'--label','io.codebears.role=broker','--network','bridge',...limits,'--mount',`type=volume,src=${volume},dst=/broker`,'--env',`CB_ALLOWED_HOSTS=${JSON.stringify(profile.allowedHosts)}`,'--entrypoint','node',profile.brokerImageId,'-e',EGRESS_BROKER_PROGRAM);
  if(!ID.test(brokerId)||!verifyBroker(inspect(brokerId),brokerId,runId,profile,volume))throw new Error('Broker sınırı doğrulanamadı');
  db.prepare('UPDATE live_isolation_evidence SET broker_id=? WHERE run_id=?').run(brokerId,runId);
  docker('start',brokerId);
  let ready=false;for(let i=0;i<20;i++){if(docker('logs',brokerId).includes('CODEBEARS_EGRESS_READY')){ready=true;break;}sleep(250);}
  if(!ready||inspect(brokerId).State?.Running!==true)throw new Error('Broker hazır değil');
  agentId=docker('create','--name',agentName,...label,'--label','io.codebears.role=agent','--interactive','--network','none',...limits,'--mount',`type=bind,src=${root},dst=/workspace${stage==='implementation'?'':',readonly'}`,...(stage==='implementation'?['--mount',`type=bind,src=${metadata},dst=/workspace/.git,readonly`]:[]),'--mount',`type=volume,src=${volume},dst=/broker,readonly`,'--workdir','/workspace','--env',`CB_RUNTIME=${runtime}`,'--env',`CB_STAGE=${stage}`,...(model?['--env',`CB_MODEL=${model}`]:[]),'--env',`CB_TUNING=${JSON.stringify(tuningOptions)}`,...(profile.credentialEnv?['--env',profile.credentialEnv]:[]),'--entrypoint','node',profile.imageId,'-e',ISOLATED_AGENT_PROGRAM);
  if(!ID.test(agentId)||!verifyAgent(inspect(agentId),agentId,runId,profile,root,volume,stage))throw new Error('Agent izolasyon sınırı doğrulanamadı');
  db.prepare("UPDATE live_isolation_evidence SET agent_id=?,state='RUNNING' WHERE run_id=?").run(agentId,runId);
  const result=spawnSync('docker',['start','-a','-i',agentId],{encoding:'utf8',input:prompt,timeout:timeoutMs,maxBuffer:1024*1024,windowsHide:true});stdout=result.stdout??'';
  const after=inspect(agentId);
  if(after.State?.Status!=='exited'&&verifyAgent(after,agentId,runId,profile,root,volume,stage))try{docker('kill',agentId);}catch{/* verify terminal independently */}
  const terminal=inspect(agentId);
  terminalVerified=verifyAgent(terminal,agentId,runId,profile,root,volume,stage)&&terminal.State?.Status==='exited'&&Number.isSafeInteger(terminal.State.ExitCode);
  if(terminalVerified){exitCode=terminal.State.ExitCode;if(result.error||result.status!==exitCode)stdout='';db.prepare("UPDATE live_isolation_evidence SET state='TERMINAL_OBSERVED',exit_code=?,terminal_verified=1,finished_at=? WHERE run_id=?").run(exitCode,new Date().toISOString(),runId);}
 }catch{/* Terminal outcome remains unknown unless independently observed. */}
 finally{
  if(agentId&&terminalVerified)try{docker('rm',agentId);}catch{/* leave for operator reconciliation */}
  if(brokerId)try{if(verifyBroker(inspect(brokerId),brokerId,runId,profile,volume))docker('rm','--force',brokerId);}catch{/* record incomplete cleanup */}
  if(terminalVerified||!agentId)try{if(docker('volume','inspect','--format','{{index .Labels "io.codebears.live-run"}}',volume)===runId){docker('volume','rm',volume);cleanupStatus='REMOVED';}}catch{/* retained resources */}
  db.prepare('UPDATE live_isolation_evidence SET state=?,exit_code=?,terminal_verified=?,cleanup_status=?,finished_at=? WHERE run_id=?').run(terminalVerified?'TERMINAL_OBSERVED':'UNKNOWN',exitCode,terminalVerified?1:0,cleanupStatus,new Date().toISOString(),runId);
 }
 return {stdout,exitCode,terminalVerified,cleanupStatus,agentId,brokerId,network:'NONE_WITH_HTTPS_SOCKET_BROKER'} as const;
}

/** Re-observe an owned retained container. Only an explicit cancel can terminate it. */
export function reconcileIsolatedAgent(db:DatabaseSync,runId:string,workspace:string,stage:string,cancel=false) {
 const evidence=db.prepare('SELECT * FROM live_isolation_evidence WHERE run_id=?').get(runId);
 if(!evidence)return null;
 if(evidence.terminal_verified===1&&evidence.cleanup_status==='REMOVED')return {terminalVerified:true,exitCode:evidence.exit_code,cleanupStatus:'REMOVED',cancelled:false};
 const profile=validateIsolatedRuntimeProfile(JSON.parse(String(evidence.profile_json))),volume=String(evidence.volume_name),agentId=evidence.agent_id,brokerId=evidence.broker_id;
 if(!RUN.test(runId)||volume!==`codebears-live-${runId}`||typeof agentId!=='string'||!ID.test(agentId))return {terminalVerified:false,reason:'CONTAINER_ID_NOT_OBSERVED'};
 try{
  let info=inspect(agentId);
  if(!verifyAgent(info,agentId,runId,profile,realpathSync(workspace),volume,stage))return {terminalVerified:false,reason:'ISOLATION_BINDING_MISMATCH'};
  if(info.State?.Status!=='exited'&&cancel){docker('kill',agentId);info=inspect(agentId);}
  if(!verifyAgent(info,agentId,runId,profile,realpathSync(workspace),volume,stage)||info.State?.Status!=='exited'||!Number.isSafeInteger(info.State.ExitCode))return {terminalVerified:false,reason:'PROCESS_NOT_TERMINAL'};
  const exitCode=Number(info.State.ExitCode);let cleanupStatus='PENDING';
  db.prepare("UPDATE live_isolation_evidence SET state='TERMINAL_OBSERVED',exit_code=?,terminal_verified=1,finished_at=? WHERE run_id=?").run(exitCode,new Date().toISOString(),runId);
  try{docker('rm',agentId);if(typeof brokerId==='string'&&ID.test(brokerId)&&verifyBroker(inspect(brokerId),brokerId,runId,profile,volume))docker('rm','--force',brokerId);if(docker('volume','inspect','--format','{{index .Labels "io.codebears.live-run"}}',volume)===runId){docker('volume','rm',volume);cleanupStatus='REMOVED';}}catch{/* cleanup is independently observable */}
  db.prepare('UPDATE live_isolation_evidence SET cleanup_status=? WHERE run_id=?').run(cleanupStatus,runId);
  return {terminalVerified:true,exitCode,cleanupStatus,cancelled:cancel};
 }catch{return {terminalVerified:false,reason:'CONTAINER_NOT_OBSERVABLE'};}
}
