import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {snapshotWorktree} from '../dist/workspace-artifact.mjs';
import {openStore,registerProject,createJob} from '../dist/store.mjs';
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-artifact-'));execFileSync('git',['init','--quiet',root]);writeFileSync(join(root,'a.txt'),'original\n');writeFileSync(join(root,'.gitignore'),'ignored.txt\n');execFileSync('git',['-C',root,'add','.']);execFileSync('git',['-C',root,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','initial']);const commit=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();return {root,commit};}
test('snapshot covers tracked, untracked and staged changes and refuses ignored files',()=>{
 const {root,commit}=setup(),initial=snapshotWorktree(root,commit,true);assert.equal(initial.clean,true);
 writeFileSync(join(root,'a.txt'),'changed\n');const changed=snapshotWorktree(root,commit,false);assert.notEqual(changed.digest,initial.digest);assert.throws(()=>snapshotWorktree(root,commit,true),/temiz değil/);
 writeFileSync(join(root,'new.txt'),'new');const untracked=snapshotWorktree(root,commit,false);assert.notEqual(untracked.digest,changed.digest);
 execFileSync('git',['-C',root,'add','new.txt']);const staged=snapshotWorktree(root,commit,false);assert.notEqual(staged.digest,untracked.digest);
 writeFileSync(join(root,'ignored.txt'),'private');assert.throws(()=>snapshotWorktree(root,commit,false),/İhmal/);unlinkSync(join(root,'ignored.txt'));
 assert.equal(snapshotWorktree(root,commit,false).digest,staged.digest);assert.throws(()=>snapshotWorktree(root,'a'.repeat(40),false),/commit/);
});
test('existing adapter journal migrates without discarding runs',()=>{
 const {root,commit}=setup(),home=join(mkdtempSync(join(tmpdir(),'cb-artifact-migration-')),'home');let db=openStore(home);
 const project=registerProject(db,root),job=createJob(db,project.id,'old run');
 db.prepare('INSERT INTO offline_adapter_runs(id,job_id,job_revision,stage,runtime,image_id,state,session_id,commit_hash,created_at) VALUES(?,?,?,?,?,?,?,?,?,?)').run('old',job.id,0,'planning','codex','sha256:'+'a'.repeat(64),'UNKNOWN','old-session',commit,new Date().toISOString());
 db.exec('ALTER TABLE offline_adapter_runs DROP COLUMN artifact_after; ALTER TABLE offline_adapter_runs DROP COLUMN artifact_before');db.close();
 db=openStore(home);try{const row=db.prepare('SELECT id,artifact_before,artifact_after FROM offline_adapter_runs WHERE id=?').get('old');assert.equal(row.id,'old');assert.equal(row.artifact_before,null);assert.equal(row.artifact_after,null);}finally{db.close();}
});
