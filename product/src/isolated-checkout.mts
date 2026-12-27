import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

/** Checkout as an isolated snapshot, not a linked Git worktree or verified agent sandbox. */
export function isolatedCheckout(db:DatabaseSync, home:string, jobId:string, imageId:string) {
  if (!/^sha256:[a-f0-9]{64}$/.test(imageId)) throw new Error('Sabit yerel Docker image ID gerekli');
  const row=db.prepare('SELECT worktrees.id,worktrees.path,worktrees.commit_hash,worktrees.state,projects.git_common_dir FROM worktrees JOIN jobs ON jobs.id=worktrees.job_id JOIN projects ON projects.id=jobs.project_id WHERE jobs.id=?').get(jobId);
  if (!row || row.state!=='PREPARED_NO_CHECKOUT' || typeof row.path!=='string' || typeof row.git_common_dir!=='string' || typeof row.commit_hash!=='string' || typeof row.id!=='string') throw new Error('Hazırlanmış worktree ve kayıtlı proje gerekli');
  if (!/^[a-f0-9]{40,64}$/.test(row.commit_hash)) throw new Error('Geçersiz commit kimliği');
  const base=realpathSync(resolve(home)), worktree=realpathSync(row.path), rel=relative(join(base,'worktrees'),worktree);
  if(!rel || rel==='..' || rel.startsWith('..'+sep) || isAbsolute(rel))throw new Error('Worktree çalışma alanı dışında');
  const source=realpathSync(row.git_common_dir);
  if(source.includes(',') || worktree.includes(','))throw new Error('Virgül içeren bağlama yolları desteklenmiyor');
  const inspected=execFileSync('docker',['image','inspect','--format','{{.Id}}',imageId],{encoding:'utf8',timeout:10000,windowsHide:true}).trim();
  if(inspected!==imageId)throw new Error('Yerel imaj kimliği eşleşmiyor');
  const id=randomUUID(), destination=join(worktree,'snapshot-'+id);
  db.prepare('INSERT INTO isolated_checkouts VALUES (?, ?, ?, ?, ?, ?)').run(id,row.id,destination,imageId,'CREATING',new Date().toISOString());
  try {
    mkdirSync(destination);
    const script='git config --global --add safe.directory /source && git clone --quiet --no-local --no-checkout /source /out/repo && git -C /out/repo -c core.hooksPath=/dev/null -c core.fsmonitor=false checkout --quiet --detach "$CB_COMMIT" && git -C /out/repo rev-parse HEAD';
    const args=['run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--env','GIT_CONFIG_NOSYSTEM=1','--env',`CB_COMMIT=${row.commit_hash}`,'--mount',`type=bind,src=${source},dst=/source,readonly`,'--mount',`type=bind,src=${destination},dst=/out`,'--entrypoint','/bin/sh',imageId,'-c',script];
    const actual=execFileSync('docker',args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:120000,windowsHide:true}).trim();
    if(actual!==row.commit_hash)throw new Error('Checkout commit eşleşmedi');
    db.prepare("UPDATE isolated_checkouts SET state='CHECKED_OUT' WHERE id=?").run(id);
    return {id,jobId,path:join(destination,'repo'),commit:actual,state:'CHECKED_OUT',network:'none',imageId,agentIsolationVerified:false,agentExecution:'DISABLED'} as const;
  } catch {
    db.prepare("UPDATE isolated_checkouts SET state='UNKNOWN' WHERE id=?").run(id);
    throw new Error(`Checkout sonucu belirsiz; otomatik tekrar yapmayın, konteyner ve hedefi kontrol edin: ${destination}`);
  }
}
