import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject} from '../dist/store.mjs';
import {addLesson,searchLessons} from '../dist/vault.mjs';

test('vault keeps candidate lessons isolated by project and requires a source',()=>{
 const root=mkdtempSync(join(tmpdir(),'codebears-vault-')),repo1=join(root,'one'),repo2=join(root,'two');
 for (const repo of [repo1,repo2]) execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home'));
 try {
  const a=registerProject(db,repo1), b=registerProject(db,repo2);
  assert.throws(()=>addLesson(db,a.id,{title:'x',body:'x',keywords:['x'],source:''}));
  const r=addLesson(db,a.id,{title:'Checkout hatası',body:'Bağlı worktree yolunu doğrula',keywords:['git','worktree'],source:'review 123'});
  assert.equal(r.status,'CANDIDATE');assert.equal(r.trustedPolicy,false);
  assert.equal(searchLessons(db,a.id,'git WORKTREE').length,1);
  assert.equal(searchLessons(db,b.id,'git').length,0);
  assert.equal(searchLessons(db,a.id,'absent').length,0);
  assert.throws(()=>searchLessons(db,'absent','git'));
 } finally {db.close();}
});
