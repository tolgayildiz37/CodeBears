import {execFileSync,spawn} from 'node:child_process';
import {dirname,resolve} from 'node:path';
import {rmSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {stableImageKey,stableImages} from './stable-images.mjs';

const product=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const npm=process.env.npm_execpath;
if(!npm)throw new Error('Run with npm run verify:local');
const run=(command,args,env=process.env)=>execFileSync(command,args,{cwd:product,env,stdio:'inherit'});
const runSuite=(name,command,args,env=process.env)=>new Promise((resolve,reject)=>{
 console.log(`Starting ${name}`);
 const child=spawn(command,args,{cwd:product,env,stdio:'inherit'});
 child.once('error',reject);
 child.once('exit',(code,signal)=>{
  if(code===0){console.log(`${name} passed`);resolve();}
  else reject(new Error(`${name} failed (${code??signal})`));
 });
});
const git=(...args)=>execFileSync('git',args,{cwd:product,encoding:'utf8'}).trim();
const push=process.argv[2]==='--push';
const ciImages=process.argv[2]==='--ci-images';
if(ciImages&&process.env.GITHUB_ACTIONS!=='true')throw new Error('Prebuilt images are accepted only in GitHub CI');
const head=git('rev-parse','HEAD');
const clean=()=>git('status','--porcelain','--untracked-files=all')==='';
const receipt=git('rev-parse','--path-format=absolute','--git-path','codebears-verified-commit');
const initiallyClean=clean();
if(push&&!initiallyClean)throw new Error('Commit pending changes before verified push');
rmSync(receipt,{force:true});
run(process.execPath,[npm,'run','docs:check']);
const inspect=(tag,format)=>execFileSync('docker',['image','inspect','--format',format,tag],{cwd:product,encoding:'utf8'}).trim();
const stableKey=stableImageKey();
const stableReady=()=>stableImages.every(([,tag])=>{
 try{return inspect(tag,'{{index .Config.Labels "io.codebears.verification.stable-key"}}')===stableKey;}
 catch{return false;}
});
if(!ciImages){
 if(stableReady())console.log('Reusing verified-input stable Docker images');
 else run('docker',['buildx','bake','--load','stable','--set',`checkout.args.CODEBEARS_STABLE_FINGERPRINT=${stableKey}`]);
 run('docker',['buildx','bake','--load','product','--set',`product.args.CODEBEARS_STABLE_FINGERPRINT=${stableKey}`,'--set',`product.args.CODEBEARS_SOURCE_COMMIT=${head}`]);
}
if(!stableReady())throw new Error('Stable Docker images do not match current inputs');
const imageId=tag=>{
 const id=inspect(tag,'{{.Id}}');
 if(!/^sha256:[a-f0-9]{64}$/.test(id))throw new Error(`Invalid Docker image identity: ${tag}`);
 return id;
};
const productTag='codebears-mvp-test:local';
if(inspect(productTag,'{{index .Config.Labels "io.codebears.verification.commit"}}')!==head)throw new Error('Product image does not match the verification commit');
const env={...process.env};
for(const [variable,tag] of stableImages)env[variable]=imageId(tag);
// Both suites use separate synthetic workspaces. Run them concurrently, and wait
// for both outcomes even when one fails. Cached images never replace tests.
const results=await Promise.allSettled([
 runSuite('Docker product suite','docker',['run','--rm','--pull','never','--network','none','--entrypoint','/bin/sh',imageId(productTag),'-c','npm run docs:check && npm test']),
 runSuite('Docker integration suite',process.execPath,[npm,'run','test:docker'],env)
]);
const failures=results.filter(result=>result.status==='rejected').map(result=>result.reason);
if(failures.length)throw new AggregateError(failures,'Verification failed');
if(initiallyClean&&git('rev-parse','HEAD')===head&&clean()){
 writeFileSync(receipt,head+'\n');
 console.log(`Verified commit: ${head}`);
 if(push)run('git',['push',...process.argv.slice(3)]);
}else if(push){
 throw new Error('Worktree or HEAD changed during verification; push blocked');
}else{
 console.log('Verification completed for working changes; commit the changes and verify again before pushing.');
}
