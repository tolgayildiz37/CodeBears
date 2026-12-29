import { RUNTIMES, STAGES, type Runtime } from './config.mjs';

/** Describes CodeBears capabilities, not installation or provider conformance. */
export function capabilityRegistry() {
  return {
    contractVersion:'1.0.0',
    stageRouting:[...STAGES],
    runtimes:RUNTIMES.map((id:Runtime)=>({
      id,
      routeConfig:'AVAILABLE',
      manualHandoff:'AVAILABLE',
      cliVersionProbe:id==='codex'||id==='opencode'?'AVAILABLE':'NOT_IMPLEMENTED',
      automaticExecution:'NOT_AVAILABLE',
      independentReview:'NOT_VERIFIED',
      installation:'NOT_CHECKED',
    })),
    note:'Capabilities describe this CodeBears build; they do not verify an installed CLI, account, paid access or platform conformance.',
  } as const;
}
