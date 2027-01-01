import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {installHostSkill,installHostSkills} from '../dist/host-skill.mjs';

test('host skill installs only on explicit request and does not overwrite a different skill',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-host-skill-'));
 const result=installHostSkill(root);assert.equal(result.status,'INSTALLED');assert.equal(result.hostDiscovery,'NOT_VERIFIED');
 const content=readFileSync(result.path,'utf8');assert.match(content,/^---\nname: codebears\ndescription: /);assert.match(content,/^---$/m);
 assert.equal(installHostSkill(root).status,'EXISTING');
 writeFileSync(result.path,'user content');assert.throws(()=>installHostSkill(root),/üzerine yazılmadı/);assert.equal(readFileSync(result.path,'utf8'),'user content');
});

test('specialized skill bundle includes UI, architecture and refinement without overwriting local variants',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-skill-bundle-'));
 const result=installHostSkills(root);for(const name of ['codebears-ui-design','codebears-arch-design','codebears-refine','codebears-run','codebears-handoff'])assert.equal(result.find(s=>s.name===name).status,'INSTALLED');
 const ui=result.find(s=>s.name==='codebears-ui-design');assert.match(readFileSync(ui.path,'utf8'),/Figma or Google Stitch/);
 writeFileSync(ui.path,'local variation');assert.equal(installHostSkills(root).find(s=>s.name===ui.name).status,'BLOCKED');assert.equal(readFileSync(ui.path,'utf8'),'local variation');
});
