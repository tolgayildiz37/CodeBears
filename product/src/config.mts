import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { join, resolve } from 'node:path';

export const STAGES = ['planning', 'implementation', 'review'] as const;
export const RUNTIMES = ['codex', 'opencode', 'claude_code', 'copilot', 'gemini_cli', 'manual'] as const;
export type Stage = typeof STAGES[number];
export type Runtime = typeof RUNTIMES[number];
export interface WorkstationConfig {
  schemaVersion: 1;
  routes: Record<Stage, Runtime>;
  paidCallsEnabled: false;
  maxReviewRounds: 2;
  findingWarningThreshold: number;
}
export const defaultConfig = (): WorkstationConfig => ({
  schemaVersion: 1, routes: {planning:'codex', implementation:'opencode', review:'codex'},
  paidCallsEnabled: false, maxReviewRounds: 2, findingWarningThreshold: 5,
});
function validConfig(data: unknown): data is WorkstationConfig {
  if (!data || typeof data !== 'object') return false;
  const d = data as Record<string, unknown>, routes=d.routes as Record<string, unknown> | undefined;
  return d.schemaVersion===1 && d.paidCallsEnabled===false && d.maxReviewRounds===2 &&
    typeof d.findingWarningThreshold==='number' && Number.isSafeInteger(d.findingWarningThreshold) && d.findingWarningThreshold>0 &&
    !!routes && typeof routes==='object' && STAGES.every(k=>RUNTIMES.includes(routes[k] as Runtime));
}
export function readConfig(home: string): WorkstationConfig {
  const path=join(resolve(home),'config.json');
  if (!existsSync(path)) return defaultConfig();
  const data:unknown=JSON.parse(readFileSync(path,'utf8'));
  if (!validConfig(data)) throw new Error('Geçersiz veya desteklenmeyen CodeBears yapılandırması');
  return data;
}
export function setRoute(home:string, stage:string, runtime:string): WorkstationConfig {
  if (!STAGES.includes(stage as Stage) || !RUNTIMES.includes(runtime as Runtime)) throw new Error('Geçersiz aşama veya runtime');
  const config=readConfig(home);
  config.routes[stage as Stage]=runtime as Runtime;
  const dir=resolve(home); mkdirSync(dir,{recursive:true});
  const path=join(dir,'config.json'), temp=join(dir,`config-${randomUUID()}.tmp`);
  writeFileSync(temp,JSON.stringify(config,null,2)+'\n',{encoding:'utf8',flag:'wx'});
  renameSync(temp,path);
  return config;
}
