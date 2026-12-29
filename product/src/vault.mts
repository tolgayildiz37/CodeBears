import { randomUUID } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';

export interface LessonInput {title:string; body:string; keywords:string[]; source:string}
export function addLesson(db:DatabaseSync, projectId:string, lesson:LessonInput) {
  if (!db.prepare('SELECT id FROM projects WHERE id=?').get(projectId)) throw new Error('Kayıtlı proje gerekli');
  if (!lesson || typeof lesson.title!=='string' || !lesson.title.trim() || lesson.title.length>200 || typeof lesson.body!=='string' || !lesson.body.trim() || lesson.body.length>20000 || typeof lesson.source!=='string' || !lesson.source.trim() || lesson.source.length>500 || !Array.isArray(lesson.keywords) || !lesson.keywords.length || lesson.keywords.length>30 || lesson.keywords.some(k=>typeof k!=='string'||!k.trim()||k.length>80)) throw new Error('Başlık, ders, kaynak ve anahtar sözcükler gerekli');
  const id=randomUUID();
  db.prepare('INSERT INTO vault_lessons VALUES(?,?,?,?,?,?,?,?)').run(id,projectId,lesson.title.trim(),lesson.body.trim(),JSON.stringify(lesson.keywords.map(k=>k.trim())),lesson.source.trim(),'CANDIDATE',new Date().toISOString());
  return {id,projectId,status:'CANDIDATE',trustedPolicy:false} as const;
}
export function searchLessons(db:DatabaseSync, projectId:string, query:string) {
  if (!db.prepare('SELECT id FROM projects WHERE id=?').get(projectId)) throw new Error('Kayıtlı proje gerekli');
  if (typeof query!=='string'||!query.trim()||query.length>200) throw new Error('Arama ifadesi gerekli');
  const terms=query.toLocaleLowerCase('tr').trim().split(/\s+/u);
  const rows=db.prepare('SELECT id,title,body,keywords_json,source,status,created_at FROM vault_lessons WHERE project_id=? ORDER BY created_at DESC,id').all(projectId);
  return rows.filter(row=>{const text=[row.title,row.body,row.keywords_json].join(' ').toLocaleLowerCase('tr');return terms.every(term=>text.includes(term));}).slice(0,50).map(row=>({id:row.id,title:row.title,body:row.body,keywords:JSON.parse(row.keywords_json as string),source:row.source,status:row.status,createdAt:row.created_at,trustedPolicy:false}));
}
