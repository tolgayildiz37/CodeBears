import type {DatabaseSync} from 'node:sqlite';
import {execFileSync} from 'node:child_process';
import {getJob} from './store.mjs';
import {assertCurrentStory} from './feature-plan.mjs';

interface WaveItem {jobId:string;dependsOn:string[];writePaths:string[];maxOperations:number;maxTokens:number}
interface WaveInput {items:WaveItem[];maxConcurrency:number;maxOperations:number;maxTokens:number}

export function normalizedWritePath(value:string):string {
  if(typeof value!=='string'||!value.trim()||/^[\\/]|[:*?\0]/i.test(value)||value.split(/[\\/]/).some(part=>!part||part==='.'||part==='..'||part.toLowerCase()==='.git'))throw new Error('Geçerli göreli yazma kapsamı gerekli');
  return value.replaceAll('\\','/').toLowerCase();
}

export function assertWorktreeWriteScope(workspace:string,writePaths:string[]) {
 if(!Array.isArray(writePaths)||!writePaths.length||writePaths.length>50)throw new Error('Geçerli yazma scope listesi gerekli');
 const allowed=writePaths.map(normalizedWritePath);
 const git=(args:string[])=>execFileSync('git',['-C',workspace,'-c','core.fsmonitor=false',...args],{encoding:'utf8',timeout:15000,maxBuffer:4*1024*1024,windowsHide:true,stdio:['ignore','pipe','pipe']}).split('\0').filter(Boolean);
 const changed=[...new Set([...git(['diff','--name-only','--no-renames','-z','HEAD']),...git(['ls-files','--others','--exclude-standard','-z'])])];
 const outside=changed.filter(path=>{const normalized=normalizedWritePath(path);return !allowed.some(scope=>normalized===scope||normalized.startsWith(`${scope}/`));});
 if(outside.length)throw new Error('Bildirilen yazma scope dışında artifact değişikliği: '+outside.slice(0,5).join(', '));
 return {changedPaths:changed,allowedWritePaths:allowed};
}

export function planStoryWaves(db:DatabaseSync,input:WaveInput) {
  if(!input||!Array.isArray(input.items)||!input.items.length||input.items.length>50||!Number.isSafeInteger(input.maxConcurrency)||input.maxConcurrency<1||input.maxConcurrency>8||!Number.isSafeInteger(input.maxOperations)||input.maxOperations<1||!Number.isSafeInteger(input.maxTokens)||input.maxTokens<1)throw new Error('Geçerli bağımlılık ve toplam wave bütçesi gerekli');
  const items=new Map<string,WaveItem>();let projectId:string|null=null;
  for(const item of input.items){
    if(!item||typeof item.jobId!=='string'||items.has(item.jobId)||!Array.isArray(item.dependsOn)||item.dependsOn.some(id=>typeof id!=='string')||!Array.isArray(item.writePaths)||!item.writePaths.length||item.writePaths.length>50||!Number.isSafeInteger(item.maxOperations)||item.maxOperations<1||!Number.isSafeInteger(item.maxTokens)||item.maxTokens<1)throw new Error('Geçerli benzersiz story wave girdisi gerekli');
    const job=getJob(db,item.jobId),story=assertCurrentStory(db,item.jobId);
    if(!job||!story||!['DRAFT','READY'].includes(String(job.state))||typeof job.project_id!=='string'||projectId!==null&&projectId!==job.project_id)throw new Error('Aynı projedeki güncel draft/ready story işleri gerekli');
    projectId=job.project_id;items.set(item.jobId,{...item,writePaths:item.writePaths.map(normalizedWritePath)});
  }
  const acceptedDependencies=new Set<string>();
  for(const item of items.values())for(const id of item.dependsOn){
    if(id===item.jobId)throw new Error('Öz bağımlılık');
    if(items.has(id))continue;
    const dependency=getJob(db,id),story=dependency?assertCurrentStory(db,id):null;
    if(!dependency||!story||dependency.project_id!==projectId||dependency.state!=='ACCEPTED')throw new Error('Bilinmeyen veya kabul edilmemiş bağımlılık');
    acceptedDependencies.add(id);
  }
  const operations=[...items.values()].reduce((sum,item)=>sum+item.maxOperations,0),tokens=[...items.values()].reduce((sum,item)=>sum+item.maxTokens,0);
  if(!Number.isSafeInteger(operations)||!Number.isSafeInteger(tokens)||operations>input.maxOperations||tokens>input.maxTokens)throw new Error('Story wave toplam bütçeyi aşıyor');
  const completed=new Set<string>(),waves:Array<{jobs:string[];maxOperations:number;maxTokens:number}>=[];
  while(completed.size<items.size){
    const ready=[...items.values()].filter(item=>!completed.has(item.jobId)&&item.dependsOn.every(id=>completed.has(id)||acceptedDependencies.has(id)));
    if(!ready.length)throw new Error('Story dependency döngüsü');
    const selected:WaveItem[]=[],paths:string[]=[];
    for(const item of ready){
      if(selected.length>=input.maxConcurrency)break;
      if(item.writePaths.some(path=>paths.some(other=>path===other||path.startsWith(`${other}/`)||other.startsWith(`${path}/`))))continue;
      selected.push(item);paths.push(...item.writePaths);
    }
    for(const item of selected)completed.add(item.jobId);
    waves.push({jobs:selected.map(item=>item.jobId),maxOperations:selected.reduce((sum,item)=>sum+item.maxOperations,0),maxTokens:selected.reduce((sum,item)=>sum+item.maxTokens,0)});
  }
  return {projectId,waves,totalOperations:operations,totalTokens:tokens,scopeSource:'OPERATOR_DECLARED',executionAuthorized:false,parallelExecutionStarted:false};
}
