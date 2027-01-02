import {runtimeTuningOptions} from './runtime-tuning.mjs';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import type {LiveRuntime,LiveRunner,LiveExecutionAdapter} from './ports.mjs';
export type {LiveRuntime,LiveRunner,LiveExecutionAdapter} from './ports.mjs';

export const defaultLiveRunner:LiveRunner=(exe,args,cwd,prompt,timeout,env)=>execFileSync(exe,args,{cwd,input:args[0]==='run'?undefined:prompt,encoding:'utf8',timeout,maxBuffer:1024*1024,windowsHide:true,stdio:['pipe','pipe','pipe'],env});

const codex:LiveExecutionAdapter={
 runtime:'codex',
 execute(executable,stage,workspace,prompt,timeout,runner,model,tuning){
  const args=[...runtimeTuningOptions('codex',tuning).args,...(model?['-c','model='+JSON.stringify(model)]:[]),'-c','windows.sandbox=mxc','-c','approval_policy="never"','exec','--ephemeral','--json','--sandbox',stage==='implementation'?'workspace-write':'read-only','-C',workspace,'-'];
  return runner(executable,args,workspace,prompt,timeout);
 },
 finalText(output){
  const messages=output.split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s)).filter(e=>e.type==='item.completed'&&e.item?.type==='agent_message'&&e.item?.phase==='final_answer');
  return messages.length===1&&typeof messages[0].item.text==='string'?messages[0].item.text:'';
 }
};

const opencode:LiveExecutionAdapter={
 runtime:'opencode',
 execute(executable,stage,workspace,prompt,timeout,runner,model,tuning){
  if(typeof model!=='string'||! /^[a-zA-Z0-9._-]+\/[a-zA-Z0-9._#-]+$/.test(model))throw new Error('OpenCode için açık provider/model seçimi gerekli');
  const root=mkdtempSync(join(tmpdir(),'codebears-opencode-'));
  try{
   const config=join(root,'config','opencode');mkdirSync(config,{recursive:true});
   const policy={update:'disable',snapshots:false,formatter:false,permissions:[{action:'*',resource:'*',effect:'deny'},...['read','glob','grep'].map(action=>({action,resource:'*',effect:'allow'})),{action:'edit',resource:'*',effect:stage==='implementation'?'allow':'deny'},{action:'external_directory',resource:'*',effect:'deny'},{action:'read',resource:'*.env*',effect:'deny'},{action:'edit',resource:'.git*',effect:'deny'}],policies:[{action:'provider.use',resource:'*',effect:'deny'},{action:'provider.use',resource:model.split('/')[0]!,effect:'allow'},{action:'plugin.use',resource:'*',effect:'deny'},{action:'mcp.use',resource:'*',effect:'deny'},{action:'skill.use',resource:'*',effect:'deny'},{action:'tool.use',resource:'shell:*',effect:'deny'},{action:'tool.use',resource:'external_directory:*',effect:'deny'},{action:'tool.use',resource:'subagent:*',effect:'deny'},{action:'tool.use',resource:'edit:.git*',effect:'deny'},...(stage==='implementation'?[]:[{action:'tool.use',resource:'edit:*',effect:'deny'}])]};
   writeFileSync(join(config,'opencode.json'),JSON.stringify({...policy,...runtimeTuningOptions('opencode',tuning).openCodeConfig}));
   const attachment=join(root,'task.txt');writeFileSync(attachment,prompt,{encoding:'utf8'});
   const env:NodeJS.ProcessEnv={...process.env,XDG_CONFIG_HOME:join(root,'config'),XDG_CACHE_HOME:join(root,'cache')};
   delete env.OPENCODE_CONFIG;delete env.OPENCODE_CONFIG_CONTENT;delete env.OPENCODE_CONFIG_DIR;
   const args=['run','--standalone','--format','json','--model',model,'--file',attachment,'Follow the attached task instructions. Use only the assigned worktree.'];
   return runner(executable,args,workspace,prompt,timeout,env);
  }finally{rmSync(root,{recursive:true,force:true});}
 },
 finalText(output){
  const messages=output.split(/\r?\n/).filter(Boolean).map(s=>JSON.parse(s)).filter(e=>e.type==='text'&&typeof e.part?.text==='string');
  return messages.at(-1)?.part.text??'';
 }
};

export function liveAdapter(runtime:LiveRuntime):LiveExecutionAdapter{
 if(runtime==='codex')return codex;
 if(runtime==='opencode')return opencode;
 throw new Error('Desteklenmeyen canlı adaptör');
}
