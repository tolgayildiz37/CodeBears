import { execFileSync } from 'node:child_process';

/** Free, networkless CLI version probe only; does not authorize a task. */
export function probePlatform(runtime:string, imageId:string) {
 if (!['codex','opencode'].includes(runtime) || !/^sha256:[a-f0-9]{64}$/.test(imageId)) throw new Error('Geçersiz runtime veya sabit image ID');
 const label=execFileSync('docker',['image','inspect','--format','{{index .Config.Labels "io.codebears.platform-probe"}}',imageId],{encoding:'utf8',timeout:10000,windowsHide:true}).trim();
 if(label!=='true')throw new Error('Platform probe imajı gerekli');
 const args=['run','--rm','--pull','never','--network','none','--read-only','--cap-drop','ALL','--security-opt','no-new-privileges','--pids-limit','64','--memory','256m','--cpus','1','--user','65532:65532','--tmpfs','/tmp:rw,noexec,nosuid,size=64m','--env','HOME=/tmp','--entrypoint',runtime,imageId,'--version'];
 const version=execFileSync('docker',args,{encoding:'utf8',timeout:30000,maxBuffer:16384,windowsHide:true}).trim();
 if(!version || version.length>120 || /[\r\n]/.test(version))throw new Error('Beklenmeyen sürüm çıktısı');
 return {runtime,version,network:'none',operation:'VERSION_ONLY',imageId,binaryAuthenticity:'NOT_VERIFIED',modelCalls:'NOT_OBSERVED',taskExecution:'NOT_RUN'} as const;
}
