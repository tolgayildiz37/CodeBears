import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';
import { inspectProject } from './project-map.mjs';

/** Explicit user-triggered Git metadata operation; this is NOT an agent sandbox. */
export function createEmptyWorktree(db:DatabaseSync, home:string, jobId:string) {
  const row=db.prepare('SELECT jobs.id, jobs.state, jobs.project_id, projects.path FROM jobs JOIN projects ON projects.id=jobs.project_id WHERE jobs.id=?').get(jobId);
  if (!row || !['DRAFT','READY'].includes(String(row.state)) || typeof row.path!=='string' || typeof row.project_id!=='string') throw new Error('DRAFT/READY iş ve kayıtlı Git proje gerekli');
  const repo=realpathSync(row.path), base=realpathSync(resolve(home)), root=join(base,'worktrees');
  mkdirSync(root,{recursive:true});
  if (lstatSync(root).isSymbolicLink()) throw new Error('Worktree kökü sembolik bağlantı olamaz');
  const physical=realpathSync(root), rootRel=relative(base,physical);
  if (!rootRel || rootRel==='..' || rootRel.startsWith('..'+sep) || isAbsolute(rootRel)) throw new Error('Worktree kökü çalışma alanı dışında');
  let commit:string;
  try { commit=execFileSync('git',['-C',repo,'rev-parse','--verify','HEAD^{commit}'],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,windowsHide:true}).trim(); }
  catch { throw new Error('Projenin doğrulanabilir bir HEAD commit’i gerekli'); }
  const source=inspectProject(db,row.project_id);
  if(source.revision!==commit)throw new Error('Proje HEAD değişti; yeniden değerlendirin');
  const id=randomUUID(), dest=join(physical,id);
  // Reserve before mutating Git. A crash leaves CREATING and blocks blind retries.
  db.exec('BEGIN IMMEDIATE');
  try {
    db.prepare('INSERT INTO worktrees VALUES (?, ?, ?, ?, ?, ?)').run(id,jobId,dest,commit,'CREATING',new Date().toISOString());
    db.prepare('INSERT INTO worktree_sources VALUES (?, ?, ?, ?, ?)').run(id,source.branch,source.dirty?1:0,source.statusHash,source.mapHash);
    db.exec('COMMIT');
  } catch(e) {db.exec('ROLLBACK');throw e;}
  try {
    // No checkout means repository filter commands and checkout hooks are not invoked.
    execFileSync('git',['-C',repo,'-c','core.hooksPath=','-c','core.fsmonitor=false','worktree','add','--detach','--no-checkout',dest,commit],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,windowsHide:true});
  } catch {
    db.prepare("UPDATE worktrees SET state='UNKNOWN' WHERE id=?").run(id);
    throw new Error(`Worktree sonucu doğrulanamadı; otomatik tekrar yapmayın. Hedefi kontrol edin: ${dest}`);
  }
  // Store a terminal result before updating the worktree. If interrupted between
  // these writes, reconciliation can validate both this receipt and Git state.
  db.prepare("INSERT INTO worktree_operation_receipts VALUES (?,?,?,?,?)").run(id,'GIT_WORKTREE_ADD','SUCCEEDED',commit,new Date().toISOString());
  const updated=db.prepare("UPDATE worktrees SET state='PREPARED_NO_CHECKOUT' WHERE id=? AND state='CREATING'").run(id);
  if(updated.changes!==1)throw new Error('Worktree durumu değişti; uzlaştırma gerekli');
  return {id,jobId,path:dest,commit,source:{branch:source.branch,dirty:source.dirty,mapHash:source.mapHash,uncommittedChangesIncluded:false},state:'PREPARED_NO_CHECKOUT',sandboxVerified:false,agentExecution:'DISABLED'} as const;
}
