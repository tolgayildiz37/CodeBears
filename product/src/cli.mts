#!/usr/bin/env node
import { openStore, registerProject, createJob, getProjects, getJobs, getJob, getJobHistory, cancelDraft, setDraftSpec, getDraftSpec, setDraftPlan, getDraftPlan } from './store.mjs';
import { homedir } from 'node:os';
import { join, resolve,relative,sep,isAbsolute } from 'node:path';
import { readFileSync,realpathSync } from 'node:fs';
import { recordImportedUsage } from './usage.mjs';
import { startDashboard } from './dashboard.mjs';
import { readConfig, setRoute, migrateConfigFile } from './config.mjs';
import { inspectProject } from './project-map.mjs';
import { draftHandoff } from './handoff.mjs';
import { createEmptyWorktree } from './worktree.mjs';
import { previewCliAdapter } from './cli-adapters.mjs';
import { recordFixtureReview } from './fixture-review.mjs';
import { isolatedCheckout } from './isolated-checkout.mjs';
import { runFixtureAdapter } from './fixture-adapter-runner.mjs';
import { probePlatform } from './platform-probe.mjs';
import {runOfflineAdapter,offlineRunStatus,importOfflineUsage,compareOfflineSessions,recordOfflineReview,reconcileOfflineAdapter,authorizeOfflineWrite,cancelOfflineAdapter} from './offline-adapter.mjs';
import {runOfflinePipeline} from './offline-pipeline.mjs';
import {inspectRuntimeOutput} from './runtime-adapters.mjs';
import {importRuntimeUsage} from './import-runtime-usage.mjs';
import {runLiveCodex,compareLiveCodex,runLiveCodexPipeline,reconcileLiveCodex,recordLiveCodexReview,acceptLocalCodexJob,rejectLocalJob} from './live-codex.mjs';
import {auditWindowsExecutable} from './executable-audit.mjs';
import { startFixtureReviewFlow, finishFixtureReviewFlow, decideFixtureReviewFlow } from './fixture-review-flow.mjs';
import { checkoutLinkedWorktree, checkoutLocalWorktree } from './linked-checkout.mjs';
import type { Runtime } from './config.mjs';
import { GitHubApiReader, verifyGitHubPullRequestEvidence } from './github-review-evidence.mjs';
import { manualPacket, recordManualStage } from './manual-handoff.mjs';
import {recordManualReview,manualReviewReport} from './manual-review.mjs';
import { addLesson, searchLessons, getLesson, recordLessonReview, suggestLessons, exportLessonMarkdown, reindexLessons, candidateFromFixtureFinding } from './vault.mjs';
import { capabilityRegistry } from './capabilities.mjs';
import { initializeProfile, profileRoot, requireProfile, type ProfileScope } from './profile.mjs';
import { inspectWorktree } from './worktree-status.mjs';
import { reconcileWorktree } from './worktree-reconcile.mjs';
import { inspectTransition,advanceJobTransition,setPlanningReadiness } from './workflow-check.mjs';
import {startFixtureWorkflow,advanceFixtureWorkflow,observeFixtureEffect,cancelFixtureWorkflow,getFixtureWorkflow} from './fixture-workflow.mjs';
import {installHostSkill,installHostSkills} from './host-skill.mjs';
import {completeManualJob} from './manual-completion.mjs';
import {startFixtureEvaluation,recordFixtureEvaluationRound,finishFixtureEvaluation,fixtureEvaluationReport} from './fixture-evaluation.mjs';
import {saveUsageObservation,summarizeUsageObservations} from './usage-observations.mjs';
import {sampleUsageTelemetry,captureUsageTelemetry,usageTelemetryHistory} from './telemetry.mjs';
import {tokenEfficiencyReport,recommendTokenRoute} from './token-efficiency.mjs';
import {estimateUsageCost} from './usage-pricing.mjs';
import {featurePacket,saveFeaturePrd,saveFeatureDesign,createFeatureStories,getFeaturePlan,listFeatures,getStoryContext,assertCurrentStory} from './feature-plan.mjs';
import {runRoutedJob} from './routed-job.mjs';
import {promptContract,type PromptRole} from './prompt-contract.mjs';
import {inspectRepoReadiness,retrieveRepoContext,inspectRepositoryDocLinks} from './repo-context.mjs';
import {recordLearningCandidate,recordEngineeringExperiment} from './engineering-learning.mjs';
import {authorizeMcpInvocation,invokeMcpTool} from './mcp-tool-adapter.mjs';
import {fetchMcpReference} from './mcp-references.mjs';
import {enrollReviewPolicy,reviewAttestationPacket,recordReviewAttestation} from './review-attestation.mjs';
import {planStoryWaves} from './story-waves.mjs';
import {executeStoryWave} from './story-wave-execution.mjs';

