import {execFileSync, spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {realpathSync} from 'node:fs';
import {posix} from 'node:path';
import {executeLocalTests,validTestCommand} from './local-tests.mjs';
import {hashText} from './prompt-contract.mjs';
import {snapshotWorktree} from './workspace-artifact.mjs';

export interface VerificationGate {
  id: string;
  kind: 'test' | 'lint' | 'typecheck' | 'security' | 'architecture' | 'smoke';
  command: string[];
  environment: 'HOST_TRUSTED' | 'DOCKER_NETWORKLESS';
  imageId?: string;
  requirementIds?: string[];
}

export function validateVerificationGates(gates: unknown): VerificationGate[] {
  if (gates === undefined) return [];
  if (!Array.isArray(gates) || gates.length > 12) throw new Error('En fazla 12 ek doğrulama kapısı desteklenir');
  const ids = new Set(['primary-test']);
  for (const gate of gates) {
    if (!gate || typeof gate.id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(gate.id) || ids.has(gate.id) || !['test','lint','typecheck','security','architecture','smoke'].includes(gate.kind)) throw new Error('Geçerli benzersiz doğrulama kapısı gerekli');
    if (gate.requirementIds !== undefined && (!Array.isArray(gate.requirementIds) || gate.requirementIds.length > 100 || gate.requirementIds.some((id:unknown)=>typeof id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(id)))) throw new Error('Geçerli gereksinim referansları gerekli');
    if (gate.environment === 'HOST_TRUSTED') {
      if (!validTestCommand(gate.command) || gate.imageId !== undefined) throw new Error('Geçerli yerel kapı komutu gerekli');
    } else if (gate.environment === 'DOCKER_NETWORKLESS') {
      if (!/^sha256:[a-f0-9]{64}$/.test(gate.imageId ?? '') || !Array.isArray(gate.command) || !gate.command.length || !gate.command.every((arg:unknown)=>typeof arg === 'string' && !!arg.trim() && !arg.includes('\0')) || !posix.isAbsolute(gate.command[0])) throw new Error('Sabit Docker imajı ve mutlak konteyner komutu gerekli');
    } else throw new Error('Geçerli kapı ortamı gerekli');
    ids.add(gate.id);
  }
  return gates as VerificationGate[];
}

export function assertGateImages(gates: VerificationGate[]): void {
  for (const imageId of new Set(gates.filter(g=>g.environment==='DOCKER_NETWORKLESS').map(g=>g.imageId!))) {
    const actual=execFileSync('docker',['image','inspect','--format','{{.Id}}',imageId],{encoding:'utf8',timeout:10000,windowsHide:true,stdio:['ignore','pipe','ignore']}).trim();
    if (actual!==imageId) throw new Error('Yerel doğrulama imajı eşleşmiyor');
  }
}

export function assertRequirementCoverage(requiredIds:string[],primaryIds:string[]|undefined,gates:VerificationGate[],required:boolean|undefined):string[] {
  const primary=primaryIds??[];
  if(!Array.isArray(primary)||primary.length>100||primary.some(id=>typeof id!=='string'||! /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(id)))throw new Error('Geçerli ana test gereksinim referansları gerekli');
  const declared=new Set([...primary,...gates.flatMap(gate=>gate.requirementIds??[])]);
  if(required===true&&(!requiredIds.length||requiredIds.some(id=>!declared.has(id))))throw new Error('Story gereksinimleri için doğrulama kapısı eşlemesi eksik');
  return [...new Set(primary)];
}

function executeIsolatedGate(workspace: string, commit: string, artifact: string, gate: VerificationGate, timeout: number) {
  const root=realpathSync(workspace);
  if (root.includes(',') || snapshotWorktree(root,commit,false,true).digest!==artifact) throw new Error('Güncel ve geçerli worktree gerekli');
  assertGateImages([gate]);
  const id=randomUUID(), name=`codebears-gate-${id}`;
  const result=spawnSync('docker',['run','--name',name,'--label',`io.codebears.gate=${id}`,'--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','512m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,nosuid,size=128m','--env','HOME=/tmp','--mount',`type=bind,src=${root},dst=/workspace,readonly`,'--workdir','/workspace','--entrypoint',gate.command[0],gate.imageId!,...gate.command.slice(1)],{encoding:'utf8',timeout:timeout*1000,maxBuffer:1024*1024,windowsHide:true});
  const inspect=()=>JSON.parse(execFileSync('docker',['inspect','--format','{{json .}}',name],{encoding:'utf8',timeout:5000,windowsHide:true,stdio:['ignore','pipe','ignore'],maxBuffer:1024*1024}));
  let observation:any;
  try {observation=inspect();} catch {throw new Error('Docker doğrulama işleminin sonucu belirsiz');}
  if (observation.Config?.Labels?.['io.codebears.gate']!==id || observation.Image!==gate.imageId) throw new Error('Docker doğrulama kimliği eşleşmiyor');
  if (observation.State?.Status!=='exited' || result.error || result.status===null) {
    try {execFileSync('docker',['kill',name],{timeout:5000,stdio:'ignore',windowsHide:true});}catch{/* Unknown remains blocked */}
    throw new Error('Docker doğrulama işlemi tamamlanmadı');
  }
  const mounts=observation.Mounts??[];
  const source=typeof mounts[0]?.Source==='string'?realpathSync(mounts[0].Source):null;
  if (observation.State.ExitCode!==result.status || observation.HostConfig?.NetworkMode!=='none' || observation.HostConfig?.ReadonlyRootfs!==true || observation.HostConfig?.Privileged!==false || !observation.HostConfig?.CapDrop?.includes('ALL') || !observation.HostConfig?.SecurityOpt?.includes('no-new-privileges') || observation.Config?.User!=='65532:65532' || mounts.length!==1 || mounts[0].Type!=='bind' || mounts[0].Destination!=='/workspace' || mounts[0].RW!==false || source!==root || snapshotWorktree(root,commit,false,true).digest!==artifact) throw new Error('Docker doğrulama ortamı veya artifact uyuşmuyor');
  execFileSync('docker',['rm',name],{timeout:5000,stdio:'ignore',windowsHide:true});
  return {exitCode:result.status,artifact,output:`${result.stdout??''}\n${result.stderr??''}`.slice(0,1024*1024)};
}

export function executeVerificationGates(workspace:string,commit:string,artifact:string,command:string[],additional:VerificationGate[],timeout:number,primaryImageId?:string,primaryRequirementIds?:string[]) {
  const gates:VerificationGate[]=[{id:'primary-test',kind:'test',command,environment:primaryImageId?'DOCKER_NETWORKLESS':'HOST_TRUSTED',...(primaryImageId?{imageId:primaryImageId}:{}),requirementIds:primaryRequirementIds??[]},...additional];
  const observations=[];
  const started=Date.now();
  let output='',exitCode=0;
  for (const gate of gates) {
    const remaining=Math.ceil((timeout*1000-(Date.now()-started))/1000);
    if (remaining<10) throw new Error('Doğrulama toplam süre bütçesi doldu');
    const result=gate.environment==='DOCKER_NETWORKLESS'?executeIsolatedGate(workspace,commit,artifact,gate,remaining):executeLocalTests(workspace,commit,artifact,gate.command,remaining);
    observations.push({id:gate.id,kind:gate.kind,environment:gate.environment,imageId:gate.imageId??null,requirementIds:gate.requirementIds??[],commandHash:hashText(JSON.stringify(gate.command)),artifact:result.artifact,exitCode:result.exitCode,outputHash:hashText(result.output)});
    output=(output+`\n[${gate.id}]\n${result.output}`).slice(0,1024*1024);
    if (result.exitCode!==0) {exitCode=result.exitCode;break;}
  }
  return {exitCode,artifact,output,gates:observations,manifestHash:hashText(JSON.stringify(gates)),allGatesPassed:exitCode===0&&observations.length===gates.length};
}
