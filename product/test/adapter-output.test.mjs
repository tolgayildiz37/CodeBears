import test from 'node:test';
import assert from 'node:assert/strict';
import {parseRuntimeOutput,CliRuntimeAdapter} from '../dist/runtime-adapters.mjs';

test('Codex and OpenCode terminal events cannot be confused with partial or failed runs',()=>{
 const line=e=>JSON.stringify(e);
 assert.equal(parseRuntimeOutput('codex',line({type:'turn.completed'})),true);
 assert.equal(parseRuntimeOutput('codex',[line({type:'turn.completed'}),line({type:'error'})].join('\n')),false);
 assert.equal(parseRuntimeOutput('codex',[line({type:'turn.completed'}),line({type:'turn.completed'})].join('\n')),false);
 assert.equal(parseRuntimeOutput('opencode',line({type:'step_finish',part:{reason:'tool-calls'}})),false);
 assert.equal(parseRuntimeOutput('opencode',line({type:'step_finish'})),false);
 assert.equal(parseRuntimeOutput('opencode',[line({type:'step_finish',part:{reason:'tool-calls'}}),line({type:'step_finish',part:{reason:'stop'}})].join('\n')),true);
 assert.equal(parseRuntimeOutput('opencode',line({type:'step_finish',part:{reason:'stop'}})+'\nnot-json'),false);
 assert.equal(parseRuntimeOutput('codex','null'),false);
});
test('denied or unavailable authority never starts a runner',async()=>{
 let called=0;const runner={run:async()=>{called++;throw Error('unexpected');}};
 const request={jobId:'job',stage:'review',principalRef:'x',policyVersion:'1',workspace:'x',contextFile:'x',prompt:'x'};
 assert.equal((await new CliRuntimeAdapter('codex',runner).execute(request)).status,'BLOCKED');
 assert.equal((await new CliRuntimeAdapter('opencode',runner,{authorize:async()=>{throw Error('down');}}).execute(request)).status,'BLOCKED');
 assert.equal(called,0);
});
