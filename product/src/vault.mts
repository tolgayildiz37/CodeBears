import {createHash,randomUUID} from 'node:crypto';
import {existsSync,lstatSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {isAbsolute,join,relative,sep} from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import {getDraftSpec,getJob} from './store.mjs';

export interface LessonInput {title:string; body:string; keywords:string[]; source:string}
type LessonRow={id:string;project_id:string;title:string;body:string;keywords_json:string;source:string;status:string;created_at:string};
const uuid=(v:string)=>/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(v);
function project(db:DatabaseSync,id:string){if(!db.prepare('SELECT id FROM projects WHERE id=?').get(id))throw new Error('Kayıtlı proje gerekli');}
function rawLesson(db:DatabaseSync,projectId:string,id:string):LessonRow {
 project(db,projectId);const row=db.prepare('SELECT * FROM vault_lessons WHERE project_id=? AND id=?').get(projectId,id) as LessonRow|undefined;
 if(!row)throw new Error('Proje kapsamında ders bulunamadı');return row;
}
function digest(row:LessonRow) {return createHash('sha256').update(JSON.stringify([row.id,row.project_id,row.title,row.body,row.keywords_json,row.source,row.status,row.created_at])).digest('hex');}
function display(db:DatabaseSync,row:LessonRow,now=Date.now()) {
 const hash=digest(row),review=db.prepare('SELECT digest,decision,reviewer,evidence,valid_until,created_at FROM vault_reviews WHERE lesson_id=? ORDER BY id DESC LIMIT 1').get(row.id);
 let reviewStatus='UNREVIEWED';
 if(review)reviewStatus=review.decision==='REVOKED'?'REVOKED':review.digest!==hash?'STALE':typeof review.valid_until==='string'&&Date.parse(review.valid_until)<=now?'EXPIRED':'LOCALLY_REVIEWED';
 return {id:row.id,projectId:row.project_id,title:row.title,body:row.body,keywords:JSON.parse(row.keywords_json) as string[],source:row.source,status:row.status,createdAt:row.created_at,digest:hash,reviewStatus,review:review??null,humanIdentityVerified:false,trustedPolicy:false} as const;
}
export function addLesson(db:DatabaseSync, projectId:string, lesson:LessonInput) {
 project(db,projectId);
 if (!lesson || typeof lesson.title!=='string' || !lesson.title.trim() || lesson.title.length>200 || typeof lesson.body!=='string' || !lesson.body.trim() || lesson.body.length>20000 || typeof lesson.source!=='string' || !lesson.source.trim() || lesson.source.length>500 || !Array.isArray(lesson.keywords) || !lesson.keywords.length || lesson.keywords.length>30 || lesson.keywords.some(k=>typeof k!=='string'||!k.trim()||k.length>80)) throw new Error('Başlık, ders, kaynak ve anahtar sözcükler gerekli');
 const id=randomUUID();db.prepare('INSERT INTO vault_lessons VALUES(?,?,?,?,?,?,?,?)').run(id,projectId,lesson.title.trim(),lesson.body.trim(),JSON.stringify(lesson.keywords.map(k=>k.trim())),lesson.source.trim(),'CANDIDATE',new Date().toISOString());
 return {id,projectId,status:'CANDIDATE',trustedPolicy:false} as const;
}
export function getLesson(db:DatabaseSync,projectId:string,id:string){return display(db,rawLesson(db,projectId,id));}
function words(query:string) {
 if(typeof query!=='string'||!query.trim()||query.length>200)throw new Error('Arama ifadesi gerekli');
 const tokens=[...new Set((query.match(/[\p{L}\p{N}_]+/gu)??[]).map(x=>x.toLocaleLowerCase('tr')).filter(x=>x.length>=2))];
 if(!tokens.length||tokens.length>16||tokens.some(x=>x.length>64))throw new Error('Aranabilir anahtar sözcük gerekli');return tokens;
}
function find(db:DatabaseSync,projectId:string,tokens:string[],mode:'AND'|'OR') {
 project(db,projectId);
 const match=tokens.map(t=>'"'+t.replaceAll('"','""')+'"').join(` ${mode} `);
 const rows=db.prepare('SELECT l.* FROM vault_fts f JOIN vault_lessons l ON l.id=f.id AND l.project_id=f.project_id WHERE vault_fts MATCH ? AND l.project_id=? ORDER BY l.id LIMIT 500').all(match,projectId) as LessonRow[];
 // Ranking uses only each matching document, never corpus-wide statistics from other projects.
 const normalized=(text:string)=>text.toLocaleLowerCase('tr');
 return rows.map(row=>({row,score:tokens.reduce((n,t)=>n+(normalized(row.title).includes(t)?4:0)+(normalized(row.keywords_json).includes(t)?3:0)+(normalized(row.body).includes(t)?1:0),0)})).sort((a,b)=>b.score-a.score||a.row.id.localeCompare(b.row.id));
}
export function searchLessons(db:DatabaseSync,projectId:string,query:string){return find(db,projectId,words(query),'AND').slice(0,50).map(x=>display(db,x.row));}
export function reindexLessons(db:DatabaseSync) {
 db.exec('BEGIN IMMEDIATE');try{db.exec('DELETE FROM vault_fts; INSERT INTO vault_fts(id,project_id,title,body,keywords,source) SELECT id,project_id,title,body,keywords_json,source FROM vault_lessons');const count=db.prepare('SELECT COUNT(*) AS n FROM vault_fts').get();db.exec('COMMIT');return {indexed:count?.n,index:'FTS5',source:'SQLITE'} as const;}catch(e){db.exec('ROLLBACK');throw e;}
}
export function recordLessonReview(db:DatabaseSync,projectId:string,id:string,input:{digest:string;decision:'REVIEWED'|'REVOKED';reviewer:string;evidence:string;validUntil?:string}) {
 if(!input||!['REVIEWED','REVOKED'].includes(input.decision)||typeof input.reviewer!=='string'||!input.reviewer.trim()||input.reviewer.length>128||typeof input.evidence!=='string'||!input.evidence.trim()||input.evidence.length>500||typeof input.digest!=='string'||! /^[a-f0-9]{64}$/.test(input.digest)||input.validUntil!==undefined&&(typeof input.validUntil!=='string'||!Number.isFinite(Date.parse(input.validUntil))))throw new Error('Geçerli review kaydı gerekli');
 db.exec('BEGIN IMMEDIATE');try{const row=rawLesson(db,projectId,id);if(digest(row)!==input.digest)throw new Error('Ders değişti; güncel digest gerekli');
 db.prepare('INSERT INTO vault_reviews(lesson_id,digest,decision,reviewer,evidence,valid_until,created_at) VALUES(?,?,?,?,?,?,?)').run(id,input.digest,input.decision,input.reviewer.trim(),input.evidence.trim(),input.validUntil??null,new Date().toISOString());db.exec('COMMIT');return {...display(db,row),humanIdentityVerified:false,trustedPolicy:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function suggestLessons(db:DatabaseSync,jobId:string) {
 const job=getJob(db,jobId),spec=getDraftSpec(db,jobId);
 if(!job||!['DRAFT','READY','RUNNING'].includes(String(job.state))||typeof job.project_id!=='string'||typeof job.title!=='string'||!spec)throw new Error('Spec içeren DRAFT veya READY iş gerekli');
 const terms=[...new Set((`${job.title} ${spec.scope}`.match(/[\p{L}\p{N}_]+/gu)??[]).map(x=>x.toLocaleLowerCase('tr')).filter(x=>x.length>=3&&x.length<=64))].slice(0,16);
 if(!terms.length)return {source:'VAULT',trust:'UNTRUSTED_REFERENCE',lessons:[]} as const;
 const lessons=find(db,job.project_id,terms,'OR').map(x=>display(db,x.row)).filter(x=>x.reviewStatus==='LOCALLY_REVIEWED').slice(0,5).map(x=>({id:x.id,title:x.title,source:x.source,digest:x.digest,reviewStatus:x.reviewStatus,content:x.body.slice(0,2000),humanIdentityVerified:false,trustedPolicy:false}));
 return {source:'VAULT',trust:'UNTRUSTED_REFERENCE',lessons} as const;
}
/** Creates only a clearly labelled candidate; a finding is not itself a verified lesson. */
export function createFixtureFindingCandidate(db:DatabaseSync,evaluationId:string,round:number,fingerprint:string) {
 if(!Number.isInteger(round)||round<1||round>2||typeof fingerprint!=='string'||! /^[a-zA-Z0-9._:-]{1,128}$/.test(fingerprint))throw new Error('Geçerli fixture bulgusu gerekli');
  const row=db.prepare('SELECT e.job_id,e.job_revision,j.project_id,j.revision,j.state,r.findings_json FROM fixture_evaluations e JOIN jobs j ON j.id=e.job_id JOIN fixture_evaluation_rounds r ON r.evaluation_id=e.id WHERE e.id=? AND r.round=?').get(evaluationId,round);
  if(!row||row.state!=='DRAFT'||row.job_revision!==row.revision||typeof row.project_id!=='string'||typeof row.findings_json!=='string')throw new Error('Güncel fixture review bulunamadı');
  const finding=(JSON.parse(row.findings_json) as Array<{fingerprint:string;severity:string;adjudication:string}>).find(f=>f.fingerprint===fingerprint);
  if(!finding||finding.adjudication!=='confirmed'||!['HIGH','CRITICAL'].includes(finding.severity))throw new Error('Doğrulanmış fixture High/Critical bulgu gerekli');
  const origin=`${evaluationId}/${fingerprint}`;
  const previous=db.prepare('SELECT lesson_id FROM vault_fixture_origins WHERE project_id=? AND origin=?').get(row.project_id,origin);
  if(previous)return {source:'FIXTURE',status:'EXISTING',lessonId:previous.lesson_id,trustedPolicy:false} as const;
  const lesson=addLesson(db,row.project_id,{title:`Fixture review finding ${fingerprint}`,body:`Fixture ${finding.severity} finding ${fingerprint}. Kök neden, çözüm ve doğrulama henüz kaydedilmedi; bu yalnız test bulgusudur.`,keywords:['fixture','review',finding.severity.toLowerCase(),fingerprint.slice(0,80)],source:`fixture-evaluation:${evaluationId}/round:${round}/finding:${fingerprint}`});
  db.prepare('INSERT INTO vault_fixture_origins VALUES(?,?,?)').run(row.project_id,origin,lesson.id);return {source:'FIXTURE',status:'CREATED',lessonId:lesson.id,trustedPolicy:false} as const;
}
export function candidateFromFixtureFinding(db:DatabaseSync,evaluationId:string,round:number,fingerprint:string) {
 db.exec('BEGIN IMMEDIATE');try{const result=createFixtureFindingCandidate(db,evaluationId,round,fingerprint);db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}
}
export function exportLessonMarkdown(db:DatabaseSync,home:string,projectId:string,id:string) {
 const lesson=getLesson(db,projectId,id);if(!uuid(projectId)||!uuid(id))throw new Error('Geçersiz ders yolu');
 const base=realpathSync(home);let root=base;
 for(const part of ['vault',projectId]) {root=join(root,part);if(existsSync(root)){const s=lstatSync(root);if(s.isSymbolicLink()||!s.isDirectory())throw new Error('Vault dizini geçersiz');}else mkdirSync(root);}
 const actual=realpathSync(root),rel=relative(base,actual);if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('Vault yolu profil dışında');
 const target=join(actual,id+'.md');
 const metadata={schemaVersion:1,id,projectId,title:lesson.title,keywords:lesson.keywords,source:lesson.source,status:lesson.status,digest:lesson.digest,reviewStatus:lesson.reviewStatus,trust:'UNTRUSTED_REFERENCE'};
 const content=`# CodeBears lesson snapshot\n\n\`\`\`json\n${JSON.stringify(metadata,null,2)}\n\`\`\`\n\n${lesson.body}\n`;
 try {writeFileSync(target,content,{encoding:'utf8',flag:'wx',mode:0o600});return {path:target,status:'EXPORTED',digest:lesson.digest,source:'SQLITE_SNAPSHOT'} as const;}
 catch(e){if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;if(lstatSync(target).isSymbolicLink()||readFileSync(target,'utf8')!==content)throw new Error('Markdown dosyası mevcut veya değişmiş; üzerine yazılmadı');return {path:target,status:'EXISTING',digest:lesson.digest,source:'SQLITE_SNAPSHOT'} as const;}
}
