import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import { RUNTIMES } from '../dist/config.mjs';

test('CLI capability registry distinguishes routes and probes from actual platform support',()=>{
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const data=JSON.parse(execFileSync(process.execPath,[cli,'--home',mkdtempSync(join(tmpdir(),'cb-capabilities-')),'capabilities'],{encoding:'utf8'}));
 assert.equal(data.contractVersion,'1.0.0');
 assert.equal(data.adapterContractVersion,'1.0.0');
 assert.deepEqual(data.runtimes.map(x=>x.id),RUNTIMES);
 assert.ok(data.runtimes.every(x=>x.installation==='NOT_CHECKED'));
 assert.equal(data.runtimes.find(x=>x.id==='codex').automaticExecution,'LOCAL_CODEX_AVAILABLE');
 assert.equal(data.runtimes.find(x=>x.id==='codex').independentReview,'LOCAL_SESSION_REVIEW_AVAILABLE');
 assert.equal(data.runtimes.find(x=>x.id==='opencode').automaticExecution,'LOCAL_OPENCODE_AVAILABLE');
 assert.ok(data.runtimes.filter(x=>!['codex','opencode'].includes(x.id)).every(x=>x.automaticExecution==='NOT_AVAILABLE'&&x.independentReview==='NOT_VERIFIED'));
 assert.equal(data.runtimes.find(x=>x.id==='codex').cliVersionProbe,'AVAILABLE');
 assert.equal(data.runtimes.find(x=>x.id==='codex').offlineReadOnlyProcess,'AVAILABLE_UNVERIFIED');
 assert.equal(data.runtimes.find(x=>x.id==='opencode').offlineReadOnlyProcess,'AVAILABLE_UNVERIFIED');
 assert.equal(data.runtimes.find(x=>x.id==='opencode').offlineImplementation,'EXPLICIT_WORKTREE_GRANT_UNVERIFIED');
 assert.equal(data.runtimes.find(x=>x.id==='gemini_cli').offlineReadOnlyProcess,'NOT_AVAILABLE');
 assert.equal(data.runtimes.find(x=>x.id==='gemini_cli').cliVersionProbe,'NOT_IMPLEMENTED');
});
