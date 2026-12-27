import { execFileSync } from 'node:child_process';
import { readdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

function within(root:string,path:string):boolean {
 const r=relative(root,path);return !!r && r!=='..' && !r.startsWith('..'+sep) && !isAbsolute(r);
}
/** Checkout a prepared linked worktree in a constrained container. No agent is started. */
export function checkoutLinkedWorktree(db:DatabaseSync,home:string,jobId:string,imageId:string) {
 if(!/^sha256:[a-f0-9]{64}$/.test(imageId))throw new Error('Sabit yerel image ID gerekli');
 const row=db.prepare('SELECT worktrees.id,worktrees.path,worktrees.commit_hash,worktrees.state,projects.path AS repo,projects.git_common_dir FROM worktrees JOIN jobs ON jobs.id=worktrees.job_id JOIN projects ON projects.id=jobs.project_id WHERE jobs.id=?').get(jobId);
 if(!row||row.state!=='PREPARED_NO_CHECKOUT'||typeof row.id!=='string'||typeof row.path!=='string'||typeof row.repo!=='string'||typeof row.git_common_dir!=='string'||typeof row.commit_hash!=='string')throw new Error('Hazırlanmış worktree gerekli');
 if(!/^[a-f0-9]{40,64}$/.test(row.commit_hash))throw new Error('Geçersiz commit');
 const base=realpathSync(resolve(home)), worktree=realpathSync(row.path), common=realpathSync(row.git_common_dir),repo=realpathSync(row.repo);
 if(!within(join(base,'worktrees'),worktree))throw new Error('Worktree çalışma alanı dışında');
 if(readdirSync(worktree).some(name=>name!=='.git'))throw new Error('Worktree boş değil');
 const opts={encoding:'utf8' as const,stdio:['ignore','pipe','pipe'] as ['ignore','pipe','pipe'],timeout:10000,windowsHide:true};
 const gitdir=realpathSync(execFileSync('git',['-C',worktree,'rev-parse','--absolute-git-dir'],opts).trim());
 if(!within(join(common,'worktrees'),gitdir) || [common,gitdir,worktree].some(x=>x.includes(',')))throw new Error('Git worktree metadata sınırı doğrulanamadı');
 const entries=execFileSync('git',['-C',repo,'ls-tree','-r','-z','--full-tree',row.commit_hash],{...opts,maxBuffer:8*1024*1024}).split('\0').filter(Boolean);
 if(entries.some(x=>!/^100(644|755) blob /.test(x)))throw new Error('Symlink, submodule veya desteklenmeyen Git nesnesi var');
 const actualImage=execFileSync('docker',['image','inspect','--format','{{.Id}}',imageId],opts).trim();
 if(actualImage!==imageId)throw new Error('İmaj kimliği eşleşmiyor');
 const reserved=db.prepare("UPDATE worktrees SET state='CHECKOUT_CREATING' WHERE id=? AND state='PREPARED_NO_CHECKOUT'").run(row.id);
 if(reserved.changes!==1)throw new Error('Worktree durumu değişti');
 try {
  const args=['run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--env','GIT_CONFIG_NOSYSTEM=1','--env','GIT_DIR=/gitworktree','--env','GIT_COMMON_DIR=/source','--env','GIT_WORK_TREE=/workspace','--env',`CB_COMMIT=${row.commit_hash}`,'--mount',`type=bind,src=${common},dst=/source,readonly`,'--mount',`type=bind,src=${gitdir},dst=/gitworktree`,'--mount',`type=bind,src=${worktree},dst=/workspace`,'--entrypoint','/bin/sh',imageId,'-c','git -c safe.directory=/source -c core.hooksPath=/dev/null -c core.fsmonitor=false read-tree --reset -u "$CB_COMMIT" && git rev-parse HEAD'];
  const actual=execFileSync('docker',args,{...opts,timeout:120000,maxBuffer:1024*1024}).trim();
  if(actual!==row.commit_hash)throw new Error('Commit eşleşmedi');
  db.prepare("UPDATE worktrees SET state='CHECKED_OUT_LINKED' WHERE id=?").run(row.id);
  return {jobId,path:worktree,commit:actual,state:'CHECKED_OUT_LINKED',network:'none',agentIsolationVerified:false,agentExecution:'DISABLED'} as const;
 } catch {
  db.prepare("UPDATE worktrees SET state='CHECKOUT_UNKNOWN' WHERE id=?").run(row.id);
  throw new Error('Checkout sonucu belirsiz; worktree ve konteyneri doğrulamadan tekrar çalıştırmayın');
 }
}
