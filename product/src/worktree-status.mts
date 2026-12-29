import { existsSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { execFileSync } from 'node:child_process';
import type {DatabaseSync} from 'node:sqlite';

/** Observation only: never retries, removes, changes state, or claims reconciliation. */
export function inspectWorktree(db:DatabaseSync,home:string,jobId:string) {
 const row=db.prepare('SELECT w.id,w.path,w.commit_hash,w.state,s.branch,s.dirty,s.map_hash FROM worktrees w LEFT JOIN worktree_sources s ON s.worktree_id=w.id WHERE w.job_id=?').get(jobId);
 if(!row || typeof row.path!=='string')throw new Error('İş için worktree kaydı bulunamadı');
 let observation='NOT_OBSERVED', observedHead:string|null=null;
 if(!existsSync(row.path)) observation='PATH_MISSING';
 else {
  try {
   const base=realpathSync(resolve(home)),root=realpathSync(join(base,'worktrees')),target=realpathSync(row.path),rel=relative(root,target);
   if(!rel || rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)) observation='OUTSIDE_WORKTREE_ROOT';
   else {
    observedHead=execFileSync('git',['-C',target,'-c','core.fsmonitor=false','rev-parse','--verify','HEAD^{commit}'],{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:10000,windowsHide:true}).trim();
    observation=observedHead===row.commit_hash?'HEAD_MATCHES':'HEAD_MISMATCH';
   }
  } catch {observation='NOT_VERIFIED';}
 }
 return {jobId,id:row.id,path:row.path,recordedState:row.state,recordedCommit:row.commit_hash,sourceBranch:row.branch,sourceDirty:row.dirty===null?null:row.dirty===1,sourceMapHash:row.map_hash,observation,observedHead,reconciled:false,automaticRetry:false} as const;
}
