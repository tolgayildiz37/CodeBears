import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,readFileSync,mkdirSync,cpSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob,setDraftSpec,getJob} from '../dist/store.mjs';
import {startFixtureWorkflow,advanceFixtureWorkflow,observeFixtureEffect} from '../dist/fixture-workflow.mjs';
import {TRANSITIONS} from '../dist/workflow-check.mjs';
import {manualPacket,recordManualStage} from '../dist/manual-handoff.mjs';
import {defaultConfig} from '../dist/config.mjs';
import {startFixtureEvaluation,recordFixtureEvaluationRound} from '../dist/fixture-evaluation.mjs';
import {getLesson} from '../dist/vault.mjs';
import {saveUsageObservation,summarizeUsageObservations} from '../dist/usage-observations.mjs';
import {setPlanningReadiness,advanceJobTransition} from '../dist/workflow-check.mjs';
import {recordManualReview} from '../dist/manual-review.mjs';

test('offline pilot joins handoff, recovery, review, vault and usage without accepting a real job',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-pilot-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home'));try{
  const project=registerProject(db,repo),job=createJob(db,project.id,'fixture pilot');setDraftSpec(db,job.id,0,{scope:'fixture implementation',acceptanceCriteria:['fixture tests pass']});
  for(const [stage,runtime] of [['planning','codex'],['implementation','opencode'],['review','codex']]) {
   const packet=manualPacket(db,job.id,stage,defaultConfig());assert.equal(packet.runtime,runtime);assert.equal(packet.acceptanceGranted,false);
   recordManualStage(db,job.id,1,stage,runtime,'Synthetic user-reported '+stage);
  }
  const hash='a'.repeat(64),policy='b'.repeat(64);
  const evaluation=startFixtureEvaluation(db,{jobId:job.id,revision:1,initialArtifactHash:hash,policyHash:policy,category:'fixture',model:'fixture',modelVersion:'1',provider:'fixture',runtime:'codex',rubricVersion:'1',harnessVersion:'1',producer:'writer',reviewer:'reviewer'},5);
  const review=recordFixtureEvaluationRound(db,evaluation.id,hash,policy,'FAIL',[{fingerprint:'fixture-1',severity:'HIGH',adjudication:'confirmed',lifecycle:'OPEN'}]);
  assert.equal(getLesson(db,project.id,review.lessonCandidates[0].lessonId).reviewStatus,'UNREVIEWED');
  let flow=startFixtureWorkflow(db,job.id,1);
  const step=(target)=>{const edge=TRANSITIONS.find(x=>x.from===flow.state&&x.to===target);flow=advanceFixtureWorkflow(db,flow.id,flow.revision,target,Object.fromEntries(edge.guards.filter(x=>x!=='revision_current').map(x=>[x,true])));};
  step('READY');step('RUNNING');step('OUTCOME_UNKNOWN');
  assert.throws(()=>step('READY'));
  flow=observeFixtureEffect(db,flow.id,flow.revision,{result:'ABSENT',terminal:true,consistent:true,evidence:'fixture:absent'});step('READY');
  saveUsageObservation(db,{id:'pilot-usage',jobId:job.id,granularity:'per_model_call',sessionId:'fixture',turnId:'fixture',requestId:'fixture',provider:'openai',model:'fixture',stage:'implementation',source:'FIXTURE',usage:{input_tokens:100,output_tokens:10,input_tokens_details:{cached_tokens:40}}});
  assert.equal(summarizeUsageObservations(db,job.id).cacheReadRatio,.4);assert.equal(getJob(db,job.id).state,'DRAFT');assert.equal(flow.acceptanceGranted,false);
 }finally{db.close();}
});
test('READY job can be handed across configured hosts, recorded and linked to a lesson',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-manual-pilot-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home'));try{
  const project=registerProject(db,repo),job=createJob(db,project.id,'manual pilot');setDraftSpec(db,job.id,0,{scope:'user-controlled planning',acceptanceCriteria:['review report']});
  setPlanningReadiness(db,job.id,1,{risk:'R2',maxMinutes:20,maxOperations:5});advanceJobTransition(db,job.id,1,'READY');
  for(const [stage,runtime] of [['planning','codex'],['implementation','opencode'],['review','codex']]){
   assert.equal(manualPacket(db,job.id,stage,defaultConfig()).runtime,runtime);recordManualStage(db,job.id,2,stage,runtime,`User reported ${stage}`);
  }
  const report=recordManualReview(db,job.id,2,{round:1,artifactHash:'a'.repeat(64),producer:'opencode-session',reviewer:'codex-session',result:'FAIL',findings:[{fingerprint:'reported-1',severity:'HIGH',adjudication:'confirmed',summary:'reported issue'}]},5);
  assert.equal(report.source,'USER_REPORTED');assert.equal(report.acceptanceGranted,false);assert.equal(getLesson(db,project.id,report.lessonCandidates[0]).reviewStatus,'UNREVIEWED');
  assert.equal(getJob(db,job.id).state,'READY');
 }finally{db.close();}
});

test('offline release preparation creates inspectable package, SBOM and license inventory; never publishes',()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-release-')),out=join(root,'out');mkdirSync(out);
 const tool=fileURLToPath(new URL('../tools/release-prep.mjs',import.meta.url)),npm=process.env.npm_execpath;
 assert.ok(npm,'npm test supplies npm_execpath');
 const report=JSON.parse(execFileSync(process.execPath,[tool,out],{encoding:'utf8',env:{...process.env,npm_execpath:npm}}));
 assert.equal(report.status,'BLOCKED_FOR_PUBLIC_RELEASE');assert.equal(report.published,false);assert.equal(report.provenanceAttested,false);
 assert.ok(report.blockers.includes('PROJECT_LICENSE_UNDECIDED'));assert.ok(report.package.files.includes('dist/cli.mjs'));assert.ok(report.package.files.includes('dashboard/index.html'));
 for(const path of ['README.tr.md','CHANGELOG.md','CHANGELOG.tr.md','locales/en.json','locales/tr.json'])assert.ok(report.package.files.includes(path));
 for(const item of report.artifacts)assert.equal(createHash('sha256').update(readFileSync(join(out,item.file))).digest('hex'),item.sha256);
 const bom=JSON.parse(readFileSync(join(out,'sbom.cyclonedx.json'),'utf8'));assert.equal(bom.bomFormat,'CycloneDX');assert.ok(bom.components.length>0);
 const licenses=JSON.parse(readFileSync(join(out,'licenses.json'),'utf8'));assert.equal(licenses.projectLicense,'UNDECIDED');assert.ok(licenses.dependencies.some(x=>x.license==='Apache-2.0'));
 const install=join(root,'install');mkdirSync(install);cpSync(fileURLToPath(new URL('../node_modules',import.meta.url)),join(install,'node_modules'),{recursive:true});
 execFileSync(process.execPath,[npm,'install','--offline','--ignore-scripts','--no-audit','--no-fund','--prefix',install,join(out,report.artifacts[0].file)],{encoding:'utf8',env:{...process.env,npm_config_offline:'true'}});
 const cli=join(install,'node_modules','@codebears','local-workstation','dist','cli.mjs');
 const output=JSON.parse(execFileSync(process.execPath,[cli,'--home',join(root,'home'),'init'],{encoding:'utf8'}));assert.equal(output.agent_execution,'DISABLED');
 writeFileSync(join(out,'sentinel'),'keep');assert.throws(()=>execFileSync(process.execPath,[tool,out],{stdio:'pipe',env:{...process.env,npm_execpath:npm}}));assert.equal(readFileSync(join(out,'sentinel'),'utf8'),'keep');
});
