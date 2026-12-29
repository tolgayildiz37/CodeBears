import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {installHostSkill} from '../dist/host-skill.mjs';

test('host skill installs only on explicit request and does not overwrite a different skill',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-host-skill-'));
 const result=installHostSkill(root);assert.equal(result.status,'INSTALLED');assert.equal(result.hostDiscovery,'NOT_VERIFIED');
 const content=readFileSync(result.path,'utf8');assert.match(content,/^---\nname: codebears\ndescription: /);assert.match(content,/^---$/m);
 assert.equal(installHostSkill(root).status,'EXISTING');
 writeFileSync(result.path,'user content');assert.throws(()=>installHostSkill(root),/üzerine yazılmadı/);assert.equal(readFileSync(result.path,'utf8'),'user content');
});
