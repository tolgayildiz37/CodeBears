import {execFileSync} from 'node:child_process';
import {dirname,resolve} from 'node:path';
import {rmSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const product=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const npm=process.env.npm_execpath;
if(!npm)throw new Error('Run with npm run verify:local');
const run=(command,args,env=process.env)=>execFileSync(command,args,{cwd:product,env,stdio:'inherit'});
const git=(...args)=>execFileSync('git',args,{cwd:product,encoding:'utf8'}).trim();
const push=process.argv[2]==='--push';
const head=git('rev-parse','HEAD');
const clean=()=>git('status','--porcelain','--untracked-files=all')==='';
const receipt=git('rev-parse','--path-format=absolute','--git-path','codebears-verified-commit');
const initiallyClean=clean();
if(push&&!initiallyClean)throw new Error('Commit pending changes before verified push');
rmSync(receipt,{force:true});
run(process.execPath,[npm,'run','docs:check']);
const images=[
 ['CODEBEARS_CHECKOUT_IMAGE','codebears-mvp-test:local','Dockerfile'],
 ['CODEBEARS_FIXTURE_IMAGE','codebears-fixture-adapters:local','Dockerfile.fixtures'],
 ['CODEBEARS_ISOLATION_FIXTURE_IMAGE','codebears-isolation-fixture:local','Dockerfile.isolation-fixture'],
 ['CODEBEARS_PLATFORM_IMAGE','codebears-platform-probe:local','Dockerfile.platform-probe']
];
const env={...process.env};
for(const [variable,tag,dockerfile] of images){
 run('docker',['build','--tag',tag,'--file',dockerfile,'.']);
 const id=execFileSync('docker',['image','inspect','--format','{{.Id}}',tag],{cwd:product,encoding:'utf8'}).trim();
 if(!/^sha256:[a-f0-9]{64}$/.test(id))throw new Error(`Invalid Docker image identity: ${tag}`);
 env[variable]=id;
}
run(process.execPath,[npm,'run','test:docker'],env);
if(initiallyClean&&git('rev-parse','HEAD')===head&&clean()){
 writeFileSync(receipt,head+'\n');
 console.log(`Verified commit: ${head}`);
 if(push)run('git',['push',...process.argv.slice(3)]);
}else if(push){
 throw new Error('Worktree or HEAD changed during verification; push blocked');
}else{
 console.log('Verification completed for working changes; commit the changes and verify again before pushing.');
}
