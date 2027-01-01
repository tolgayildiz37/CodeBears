import { RUNTIMES, STAGES, type Runtime } from './config.mjs';
import { ADAPTER_CONTRACT_VERSION } from './ports.mjs';

/** Describes CodeBears capabilities, not installation or provider conformance. */
export function capabilityRegistry() {
  return {
    contractVersion:'1.0.0',
    adapterContractVersion:ADAPTER_CONTRACT_VERSION,
    stageRouting:[...STAGES],
    runtimes:RUNTIMES.map((id:Runtime)=>({
      id,
      routeConfig:'AVAILABLE',
      manualHandoff:'AVAILABLE',
      hostSkill:id==='codex'||id==='opencode'?'INSTALLABLE_NOT_VERIFIED':'NOT_VERIFIED',
      cliVersionProbe:id==='codex'||id==='opencode'?'AVAILABLE':'NOT_IMPLEMENTED',
      offlineReadOnlyProcess:id==='codex'||id==='opencode'?'AVAILABLE_UNVERIFIED':'NOT_AVAILABLE',
      offlineImplementation:id==='codex'||id==='opencode'?'EXPLICIT_WORKTREE_GRANT_UNVERIFIED':'NOT_AVAILABLE',
      automaticExecution:id==='codex'?'LOCAL_CODEX_AVAILABLE':id==='opencode'?'LOCAL_OPENCODE_AVAILABLE':'NOT_AVAILABLE',
      independentReview:id==='codex'?'LOCAL_SESSION_REVIEW_AVAILABLE':id==='opencode'?'LOCAL_SESSION_REVIEW_UNVERIFIED':'NOT_VERIFIED',
      installation:'NOT_CHECKED',
    })),
    note:'Capabilities describe this CodeBears build; they do not verify an installed CLI, account, paid access or platform conformance.',
  } as const;
}
