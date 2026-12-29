export interface IdentityAuthority {
  verify(principalRef:string, evidenceRef:string, role:'producer'|'reviewer'):Promise<boolean>;
  verifyReview(evidence:ReviewEvidence):Promise<boolean>;
}
export class UnconfiguredIdentityAuthority implements IdentityAuthority {
  async verify():Promise<boolean> { return false; }
  async verifyReview():Promise<boolean> { return false; }
}
export interface ReviewEvidence {
  producerRef:string; producerEvidence:string;
  reviewerRef:string; reviewerEvidence:string;
  artifactHash:string; reviewedHash:string;
  policyVersion:string; expectedPolicyVersion:string;
  reviewEvidenceRef:string;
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
  let producerVerified=false,reviewerVerified=false,reviewVerified=false;
  try {
    producerVerified=!!e.producerEvidence && await authority.verify(e.producerRef,e.producerEvidence,'producer');
    reviewerVerified=!!e.reviewerEvidence && await authority.verify(e.reviewerRef,e.reviewerEvidence,'reviewer');
    reviewVerified=!!e.reviewEvidenceRef && await authority.verifyReview(e);
  } catch { /* Authority errors fail closed. */ }
  if (!producerVerified || !reviewerVerified) reasons.push('IDENTITY_NOT_VERIFIED');
  if (!reviewVerified) reasons.push('REVIEW_EVIDENCE_NOT_VERIFIED');
  return {status:reasons.length?'BLOCKED':'REVIEW_PRECONDITIONS_PASSED',reasons,acceptanceGranted:false} as const;
}

export interface HumanApprovalEvidence {
  humanRef:string; humanIdentityEvidence:string; approvalEvidenceRef:string;
  artifactHash:string; reviewedHash:string; policyVersion:string; expectedPolicyVersion:string;
  reviewStatus:'REVIEW_PRECONDITIONS_PASSED'|'BLOCKED'; decision:'APPROVE'|'REJECT';
}
export interface HumanApprovalAuthority {
  verifyHuman(principalRef:string,evidenceRef:string):Promise<boolean>;
  verifyDecision(evidence:HumanApprovalEvidence):Promise<boolean>;
}
export class UnconfiguredHumanApprovalAuthority implements HumanApprovalAuthority {
  async verifyHuman():Promise<boolean>{return false;}
  async verifyDecision():Promise<boolean>{return false;}
}
/** Does not transition a task; both authority and 10-stage CAS/gates remain mandatory. */
export async function evaluateHumanApproval(e:HumanApprovalEvidence,authority:HumanApprovalAuthority) {
  const reasons:string[]=[];
  if(!/^[a-f0-9]{64}$/.test(e.artifactHash)||e.artifactHash!==e.reviewedHash)reasons.push('ARTIFACT_NOT_CURRENT');
  if(!e.policyVersion||e.policyVersion!==e.expectedPolicyVersion)reasons.push('POLICY_NOT_CURRENT');
  if(e.reviewStatus!=='REVIEW_PRECONDITIONS_PASSED')reasons.push('REVIEW_NOT_VERIFIED');
  if(e.decision!=='APPROVE')reasons.push('NOT_APPROVED');
  let human=false,decision=false;
  try {human=!!e.humanRef && !!e.humanIdentityEvidence && await authority.verifyHuman(e.humanRef,e.humanIdentityEvidence);decision=!!e.approvalEvidenceRef && await authority.verifyDecision(e);}catch{/* fail closed */}
  if(!human)reasons.push('HUMAN_NOT_VERIFIED');
  if(!decision)reasons.push('APPROVAL_NOT_VERIFIED');
  return {status:reasons.length?'BLOCKED':'HUMAN_APPROVAL_PRECONDITIONS_PASSED',reasons,acceptanceGranted:false} as const;
}
