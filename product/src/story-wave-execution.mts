import {spawn} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs';
import {join,relative,resolve,isAbsolute,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {DatabaseSync} from 'node:sqlite';
import {getJob} from './store.mjs';
import {readConfig,STAGES} from './config.mjs';
import {assertWorktreeWriteScope,planStoryWaves} from './story-waves.mjs';
import {stageRoutesHash,type RoutedInput} from './routed-job.mjs';
import {preflightIsolatedRuntime,validateIsolatedRuntimeProfile} from './isolated-live-runtime.mjs';
import {assertGateImages,validateVerificationGates} from './verification-gates.mjs';
import {containsCredentialPattern} from './stage-context.mjs';
import {hashText} from './prompt-contract.mjs';
import {validateLoopPolicy} from './loop-checkpoint.mjs';

interface WaveMember {jobId:string;revision:number;dependsOn:string[];writePaths:string[];maxOperations:number;maxTokens:number;settings:RoutedInput}
interface WaveExecutionInput {items:WaveMember[];maxConcurrency:number;maxOperations:number;maxTokens:number;allowParallel:boolean}
type MemberResult={status:string;exitCode:number|null;outputHash:string|null;outputAvailable:boolean;revision:number|null};

/** The child is an independent CodeBears CLI process; its own job revision CAS and Docker runtime are authoritative. */
function runMember(home:string,jobId:string,revision:number,settingsFile:string):Promise<MemberResult>{
 return new Promise(resolveResult=>{
  const cli=fileURLToPath(new URL('./cli.mjs',import.meta.url));
  const child=spawn(process.execPath,[cli,'--home',home,'run-job',jobId,String(revision),settingsFile],{windowsHide:true,stdio:['ignore','pipe','pipe']});
  const chunks:Buffer[]=[];let size=0,overflow=false,spawnFailed=false;
  child.stdout.on('data',(chunk:Buffer)=>{size+=chunk.length;if(size>8*1024*1024){overflow=true;chunks.length=0;}else if(!overflow)chunks.push(chunk);});
  child.stderr.resume();child.on('error',()=>{spawnFailed=true;});
  child.on('close',code=>{
   if(spawnFailed||overflow){resolveResult({status:spawnFailed?'PROCESS_ERROR':'OUTPUT_LIMIT',exitCode:code,outputHash:null,outputAvailable:false,revision:null});return;}
   const output=Buffer.concat(chunks).toString('utf8');
   try{const result=JSON.parse(output);resolveResult({status:typeof result.status==='string'?result.status:'UNKNOWN',exitCode:code,outputHash:hashText(output),outputAvailable:true,revision:Number.isSafeInteger(result.revision)?result.revision:null});}
   catch{resolveResult({status:'OUTPUT_UNVERIFIED',exitCode:code,outputHash:output?hashText(output):null,outputAvailable:false,revision:null});}
  });
 });
}

/** Execute only one dependency-ready wave. Subsequent waves require accepted predecessor jobs. */
export async function executeStoryWave(db:DatabaseSync,home:string,input:WaveExecutionInput){
 if(input?.allowParallel!==true)throw new Error('Açık paralel yürütme izni gerekli');
 const plan=planStoryWaves(db,input),wave=plan.waves[0];
 const routes=readConfig(home).routes,routeHash=stageRoutesHash(routes),root=realpathSync(resolve(home));
 const members=input.items.filter(member=>wave.jobs.includes(member.jobId)),prepared:Array<{member:WaveMember;settings:RoutedInput;workspace:string}>=[];
 const workspaces=new Set<string>();let commit:string|null=null;
 for(const member of members){
  const job=getJob(db,member.jobId),settings=member.settings;
  if(!job||job.revision!==member.revision||!Number.isSafeInteger(member.revision)||!settings||settings.allowNetwork!==true||settings.allowPaid!==true||settings.allowWrite!==true||settings.allowLocalTests!==true||settings.requireVerifiedRuntimeIsolation!==true||settings.resume===true||settings.pauseAfterPlanning===true||settings.pauseAfterVerification===true||!settings.testImageId||!Number.isSafeInteger(settings.maxReportedTokens)||settings.maxReportedTokens!>member.maxTokens||settings.maxOperations>member.maxOperations||!settings.isolatedProfiles||containsCredentialPattern(JSON.stringify(settings)))throw new Error('Her wave story için güncel revision, açık izin, izolasyon ve ayrı bütçe gerekli');
  validateLoopPolicy(settings,settings.maxOperations);
  for(const stage of STAGES){const runtime=routes[stage],profile=settings.isolatedProfiles[stage];if(runtime!=='codex'&&runtime!=='opencode'||!profile)throw new Error('Wave için her aşama izole canlı route gerektirir');preflightIsolatedRuntime(validateIsolatedRuntimeProfile(profile),runtime);}
  const gates=validateVerificationGates(settings.verificationGates);if(gates.some(gate=>gate.environment!=='DOCKER_NETWORKLESS'))throw new Error('Wave doğrulamaları ağsız Docker kapıları gerektirir');
  const primary=validateVerificationGates([{id:'isolated-test',kind:'test',environment:'DOCKER_NETWORKLESS',imageId:settings.testImageId,command:settings.testCommand}]);assertGateImages([...primary,...gates]);
  const wt=db.prepare("SELECT path,commit_hash FROM worktrees WHERE job_id=? AND state='CHECKED_OUT_LINKED'").get(member.jobId);
  if(typeof wt?.path!=='string'||typeof wt.commit_hash!=='string'||commit!==null&&commit!==wt.commit_hash)throw new Error('Aynı temel commit üzerinde ayrı hazır worktree gerekli');
  const workspace=realpathSync(wt.path),rel=relative(realpathSync(join(root,'worktrees')),workspace),key=process.platform==='win32'?workspace.toLowerCase():workspace;
  if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||workspaces.has(key))throw new Error('Wave worktree sınırı veya benzersizliği geçersiz');
  assertWorktreeWriteScope(workspace,member.writePaths);workspaces.add(key);commit=wt.commit_hash;
  prepared.push({member,workspace,settings:{...settings,allowedWritePaths:member.writePaths,expectedRoutesHash:routeHash,maxRunSeconds:settings.maxRunSeconds??600}});
 }
 const id=randomUUID(),directory=join(root,'wave-inputs',id);mkdirSync(directory,{recursive:true});
 const files=prepared.map(({member,settings})=>{const text=JSON.stringify(settings),path=join(directory,`${member.jobId}.json`);writeFileSync(path,text,{flag:'wx',mode:0o600});return {member,path,hash:hashText(text)};});
 db.exec('BEGIN IMMEDIATE');try{
  db.prepare('INSERT INTO live_wave_runs VALUES(?,?,?,?,?,?)').run(id,plan.projectId,hashText(JSON.stringify(plan)), 'RUNNING',new Date().toISOString(),null);
  for(const file of files){const current=getJob(db,file.member.jobId);if(!current||current.revision!==file.member.revision||!['DRAFT','READY'].includes(String(current.state)))throw new Error('Wave job revision değişti');db.prepare('INSERT INTO live_wave_members VALUES(?,?,?,?,?,?)').run(id,file.member.jobId,file.member.revision,file.hash,'RUNNING',null);}
  db.exec('COMMIT');
 }catch(e){db.exec('ROLLBACK');throw e;}
 const results=await Promise.all(files.map(async file=>{const result=await runMember(root,file.member.jobId,file.member.revision,file.path),job=getJob(db,file.member.jobId);const observed={jobId:file.member.jobId,...result,jobState:job?.state??'UNKNOWN',jobRevision:job?.revision??null};db.prepare('UPDATE live_wave_members SET state=?,result_json=? WHERE wave_id=? AND job_id=?').run(String(observed.jobState),JSON.stringify(observed),id,file.member.jobId);return observed;}));
 const complete=results.every(result=>result.jobState==='AWAITING_HUMAN'&&result.status==='AWAITING_HUMAN');
 db.prepare('UPDATE live_wave_runs SET state=?,finished_at=? WHERE id=?').run(complete?'AWAITING_HUMAN':'NEEDS_ATTENTION',new Date().toISOString(),id);
 return {id,status:complete?'AWAITING_HUMAN':'NEEDS_ATTENTION',jobs:results,remainingWaves:plan.waves.slice(1),acceptanceGranted:false,parallelExecutionStarted:true};
}
