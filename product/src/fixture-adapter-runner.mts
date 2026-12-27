import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

/** Runs only synthetic CLI stubs in a labeled fixture image, never live models. */
export function runFixtureAdapter(db:DatabaseSync, home:string, jobId:string, runtime:string, imageId:string) {
 if (!['codex','opencode'].includes(runtime) || !/^sha256:[a-f0-9]{64}$/.test(imageId)) throw new Error('Geçersiz fixture runtime veya image ID');
 const row=db.prepare('SELECT isolated_checkouts.path,isolated_checkouts.state,jobs.state AS job_state FROM isolated_checkouts JOIN worktrees ON worktrees.id=isolated_checkouts.worktree_id JOIN jobs ON jobs.id=worktrees.job_id WHERE jobs.id=?').get(jobId);
 if (!row || row.state!=='CHECKED_OUT' || row.job_state!=='DRAFT' || typeof row.path!=='string') throw new Error('DRAFT iş ve checkout snapshot gerekli');
 if (db.prepare("SELECT id FROM fixture_adapter_runs WHERE job_id=? AND state IN ('CREATING','UNKNOWN')").get(jobId)) throw new Error('Önceki fixture sonucu belirsiz; otomatik tekrar engellendi');
 const base=realpathSync(resolve(home)), snapshot=realpathSync(join(row.path,'repo')), rel=relative(join(base,'worktrees'),snapshot);
 if(!rel || rel==='..' || rel.startsWith('..'+sep) || isAbsolute(rel) || snapshot.includes(',')) throw new Error('Snapshot çalışma alanı dışında');
 const label=execFileSync('docker',['image','inspect','--format','{{index .Config.Labels "io.codebears.fixture-only"}}',imageId],{encoding:'utf8',timeout:10000,windowsHide:true}).trim();
 if(label!=='true') throw new Error('Yalnız fixture-only etiketli yerel imaj kullanılabilir');
 const id=randomUUID();db.prepare('INSERT INTO fixture_adapter_runs VALUES (?, ?, ?, ?, ?)').run(id,jobId,runtime,'CREATING',new Date().toISOString());
 try {
  const cliArgs=runtime==='codex'?['exec','--json','fixture']:['run','--format','json','fixture'];
  const args=['run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--mount',`type=bind,src=${snapshot},dst=/workspace,readonly`,'--workdir','/workspace','--entrypoint',`/usr/local/bin/${runtime}`,imageId,...cliArgs];
  const out=execFileSync('docker',args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:1024*1024,windowsHide:true});
  const events=out.split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line) as {type?:unknown});
  const expected=runtime==='codex'?'turn.completed':'step_finish';
  if(events.some(e=>e.type==='error'||e.type==='turn.failed') || !events.some(e=>e.type===expected))throw new Error('Fixture terminal event yok veya hata var');
  db.prepare("UPDATE fixture_adapter_runs SET state='COMPLETED_FIXTURE' WHERE id=?").run(id);
  return {id,jobId,runtime,status:'COMPLETED_FIXTURE',events:events.length,modelExecuted:'UNKNOWN',reviewVerified:false} as const;
 } catch {
  db.prepare("UPDATE fixture_adapter_runs SET state='UNKNOWN' WHERE id=?").run(id);
  throw new Error('Fixture süreç sonucu belirsiz; otomatik tekrar yapmayın');
 }
}
