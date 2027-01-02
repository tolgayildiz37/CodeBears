import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {openStore} from '../dist/store.mjs';
import {embedLocalTexts,cosineSimilarity} from '../dist/local-embeddings.mjs';

test('semantic embedding cache is model-pinned, project-scoped and deduplicated',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-embedding-')),installRoot=join(root,'install'),modelDir=join(root,'model');
 const packageDir=join(installRoot,'node_modules','@huggingface','transformers');mkdirSync(packageDir,{recursive:true});writeFileSync(join(packageDir,'package.json'),'{"version":"4.4.0"}');
 mkdirSync(join(modelDir,'onnx'),{recursive:true});writeFileSync(join(modelDir,'onnx','model_quantized.onnx'),'fixture model');writeFileSync(join(modelDir,'tokenizer.json'),'fixture tokenizer');
 for(const name of ['config.json','tokenizer_config.json','special_tokens_map.json'])writeFileSync(join(modelDir,name),'{}');
 const sha=text=>createHash('sha256').update(text).digest('hex');
 const profile={installRoot,modelDir,packageVersion:'4.4.0',modelRevision:'a'.repeat(40),modelSha256:sha('fixture model'),tokenizerSha256:sha('fixture tokenizer')};
 const db=openStore(join(root,'home'));try{
  for(const id of ['p1','p2'])db.prepare('INSERT INTO projects VALUES(?,?,?,?,?)').run(id,id,`path-${id}`,`git-${id}`,new Date().toISOString());
  let calls=0;const embedder=texts=>{calls++;return texts.map(text=>Array.from({length:384},(_,i)=>i===0?1:i===1?text.length:0));};
  const first=embedLocalTexts(profile,['query','query','doc'],db,'p1',embedder);assert.equal(first.inferred,2);assert.equal(calls,1);
  const second=embedLocalTexts(profile,['query','doc'],db,'p1',embedder);assert.equal(second.inferred,0);assert.equal(calls,1);
  embedLocalTexts(profile,['query'],db,'p2',embedder);assert.equal(calls,2);
  assert.equal(cosineSimilarity(first.vectors[0],first.vectors[1]),1);assert.throws(()=>embedLocalTexts({...profile,modelSha256:'b'.repeat(64)},['query'],db,'p1',embedder));
 }finally{db.close();}
});
