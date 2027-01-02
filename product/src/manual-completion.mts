import type {DatabaseSync} from 'node:sqlite';
import {assertCurrentStory} from './feature-plan.mjs';
import {validTestCommand} from './local-tests.mjs';
import {executeVerificationGates,validateVerificationGates,assertRequirementCoverage,type VerificationGate} from './verification-gates.mjs';
import {snapshotWorktree} from './workspace-artifact.mjs';
import {realpathSync} from 'node:fs';
import {isAbsolute,join,relative,resolve,sep} from 'node:path';

interface CompletionInput {allowLocalTests:boolean;testCommand:string[];timeoutSeconds:number;verificationGates?:VerificationGate[];testImageId?:string;requireAcceptanceCoverage?:boolean;primaryRequirementIds?:string[]}

/** Manual session reports remain operator claims; the test and artifact are directly observed. */
export function completeManualJob(db:DatabaseSync,home:string,jobId:string,revision:number,input:CompletionInput){
 if(!input||input.allowLocalTests!==true||!validTestCommand(input.testCommand)||!Number.isSafeInteger(input.timeoutSeconds)||input.timeoutSeconds<10||input.timeoutSeconds>180)throw new Error('Açık test izni, komut ve süre limiti gerekli');
 assertCurrentStory(db,jobId);
 const row=db.prepare('SELECT j.state,j.revision,w.path,w.commit_hash,w.state AS wt_state FROM jobs j JOIN worktrees w ON w.job_id=j.id WHERE j.id=?').get(jobId);
 if(!row||!['READY','DRAFT'].includes(String(row.state))||row.revision!==revision||row.wt_state!=='CHECKED_OUT_LINKED'||typeof row.path!=='string'||typeof row.commit_hash!=='string')throw new Error('Güncel iş ve bağlı checkout gerekli');
 if(db.prepare("SELECT 1 FROM live_codex_runs WHERE job_id=? AND state IN ('RUNNING','UNKNOWN') UNION ALL SELECT 1 FROM offline_adapter_runs WHERE job_id=? AND state IN ('RUNNING','UNKNOWN')").get(jobId,jobId))throw new Error('Önceki otomatik işlem belirsiz; manuel kabul yapılamaz');
 const workspace=realpathSync(row.path),base=realpathSync(join(resolve(home),'worktrees')),rel=relative(base,workspace);
 if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error('Worktree sınırı dışında');
 const stages=db.prepare('SELECT stage,runtime FROM manual_handoffs WHERE job_id=? AND job_revision=? ORDER BY id').all(jobId,revision);
 if(stages.length!==3||stages.map(s=>s.stage).join(',')!=='planning,implementation,review')throw new Error('Üç manuel aşamanın güncel kaydı gerekli');
 const last=db.prepare('SELECT * FROM manual_review_rounds WHERE job_id=? AND job_revision=? ORDER BY round DESC LIMIT 1').get(jobId,revision);
 if(!last||last.result!=='PASS'||typeof last.artifact_hash!=='string'||typeof last.producer!=='string'||typeof last.reviewer!=='string'||!last.producer.startsWith(`${stages[1]!.runtime}:`)||!last.reviewer.startsWith(`${stages[2]!.runtime}:`)||last.producer===last.reviewer||!last.producer.split(':').slice(1).join(':')||!last.reviewer.split(':').slice(1).join(':'))throw new Error('Ayrı bildirilen platform oturumları ve güncel PASS review gerekli');
 const findings=JSON.parse(String(last.findings_json)) as Array<{adjudication:string;severity:string}>;
 if(findings.some(f=>f.adjudication==='confirmed'&&['HIGH','CRITICAL'].includes(f.severity)))throw new Error('Açık doğrulanmış yüksek bulgu mevcut');
 if(snapshotWorktree(workspace,row.commit_hash,false,true).digest!==last.artifact_hash)throw new Error('Manuel review artifact güncel değil');
 const gates=validateVerificationGates(input.verificationGates);
 const primaryRequirementIds=assertRequirementCoverage(assertCurrentStory(db,jobId)?.story.requirementIds??[],input.primaryRequirementIds,gates,input.requireAcceptanceCoverage);
 if(input.testImageId!==undefined)validateVerificationGates([{id:'isolated-test',kind:'test',command:input.testCommand,environment:'DOCKER_NETWORKLESS',imageId:input.testImageId}]);
 const tests=executeVerificationGates(workspace,row.commit_hash,last.artifact_hash,input.testCommand,gates,input.timeoutSeconds,input.testImageId,primaryRequirementIds);
 if(tests.exitCode!==0)return {status:'TEST_FAILED',tests,acceptanceGranted:false} as const;
 db.exec('BEGIN IMMEDIATE');try{
  assertCurrentStory(db,jobId);
  const latest=db.prepare('SELECT round,result,artifact_hash FROM manual_review_rounds WHERE job_id=? AND job_revision=? ORDER BY round DESC LIMIT 1').get(jobId,revision);
  if(!latest||latest.round!==last.round||latest.result!=='PASS'||latest.artifact_hash!==tests.artifact||snapshotWorktree(workspace,row.commit_hash,false,true).digest!==tests.artifact)throw new Error('Review veya artifact değişti');
  if(db.prepare("UPDATE jobs SET state='AWAITING_HUMAN',revision=revision+1 WHERE id=? AND revision=? AND state IN ('DRAFT','READY')").run(jobId,revision).changes!==1)throw new Error('İş revision değişti');
  db.prepare('INSERT INTO manual_completion_evidence VALUES(?,?,?,?,?,?,?,?,?,?)').run(jobId,revision,tests.artifact,last.producer,last.reviewer,last.round,JSON.stringify(input.testCommand),tests.exitCode,tests.output,new Date().toISOString());
  db.prepare('INSERT INTO manual_verification_evidence VALUES(?,?,?,?,?,?)').run(jobId,revision,tests.artifact,tests.manifestHash,JSON.stringify(tests.gates),new Date().toISOString());
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(jobId,revision+1,'MANUAL_TEST_AND_REPORTED_REVIEW_PASSED',new Date().toISOString());
  db.exec('COMMIT');return {status:'AWAITING_HUMAN',revision:revision+1,tests,reviewSource:'USER_REPORTED',artifactVerified:true,acceptanceGranted:false} as const;
 }catch(e){db.exec('ROLLBACK');throw e;}
}
