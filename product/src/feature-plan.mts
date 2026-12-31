import type {DatabaseSync} from 'node:sqlite';
import {insertDraftJob} from './store.mjs';

interface Requirement {id:string;text:string}
export interface ProductRequirements {title:string;goal:string;businessRules:Requirement[];requirements:Requirement[]}
export interface TechnicalDesign {summary:string;implementationNotes:string[];testStrategy:string[]}
export interface Story {id:string;title:string;userValue:string;scope:string;requirementIds:string[];acceptanceCriteria:string[]}

const key=(value:unknown):value is string=>typeof value==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,63}$/.test(value);
const text=(value:unknown):value is string=>typeof value==='string'&&!!value.trim()&&value.length<=4000;
const texts=(value:unknown):value is string[]=>Array.isArray(value)&&value.length>0&&value.length<=100&&value.every(text);
const requirements=(value:unknown):value is Requirement[]=>Array.isArray(value)&&value.length<=100&&value.every(r=>r&&key(r.id)&&text(r.text));

export function getFeaturePlan(db:DatabaseSync,projectId:string,featureId:string,revision?:number){
 const row=revision===undefined
  ? db.prepare('SELECT * FROM feature_plan_revisions WHERE project_id=? AND feature_id=? ORDER BY revision DESC LIMIT 1').get(projectId,featureId)
  : db.prepare('SELECT * FROM feature_plan_revisions WHERE project_id=? AND feature_id=? AND revision=?').get(projectId,featureId,revision);
 if(!row)return null;
 return {projectId,featureId,revision:Number(row.revision),prd:JSON.parse(String(row.prd_json)) as ProductRequirements,design:row.design_json?JSON.parse(String(row.design_json)) as TechnicalDesign:null};
}

export function listFeatures(db:DatabaseSync,projectId:string){
 return db.prepare('SELECT feature_id,MAX(revision) AS revision FROM feature_plan_revisions WHERE project_id=? GROUP BY feature_id ORDER BY feature_id').all(projectId).map(row=>getFeaturePlan(db,projectId,String(row.feature_id),Number(row.revision))!);
}

