import {execFileSync} from 'node:child_process';
import {isAbsolute,join} from 'node:path';
import {realpathSync,statSync} from 'node:fs';

/** OS signature and file-content observations, not process or agent identity. */
export function auditWindowsExecutable(path:string){
 if(process.platform!=='win32'||typeof path!=='string'||!isAbsolute(path))throw new Error('Mutlak Windows executable yolu gerekli');
 const executable=realpathSync(path),info=statSync(executable);
 if(!info.isFile()||!executable.toLowerCase().endsWith('.exe')||info.size>1024*1024*1024)throw new Error('Geçerli ve sınırlı exe gerekli');
 const systemRoot=process.env.SystemRoot;if(!systemRoot||!isAbsolute(systemRoot))throw new Error('Windows sistem yolu bulunamadı');
 const powershell=join(systemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe');
 const script="[Console]::OutputEncoding=[Text.Encoding]::UTF8; $ErrorActionPreference='Stop'; $s=Get-AuthenticodeSignature -LiteralPath $env:CODEBEARS_AUDIT_EXECUTABLE; $h=Get-FileHash -Algorithm SHA256 -LiteralPath $env:CODEBEARS_AUDIT_EXECUTABLE; @{status=$s.Status.ToString();thumbprint=if($s.SignerCertificate){$s.SignerCertificate.Thumbprint}else{''};sha256=$h.Hash} | ConvertTo-Json -Compress";
 const raw=execFileSync(powershell,['-NoProfile','-NonInteractive','-Command',script],{env:{...process.env,PSModulePath:join(systemRoot,'System32','WindowsPowerShell','v1.0','Modules'),CODEBEARS_AUDIT_EXECUTABLE:executable},encoding:'utf8',stdio:['ignore','pipe','pipe'],timeout:30000,maxBuffer:32768,windowsHide:true});
 const parsed=JSON.parse(raw) as {status?:unknown;thumbprint?:unknown;sha256?:unknown};
 if(typeof parsed.status!=='string'||typeof parsed.thumbprint!=='string'||typeof parsed.sha256!=='string'||!/^[a-f0-9]{64}$/i.test(parsed.sha256)||!/^([a-f0-9]{40}|[a-f0-9]{64}|)$/i.test(parsed.thumbprint))throw new Error('Executable imza gözlemi geçersiz');
 return {path:executable,signatureStatus:parsed.status,signerThumbprint:parsed.thumbprint.toLowerCase(),sha256:parsed.sha256.toLowerCase(),observedAt:new Date().toISOString(),processIdentityVerified:false,agentIdentityVerified:false} as const;
}
