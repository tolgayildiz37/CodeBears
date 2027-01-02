import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';

/** Trusted optional local worker. The configured package and model must already be installed. */
async function main(){
 const input=JSON.parse(readFileSync(0,'utf8'));
 const require=createRequire(join(input.installRoot,'package.json'));
 const transformers=await import(pathToFileURL(require.resolve('@huggingface/transformers')).href);
 transformers.env.allowRemoteModels=false;transformers.env.allowLocalModels=true;transformers.env.useFSCache=false;
 const extractor=await transformers.pipeline('feature-extraction',input.modelDir,{device:'cpu',dtype:'q8',local_files_only:true});
 const vectors:number[][]=[];
 try{
  for(let i=0;i<input.texts.length;i+=16){const output=await extractor(input.texts.slice(i,i+16),{pooling:'mean',normalize:true});vectors.push(...output.tolist());}
 }finally{await extractor.dispose();}
 process.stdout.write(JSON.stringify({vectors}));
}
main().catch(()=>{process.stderr.write('Local embedding worker failed\n');process.exitCode=1;});
