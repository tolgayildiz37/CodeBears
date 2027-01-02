import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,mkdirSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {retrieveRepoContext,inspectRepoReadiness,inspectRepositoryDocLinks} from '../dist/repo-context.mjs';

test('repo readiness and retrieval select relevant tracked sources with hashes and exclude secret files',()=>{
 const repo=mkdtempSync(join(tmpdir(),'cb-repo-context-'));execFileSync('git',['init','--quiet',repo]);
 mkdirSync(join(repo,'src'));writeFileSync(join(repo,'AGENTS.md'),'Run tests');writeFileSync(join(repo,'README.md'),'Overview [valid](AGENTS.md) [missing](docs/missing.md)');writeFileSync(join(repo,'src','normalize-tag.ts'),'export function normalizeTag() {}');writeFileSync(join(repo,'src','unrelated.ts'),'Other');writeFileSync(join(repo,'.env'),'secret=fixture');writeFileSync(join(repo,'secret-config.json'),'private');writeFileSync(join(repo,'src','normalize-key.ts'),'const token="ghp_'+'a'.repeat(32)+'"');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const commit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const readiness=inspectRepoReadiness(repo);assert.deepEqual(readiness.instructions,['AGENTS.md']);
 const result=retrieveRepoContext(repo,commit,'Normalize tag',{maxFiles:6,maxBytes:4096});
 assert.ok(result.references.some(r=>r.path==='src/normalize-tag.ts'));assert.ok(result.references.every(r=>r.hash.length===64&&r.commit===commit));
 assert.ok(result.references.every(r=>!r.path.includes('secret')&&!r.path.includes('.env')&&!r.path.includes('normalize-key')&&!r.path.includes('unrelated')));
 assert.throws(()=>retrieveRepoContext(repo,'wrong','Normalize',{maxFiles:6,maxBytes:4096}));
 assert.deepEqual(inspectRepositoryDocLinks(repo).missing,[{source:'README.md',target:'docs/missing.md'}]);
});

test('bounded symbol retrieval locates an implementation even when its filename is unrelated',()=>{
 const repo=mkdtempSync(join(tmpdir(),'cb-symbol-context-'));execFileSync('git',['init','--quiet',repo]);
 writeFileSync(join(repo,'module.ts'),'export function normalizeSlug(value:string) {return value.trim();}');
 writeFileSync(join(repo,'other.ts'),'export function unrelated() {}');
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const commit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const result=retrieveRepoContext(repo,commit,'normalizeSlug',{maxFiles:2,maxBytes:4096});
 assert.deepEqual(result.references.map(r=>r.path),['module.ts']);assert.deepEqual(result.references[0].matchedSymbols,['normalizeSlug']);assert.ok(result.scannedFiles<=120&&result.scannedBytes<=512*1024);
});

test('large safe tracked source returns exact relevant excerpt and independent full/excerpt hashes',()=>{
 const repo=mkdtempSync(join(tmpdir(),'cb-large-repo-'));execFileSync('git',['init','--quiet',repo]);
 const lines=Array.from({length:1000},(_,i)=>'// unrelated boilerplate '+i);
 lines[900]='export function normalizeSlug(value) { return value.trim(); }';
 writeFileSync(join(repo,'module.ts'),lines.join('\n'));
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const commit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const result=retrieveRepoContext(repo,commit,'normalizeSlug',{maxFiles:2,maxBytes:4096});
 const ref=result.references[0];assert.equal(ref.complete,false);assert.ok(ref.lineStart<=901&&ref.lineEnd>=901);assert.ok(ref.content.includes(lines[900]));assert.equal(ref.content,lines.slice(ref.lineStart-1,ref.lineEnd).join('\n'));assert.notEqual(ref.hash,ref.excerptHash);assert.ok(result.bytes<=2048);
 assert.equal(retrieveRepoContext(repo,commit,'normalizeSlug',{maxFiles:2,maxBytes:4096,mode:'FULL'}).references.length,0);
});
