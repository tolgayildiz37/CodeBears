import { closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';

export const STAGES = ['planning', 'implementation', 'review'] as const;
export const RUNTIMES = ['codex', 'opencode', 'claude_code', 'copilot', 'gemini_cli', 'manual'] as const;
export type Stage = typeof STAGES[number];
export type Runtime = typeof RUNTIMES[number];
export const CURRENT_CONFIG_VERSION = 2;
export interface WorkstationConfig {
  schemaVersion: 2;
  configurationKind: 'codebears-workstation';
  routes: Record<Stage, Runtime>;
  paidCallsEnabled: false;
  maxReviewRounds: 2;
  findingWarningThreshold: number;
}
export const defaultConfig = (): WorkstationConfig => ({
  schemaVersion: 2, configurationKind:'codebears-workstation', routes: {planning:'codex', implementation:'opencode', review:'codex'},
  paidCallsEnabled: false, maxReviewRounds: 2, findingWarningThreshold: 5,
});
type Data = Record<string, unknown>;
function object(value:unknown): value is Data { return !!value && typeof value==='object' && !Array.isArray(value); }
function validFields(data:Data): boolean {
  const routes=data.routes;
  return data.paidCallsEnabled===false && data.maxReviewRounds===2 &&
    typeof data.findingWarningThreshold==='number' && Number.isSafeInteger(data.findingWarningThreshold) && data.findingWarningThreshold>0 &&
    object(routes) && STAGES.every(k=>RUNTIMES.includes(routes[k] as Runtime));
}
/** Pure migration. Preserve extensions and reject ambiguous or unknown formats. */
export function migrateConfigData(value:unknown): WorkstationConfig {
  if (!object(value) || !validFields(value)) throw new Error('Geçersiz CodeBears yapılandırması');
  if (value.schemaVersion===1) {
    if ('configurationKind' in value && value.configurationKind!=='codebears-workstation') throw new Error('Eski yapılandırmada çakışan configurationKind');
    return {...value, schemaVersion:2, configurationKind:'codebears-workstation'} as unknown as WorkstationConfig;
  }
  if (value.schemaVersion===2 && value.configurationKind==='codebears-workstation') return value as unknown as WorkstationConfig;
  throw new Error('Desteklenmeyen CodeBears yapılandırma sürümü');
}
function parse(raw:string): WorkstationConfig {
  try { return migrateConfigData(JSON.parse(raw) as unknown); }
  catch (error) { if (error instanceof SyntaxError) throw new Error('Yapılandırma JSON biçimi geçersiz'); throw error; }
}
export function readConfig(home:string): WorkstationConfig {
  const path=join(resolve(home),'config.json');
  return existsSync(path) ? parse(readFileSync(path,'utf8')) : defaultConfig();
}
function withLock<T>(home:string, operation:(dir:string,path:string)=>T):T {
  const dir=resolve(home);mkdirSync(dir,{recursive:true});
  const lock=join(dir,'config.lock');let fd:number;
  try {fd=openSync(lock,'wx',0o600);} catch(e) {if ((e as NodeJS.ErrnoException).code==='EEXIST') throw new Error('Yapılandırma başka bir işlem tarafından kullanılıyor; kilidi kontrol edin');throw e;}
  try { return operation(dir,join(dir,'config.json')); }
  finally {closeSync(fd);unlinkSync(lock);}
}
function persist(dir:string,path:string,config:WorkstationConfig,original:string|null) {
  let backup:string|null=null; const tmp=join(dir,`config-${randomUUID()}.tmp`);
  if (original!==null && (JSON.parse(original) as Data).schemaVersion===1) {
    backup=join(dir,`config.v1-${randomUUID()}.backup.json`);
    writeFileSync(backup,original,{encoding:'utf8',flag:'wx',mode:0o600});
  }
  try {writeFileSync(tmp,JSON.stringify(config,null,2)+'\n',{encoding:'utf8',flag:'wx',mode:0o600});renameSync(tmp,path);}
  finally {if (existsSync(tmp)) unlinkSync(tmp);}
  return backup;
}
/** Disk is changed only on explicit migration or another explicit configuration update. */
export function migrateConfigFile(home:string) {
  return withLock(home,(dir,path)=>{
    if (!existsSync(path)) return {status:'NO_FILE',schemaVersion:CURRENT_CONFIG_VERSION,backup:null} as const;
    const original=readFileSync(path,'utf8'), config=parse(original);
    if ((JSON.parse(original) as Data).schemaVersion===CURRENT_CONFIG_VERSION) return {status:'CURRENT',schemaVersion:CURRENT_CONFIG_VERSION,backup:null} as const;
    const backup=persist(dir,path,config,original);
    return {status:'MIGRATED',schemaVersion:CURRENT_CONFIG_VERSION,backup} as const;
  });
}
export function initializeConfig(home:string) {
  return withLock(home,(dir,path)=>{
    if(existsSync(path)) return parse(readFileSync(path,'utf8'));
    const config=defaultConfig();persist(dir,path,config,null);return config;
  });
}
export function setRoute(home:string, stage:string, runtime:string): WorkstationConfig {
  if (!STAGES.includes(stage as Stage) || !RUNTIMES.includes(runtime as Runtime)) throw new Error('Geçersiz aşama veya runtime');
  return withLock(home,(dir,path)=>{
    const original=existsSync(path)?readFileSync(path,'utf8'):null, config=original===null?defaultConfig():parse(original);
    config.routes[stage as Stage]=runtime as Runtime;
    persist(dir,path,config,original);
    return config;
  });
}
