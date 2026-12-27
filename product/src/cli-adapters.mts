import type { Runtime } from './config.mjs';

export interface CliPreview { runtime:'codex'|'opencode'; executable:string; args:string[]; execution:'DISABLED'; reason:string }
/** Docs-based preview, with no prompt, credentials, subprocess or authorization. */
export function previewCliAdapter(runtime:Runtime): CliPreview {
  if(runtime==='codex') return {runtime,executable:'codex',args:['exec','--json','<PROMPT>'],execution:'DISABLED',reason:'Bütçe, principal ve güvenli ortam doğrulanmadı'};
  if(runtime==='opencode') return {runtime,executable:'opencode',args:['run','--format','json','<PROMPT>'],execution:'DISABLED',reason:'Bütçe, principal ve güvenli ortam doğrulanmadı'};
  throw new Error('Bu runtime için önizleme yok');
}