export function saveFeaturePrd(db:DatabaseSync,projectId:string,featureId:string,expectedRevision:number,prd:ProductRequirements){
 if(!key(featureId)||!Number.isSafeInteger(expectedRevision)||expectedRevision<0||!prd||!text(prd.title)||!text(prd.goal)||!requirements(prd.businessRules)||!requirements(prd.requirements)||!prd.requirements.length)throw new Error('Geçerli özellik kimliği, amaç, iş kuralları ve gereksinimler gerekli');
 const all=[...prd.businessRules,...prd.requirements];
 if(new Set(all.map(r=>r.id)).size!==all.length)throw new Error('İş kuralı ve gereksinim kimlikleri benzersiz olmalı');
 const normalized={title:prd.title,goal:prd.goal,businessRules:prd.businessRules.map(({id,text})=>({id,text})),requirements:prd.requirements.map(({id,text})=>({id,text}))};
 db.exec('BEGIN IMMEDIATE');try{
  const current=getFeaturePlan(db,projectId,featureId);
  if((current?.revision??0)!==expectedRevision)throw new Error('Özellik revision değişti');
  db.prepare('INSERT INTO feature_plan_revisions VALUES(?,?,?,?,?,?)').run(projectId,featureId,expectedRevision+1,JSON.stringify(normalized),null,new Date().toISOString());
  db.exec('COMMIT');return getFeaturePlan(db,projectId,featureId)!;
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function saveFeatureDesign(db:DatabaseSync,projectId:string,featureId:string,expectedRevision:number,design:TechnicalDesign){
 if(!design||!text(design.summary)||!texts(design.implementationNotes)||!texts(design.testStrategy))throw new Error('Teknik tasarım, uygulama notları ve test stratejisi gerekli');
 const normalized={summary:design.summary,implementationNotes:design.implementationNotes,testStrategy:design.testStrategy};
 db.exec('BEGIN IMMEDIATE');try{
  const current=getFeaturePlan(db,projectId,featureId);
  if(!current||current.revision!==expectedRevision)throw new Error('Güncel PRD gerekli');
  db.prepare('INSERT INTO feature_plan_revisions VALUES(?,?,?,?,?,?)').run(projectId,featureId,expectedRevision+1,JSON.stringify(current.prd),JSON.stringify(normalized),new Date().toISOString());
  db.exec('COMMIT');return getFeaturePlan(db,projectId,featureId)!;
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function createFeatureStories(db:DatabaseSync,projectId:string,featureId:string,revision:number,stories:Story[]){
 if(!Array.isArray(stories)||!stories.length||stories.length>50||stories.some(s=>!s||!key(s.id)||!text(s.title)||!text(s.userValue)||!text(s.scope)||!texts(s.requirementIds)||!texts(s.acceptanceCriteria))||new Set(stories.map(s=>s.id)).size!==stories.length)throw new Error('Benzersiz story kimlikleri, kullanıcı değeri, kapsam, gereksinim referansı ve kabul kriterleri gerekli');
 db.exec('BEGIN IMMEDIATE');try{
  const feature=getFeaturePlan(db,projectId,featureId);
  if(!feature?.design||feature.revision!==revision)throw new Error('Güncel PRD ve teknik tasarım gerekli');
  const validIds=new Set([...feature.prd.businessRules,...feature.prd.requirements].map(r=>r.id));
  const result=stories.map(story=>{
   if(story.requirementIds.some(id=>!validIds.has(id)))throw new Error(`Story ${story.id}: bilinmeyen gereksinim referansı`);
   const normalized={id:story.id,title:story.title,userValue:story.userValue,scope:story.scope,requirementIds:[...new Set(story.requirementIds)],acceptanceCriteria:story.acceptanceCriteria};
   const serialized=JSON.stringify(normalized);
   const existing=db.prepare('SELECT job_id,story_json FROM feature_story_jobs WHERE project_id=? AND feature_id=? AND feature_revision=? AND story_id=?').get(projectId,featureId,revision,story.id);
   if(existing){if(existing.story_json!==serialized)throw new Error('Story kimliği bu revision için farklı içerikle kayıtlı');return {storyId:story.id,jobId:String(existing.job_id),created:false};}
   const job=insertDraftJob(db,projectId,story.title,{scope:story.scope,acceptanceCriteria:story.acceptanceCriteria});
   db.prepare('INSERT INTO feature_story_jobs VALUES(?,?,?,?,?,?)').run(job.id,projectId,featureId,revision,story.id,serialized);
   return {storyId:story.id,jobId:String(job.id),created:true};
  });
  db.exec('COMMIT');return {projectId,featureId,revision,stories:result};
 }catch(e){db.exec('ROLLBACK');throw e;}
}

export function getStoryContext(db:DatabaseSync,jobId:string){
 const row=db.prepare('SELECT * FROM feature_story_jobs WHERE job_id=?').get(jobId);
 if(!row)return null;
 const projectId=String(row.project_id),featureId=String(row.feature_id),revision=Number(row.feature_revision);
 const feature=getFeaturePlan(db,projectId,featureId,revision)!;
 const current=getFeaturePlan(db,projectId,featureId)?.revision===revision;
 return {...feature,story:JSON.parse(String(row.story_json)) as Story,current};
}

export function assertCurrentStory(db:DatabaseSync,jobId:string){
 const context=getStoryContext(db,jobId);
 if(context&&!context.current)throw new Error('Story eski PRD/teknik tasarıma bağlı. Güncel özellik planından yeni story oluşturun.');
 return context;
}

export function featurePacket(db:DatabaseSync,projectId:string,featureId:string,stage:string,request?:string){
 if(!key(featureId)||!['prd','design','stories'].includes(stage)||!db.prepare('SELECT 1 FROM projects WHERE id=?').get(projectId))throw new Error('Kayıtlı proje, özellik ve prd/design/stories aşaması gerekli');
 const feature=getFeaturePlan(db,projectId,featureId);
 if(stage==='prd'&&!text(request))throw new Error('Ürün isteği gerekli');
 if(stage==='design'&&!feature||stage==='stories'&&!feature?.design)throw new Error('Önce ilgili onaylı belgeyi kaydedin');
 const instructions=stage==='prd'?'Kullanıcı isteğine göre amaç, iş kuralları ve ölçülebilir gereksinimleri benzersiz ID ile tasarla. Eksik iş kararlarını kullanıcıya sor.':stage==='design'?'PRD gereksinimlerine uygun kısa teknik tasarım ve test stratejisi oluştur.':'Her story somut kullanıcı değeri taşımalı ve uçtan uca test edilebilir olmalı. Gereksinim ID’lerine referans ver; katman bazında yatay parçalama yapma.';
 const example=stage==='prd'?{title:'Özellik',goal:'Kullanıcı hedefi',businessRules:[{id:'BR-1',text:'İş kuralı'}],requirements:[{id:'FR-1',text:'Gereksinim'}]}:stage==='design'?{summary:'Teknik yaklaşım',implementationNotes:['Gerekli değişiklik'],testStrategy:['Kabul doğrulaması']}:[{id:'S-1',title:'Story',userValue:'Kullanıcı değeri',scope:'Dikey kapsam',requirementIds:['FR-1'],acceptanceCriteria:['Ölçülebilir kriter']}];
 return {projectId,featureId,stage,expectedRevision:feature?.revision??0,request:request??null,feature,instructions,example,requiresUserReview:true};
}
