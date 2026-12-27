export interface IdentityAuthority {
  verify(principalRef:string, evidenceRef:string, role:'producer'|'reviewer'):Promise<boolean>;
}
export class UnconfiguredIdentityAuthority implements IdentityAuthority {
  async verify():Promise<boolean> { return false; }
}
export interface ReviewEvidence {
  producerRef:string; producerEvidence:string;
  reviewerRef:string; reviewerEvidence:string;
  artifactHash:string; reviewedHash:string;
  policyVersion:string; expectedPolicyVersion:string;
  round:number; result:'PASS'|'FAIL'|'UNKNOWN';
}
/** Structural gate only; the supplied authority must itself be independently trusted. */
export async function evaluateIndependentReview(e:ReviewEvidence, authority:IdentityAuthority) {
  const reasons:string[]=[];
  if (!e.producerRef || !e.reviewerRef || e.producerRef===e.reviewerRef) reasons.push('PRINCIPAL_NOT_INDEPENDENT');
  if (!/^[a-f0-9]{64}$/.test(e.artifactHash) || e.artifactHash!==e.reviewedHash) reasons.push('ARTIFACT_NOT_CURRENT');
  if (!e.policyVersion || e.policyVersion!==e.expectedPolicyVersion) reasons.push('POLICY_NOT_CURRENT');
  if (!Number.isInteger(e.round) || e.round<1 || e.round>2) reasons.push('ROUND_LIMIT');
  if (e.result!=='PASS') reasons.push('REVIEW_NOT_PASSED');
  let producerVerified=false,reviewerVerified=false;
  try {
    producerVerified=!!e.producerEvidence && await authority.verify(e.producerRef,e.producerEvidence,'producer');
    reviewerVerified=!!e.reviewerEvidence && await authority.verify(e.reviewerRef,e.reviewerEvidence,'reviewer');
  } catch { /* Authority errors fail closed. */ }
  if (!producerVerified || !reviewerVerified) reasons.push('IDENTITY_NOT_VERIFIED');
  return {status:reasons.length?'BLOCKED':'REVIEW_PRECONDITIONS_PASSED',reasons,acceptanceGranted:false} as const;
}
