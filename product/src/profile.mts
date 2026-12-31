import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { readConfig, initializeConfig } from './config.mjs';

export type ProfileScope = 'user' | 'workspace';
export function profileRoot(scope:ProfileScope, path?:string):string {
  if(scope==='workspace' && !path) throw new Error('Workspace için --path gerekli');
  if(scope==='user' && path) throw new Error('User kapsamı için --path kullanmayın; özel kök için --home kullanın');
  return scope==='user'?join(homedir(),'.codebears'):resolve(path!);
}
function readProfile(home:string):ProfileScope|null {
  const path=join(home,'profile.json');if(!existsSync(path))return null;
  let value:unknown;
  try {value=JSON.parse(readFileSync(path,'utf8'));} catch {throw new Error('Profil dosyası okunamadı');}
  if(!value||typeof value!=='object'||Array.isArray(value)) throw new Error('Geçersiz profil dosyası');
  const p=value as Record<string,unknown>;
  if(p.schemaVersion!==1 || (p.scope!=='user' && p.scope!=='workspace')) throw new Error('Desteklenmeyen profil dosyası');
  return p.scope;
}
export function requireProfile(home:string,scope:ProfileScope) {
  const existing=readProfile(home);
  if(existing!==scope) throw new Error(existing?'Profil kapsamı eşleşmiyor':'Önce seçili kapsamda init çalıştırın');
}
export function initializeProfile(home:string,scope:ProfileScope) {
  mkdirSync(home,{recursive:true});
  // Validate any legacy config before writing profile metadata.
  readConfig(home);
  const path=join(home,'profile.json'), existing=readProfile(home);
  if(existing && existing!==scope) throw new Error('Bu dizin başka bir profil kapsamına ait');
  if(!existing) {
    try {writeFileSync(path,JSON.stringify({schemaVersion:1,scope},null,2)+'\n',{encoding:'utf8',flag:'wx',mode:0o600});}
    catch(e) {if((e as NodeJS.ErrnoException).code!=='EEXIST')throw e;requireProfile(home,scope);}
  }
  initializeConfig(home);
  return {scope,home:resolve(home),status:existing?'EXISTING':'INITIALIZED',agent_execution:'DISABLED',review:'LOCAL_SESSION_REVIEW_AVAILABLE'} as const;
}
