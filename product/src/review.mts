// Pure evaluation of already adjudicated records; this is not reviewer verification.
export interface Finding { status: string; severity: string; fingerprint: string }
export interface AcceptanceEvidence { artifactHash: string | null; reviewedHash: string | null; independentPrincipalVerified: boolean; humanApprovalBound: boolean; mandatoryGatesVerified: boolean }
export function findingWarning(findings: Finding[], threshold=5) {
  if (!Number.isInteger(threshold) || threshold < 1) throw new Error('Geçerli eşik gerekli');
  const distinct=new Set(findings.filter(f=>f.status==='confirmed' && ['HIGH','CRITICAL'].includes(f.severity) && typeof f.fingerprint==='string' && f.fingerprint).map(f=>f.fingerprint));
  return { distinctCount:distinct.size, threshold, warning:distinct.size>=threshold, blocksWorkflow:false };
}
export function canAccept({ artifactHash, reviewedHash, independentPrincipalVerified, humanApprovalBound, mandatoryGatesVerified }: AcceptanceEvidence) {
  return Boolean(artifactHash && reviewedHash && artifactHash===reviewedHash && independentPrincipalVerified===true && humanApprovalBound===true && mandatoryGatesVerified===true);
}
