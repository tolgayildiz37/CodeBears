import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,existsSync,readdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {defaultConfig,migrateConfigData,readConfig,setRoute,migrateConfigFile} from '../dist/config.mjs';

const old=()=>({schemaVersion:1,routes:{planning:'manual',implementation:'opencode',review:'gemini_cli',extension:'kept'},paidCallsEnabled:false,maxReviewRounds:2,findingWarningThreshold:7,extension:{value:42}});
test('v1 settings migrate with a byte-exact backup and preserved extensions',()=>{
 const home=mkdtempSync(join(tmpdir(),'cb-config-')),path=join(home,'config.json'),raw=JSON.stringify(old(),null,4)+'\n';
 writeFileSync(path,raw);
 assert.equal(readConfig(home).schemaVersion,2);assert.equal(readFileSync(path,'utf8'),raw);
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));
 const result=JSON.parse(execFileSync(process.execPath,[cli,'--home',home,'migrate-config'],{encoding:'utf8'}));
 assert.equal(result.status,'MIGRATED');assert.equal(readFileSync(result.backup,'utf8'),raw);
 const current=JSON.parse(readFileSync(path,'utf8'));
 assert.equal(current.schemaVersion,2);assert.equal(current.configurationKind,'codebears-workstation');
 assert.equal(current.routes.review,'gemini_cli');assert.equal(current.routes.extension,'kept');assert.deepEqual(current.extension,{value:42});assert.equal(current.findingWarningThreshold,7);
 assert.equal(migrateConfigFile(home).status,'CURRENT');assert.equal(readdirSync(home).filter(x=>x.endsWith('.backup.json')).length,1);
});
test('unsupported, invalid and locked configs do not overwrite data',()=>{
 const home=mkdtempSync(join(tmpdir(),'cb-config-bad-')),path=join(home,'config.json');
 assert.equal(migrateConfigFile(home).status,'NO_FILE');assert.equal(existsSync(path),false);
 for(const raw of ['{',JSON.stringify({...old(),schemaVersion:99}),JSON.stringify({...old(),paidCallsEnabled:true}),JSON.stringify({...old(),configurationKind:'different'})]) {
  writeFileSync(path,raw);assert.throws(()=>migrateConfigFile(home));assert.equal(readFileSync(path,'utf8'),raw);
 }
 const raw=JSON.stringify(old());writeFileSync(path,raw);writeFileSync(join(home,'config.lock'),'held');
 assert.throws(()=>setRoute(home,'review','codex'),/kilidi/);assert.equal(readFileSync(path,'utf8'),raw);
});
test('explicit route update migrates old config and retains its backup',()=>{
 const home=mkdtempSync(join(tmpdir(),'cb-config-route-')),path=join(home,'config.json'),raw=JSON.stringify(old());writeFileSync(path,raw);
 const config=setRoute(home,'review','codex');assert.equal(config.schemaVersion,2);assert.equal(config.routes.review,'codex');assert.equal(config.routes.planning,'manual');
 const backup=readdirSync(home).find(x=>x.endsWith('.backup.json'));assert.ok(backup);assert.equal(readFileSync(join(home,backup),'utf8'),raw);
 assert.deepEqual(migrateConfigData(defaultConfig()),defaultConfig());
});
