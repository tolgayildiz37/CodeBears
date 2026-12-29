import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,existsSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {ADAPTER_CONTRACT_VERSION,DisabledAdapter} from '../dist/ports.mjs';

test('user and workspace profiles are separately initialized and retain their settings',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-profiles-')),workspace=join(root,'arbitrary workspace');
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const env={...process.env,HOME:root,USERPROFILE:root};
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,...args],{encoding:'utf8',env,stdio:['ignore','pipe','pipe']}));
 const user=run('init','--scope','user'),ws=run('init','--scope','workspace','--path',workspace);
 assert.equal(user.scope,'user');assert.equal(ws.scope,'workspace');assert.notEqual(user.home,ws.home);
 assert.equal(run('init','--scope','workspace','--path',workspace).status,'EXISTING');
 assert.equal(run('--scope','workspace','--path',workspace,'set-route','review','gemini_cli').routes.review,'gemini_cli');
 assert.equal(run('config','--scope','user').routes.review,'codex');
 assert.equal(run('config','--scope','workspace','--path',workspace).routes.review,'gemini_cli');
 assert.equal(JSON.parse(readFileSync(join(workspace,'profile.json'),'utf8')).scope,'workspace');
 assert.equal(JSON.parse(readFileSync(join(workspace,'config.json'),'utf8')).schemaVersion,2);
 assert.throws(()=>run('init','--scope','workspace'));
 assert.throws(()=>run('init','--scope','user','--path',workspace));
 assert.throws(()=>run('init','--home',workspace,'--scope','user'));
 assert.throws(()=>run('config','--scope','workspace','--path',join(root,'uninitialized')));
 assert.equal(existsSync(join(root,'uninitialized','codebears.sqlite')),false);
 writeFileSync(join(workspace,'profile.json'),JSON.stringify({schemaVersion:1,scope:'user'}));
 assert.throws(()=>run('init','--scope','workspace','--path',workspace));
});
test('legacy --home remains usable and adapter contract is versioned and disabled by default',async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-legacy-'));
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const output=JSON.parse(execFileSync(process.execPath,[cli,'--home',root,'init'],{encoding:'utf8'}));
 assert.equal(output.status,'READY');assert.equal(existsSync(join(root,'codebears.sqlite')),true);
 assert.match(ADAPTER_CONTRACT_VERSION,/^\d+\.\d+\.\d+$/);
 assert.equal((await new DisabledAdapter('codex').execute({})).outcome,'BLOCKED');
});
test('profile, config, store and adapter port do not import platform adapters',()=>{
 for(const name of ['profile','config','store','ports']) {
  const source=readFileSync(new URL(`../src/${name}.mts`,import.meta.url),'utf8');
  const modules=[...source.matchAll(/\bfrom\s+['"]([^'"]+)['"]/g)].map(m=>m[1]);
  assert.ok(modules.every(m=>m.startsWith('node:')||['./config.mjs'].includes(m)),`${name}: ${modules}`);
 }
});
