import {randomUUID} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {getDraftSpec,getJob} from './store.mjs';
import {TRANSITIONS} from './workflow-check.mjs';

function transaction<T>(db:DatabaseSync,fn:()=>T):T {db.exec('BEGIN IMMEDIATE');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}
function load(db:DatabaseSync,id:string,revision:number) {
 if(!Number.isSafeInteger(revision)||revision<0)throw new Error('Geçerli fixture revision gerekli');
 const w=db.prepare('SELECT * FROM fixture_workflows WHERE id=?').get(id);
 if(!w||w.revision!==revision||typeof w.job_id!=='string')throw new Error('Fixture bulunamadı veya revision eski');
 const job=getJob(db,w.job_id);
 if(!job||job.state!=='DRAFT'||job.revision!==w.job_revision)throw new Error('Kaynak iş değişti; fixture geçersiz');
 return w;
}
function event(db:DatabaseSync,id:string,revision:number,name:string,from:string|null,to:string,details:unknown) {
 db.prepare('INSERT INTO fixture_workflow_events VALUES(?,?,?,?,?,?,?)').run(id,revision,name,from,to,JSON.stringify(details),new Date().toISOString());
}
export function startFixtureWorkflow(db:DatabaseSync,jobId:string,jobRevision:number) {
 return transaction(db,()=>{
  const job=getJob(db,jobId);
  if(!Number.isSafeInteger(jobRevision)||!job||job.state!=='DRAFT'||job.revision!==jobRevision||!getDraftSpec(db,jobId))throw new Error('Güncel spec içeren DRAFT iş gerekli');
  const id=randomUUID(),now=new Date().toISOString();
  db.prepare('INSERT INTO fixture_workflows VALUES(?,?,?,?,?,?,?,?,?)').run(id,jobId,jobRevision,'DRAFT',0,0,'NONE',null,now);
  event(db,id,0,'STARTED',null,'DRAFT',{});
  return {source:'FIXTURE',id,jobId,state:'DRAFT',revision:0,acceptanceGranted:false} as const;
 });
}
export function observeFixtureEffect(db:DatabaseSync,id:string,revision:number,observation:{result:string;terminal:boolean;consistent:boolean;evidence:string}) {
 if(!observation||!['ABSENT','COMPLETED','UNKNOWN'].includes(observation.result)||typeof observation.terminal!=='boolean'||typeof observation.consistent!=='boolean'||typeof observation.evidence!=='string'||!/^fixture:[a-zA-Z0-9._/-]{1,100}$/.test(observation.evidence))throw new Error('Geçerli fixture gözlemi gerekli');
 return transaction(db,()=>{
  const w=load(db,id,revision);
  if(!['OUTCOME_UNKNOWN','BLOCKED'].includes(String(w.state))||w.effect_state!=='UNKNOWN')throw new Error('Uzlaştırılacak fixture belirsiz etki yok');
  const verified=observation.terminal&&observation.consistent&&observation.result!=='UNKNOWN';
  const effect=verified?observation.result:'UNKNOWN',next=revision+1;
  const update=db.prepare('UPDATE fixture_workflows SET revision=?,effect_state=?,observation=? WHERE id=? AND revision=?').run(next,effect,JSON.stringify(observation),id,revision);
  if(update.changes!==1)throw new Error('Fixture revision değişti');
  event(db,id,next,'OBSERVED',String(w.state),String(w.state),{...observation,operation:w.operation});
  return {source:'FIXTURE',id,state:w.state,revision:next,effectState:effect,realEffectVerified:false,automaticRetry:false} as const;
 });
}
export function advanceFixtureWorkflow(db:DatabaseSync,id:string,revision:number,to:string,guards:Record<string,boolean>) {
 if(!guards||typeof guards!=='object'||Array.isArray(guards))throw new Error('Fixture guard sonuçları gerekli');
 return transaction(db,()=>{
  const w=load(db,id,revision),edge=TRANSITIONS.find(t=>t.from===w.state&&t.to===to);
  if(!edge)throw new Error('Fixture geçişi tanımlı değil');
  const required=edge.guards.filter(g=>g!=='revision_current');
  if(Object.keys(guards).some(g=>!required.includes(g))||required.some(g=>guards[g]!==true))throw new Error('Fixture guard eksik, false veya bilinmiyor');
  if(edge.id==='TR-12'&&w.effect_state!=='COMPLETED')throw new Error('Tamamlanmış fixture etki gözlemi gerekli');
  if(edge.id==='TR-13'&&w.effect_state!=='ABSENT')throw new Error('Terminal ve etkisiz fixture gözlemi gerekli');
  if(edge.id==='TR-11'&&w.effect_state==='UNKNOWN')throw new Error('Önce belirsiz fixture etki uzlaştırılmalı');
  if(edge.id==='TR-11'&&w.effect_state==='COMPLETED')throw new Error('Tamamlanmış etki tekrar başlatılamaz');
  let effect=String(w.effect_state),operation=Number(w.operation),observation=w.observation;
  if(edge.id==='TR-02'){effect='PENDING';operation++;observation=null;}
  if(edge.id==='TR-04')effect='UNKNOWN';
  const next=revision+1;
  const changed=db.prepare('UPDATE fixture_workflows SET state=?,revision=?,operation=?,effect_state=?,observation=? WHERE id=? AND state=? AND revision=?').run(to,next,operation,effect,observation,id,w.state,revision);
  if(changed.changes!==1)throw new Error('Fixture state veya revision değişti');
  event(db,id,next,edge.id,edge.from,edge.to,{guards,operation});
  return {source:'FIXTURE',id,state:to,revision:next,operation,effectState:effect,realJobChanged:false,acceptanceGranted:false,automaticRetry:false} as const;
 });
}
export function cancelFixtureWorkflow(db:DatabaseSync,id:string,revision:number) {
 return transaction(db,()=>{
  const w=load(db,id,revision);
  if(['ACCEPTED','REJECTED','CANCELLED'].includes(String(w.state)))throw new Error('Fixture zaten son durumda');
  const changed=db.prepare("UPDATE fixture_workflows SET state='CANCELLED',revision=? WHERE id=? AND revision=?").run(revision+1,id,revision);
  if(changed.changes!==1)throw new Error('Fixture revision değişti');
  event(db,id,revision+1,'CANCELLED',String(w.state),'CANCELLED',{effectState:w.effect_state});
  return {source:'FIXTURE',id,state:'CANCELLED',revision:revision+1,effectState:w.effect_state,realJobChanged:false,acceptanceGranted:false} as const;
 });
}
export function getFixtureWorkflow(db:DatabaseSync,id:string) {
 const workflow=db.prepare('SELECT * FROM fixture_workflows WHERE id=?').get(id);if(!workflow)throw new Error('Fixture bulunamadı');
 return {source:'FIXTURE',workflow,events:db.prepare('SELECT revision,event,from_state,to_state,details_json,at FROM fixture_workflow_events WHERE workflow_id=? ORDER BY revision').all(id),realJobChanged:false,acceptanceGranted:false} as const;
}
