#!/usr/bin/env node
import { openStore, registerProject, createJob, getProjects, getJobs, getJob, getJobHistory, cancelDraft, setDraftSpec, getDraftSpec, setDraftPlan, getDraftPlan } from './store.mjs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { readFileSync } from 'node:fs';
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
import {runOfflineAdapter,offlineRunStatus,importOfflineUsage,compareOfflineSessions,recordOfflineReview,reconcileOfflineAdapter,authorizeOfflineWrite} from './offline-adapter.mjs';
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
import {estimateUsageCost} from './usage-pricing.mjs';
import {featurePacket,saveFeaturePrd,saveFeatureDesign,createFeatureStories,getFeaturePlan,listFeatures,getStoryContext} from './feature-plan.mjs';
import {runRoutedJob} from './routed-job.mjs';

const args=process.argv.slice(2);
const help=`CodeBears 0.2.0-private — yerel AI geliştirme çalışma alanı
Kullanım: codebears [--home DIZIN] init|config|set-route <aşama> <runtime>|adapter-preview <runtime>|adapter-probe <runtime> <image-id>|projects|add-project <git-kökü> [ad]|map-project <id>|new-job <proje-id> <başlık>|job <id>|set-spec <id> <revision> <json>|spec <id>|handoff <id>|prepare-worktree <id>|checkout-linked <id> <image-id>|checkout-snapshot <id> <image-id>|adapter-fixture <id> <runtime> <image-id>|github-review-evidence <policy.json>|fixture-review <id> <artifact-sha256> <json>|fixture-flow-start <json>|fixture-flow-finish <json>|fixture-flow-decision <json>|cancel-draft <id> <revision>|import-usage <json-dosya>|dashboard
Kurulum: init --scope user | init --scope workspace --path DIZIN
Seçim: codebears --scope user <komut> | codebears --scope workspace --path DIZIN <komut>
İşleri listele: jobs [proje-id]
SDD: features <proje-id> | feature-packet <proje-id> <özellik-id> <prd|design|stories> [istek] | feature-show <proje-id> <özellik-id> [revision]
SDD kayıt: prd-save <proje-id> <özellik-id> <revision> <json> | design-save <proje-id> <özellik-id> <revision> <json> | stories-create <proje-id> <özellik-id> <revision> <json> | story <iş-id>
Yerel checkout: checkout-local <iş-id> (güvenilir repo için açık yerel işlem)
Normal canlı akış: run-job <iş-id> <revision> <json>
Manuel tamamlama: manual-complete <iş-id> <revision> <test.json>
Skill paketi: install-host-skills
Plan: set-plan <iş-id> <revision> <plan.json> | plan <iş-id>
İş geçmişi: job-history <iş-id>
Worktree gözlemi: worktree-status <iş-id> | worktree-reconcile <iş-id>
Planlama sınırları: job-plan-ready <iş-id> <revision> <json>
Durum geçişi: transition-check <iş-id> <revision> <hedef-durum> | job-transition <iş-id> <revision> <hedef-durum> | cancel-job <iş-id> <revision>
Test akışı: fixture-workflow-start <iş-id> <iş-revision> | fixture-workflow-step <json> | fixture-workflow-observe <json> | fixture-workflow-cancel <id> <revision> | fixture-workflow <id>
Test değerlendirmesi: fixture-eval-start <json> | fixture-eval-round <json> | fixture-eval-finish <json> | fixture-eval-report
Manuel review: manual-review-record <iş-id> <revision> <json> | manual-review-report <iş-id>
Manuel devir: manual-packet <iş-id> <planning|implementation|review> | manual-record <iş-id> <revision> <aşama> <platform> <özet-dosyası>
Vault: vault-add <proje-id> <ders.json> | vault-search <proje-id> <arama>
Vault işlemleri: vault-show <proje-id> <ders-id> | vault-review <proje-id> <ders-id> <json> | vault-suggest <iş-id> | vault-export <proje-id> <ders-id> | vault-reindex
Fixture bulgusu: vault-from-fixture <evaluation-id> <round> <fingerprint>
Token: usage-record <json> | usage-report [iş-id] | otel-sample <id> | otel-capture <id> | otel-history <id> | usage-price <id> <fiyat.json>
Süreç çıktısı: adapter-inspect-output <codex|opencode> <jsonl>
Kullanım içe aktarımı: adapter-import-usage <iş-id> <aşama> <codex|opencode> <jsonl>
Canlı Codex: codex-live-run <iş-id> <revision> <json> | codex-live-compare <iş-id> <revision> | codex-live-reconcile <işlem-id>
Canlı sıralı pilot: codex-live-pipeline <iş-id> <revision> <json>
Yerel insan kararı: job-accept <iş-id> <revision> | job-reject <iş-id> <revision>
Canlı review: codex-live-review <iş-id> <revision> <review-çıktısı.jsonl>
Executable gözlemi: codex-live-executable-audit <mutlak-exe-yolu>
Ağsız pipeline: adapter-offline-pipeline <iş-id> <revision> <json>
Ağsız yazma: adapter-offline-authorize-write <iş-id> <revision> <json>
Ağsız adaptör: adapter-offline-run <iş-id> <revision> <planning|implementation|review> <image-id> <context-yolu> <prompt-dosyası> | adapter-offline-status <işlem-id> | adapter-offline-reconcile <işlem-id> | adapter-offline-usage <işlem-id> | adapter-offline-compare <üretici-id> <review-id> | adapter-offline-review <üretici-id> <review-id> <çıktı.jsonl>
Yetenekler: capabilities
Sohbet skill kurulumu: install-host-skill
Yapılandırma geçişi: migrate-config
Varsayılan veri dizini: kullanıcı dizinindeki .codebears. Ayrı çalışma alanı için --home kullanın.`;
try {
 let customHome:string|undefined, scope:string|undefined, selectedPath:string|undefined;
 for(let i=0;i<args.length;) {
   const flag=args[i];
   if(flag==='--home'||flag==='--scope'||flag==='--path') {
     const value=args[i+1];if(!value||value.startsWith('--')) throw new Error(`${flag} için değer gerekli`);
     if(flag==='--home') {if(customHome!==undefined)throw new Error('--home yalnız bir kez kullanılabilir');customHome=value;}
     else if(flag==='--scope') {if(scope!==undefined)throw new Error('--scope yalnız bir kez kullanılabilir');scope=value;}
     else {if(selectedPath!==undefined)throw new Error('--path yalnız bir kez kullanılabilir');selectedPath=value;}
     args.splice(i,2);
   } else i++;
 }
 if(scope!==undefined && scope!=='user' && scope!=='workspace') throw new Error('Kapsam user veya workspace olmalı');
 if(customHome && (scope || selectedPath)) throw new Error('--home ile --scope veya --path birlikte kullanılamaz');
 if(selectedPath && !scope) throw new Error('--path için --scope workspace gerekli');
 const home=scope?profileRoot(scope as ProfileScope,selectedPath):customHome?resolve(customHome):join(homedir(),'.codebears');
 const [cmd,...rest]=args;
 if (!cmd || cmd==='help' || cmd==='--help') { console.log(help); process.exit(0); }
 if (!['init','config','migrate-config','set-route','capabilities','install-host-skill','install-host-skills','manual-complete','adapter-preview','adapter-probe','adapter-inspect-output','adapter-import-usage','codex-live-run','codex-live-compare','codex-live-pipeline','job-accept','job-reject','codex-live-reconcile','codex-live-review','codex-live-executable-audit','adapter-offline-run','adapter-offline-pipeline','adapter-offline-authorize-write','adapter-offline-status','adapter-offline-reconcile','adapter-offline-usage','adapter-offline-compare','adapter-offline-review','projects','add-project','map-project','new-job','jobs','job','features','feature-packet','feature-show','prd-save','design-save','stories-create','story','checkout-local','run-job','job-history','set-spec','spec','set-plan','plan','handoff','manual-packet','manual-record','manual-review-record','manual-review-report','vault-add','vault-search','vault-show','vault-review','vault-suggest','vault-export','vault-reindex','vault-from-fixture','usage-record','usage-report','otel-sample','otel-capture','otel-history','usage-price','prepare-worktree','worktree-status','worktree-reconcile','transition-check','job-plan-ready','job-transition','cancel-job','fixture-workflow-start','fixture-workflow-step','fixture-workflow-observe','fixture-workflow-cancel','fixture-workflow','fixture-eval-start','fixture-eval-round','fixture-eval-finish','fixture-eval-report','checkout-linked','checkout-snapshot','adapter-fixture','github-review-evidence','fixture-review','fixture-flow-start','fixture-flow-finish','fixture-flow-decision','cancel-draft','import-usage','dashboard'].includes(cmd)) throw new Error('Bilinmeyen komut');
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
   case 'install-host-skill': result=installHostSkill();break;
   case 'install-host-skills': result=installHostSkills();break;
   case 'manual-complete': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş, revision ve test JSON gerekli');result=completeManualJob(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'set-route': if(!rest[0] || !rest[1]) throw new Error('Aşama ve runtime gerekli'); result=setRoute(home,rest[0],rest[1]);break;
   case 'adapter-preview': if(!rest[0]) throw new Error('Runtime gerekli'); result=previewCliAdapter(rest[0] as Runtime);break;
   case 'adapter-inspect-output': if(!rest[0]||!rest[1])throw new Error('Runtime ve JSONL dosyası gerekli');result=inspectRuntimeOutput(rest[0],readFileSync(rest[1],'utf8'));break;
   case 'adapter-import-usage': if(!rest[0]||!rest[1]||!rest[2]||!rest[3])throw new Error('İş, aşama, runtime ve JSONL gerekli');result=await importRuntimeUsage(db,rest[0],rest[1],rest[2],readFileSync(rest[3],'utf8'));break;
   case 'codex-live-run': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş, revision ve JSON gerekli');result=await runLiveCodex(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'codex-live-compare': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error('İş ve revision gerekli');result=compareLiveCodex(db,rest[0],Number(rest[1]));break;
   case 'codex-live-reconcile': if(!rest[0])throw new Error('İşlem ID gerekli');result=await reconcileLiveCodex(db,home,rest[0]);break;
   case 'codex-live-review': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş, revision ve review JSONL gerekli');result=await recordLiveCodexReview(db,rest[0],Number(rest[1]),readFileSync(rest[2],'utf8'));break;
   case 'codex-live-executable-audit': if(!rest[0])throw new Error('Executable yolu gerekli');result=auditWindowsExecutable(rest[0]);break;
   case 'job-reject': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error('İş ve revision gerekli');result=rejectLocalJob(db,rest[0],Number(rest[1]));break;
   case 'job-accept': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error('İş ve revision gerekli');result=acceptLocalCodexJob(db,rest[0],Number(rest[1]));break;
   case 'codex-live-pipeline': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş, revision ve JSON gerekli');result=await runLiveCodexPipeline(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-pipeline': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve JSON dosyası gerekli');result=await runOfflinePipeline(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-authorize-write': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve JSON dosyası gerekli');result=authorizeOfflineWrite(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'adapter-offline-run': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2]||!rest[3]||!rest[4]||!rest[5])throw new Error('İş, revision, aşama, image, context ve prompt gerekli');result=await runOfflineAdapter(db,home,rest[0],Number(rest[1]),rest[2],rest[3],rest[4],readFileSync(rest[5],'utf8'));break;
   case 'adapter-offline-reconcile': if(!rest[0])throw new Error('İşlem ID gerekli');result=await reconcileOfflineAdapter(db,rest[0]);break;
   case 'adapter-offline-status': if(!rest[0])throw new Error('İşlem ID gerekli');result=offlineRunStatus(db,rest[0]);break;
   case 'adapter-offline-usage': if(!rest[0])throw new Error('İşlem ID gerekli');result=await importOfflineUsage(db,rest[0]);break;
   case 'adapter-offline-review': if(!rest[0]||!rest[1]||!rest[2])throw new Error('İki işlem ID ve JSONL çıktısı gerekli');result=recordOfflineReview(db,home,rest[0],rest[1],readFileSync(rest[2],'utf8'));break;
   case 'adapter-offline-compare': if(!rest[0]||!rest[1])throw new Error('İki işlem ID gerekli');result=compareOfflineSessions(db,rest[0],rest[1]);break;
   case 'adapter-probe': if(!rest[0]||!rest[1]) throw new Error('Runtime ve image ID gerekli'); result=probePlatform(rest[0],rest[1]);break;
   case 'projects': result=getProjects(db);break;
   case 'add-project': if(!rest[0]) throw new Error('Git kökü gerekli'); result=registerProject(db,rest[0],rest[1]);break;
   case 'map-project': if(!rest[0]) throw new Error('Proje ID gerekli'); result=inspectProject(db,rest[0]);break;
   case 'new-job': if(!rest[0]||!rest[1]) throw new Error('Proje ID ve başlık gerekli'); result=createJob(db,rest[0],rest.slice(1).join(' '));break;
   case 'jobs': result=getJobs(db,rest[0]);break;
   case 'features': if(!rest[0])throw new Error('Proje ID gerekli');result=listFeatures(db,rest[0]);break;
   case 'feature-packet': if(!rest[0]||!rest[1]||!rest[2])throw new Error('Proje, özellik ve aşama gerekli');result=featurePacket(db,rest[0],rest[1],rest[2],rest.slice(3).join(' '));break;
   case 'feature-show': if(!rest[0]||!rest[1]||(rest[2]!==undefined&&!/^\d+$/.test(rest[2])))throw new Error('Proje, özellik ve isteğe bağlı revision gerekli');result=getFeaturePlan(db,rest[0],rest[1],rest[2]===undefined?undefined:Number(rest[2]));if(!result)throw new Error('Özellik bulunamadı');break;
   case 'prd-save': case 'design-save': case 'stories-create': {if(!rest[0]||!rest[1]||!/^\d+$/.test(rest[2]??'')||!rest[3])throw new Error('Proje, özellik, revision ve JSON gerekli');const data=JSON.parse(readFileSync(rest[3],'utf8'));const save=cmd==='prd-save'?saveFeaturePrd:cmd==='design-save'?saveFeatureDesign:createFeatureStories;result=save(db,rest[0],rest[1],Number(rest[2]),data);break;}
   case 'story': if(!rest[0])throw new Error('İş ID gerekli');result=getStoryContext(db,rest[0]);if(!result)throw new Error('Story bulunamadı');break;
   case 'checkout-local': if(!rest[0])throw new Error('İş ID gerekli');result=checkoutLocalWorktree(db,home,rest[0]);break;
   case 'run-job': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş, revision ve JSON gerekli');result=await runRoutedJob(db,home,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'job': result=getJob(db,rest[0]); if(!result) throw new Error('İş bulunamadı'); break;
   case 'job-history': if(!rest[0])throw new Error('İş ID gerekli');result=getJobHistory(db,rest[0]);break;
   case 'set-spec': if(!rest[0] || !/^\d+$/.test(rest[1]??'') || !rest[2]) throw new Error('İş ID, revision ve JSON dosyası gerekli'); result=setDraftSpec(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'spec': if(!rest[0]) throw new Error('İş ID gerekli'); result=getDraftSpec(db,rest[0]); if(!result) throw new Error('Spec bulunamadı');break;
   case 'set-plan': if(!rest[0] || !/^\d+$/.test(rest[1]??'') || !rest[2]) throw new Error('İş ID, revision ve plan JSON gerekli');result=setDraftPlan(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'plan': if(!rest[0])throw new Error('İş ID gerekli');result=getDraftPlan(db,rest[0]);if(!result)throw new Error('Plan bulunamadı');break;
   case 'handoff': if(!rest[0]) throw new Error('İş ID gerekli'); result=draftHandoff(db,rest[0],readConfig(home));break;
   case 'manual-review-record': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve JSON dosyası gerekli');result=recordManualReview(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')),readConfig(home).findingWarningThreshold);break;
   case 'manual-review-report': if(!rest[0])throw new Error('İş ID gerekli');result=manualReviewReport(db,rest[0],readConfig(home).findingWarningThreshold);break;
   case 'manual-packet': if(!rest[0]||!rest[1]) throw new Error('İş ID ve aşama gerekli');result=manualPacket(db,rest[0],rest[1],readConfig(home));break;
   case 'manual-record': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2]||!rest[3]||!rest[4]) throw new Error('İş ID, revision, aşama, platform ve özet dosyası gerekli');result=recordManualStage(db,rest[0],Number(rest[1]),rest[2],rest[3],readFileSync(rest[4],'utf8'));break;
   case 'vault-add': if(!rest[0]||!rest[1]) throw new Error('Proje ID ve ders JSON dosyası gerekli');result=addLesson(db,rest[0],JSON.parse(readFileSync(rest[1],'utf8')));break;
   case 'vault-search': if(!rest[0]||!rest[1]) throw new Error('Proje ID ve arama gerekli');result=searchLessons(db,rest[0],rest.slice(1).join(' '));break;
   case 'vault-show': if(!rest[0]||!rest[1])throw new Error('Proje ID ve ders ID gerekli');result=getLesson(db,rest[0],rest[1]);break;
   case 'vault-review': if(!rest[0]||!rest[1]||!rest[2])throw new Error('Proje ID, ders ID ve review JSON gerekli');result=recordLessonReview(db,rest[0],rest[1],JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'vault-suggest': if(!rest[0])throw new Error('İş ID gerekli');result=suggestLessons(db,rest[0]);break;
   case 'vault-export': if(!rest[0]||!rest[1])throw new Error('Proje ID ve ders ID gerekli');result=exportLessonMarkdown(db,home,rest[0],rest[1]);break;
   case 'vault-reindex': result=reindexLessons(db);break;
   case 'vault-from-fixture': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('Fixture evaluation ID, tur ve fingerprint gerekli');result=candidateFromFixtureFinding(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'usage-record': {
    if(!rest[0])throw new Error('Kullanım JSON gerekli');
    const saved=saveUsageObservation(db,JSON.parse(readFileSync(rest[0],'utf8')));
    // A diagnostic failure must not disguise a successfully committed usage row.
    try {result={...saved,telemetry:await captureUsageTelemetry(db,saved.id)};}
    catch {result={...saved,telemetry:{status:'UNAVAILABLE',exportMode:'LOCAL_SQLITE',modelCallVerified:false}};}
    break;
   }
   case 'usage-report': result=summarizeUsageObservations(db,rest[0]);break;
   case 'otel-sample': if(!rest[0])throw new Error('Kullanım ID gerekli');result=await sampleUsageTelemetry(db,rest[0]);break;
   case 'otel-capture': if(!rest[0])throw new Error('Kullanım ID gerekli');result=await captureUsageTelemetry(db,rest[0]);break;
   case 'otel-history': if(!rest[0])throw new Error('Kullanım ID gerekli');result=usageTelemetryHistory(db,rest[0]);break;
   case 'usage-price': if(!rest[0]||!rest[1])throw new Error('Kullanım ID ve fiyat JSON gerekli');result=estimateUsageCost(db,rest[0],JSON.parse(readFileSync(rest[1],'utf8')));break;
   case 'prepare-worktree': if(!rest[0]) throw new Error('İş ID gerekli'); result=createEmptyWorktree(db,home,rest[0]);break;
   case 'worktree-reconcile': if(!rest[0])throw new Error('İş ID gerekli');result=reconcileWorktree(db,home,rest[0]);break;
   case 'job-plan-ready': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve JSON dosyası gerekli');result=setPlanningReadiness(db,rest[0],Number(rest[1]),JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'job-transition': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve hedef durum gerekli');result=advanceJobTransition(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'worktree-status': if(!rest[0])throw new Error('İş ID gerekli');result=inspectWorktree(db,home,rest[0]);break;
   case 'transition-check': if(!rest[0]||!/^\d+$/.test(rest[1]??'')||!rest[2])throw new Error('İş ID, revision ve hedef durum gerekli');result=inspectTransition(db,rest[0],Number(rest[1]),rest[2]);break;
   case 'fixture-workflow-start': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error('İş ID ve iş revision gerekli');result=startFixtureWorkflow(db,rest[0],Number(rest[1]));break;
   case 'fixture-workflow-step': {if(!rest[0])throw new Error('Fixture JSON gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=advanceFixtureWorkflow(db,x.id,x.revision,x.to,x.guards);break;}
   case 'fixture-workflow-observe': {if(!rest[0])throw new Error('Fixture JSON gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=observeFixtureEffect(db,x.id,x.revision,x.observation);break;}
   case 'fixture-workflow-cancel': if(!rest[0]||!/^\d+$/.test(rest[1]??''))throw new Error('Fixture ID ve revision gerekli');result=cancelFixtureWorkflow(db,rest[0],Number(rest[1]));break;
   case 'fixture-workflow': if(!rest[0])throw new Error('Fixture ID gerekli');result=getFixtureWorkflow(db,rest[0]);break;
   case 'fixture-eval-start': if(!rest[0])throw new Error('Fixture JSON gerekli');result=startFixtureEvaluation(db,JSON.parse(readFileSync(rest[0],'utf8')),readConfig(home).findingWarningThreshold);break;
   case 'fixture-eval-round': {if(!rest[0])throw new Error('Fixture JSON gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=recordFixtureEvaluationRound(db,x.id,x.artifactHash,x.policyHash,x.result,x.findings);break;}
   case 'fixture-eval-finish': {if(!rest[0])throw new Error('Fixture JSON gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=finishFixtureEvaluation(db,x.id,x);break;}
   case 'fixture-eval-report': result=fixtureEvaluationReport(db);break;
   case 'checkout-snapshot': if(!rest[0] || !rest[1]) throw new Error('İş ID ve image ID gerekli'); result=isolatedCheckout(db,home,rest[0],rest[1]);break;
   case 'checkout-linked': if(!rest[0] || !rest[1]) throw new Error('İş ID ve image ID gerekli'); result=checkoutLinkedWorktree(db,home,rest[0],rest[1]);break;
   case 'adapter-fixture': if(!rest[0] || !rest[1] || !rest[2]) throw new Error('İş ID, runtime ve image ID gerekli'); result=runFixtureAdapter(db,home,rest[0],rest[1],rest[2]);break;
   case 'github-review-evidence': {if(!rest[0])throw new Error('Policy JSON dosyası gerekli');const policy=JSON.parse(readFileSync(rest[0],'utf8'));const r=await verifyGitHubPullRequestEvidence(policy,new GitHubApiReader(process.env.CODEBEARS_GITHUB_TOKEN??''));result=r;if(r.status==='BLOCKED')process.exitCode=1;break;}
   case 'fixture-review': if(!rest[0] || !rest[1] || !rest[2]) throw new Error('İş ID, artifact hash ve JSON dosyası gerekli'); result=recordFixtureReview(db,rest[0],rest[1],JSON.parse(readFileSync(rest[2],'utf8')));break;
   case 'fixture-flow-start': {if(!rest[0])throw new Error('JSON dosyası gerekli');result=startFixtureReviewFlow(db,JSON.parse(readFileSync(rest[0],'utf8')));break;}
   case 'fixture-flow-finish': {if(!rest[0])throw new Error('JSON dosyası gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=finishFixtureReviewFlow(db,x.jobId,x.round,x.reviewer,x.artifactHash,x.policyHash,x.result,x.evidence);break;}
   case 'fixture-flow-decision': {if(!rest[0])throw new Error('JSON dosyası gerekli');const x=JSON.parse(readFileSync(rest[0],'utf8'));result=decideFixtureReviewFlow(db,x.jobId,x.round,x.humanRef,x.artifactHash,x.policyHash,x.decision);break;}
   case 'cancel-job':
   case 'cancel-draft': if(!/^\d+$/.test(rest[1]??'')) throw new Error('Sayısal revision gerekli'); result=cancelDraft(db,rest[0],Number(rest[1]));break;
   case 'import-usage': if(!rest[0]) throw new Error('JSON dosyası gerekli'); result=recordImportedUsage(db,JSON.parse(readFileSync(rest[0],'utf8')));break;
   case 'dashboard': { const server=startDashboard(db); server.on('listening',()=>{const a=server.address(); if(a && typeof a!=='string') console.log(`Yerel dashboard: http://127.0.0.1:${a.port}/`);}); server.on('close',()=>db.close()); break; }
 }
 if(cmd!=='dashboard') { console.log(JSON.stringify(result,null,2));db.close(); }
} catch(e) { console.error(`Hata: ${e instanceof Error ? e.message : String(e)}`);process.exitCode=1; }
