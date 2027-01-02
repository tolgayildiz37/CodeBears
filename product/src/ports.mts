import type { Runtime, Stage } from './config.mjs';
export const ADAPTER_CONTRACT_VERSION = '1.0.0';

// The adapter interface is a design boundary, not an execution grant.
export interface AdapterCapabilities {
  runtime: Runtime;
  version: string | null;
  availability: 'NOT_CHECKED' | 'DOCUMENTED' | 'VERIFIED' | 'BLOCKED';
  execution: 'DISABLED' | 'VERIFIED';
}
export interface AdapterRequest {
  jobId: string;
  stage: Stage;
  artifactRefs: string[];
  principalRef: string;
  policyVersion: string;
}
export interface AdapterResult {
  outcome: 'COMPLETED' | 'BLOCKED' | 'UNKNOWN';
  evidenceRefs: string[];
}
export interface ExecutionAdapter {
  capabilities(): AdapterCapabilities;
  execute(request: AdapterRequest): Promise<AdapterResult>;
}

/** Shared synchronous local execution boundary, implemented by each live runtime. */
export type LiveRuntime='codex'|'opencode';
export type LiveRunner=(exe:string,args:string[],workspace:string,prompt:string,timeout:number,env?:NodeJS.ProcessEnv)=>string;
export interface LiveExecutionAdapter {
  runtime:LiveRuntime;
  execute(executable:string,stage:Stage,workspace:string,prompt:string,timeout:number,runner:LiveRunner,model?:string,tuning?:import('./runtime-tuning.mjs').RuntimeTuning):string;
  finalText(output:string):string;
}
export class DisabledAdapter implements ExecutionAdapter {
  constructor(private readonly runtime: Runtime) {}
  capabilities(): AdapterCapabilities { return {runtime:this.runtime,version:null,availability:'NOT_CHECKED',execution:'DISABLED'}; }
  async execute(_request: AdapterRequest): Promise<AdapterResult> { return {outcome:'BLOCKED',evidenceRefs:[]}; }
}
