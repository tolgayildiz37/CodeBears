import {existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';

/** Explicit user command only. No overwrite and no target-project writes. */
export function installHostSkill(userHome=homedir()) {
 const content=readFileSync(fileURLToPath(new URL('../skills/codebears/SKILL.md',import.meta.url)),'utf8');
 let dir=userHome;
 for(const segment of ['.agents','skills','codebears']) {
  dir=join(dir,segment);
  if(existsSync(dir)) {const s=lstatSync(dir);if(s.isSymbolicLink()||!s.isDirectory())throw new Error('Skill yolu dizin değil veya sembolik bağlantı');}
  else mkdirSync(dir);
 }
 const path=join(dir,'SKILL.md');
 try {writeFileSync(path,content,{encoding:'utf8',flag:'wx',mode:0o600});return {status:'INSTALLED',path,scope:'user',hostDiscovery:'NOT_VERIFIED'} as const;}
 catch(e) {
  if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;
  if(lstatSync(path).isSymbolicLink()||readFileSync(path,'utf8')!==content)throw new Error('Mevcut skill farklı; üzerine yazılmadı');
  return {status:'EXISTING',path,scope:'user',hostDiscovery:'NOT_VERIFIED'} as const;
 }
}
