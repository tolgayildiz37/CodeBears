import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,readdirSync,realpathSync} from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import type {DatabaseSync} from 'node:sqlite';

const equalPath=(a:string,b:string)=>process.platform==='win32'?a.toLowerCase()===b.toLowerCase():a===b;

/** Recover only the completed local Git worktree-add with its durable receipt. */
export function reconcileWorktree(db:DatabaseSync,home:string,jobId:string) {
 db.exec('BEGIN IMMEDIATE');
 try {
  const row=db.prepare(`SELECT w.id,w.path,w.commit_hash,w.state,p.path AS repo,p.git_common_dir,
    r.operation,r.outcome,r.commit_hash AS receipt_commit FROM worktrees w
    JOIN jobs j ON j.id=w.job_id JOIN projects p ON p.id=j.project_id
    LEFT JOIN worktree_operation_receipts r ON r.worktree_id=w.id WHERE w.job_id=?`).get(jobId);
  if(!row||typeof row.id!=='string'||typeof row.path!=='string'||typeof row.commit_hash!=='string'||typeof row.repo!=='string'||typeof row.git_common_dir!=='string'||!['CREATING','UNKNOWN'].includes(String(row.state)))throw new Error('Uzlaştırılabilir worktree kaydı gerekli');
  if(row.operation!=='GIT_WORKTREE_ADD'||row.outcome!=='SUCCEEDED'||row.receipt_commit!==row.commit_hash)throw new Error('İşlemin terminal başarı kaydı yok; sonuç UNKNOWN kalır');
  const root=join(realpathSync(resolve(home)),'worktrees');
  if(lstatSync(root).isSymbolicLink()||!equalPath(realpathSync(root),root))throw new Error('Worktree kökü doğrulanamadı');
  const path=resolve(row.path);
  if(!equalPath(dirname(path),root)||basename(path)!==row.id||lstatSync(path).isSymbolicLink()||!equalPath(realpathSync(path),path))throw new Error('Worktree yolu doğrulanamadı');
  const gitfile=join(path,'.git');if(!lstatSync(gitfile).isFile()||lstatSync(gitfile).isSymbolicLink()||readdirSync(path).some(x=>x!=='.git'))throw new Error('Worktree boş değil veya metadata doğrulanamadı');
  const opts={encoding:'utf8' as const,stdio:['ignore','pipe','pipe'] as ['ignore','pipe','pipe'],timeout:10000,windowsHide:true};
  const git=(dir:string,...args:string[])=>execFileSync('git',['-C',dir,'-c','core.fsmonitor=false',...args],opts).trim();
  const common=realpathSync(row.git_common_dir),repo=realpathSync(row.repo),actualCommon=realpathSync(resolve(path,git(path,'rev-parse','--git-common-dir'))),gitdir=realpathSync(git(path,'rev-parse','--absolute-git-dir'));
  if(!equalPath(actualCommon,common))throw new Error('Git common uyuşmuyor');
  if(!equalPath(dirname(gitdir),join(common,'worktrees')))throw new Error('Git dir uyuşmuyor');
  if(git(path,'rev-parse','--verify','HEAD^{commit}')!==row.commit_hash)throw new Error('Git commit uyuşmuyor');
  // Git's source-of-truth registration must identify this exact detached worktree.
  const list=execFileSync('git',['-C',repo,'-c','core.fsmonitor=false','worktree','list','--porcelain','-z'],opts);
  const entries=list.split('\0\0').map(item=>item.split('\0'));
  const entry=entries.find(parts=>parts.some(x=>x.startsWith('worktree ')&&equalPath(resolve(x.slice(9)),path)));
  if(!entry||!entry.includes('HEAD '+row.commit_hash)||!entry.includes('detached'))throw new Error('Git worktree kaydı uyuşmuyor');
  // Reject an index: no-checkout preparation must not have started checkout.
  try {readFileSync(join(gitdir,'index'));throw new Error('Worktree indeksi mevcut; checkout durumu belirsiz');}
  catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;}
  const changed=db.prepare("UPDATE worktrees SET state='PREPARED_NO_CHECKOUT' WHERE id=? AND state=?").run(row.id,row.state);
  if(changed.changes!==1)throw new Error('Worktree durumu değişti');
  db.prepare('INSERT INTO worktree_reconciliations(worktree_id,previous_state,new_state,commit_hash,observed_at) VALUES(?,?,?,?,?)').run(row.id,row.state,'PREPARED_NO_CHECKOUT',row.commit_hash,new Date().toISOString());
  db.exec('COMMIT');return {jobId,id:row.id,state:'PREPARED_NO_CHECKOUT',reconciled:true,operation:'GIT_WORKTREE_ADD',automaticRetry:false,checkoutPerformed:false,agentExecution:'DISABLED'} as const;
 } catch(error){db.exec('ROLLBACK');throw error;}
}
