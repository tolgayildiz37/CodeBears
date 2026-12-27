import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

/** Explicit user-triggered Git metadata operation; this is NOT an agent sandbox. */
export function createEmptyWorktree(db:DatabaseSync, home:string, jobId:string) {
  const row=db.prepare('SELECT jobs.id, jobs.state, projects.path FROM jobs JOIN projects ON projects.id=jobs.project_id WHERE jobs.id=?').get(jobId);
  if (!row || row.state!=='DRAFT' || typeof row.path!=='string') throw new Error('DRAFT iş ve kayıtlı Git proje gerekli');
  const repo=realpathSync(row.path), base=realpathSync(resolve(home)), root=join(base,'worktrees');
  mkdirSync(root,{recursive:true});
  if (lstatSync(root).isSymbolicLink()) throw new Error('Worktree kökü sembolik bağlantı olamaz');
  const physical=realpathSync(root), rootRel=relative(base,physical);
  if (!rootRel || rootRel==='..' || rootRel.startsWith('..'+sep) || isAbsolute(rootRel)) throw new Error('Worktree kökü çalışma alanı dışında');
  let commit:string;
  try { commit=execFileSync('git',['-C',repo,'rev-parse','--verify','HEAD^{commit}'],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,windowsHide:true}).trim(); }
  catch { throw new Error('Projenin doğrulanabilir bir HEAD commit’i gerekli'); }
  const id=randomUUID(), dest=join(physical,id);
  // Reserve before mutating Git. A crash leaves CREATING and blocks blind retries.
  db.prepare('INSERT INTO worktrees VALUES (?, ?, ?, ?, ?, ?)').run(id,jobId,dest,commit,'CREATING',new Date().toISOString());
  try {
    // No checkout means repository filter commands and checkout hooks are not invoked.
    execFileSync('git',['-C',repo,'-c','core.hooksPath=','-c','core.fsmonitor=false','worktree','add','--detach','--no-checkout',dest,commit],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,windowsHide:true});
  } catch {
    db.prepare("UPDATE worktrees SET state='UNKNOWN' WHERE id=?").run(id);
    throw new Error(`Worktree sonucu doğrulanamadı; otomatik tekrar yapmayın. Hedefi kontrol edin: ${dest}`);
  }
  db.prepare("UPDATE worktrees SET state='PREPARED_NO_CHECKOUT' WHERE id=?").run(id);
  return {id,jobId,path:dest,commit,state:'PREPARED_NO_CHECKOUT',sandboxVerified:false,agentExecution:'DISABLED'} as const;
}
