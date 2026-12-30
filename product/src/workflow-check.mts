import type {DatabaseSync} from 'node:sqlite';
import {getDraftSpec,getJob} from './store.mjs';

// Guard names come from the approved 10 state machine. This is a preview, not authorization.
export const TRANSITIONS:ReadonlyArray<{id:string;from:string;to:string;guards:readonly string[]}>=[
 {id:'TR-01',from:'DRAFT',to:'READY',guards:['revision_current','scope_defined','risk_classified','policy_version_bound','budget_and_limits_set','mandatory_capabilities_planned']},
 {id:'TR-02',from:'READY',to:'RUNNING',guards:['revision_current','principal_authorized','scope_and_resource_authorized','effective_autonomy_allows_action','environment_controls_verified','mandatory_gates_verified','budget_available','approval_valid_or_not_required']},
 {id:'TR-03',from:'RUNNING',to:'REVIEW_READY',guards:['revision_current','execution_finished','effect_state_reconciled','evidence_bound_current','required_checks_passed']},
 {id:'TR-04',from:'RUNNING',to:'OUTCOME_UNKNOWN',guards:['revision_current','effect_status_unknown']},
 {id:'TR-05',from:'RUNNING',to:'BLOCKED',guards:['revision_current','blocking_failure_or_stop','effect_state_reconciled']},
 {id:'TR-06',from:'REVIEW_READY',to:'REVIEWING',guards:['revision_current','independent_principal_verified','artifact_frozen_and_bound','review_scope_authorized']},
 {id:'TR-07',from:'REVIEWING',to:'AWAITING_HUMAN',guards:['revision_current','independent_review_passed','mandatory_gates_verified','evidence_bound_current']},
 {id:'TR-08',from:'REVIEWING',to:'BLOCKED',guards:['revision_current','review_failed_or_independence_missing']},
 {id:'TR-09',from:'AWAITING_HUMAN',to:'ACCEPTED',guards:['revision_current','independent_principal_verified','independent_review_passed','mandatory_gates_verified','effect_state_reconciled','evidence_bound_current','human_approval_bound_and_valid','authorized_human_decider']},
 {id:'TR-10',from:'AWAITING_HUMAN',to:'REJECTED',guards:['revision_current','human_rejection_bound','authorized_human_decider']},
 {id:'TR-11',from:'BLOCKED',to:'READY',guards:['revision_current','blocker_resolved','prior_effect_reconciled','scope_policy_revalidated','approval_valid_or_not_required','budget_available']},
 {id:'TR-12',from:'OUTCOME_UNKNOWN',to:'REVIEW_READY',guards:['revision_current','effect_confirmed_completed','evidence_bound_current','required_checks_passed']},
 {id:'TR-13',from:'OUTCOME_UNKNOWN',to:'READY',guards:['revision_current','effect_confirmed_absent','retry_authorized','scope_policy_revalidated','approval_valid_or_not_required','budget_available','prior_operation_terminal']},
 {id:'TR-14',from:'OUTCOME_UNKNOWN',to:'BLOCKED',guards:['revision_current','still_unknown_or_escalated']},
];
/** No caller-provided guard booleans: missing authority remains UNKNOWN and blocks. */
export function inspectTransition(db:DatabaseSync,jobId:string,expectedRevision:number,to:string) {
 const job=getJob(db,jobId);if(!job)throw new Error('İş bulunamadı');
 if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw new Error('Geçerli revision gerekli');
 const transition=TRANSITIONS.find(t=>t.from===job.state&&t.to===to);
 if(!transition)throw new Error('Mevcut durum için tanımlı geçiş yok');
 const spec=getDraftSpec(db,jobId);
 const guards=transition.guards.map(guard=>({guard,result:guard==='revision_current'?(job.revision===expectedRevision?'PASS':'FAIL'):guard==='scope_defined'?(spec?.scope.trim()&&spec.acceptanceCriteria.length?'PASS':'FAIL'):guard==='still_unknown_or_escalated'&&job.state==='OUTCOME_UNKNOWN'?'PASS':'UNKNOWN'}));
 const allowed=guards.every(g=>g.result==='PASS');
 return {jobId,from:transition.from,to,transitionId:transition.id,guards,status:allowed?'ALLOWED':'BLOCKED',reason:allowed?'Yerel güvenli beklemeye alma':'Gerekli guard kanıtı eksik veya geçersiz',stateChanged:false} as const;
}

/** No caller-supplied guard values. Unknown and failed guards always block. */
export function advanceJobTransition(db:DatabaseSync,jobId:string,revision:number,to:string) {
 db.exec('BEGIN IMMEDIATE');try {
  const check=inspectTransition(db,jobId,revision,to);
  if(check.status!=='ALLOWED')throw new Error('Geçiş engellendi: gerekli guard kanıtı eksik veya geçersiz');
  const result=db.prepare('UPDATE jobs SET state=?,revision=revision+1 WHERE id=? AND state=? AND revision=?').run(to,jobId,check.from,revision);
  if(result.changes!==1)throw new Error('İş state veya revision değişti');
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,check.transitionId,new Date().toISOString());
  db.exec('COMMIT');return {jobId,from:check.from,to,revision:revision+1,transitionId:check.transitionId,effectReconciled:false,automaticRetry:false,acceptanceGranted:false} as const;
 }catch(e){db.exec('ROLLBACK');throw e;}
}
