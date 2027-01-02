import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
const run=(language,...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',env:{...process.env,CODEBEARS_LANG:language}});

test('terminal language defaults to English, accepts Turkish and explicit overrides',()=>{
 assert.match(run('','help').stdout,/Usage:/);
 assert.match(run('tr','help').stdout,/Kullanım:/);
 assert.match(run('tr','--lang','en','help').stdout,/Usage:/);
 assert.match(run('en','--lang','tr','help').stdout,/Kullanım:/);
 assert.match(run('en','unknown-command').stderr,/Unknown command/);
 assert.match(run('tr','unknown-command').stderr,/Bilinmeyen komut/);
 assert.equal(run('en','--lang','fr','help').status,1);
});
