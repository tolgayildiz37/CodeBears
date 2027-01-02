import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {readFileSync,realpathSync,statSync} from 'node:fs';
import {isAbsolute,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import type {DatabaseSync} from 'node:sqlite';

export interface SemanticProfile {installRoot:string;modelDir:string;packageVersion:string;modelRevision:string;modelSha256:string;tokenizerSha256:string}
const digest=(data:Buffer|string)=>createHash('sha256').update(data).digest('hex');
const hashPattern=/^[a-f0-9]{64}$/;

/** Check pinned model/tokenizer files and explicit trusted package installation. */
export function semanticIdentity(profile:SemanticProfile) {
 if(!profile||!isAbsolute(profile.installRoot)||!isAbsolute(profile.modelDir)||!/^\d+\.\d+\.\d+$/.test(profile.packageVersion)||! /^[a-f0-9]{40}$/.test(profile.modelRevision)||!hashPattern.test(profile.modelSha256)||!hashPattern.test(profile.tokenizerSha256))throw new Error('Sabit yerel embedding profili gerekli');
 const installRoot=realpathSync(profile.installRoot),modelDir=realpathSync(profile.modelDir);
 const manifest=JSON.parse(readFileSync(join(installRoot,'node_modules','@huggingface','transformers','package.json'),'utf8'));
 if(manifest.version!==profile.packageVersion)throw new Error('Embedding package sürümü uyuşmuyor');
 const modelPath=join(modelDir,'onnx','model_quantized.onnx'),tokenizerPath=join(modelDir,'tokenizer.json');
 if(statSync(modelPath).size>128*1024*1024||statSync(tokenizerPath).size>8*1024*1024||digest(readFileSync(modelPath))!==profile.modelSha256||digest(readFileSync(tokenizerPath))!==profile.tokenizerSha256)throw new Error('Embedding model veya tokenizer hash uyuşmuyor');
 const auxiliaries=['config.json','tokenizer_config.json','special_tokens_map.json'].map(name=>digest(readFileSync(join(modelDir,name))));
 const identity=digest(JSON.stringify([profile.packageVersion,profile.modelRevision,profile.modelSha256,profile.tokenizerSha256,...auxiliaries,'q8-mean-normalized-384-v1']));
 return {installRoot,modelDir,modelId:identity,modelRevision:profile.modelRevision,packageVersion:profile.packageVersion};
}

type Embedder=(texts:string[],identity:ReturnType<typeof semanticIdentity>)=>number[][];
function validVector(value:unknown):value is number[] {
 return Array.isArray(value)&&value.length===384&&value.every(item=>typeof item==='number'&&Number.isFinite(item))&&value.some(item=>item!==0);
}

function runLocalWorker(texts:string[],identity:ReturnType<typeof semanticIdentity>):number[][] {
 const worker=fileURLToPath(new URL('./local-embedding-worker.mjs',import.meta.url));
 const environment:NodeJS.ProcessEnv={};for(const name of ['PATH','Path','SystemRoot','WINDIR','TEMP','TMP','USERPROFILE','HOME'])if(process.env[name]!==undefined)environment[name]=process.env[name];
 const stdout=execFileSync(process.execPath,[worker],{input:JSON.stringify({...identity,texts}),encoding:'utf8',timeout:180000,maxBuffer:4*1024*1024,windowsHide:true,env:environment,stdio:['pipe','pipe','ignore']});
 const output=JSON.parse(stdout);return output.vectors;
}

export function embedLocalTexts(profile:SemanticProfile,texts:string[],db?:DatabaseSync,projectId?:string,embedder:Embedder=runLocalWorker) {
 if(!Array.isArray(texts)||!texts.length||texts.length>256||texts.some(text=>typeof text!=='string'||Buffer.byteLength(text)>8192))throw new Error('Embedding metin bütçesi aşıldı');
 if((db===undefined)!==(projectId===undefined))throw new Error('Embedding cache için proje kapsamı gerekli');
 const identity=semanticIdentity(profile),keys=texts.map(text=>digest(text));
 const vectors=new Map<string,number[]>(),missing=new Map<string,string>();
 for(let i=0;i<texts.length;i++){
  const key=keys[i];if(vectors.has(key)||missing.has(key))continue;
  const cached=db?.prepare('SELECT vector_json FROM repo_embedding_cache WHERE project_id=? AND model_id=? AND text_hash=?').get(projectId!,identity.modelId,key);
  if(cached){try{const vector=JSON.parse(String(cached.vector_json));if(validVector(vector)){vectors.set(key,vector);continue;}}catch{/* rebuild invalid cache entry */}}
  missing.set(key,texts[i]);
 }
 if(missing.size){
  const output=embedder([...missing.values()],identity);
  if(!Array.isArray(output)||output.length!==missing.size||output.some(vector=>!validVector(vector)))throw new Error('Embedding worker çıktı şeması uyuşmuyor');
  let index=0;for(const key of missing.keys()){const vector=output[index++];vectors.set(key,vector);db?.prepare('INSERT INTO repo_embedding_cache VALUES(?,?,?,?,?) ON CONFLICT(project_id,model_id,text_hash) DO UPDATE SET vector_json=excluded.vector_json,recorded_at=excluded.recorded_at').run(projectId!,identity.modelId,key,JSON.stringify(vector),new Date().toISOString());}
 }
 return {vectors:keys.map(key=>vectors.get(key)!),modelId:identity.modelId,modelRevision:identity.modelRevision,cacheHits:texts.length-missing.size,inferred:missing.size};
}

export function cosineSimilarity(a:number[],b:number[]):number {
 if(!validVector(a)||!validVector(b))throw new Error('Embedding vektörü geçersiz');
 let dot=0,aa=0,bb=0;for(let i=0;i<a.length;i++){dot+=a[i]*b[i];aa+=a[i]*a[i];bb+=b[i]*b[i];}
 return Math.max(-1,Math.min(1,dot/Math.sqrt(aa*bb)));
}