import {languageOf, message, packageVersion, type Language} from './i18n.mjs';
const args=process.argv.slice(2);
let language:Language=languageOf(process.env.CODEBEARS_LANG);
const t=(key:string,values:Record<string,string>={})=>message(language,key,values);
try {
 let customHome:string|undefined, scope:string|undefined, selectedPath:string|undefined;
 for(let i=0;i<args.length;) {
   const flag=args[i];
   if(flag==='--lang') {
     const value=args[i+1];if(value!=='en'&&value!=='tr')throw new Error(t('cli.invalid.language'));
     language=value;args.splice(i,2);
   } else if(flag==='--home'||flag==='--scope'||flag==='--path') {
     const value=args[i+1];if(!value||value.startsWith('--')) throw new Error(t('cli.flag.value',{flag}));
     if(flag==='--home') {if(customHome!==undefined)throw new Error(t('cli.home.can.only.be.used.once'));customHome=value;}
     else if(flag==='--scope') {if(scope!==undefined)throw new Error(t('cli.scope.can.only.be.used.once'));scope=value;}
     else {if(selectedPath!==undefined)throw new Error(t('cli.path.can.only.be.used.once'));selectedPath=value;}
     args.splice(i,2);
   } else i++;
 }
 if(scope!==undefined && scope!=='user' && scope!=='workspace') throw new Error(t('cli.scope.must.be.user.or.workspace'));
 if(customHome && (scope || selectedPath)) throw new Error(t('cli.home.cannot.be.combined.with.scope.or.path'));
 if(selectedPath && !scope) throw new Error(t('cli.path.requires.scope.workspace'));
 const home=scope?profileRoot(scope as ProfileScope,selectedPath):customHome?resolve(customHome):join(homedir(),'.codebears');
 const [cmd,...rest]=args;
 if (!cmd || cmd==='help' || cmd==='--help') { console.log(t('cli.help',{version:packageVersion})); process.exit(0); }
 if (!['init','config','migrate-config','set-route','capabilities','prompt-contract','stage-context-report','verification-report','repo-readiness','repo-context','repo-doc-check','loop-report','learning-record','experiment-record','experiment-report','mcp-preview','mcp-call','mcp-reference-fetch','mcp-reference-report','review-attestation-enroll','review-attestation-packet','review-attestation-record','story-wave-plan','story-wave-run','story-wave-report','install-host-skill','install-host-skills','manual-complete','adapter-preview','adapter-probe','adapter-inspect-output','adapter-import-usage','codex-live-run','codex-live-compare','codex-live-pipeline','job-accept','job-reject','codex-live-reconcile','isolated-runtime-report','cancel-isolated-run','codex-live-review','codex-live-executable-audit','adapter-offline-run','adapter-offline-pipeline','adapter-offline-authorize-write','adapter-offline-status','adapter-offline-reconcile','adapter-offline-cancel','adapter-offline-usage','adapter-offline-compare','adapter-offline-review','projects','add-project','map-project','new-job','jobs','job','features','feature-packet','feature-show','prd-save','design-save','stories-create','story','checkout-local','run-job','job-history','set-spec','spec','set-plan','plan','handoff','manual-packet','manual-record','manual-review-record','manual-review-report','vault-add','vault-search','vault-show','vault-review','vault-suggest','vault-export','vault-reindex','vault-from-fixture','usage-record','usage-report','token-efficiency-report','token-route-recommend','otel-sample','otel-capture','otel-history','usage-price','prepare-worktree','worktree-status','worktree-reconcile','transition-check','job-plan-ready','job-transition','cancel-job','fixture-workflow-start','fixture-workflow-step','fixture-workflow-observe','fixture-workflow-cancel','fixture-workflow','fixture-eval-start','fixture-eval-round','fixture-eval-finish','fixture-eval-report','checkout-linked','checkout-snapshot','adapter-fixture','github-review-evidence','fixture-review','fixture-flow-start','fixture-flow-finish','fixture-flow-decision','cancel-draft','import-usage','dashboard'].includes(cmd)) throw new Error(t('cli.unknown.command'));
 let initProfileResult:ReturnType<typeof initializeProfile>|undefined;
 if(scope) {
   if(cmd==='init') initProfileResult=initializeProfile(home,scope as ProfileScope);
   else requireProfile(home,scope as ProfileScope);
 }
 const db=openStore(home); let result;
 switch(cmd) {
   case 'init': result=initProfileResult??{home:resolve(home),status:'READY',agent_execution:'DISABLED',review:'LOCAL_SESSION_REVIEW_AVAILABLE'}; break;
   case 'config': result=readConfig(home);break;
   case 'migrate-config': result=migrateConfigFile(home);break;
   case 'capabilities': result=capabilityRegistry();break;
   case 'prompt-contract': result=promptContract(rest[0] as PromptRole);break;
   case 'stage-context-report': if(!rest[0]||!getJob(db,rest[0]))throw new Error(t('cli.registered.job.required'));result=db.prepare('SELECT r.id,r.stage,r.runtime,r.requested_model,r.state,e.prompt_role,e.prompt_version,e.prompt_hash,e.rendered_hash,e.manifest_json FROM live_codex_runs r LEFT JOIN stage_context_evidence e ON r.id=e.run_id WHERE r.job_id=? ORDER BY r.rowid').all(rest[0]).map(({manifest_json,...row})=>({...row,manifest:typeof manifest_json==='string'?JSON.parse(manifest_json):null}));break;
   case 'verification-report': if(!rest[0]||!getJob(db,rest[0]))throw new Error(t('cli.registered.job.required'));result={live:db.prepare('SELECT v.*,r.job_revision FROM live_verification_evidence v JOIN live_codex_runs r ON r.id=v.producer_run_id WHERE r.job_id=? ORDER BY r.rowid').all(rest[0]).map(({gates_json,...row})=>({...row,gates:JSON.parse(String(gates_json))})),manual:db.prepare('SELECT * FROM manual_verification_evidence WHERE job_id=? ORDER BY job_revision').all(rest[0]).map(({gates_json,...row})=>({...row,gates:JSON.parse(String(gates_json))}))};break;
   case 'repo-readiness': {if(!rest[0])throw new Error(t('cli.project.required'));const map=inspectProject(db,rest[0]);const project=db.prepare('SELECT path FROM projects WHERE id=?').get(rest[0]);result={projectId:rest[0],commit:map.revision,...inspectRepoReadiness(String(project?.path))};break;}
   case 'repo-doc-check': {if(!rest[0])throw new Error(t('cli.project.required'));const map=inspectProject(db,rest[0]);const project=db.prepare('SELECT path FROM projects WHERE id=?').get(rest[0]);result={projectId:rest[0],commit:map.revision,...inspectRepositoryDocLinks(String(project?.path))};break;}
   case 'repo-context': {if(!rest[0])throw new Error(t('cli.job.required'));assertCurrentStory(db,rest[0]);const spec=getDraftSpec(db,rest[0]),wt=db.prepare("SELECT path,commit_hash FROM worktrees WHERE job_id=? AND state='CHECKED_OUT_LINKED'").get(rest[0]);if(!spec||!wt||typeof wt.path!=='string'||typeof wt.commit_hash!=='string')throw new Error(t('cli.spec.and.current.checkout.required'));const workspace=realpathSync(wt.path),rel=relative(realpathSync(join(home,'worktrees')),workspace);if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel))throw new Error(t('cli.outside.the.worktree.boundary'));const semantic=rest[1]?JSON.parse(readFileSync(rest[1],'utf8')):undefined;const job=getJob(db,rest[0]);result=retrieveRepoContext(workspace,wt.commit_hash,`${spec.scope}\n${spec.acceptanceCriteria.join('\n')}`,{maxFiles:6,maxBytes:32768,semantic},semantic?db:undefined,semantic?String(job?.project_id):undefined);break;}
   case 'loop-report': if(!rest[0]||!getJob(db,rest[0]))throw new Error(t('cli.registered.job.required'));result={checkpoints:db.prepare('SELECT job_revision,run_id,artifact_hash,summary_hash,config_hash,started_at,recorded_at FROM live_planning_checkpoints WHERE job_id=? ORDER BY job_revision').all(rest[0]),resumeClaims:db.prepare('SELECT job_revision,claimed_at FROM live_loop_resume_claims WHERE job_id=?').all(rest[0]),verificationCheckpoints:db.prepare('SELECT job_revision,producer_run_id,artifact_hash,manifest_hash,run_count,config_hash,recorded_at FROM live_verification_checkpoints WHERE job_id=? ORDER BY job_revision').all(rest[0]),verificationResumeClaims:db.prepare('SELECT job_revision,claimed_at FROM live_verification_resume_claims WHERE job_id=?').all(rest[0]),runs:db.prepare('SELECT id,job_revision,stage,runtime,state,artifact_before,artifact_after,created_at,finished_at,failure_code FROM live_codex_runs WHERE job_id=? ORDER BY rowid').all(rest[0])};break;
   case 'learning-record': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.json.required'));result=recordLearningCandidate(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'experiment-record': if(!rest[0])throw new Error(t('cli.experiment.json.required'));result=recordEngineeringExperiment(db,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'experiment-report': result=db.prepare('SELECT * FROM engineering_experiments ORDER BY recorded_at DESC,id LIMIT 1000').all().map(({report_json,...row})=>({...row,report:JSON.parse(String(report_json))}));break;
   case 'mcp-preview': case 'mcp-call': {if(!rest[0])throw new Error(t('cli.mcp.policy.and.request.json.required'));const input=JSON.parse(readFileSync(rest[0],'utf8'));result=cmd==='mcp-preview'?{...authorizeMcpInvocation(input.policy,input.request),executionStarted:false}:await invokeMcpTool(input.policy,input.request);break;}
   case 'mcp-reference-fetch': {if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.mcp.json.required'));const input=JSON.parse(readFileSync(rest[2],'utf8'));result=await fetchMcpReference(db,rest[0],Number(rest[1]),input.policy,input.request);break;}
   case 'mcp-reference-report': {if(!rest[0]||!getJob(db,rest[0]))throw new Error(t('cli.registered.job.required'));result=db.prepare('SELECT id,job_id,job_revision,spec_hash,stage,server_id,tool,policy_hash,result_hash,recorded_at FROM job_mcp_references WHERE job_id=? ORDER BY recorded_at,id').all(rest[0]);break;}
   case 'review-attestation-enroll': case 'review-attestation-packet': case 'review-attestation-record': {if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.job.and.revision.required'));const revision=Number(rest[1]);if(cmd==='review-attestation-packet')result=reviewAttestationPacket(db,rest[0],revision);else {if(!rest[2])throw new Error(t('cli.attestation.json.required'));const value=JSON.parse(readFileSync(rest[2],'utf8'));result=cmd==='review-attestation-enroll'?enrollReviewPolicy(db,rest[0],revision,value):recordReviewAttestation(db,rest[0],revision,value);}break;}
   case 'story-wave-run': if(!rest[0])throw new Error(t('cli.wave.json.required'));result=await executeStoryWave(db,home,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'story-wave-report': {if(!rest[0])throw new Error(t('cli.wave.id.required'));const wave=db.prepare('SELECT * FROM live_wave_runs WHERE id=?').get(rest[0]);if(!wave)throw new Error(t('cli.wave.not.found'));result={wave,members:db.prepare('SELECT m.*,j.state AS current_job_state,j.revision AS current_job_revision FROM live_wave_members m JOIN jobs j ON j.id=m.job_id WHERE wave_id=?').all(rest[0]).map(({result_json,...row})=>({...row,result:typeof result_json==='string'?JSON.parse(result_json):null}))};break;}
   case 'story-wave-plan': if(!rest[0])throw new Error(t('cli.wave.json.required'));result=planStoryWaves(db,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'install-host-skill': result=installHostSkill();break;
   case 'install-host-skills': result=installHostSkills();break;
   case 'manual-complete': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.test.json.required'));result=completeManualJob(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'set-route': if(!rest[0] || !rest[1]) throw new Error(t('cli.stage.and.runtime.required')); result=setRoute(home,rest[0],rest[1]);break;
   case 'adapter-preview': if(!rest[0]) throw new Error(t('cli.runtime.required')); result=previewCliAdapter(rest[0] as Runtime);break;
   case 'adapter-inspect-output': if(!rest[0]||!rest[1])throw new Error(t('cli.runtime.and.jsonl.file.required'));result=inspectRuntimeOutput(rest[0],readFileSync(rest[1],'utf8'));break;
   case 'adapter-import-usage': if(!rest[0]||!rest[1]||!rest[2]||!rest[3])throw new Error(t('cli.job.stage.runtime.and.jsonl.required'));result=await importRuntimeUsage(db,rest[0],rest[1],rest[2],readFileSync(rest[3],'utf8'));break;
   case 'codex-live-run': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.json.required'));result=await runLiveCodex(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'codex-live-compare': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.job.and.revision.required'));result=compareLiveCodex(db,rest[0],Number(rest[1]));break;
   case 'isolated-runtime-report': if(!rest[0]||!getJob(db,rest[0]))throw new Error(t('cli.registered.job.required'));result=db.prepare('SELECT e.*,r.stage,r.runtime,r.state AS run_state FROM live_isolation_evidence e JOIN live_codex_runs r ON r.id=e.run_id WHERE r.job_id=? ORDER BY r.rowid').all(rest[0]).map(({profile_json,...row})=>({...row,profile:JSON.parse(String(profile_json))}));break;
   case 'cancel-isolated-run': if(!rest[0]||!db.prepare('SELECT 1 FROM live_isolation_evidence WHERE run_id=?').get(rest[0]))throw new Error(t('cli.registered.isolated.run.required'));result=await reconcileLiveCodex(db,home,rest[0],true);break;
   case 'codex-live-reconcile': if(!rest[0])throw new Error(t('cli.run.id.required'));result=await reconcileLiveCodex(db,home,rest[0]);break;
   case 'codex-live-review': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.review.jsonl.required'));result=await recordLiveCodexReview(db,rest[0],Number(rest[1]),readFileSync(rest[2],'utf8'));break;
   case 'codex-live-executable-audit': if(!rest[0])throw new Error(t('cli.executable.path.required'));result=auditWindowsExecutable(rest[0]);break;
   case 'job-reject': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.job.and.revision.required'));result=rejectLocalJob(db,rest[0],Number(rest[1]));break;
   case 'job-accept': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.job.and.revision.required'));result=acceptLocalCodexJob(db,rest[0],Number(rest[1]));break;
   case 'codex-live-pipeline': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.json.required'));result=await runLiveCodexPipeline(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-pipeline': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.json.file.required'));result=await runOfflinePipeline(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-authorize-write': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.json.file.required'));result=authorizeOfflineWrite(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-run': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2]||!rest[3]||!rest[4]||!rest[5])throw new Error(t('cli.job.revision.stage.image.context.and.prompt.required'));result=await runOfflineAdapter(db,home,rest[0],Number(rest[1]),rest[2],rest[3],rest[4],readFileSync(rest[5],'utf8'));break;
   case 'adapter-offline-reconcile': if(!rest[0])throw new Error(t('cli.run.id.required'));result=await reconcileOfflineAdapter(db,rest[0]);break;
   case 'adapter-offline-cancel': if(!rest[0])throw new Error(t('cli.run.id.required'));result=await cancelOfflineAdapter(db,rest[0]);break;
   case 'adapter-offline-status': if(!rest[0])throw new Error(t('cli.run.id.required'));result=offlineRunStatus(db,rest[0]);break;
   case 'adapter-offline-usage': if(!rest[0])throw new Error(t('cli.run.id.required'));result=await importOfflineUsage(db,rest[0]);break;
   case 'adapter-offline-review': if(!rest[0]||!rest[1]||!rest[2])throw new Error(t('cli.two.run.ids.and.jsonl.output.required'));result=recordOfflineReview(db,home,rest[0],rest[1],readFileSync(rest[2],'utf8'));break;
   case 'adapter-offline-compare': if(!rest[0]||!rest[1])throw new Error(t('cli.two.run.ids.required'));result=compareOfflineSessions(db,rest[0],rest[1]);break;
   case 'adapter-probe': if(!rest[0]||!rest[1]) throw new Error(t('cli.runtime.and.image.id.required')); result=probePlatform(rest[0],rest[1]);break;
   case 'projects': result=getProjects(db);break;
   case 'add-project': if(!rest[0]) throw new Error(t('cli.git.root.required')); result=registerProject(db,rest[0],rest[1]);break;
   case 'map-project': if(!rest[0]) throw new Error(t('cli.project.id.required')); result=inspectProject(db,rest[0]);break;
   case 'new-job': if(!rest[0]||!rest[1]) throw new Error(t('cli.project.id.and.title.required')); result=createJob(db,rest[0],rest.slice(1).join(' '));break;
   case 'jobs': result=getJobs(db,rest[0]);break;
   case 'features': if(!rest[0])throw new Error(t('cli.project.id.required'));result=listFeatures(db,rest[0]);break;
   case 'feature-packet': if(!rest[0]||!rest[1]||!rest[2])throw new Error(t('cli.project.feature.and.stage.required'));result=featurePacket(db,rest[0],rest[1],rest[2],rest.slice(3).join(' '));break;
   case 'feature-show': if(!rest[0]||!rest[1]||(rest[2]!==undefined&&!/^\d+$/.test(rest[2])))throw new Error(t('cli.project.feature.and.optional.revision.required'));result=getFeaturePlan(db,rest[0],rest[1],rest[2]===undefined?undefined:Number(rest[2]));if(!result)throw new Error(t('cli.feature.not.found'));break;
   case 'prd-save': case 'design-save': case 'stories-create': {if(!rest[0]||!rest[1]||!/^\d+$/.test(rest[2]??'')||!rest[3])throw new Error(t('cli.project.feature.revision.and.json.required'));const data=JSON.parse(readFileSync(rest[3],'utf8'));const save=cmd==='prd-save'?saveFeaturePrd:cmd==='design-save'?saveFeatureDesign:createFeatureStories;result=save(db,rest[0],rest[1],Number(rest[2]),data);break;}
   case 'story': if(!rest[0])throw new Error(t('cli.job.id.required'));result=getStoryContext(db,rest[0]);if(!result)throw new Error(t('cli.story.not.found'));break;
   case 'checkout-local': if(!rest[0])throw new Error(t('cli.job.id.required'));result=checkoutLocalWorktree(db,home,rest[0]);break;
   case 'run-job': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.revision.and.json.required'));result=await runRoutedJob(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'job': result=getJob(db,rest[0]); if(!result) throw new Error(t('cli.job.not.found')); break;
   case 'job-history': if(!rest[0])throw new Error(t('cli.job.id.required'));result=getJobHistory(db,rest[0]);break;
   case 'set-spec': if(!rest[0] || !/^\d+$/.test(rest[1]??'') || !rest[2]) throw new Error(t('cli.job.id.revision.and.json.file.required')); result=setDraftSpec(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'spec': if(!rest[0]) throw new Error(t('cli.job.id.required')); result=getDraftSpec(db,rest[0]); if(!result) throw new Error(t('cli.spec.not.found'));break;
   case 'set-plan': if(!rest[0] || !/^\d+$/.test(rest[1]??'') || !rest[2]) throw new Error(t('cli.job.id.revision.and.plan.json.required'));result=setDraftPlan(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'plan': if(!rest[0])throw new Error(t('cli.job.id.required'));result=getDraftPlan(db,rest[0]);if(!result)throw new Error(t('cli.plan.not.found'));break;
   case 'handoff': if(!rest[0]) throw new Error(t('cli.job.id.required')); result=draftHandoff(db,rest[0],readConfig(home));break;
   case 'manual-review-record': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.json.file.required'));result=recordManualReview(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')),readConfig(home).findingWarningThreshold);break;
   case 'manual-review-report': if(!rest[0])throw new Error(t('cli.job.id.required'));result=manualReviewReport(db,rest[0],readConfig(home).findingWarningThreshold);break;
   case 'manual-packet': if(!rest[0]||!rest[1]) throw new Error(t('cli.job.id.and.stage.required'));result=manualPacket(db,rest[0],rest[1],readConfig(home));break;
   case 'manual-record': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2]||!rest[3]||!rest[4]) throw new Error(t('cli.job.id.revision.stage.platform.and.summary.file.required'));result=recordManualStage(db,rest[0],Number(rest[1]),rest[2],rest[3],readFileSync(rest[4],'utf8'));break;
   case 'vault-add': if(!rest[0]||!rest[1]) throw new Error(t('cli.project.id.and.lesson.json.required'));result=addLesson(db,rest[0],JSON.parse(readFileSync(rest[1],'utf8')));break;
   case 'vault-search': if(!rest[0]||!rest[1]) throw new Error(t('cli.project.id.and.search.query.required'));result=searchLessons(db,rest[0],rest.slice(1).join(' '));break;
   case 'vault-show': if(!rest[0]||!rest[1])throw new Error(t('cli.project.id.and.lesson.id.required'));result=getLesson(db,rest[0],rest[1]);break;
   case 'vault-review': if(!rest[0]||!rest[1]||!rest[2])throw new Error(t('cli.project.id.lesson.id.and.review.json.required'));result=recordLessonReview(db,rest[0],rest[1],JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'vault-suggest': if(!rest[0])throw new Error(t('cli.job.id.required'));result=suggestLessons(db,rest[0]);break;
   case 'vault-export': if(!rest[0]||!rest[1])throw new Error(t('cli.project.id.and.lesson.id.required'));result=exportLessonMarkdown(db,home,rest[0],rest[1]);break;
   case 'vault-reindex': result=reindexLessons(db);break;
   case 'vault-from-fixture': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.fixture.evaluation.id.round.and.fingerprint.required'));result=candidateFromFixtureFinding(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'usage-record': {
    if(!rest[0])throw new Error(t('cli.usage.json.required'));
    const saved=saveUsageObservation(db,JSON.parse(readFileSync(rest[0],'utf8')));
    // A diagnostic failure must not disguise a successfully committed usage row.
    try {result={...saved,telemetry:await captureUsageTelemetry(db,saved.id)};}
    catch {result={...saved,telemetry:{status:'UNAVAILABLE',exportMode:'LOCAL_SQLITE',modelCallVerified:false}};}
    break;
   }
   case 'token-route-recommend': result=recommendTokenRoute(db,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'token-efficiency-report': result=tokenEfficiencyReport(db,rest[0],rest[1]?JSON.parse(readFileSync(rest[1],'utf8')):[]);break;
   case 'usage-report': result=summarizeUsageObservations(db,rest[0]);break;
   case 'otel-sample': if(!rest[0])throw new Error(t('cli.usage.id.required'));result=await sampleUsageTelemetry(db,rest[0]);break;
   case 'otel-capture': if(!rest[0])throw new Error(t('cli.usage.id.required'));result=await captureUsageTelemetry(db,rest[0]);break;
   case 'otel-history': if(!rest[0])throw new Error(t('cli.usage.id.required'));result=usageTelemetryHistory(db,rest[0]);break;
   case 'usage-price': if(!rest[0]||!rest[1])throw new Error(t('cli.usage.id.and.pricing.json.required'));result=estimateUsageCost(db,rest[0],JSON.parse(readFileSync(rest[1],'utf8')));break;
   case 'prepare-worktree': if(!rest[0]) throw new Error(t('cli.job.id.required')); result=createEmptyWorktree(db,home,rest[0]);break;
   case 'worktree-reconcile': if(!rest[0])throw new Error(t('cli.job.id.required'));result=reconcileWorktree(db,home,rest[0]);break;
   case 'job-plan-ready': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.json.file.required'));result=setPlanningReadiness(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'job-transition': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.target.state.required'));result=advanceJobTransition(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'worktree-status': if(!rest[0])throw new Error(t('cli.job.id.required'));result=inspectWorktree(db,home,rest[0]);break;
   case 'transition-check': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error(t('cli.job.id.revision.and.target.state.required'));result=inspectTransition(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'fixture-workflow-start': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.job.id.and.job.revision.required'));result=startFixtureWorkflow(db,rest[0],Number(rest[1]));break;
   case 'fixture-workflow-step': {if(!rest[0])throw new Error(t('cli.fixture.json.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=advanceFixtureWorkflow(db,x.id,x.revision,x.to,x.guards);break;}
   case 'fixture-workflow-observe': {if(!rest[0])throw new Error(t('cli.fixture.json.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=observeFixtureEffect(db,x.id,x.revision,x.observation);break;}
   case 'fixture-workflow-cancel': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error(t('cli.fixture.id.and.revision.required'));result=cancelFixtureWorkflow(db,rest[0],Number(rest[1]));break;
   case 'fixture-workflow': if(!rest[0])throw new Error(t('cli.fixture.id.required'));result=getFixtureWorkflow(db,rest[0]);break;
   case 'fixture-eval-start': if(!rest[0])throw new Error(t('cli.fixture.json.required'));result=startFixtureEvaluation(db,JSON.parse(readFileSync(rest[0],'utf8')),readConfig(home).findingWarningThreshold);break;
   case 'fixture-eval-round': {if(!rest[0])throw new Error(t('cli.fixture.json.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=recordFixtureEvaluationRound(db,x.id,x.artifactHash,x.policyHash,x.result,x.findings);break;}
   case 'fixture-eval-finish': {if(!rest[0])throw new Error(t('cli.fixture.json.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=finishFixtureEvaluation(db,x.id,x);break;}
   case 'fixture-eval-report': result=fixtureEvaluationReport(db);break;
   case 'checkout-snapshot': if(!rest[0] || !rest[1]) throw new Error(t('cli.job.id.and.image.id.required')); result=isolatedCheckout(db,home,rest[0],rest[1]);break;
   case 'checkout-linked': if(!rest[0] || !rest[1]) throw new Error(t('cli.job.id.and.image.id.required')); result=checkoutLinkedWorktree(db,home,rest[0],rest[1]);break;
   case 'adapter-fixture': if(!rest[0] || !rest[1] || !rest[2]) throw new Error(t('cli.job.id.runtime.and.image.id.required')); result=runFixtureAdapter(db,home,rest[0],rest[1],rest[2]);break;
   case 'github-review-evidence': {if(!rest[0])throw new Error(t('cli.policy.json.file.required'));const policy=JSON.parse(readFileSync(rest[0],'utf8'));const r=await verifyGitHubPullRequestEvidence(policy,new GitHubApiReader(process.env.CODEBEARS_GITHUB_TOKEN??''));result=r;if(r.status==='BLOCKED')process.exitCode=1;break;}
   case 'fixture-review': if(!rest[0] || !rest[1] || !rest[2]) throw new Error(t('cli.job.id.artifact.hash.and.json.file.required')); result=recordFixtureReview(db,rest[0],rest[1],JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'fixture-flow-start': {if(!rest[0])throw new Error(t('cli.json.file.required'));result=startFixtureReviewFlow(db,JSON.parse(readFileSync(rest[0],'utf8')));break;}
   case 'fixture-flow-finish': {if(!rest[0])throw new Error(t('cli.json.file.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=finishFixtureReviewFlow(db,x.jobId,x.round,x.reviewer,x.artifactHash,x.policyHash,x.result,x.evidence);break;}
   case 'fixture-flow-decision': {if(!rest[0])throw new Error(t('cli.json.file.required'));const x=JSON.parse(readFileSync(rest[0],'utf8'));result=decideFixtureReviewFlow(db,x.jobId,x.round,x.humanRef,x.artifactHash,x.policyHash,x.decision);break;}
   case 'cancel-job':
   case 'cancel-draft': if(!/^\d+$/.test(rest[1]??'')) throw new Error(t('cli.numeric.revision.required')); result=cancelDraft(db,rest[0],Number(rest[1]));break;
   case 'import-usage': if(!rest[0]) throw new Error(t('cli.json.file.required')); result=recordImportedUsage(db,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'dashboard': { const server=startDashboard(db,0,language); server.on('listening',()=>{const a=server.address(); if(a && typeof a!=='string') console.log(t('cli.dashboard',{url:`http://127.0.0.1:${a.port}/`}));}); server.on('close',()=>db.close()); break; }
 }
 if(cmd!=='dashboard') { console.log(JSON.stringify(result,null,2));db.close(); }
} catch(e) { console.error(t('cli.error.prefix',{message:e instanceof Error ? e.message : String(e)}));process.exitCode=1; }
