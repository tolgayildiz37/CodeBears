import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {registerProject,openStore} from '../dist/store.mjs';
import {retrieveRepoContext} from '../dist/repo-context.mjs';

const profilePath=process.env.CODEBEARS_SEMANTIC_PROFILE;
test('real local MiniLM embeddings retrieve meaning-related files and reuse project vectors',{skip:!profilePath},()=>{
 const profile=JSON.parse(readFileSync(profilePath,'utf8').replace(/^\uFEFF/,''));
 const root=mkdtempSync(join(tmpdir(),'cb-semantic-real-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const fixtures={
  'component-a.txt':'Authenticate account credentials and create a secure session. Validate password hashes and session cookies.',
  'component-b.txt':'Identity verification and account access. A person presents credentials to obtain a session token.',
  'component-c.txt':'Render pie charts and statistical graphs with visual colors.',
  'component-d.txt':'Track financial ledger balances and calculate invoice totals.',
  'component-e.txt':'Store shopping cart contents and calculate delivery rates.',
  'component-f.txt':'Optimize image resizing and compression for thumbnails.'
 };for(const [path,content] of Object.entries(fixtures))writeFileSync(join(repo,path),content);
 execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 const commit=execFileSync('git',['-C',repo,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),db=openStore(join(root,'home'));
 try{
  const project=registerProject(db,repo),query='How do users sign in?',relevant=new Set(['component-a.txt','component-b.txt']);
  const lexical=retrieveRepoContext(repo,commit,query,{maxFiles:2,maxBytes:8192});
  const hybrid=retrieveRepoContext(repo,commit,query,{maxFiles:2,maxBytes:8192,semantic:profile},db,project.id);
  const repeated=retrieveRepoContext(repo,commit,query,{maxFiles:2,maxBytes:8192,semantic:profile},db,project.id);
  const hits=report=>report.references.filter(item=>relevant.has(item.path)).length;
  assert.equal(hits(lexical),0);assert.equal(hits(hybrid),2);assert.equal(hybrid.retrieval,'LOCAL_EMBEDDING_HYBRID');assert.equal(repeated.semantic.inferred,0);assert.deepEqual(repeated.references,hybrid.references);
  console.log(JSON.stringify({query,lexicalHits:hits(lexical),hybridHits:hits(hybrid),hybridPrecisionAt2:hits(hybrid)/2,hybridRecallAt2:hits(hybrid)/relevant.size,modelId:hybrid.semantic.modelId,cacheInferredFirst:hybrid.semantic.inferred,cacheInferredRepeat:repeated.semantic.inferred}));
 }finally{db.close();}
});
