import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {openStore,registerProject,createJob} from '../dist/store.mjs';
import {saveUsageObservation} from '../dist/usage-observations.mjs';
import {recordImportedUsage} from '../dist/usage.mjs';
import {startFixtureEvaluation,recordFixtureEvaluationRound,finishFixtureEvaluation} from '../dist/fixture-evaluation.mjs';
import {startDashboard} from '../dist/dashboard.mjs';
import {request} from 'node:http';

test('dashboard filters and exports selected usage without double counting or false attribution',async()=>{
 const root=mkdtempSync(join(tmpdir(),'cb-dashboard-v2-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);
 const db=openStore(join(root,'home')),project=registerProject(db,repo,'=danger'),one=createJob(db,project.id,'Parent total'),two=createJob(db,project.id,'Second job');
 const sample=(id,jobId,extra={})=>({id,jobId,granularity:'per_model_call',sessionId:'s',turnId:'t',requestId:id,provider:'openai',model:'model-x',stage:'review',source:'FIXTURE',usage:{input_tokens:100,output_tokens:10,input_tokens_details:{cached_tokens:40,cache_write_tokens:0}},...extra});
 saveUsageObservation(db,sample('child',one.id));saveUsageObservation(db,sample('parent',one.id,{granularity:'session_total',turnId:undefined,requestId:undefined,usage:{input_tokens:900,output_tokens:90}}));
 saveUsageObservation(db,sample('second',two.id));db.prepare("UPDATE usage_observations SET recorded_at='2026-01-15T12:00:00.000Z'").run();
 recordImportedUsage(db,{id:'legacy',jobId:two.id,provider:'openai',usage:{input_tokens:300,output_tokens:30}});db.prepare("UPDATE usage_events SET created_at='2026-01-15T12:00:00.000Z'").run();
 const digest='a'.repeat(64),policy='b'.repeat(64),ev=startFixtureEvaluation(db,{jobId:two.id,revision:0,initialArtifactHash:digest,policyHash:policy,category:'bugfix',model:'model-x',modelVersion:'v1',provider:'openai',runtime:'codex',rubricVersion:'1',harnessVersion:'1',producer:'a',reviewer:'b'},5);
 recordFixtureEvaluationRound(db,ev.id,digest,policy,'PASS',[]);finishFixtureEvaluation(db,ev.id,{outcome:'PASS',artifactHash:digest,policyHash:policy,checksPassed:true,humanApproved:true});
 const server=startDashboard(db);
 try {
  await new Promise(resolve=>server.once('listening',resolve));const base=`http://127.0.0.1:${server.address().port}`;
  const english=await (await fetch(base+'/')).text();assert.match(english,/<html lang="en">/);assert.match(english,/<h1>Usage report<\/h1>/);assert.ok(!english.includes('{{ui.'));
  const turkish=await (await fetch(base+'/?lang=tr')).text();assert.match(turkish,/<html lang="tr">/);assert.match(turkish,/<h1>Kullanım raporu<\/h1>/);assert.ok(!turkish.includes('{{ui.'));
  const saved=await (await fetch(base+'/',{headers:{Cookie:'codebears_language=tr'}})).text();assert.match(saved,/<html lang="tr">/);
  const override=await (await fetch(base+'/?lang=en',{headers:{Cookie:'codebears_language=tr'}})).text();assert.match(override,/<html lang="en">/);
  const locale=await (await fetch(base+'/locale.js?lang=tr')).text();assert.match(locale,/Kullanım raporu/);assert.ok(!locale.includes('cli.help'));
  const report=await (await fetch(base+'/api/report')).json();assert.equal(report.summary.input.value,1000);assert.equal(report.summary.selected,2);assert.equal(report.summary.excludedOverlappingOrUnknown,1);assert.equal(report.quality[0].successRate,1);
  assert.equal(report.legacy.rows.length,1);assert.equal(report.legacy.rows[0].input,300);assert.equal(report.legacy.overlapUnknown,true);assert.equal(report.legacy.separateFromTotals,true);
  const filtered=await (await fetch(base+'/api/report?provider=openai&stage=review')).json();assert.equal(filtered.summary.input.value,100);assert.equal(filtered.unattributable,1);assert.equal(filtered.rows.length,1);assert.equal(filtered.cacheRequests.ratio,1);assert.equal(filtered.cacheRequests.eligible,1);assert.equal(filtered.heatmap[0].stages.find(x=>x.stage==='review').input,100);
  assert.equal(filtered.legacy.rows.length,0);assert.equal(filtered.legacy.excludedForUnknownDimensions,1);
  const byJob=await (await fetch(base+`/api/report?job=${one.id}`)).json();assert.equal(byJob.summary.input.value,900);assert.equal(byJob.quality.length,0);
  assert.equal(byJob.legacy.rows.length,0);assert.equal((await (await fetch(base+'/api/report?source=FIXTURE')).json()).legacy.rows.length,0);
  const absent=await (await fetch(base+'/api/report?from=2026-02-01')).json();assert.equal(absent.summary.input.value,null);assert.equal(absent.rows.length,0);
  assert.equal((await fetch(base+'/api/report?stage=not-real')).status,400);assert.equal((await fetch(base+'/api/report?from=2026-02-30')).status,400);
  assert.equal((await fetch(base+'/api/report',{method:'POST'})).status,405);
  const hostStatus=await new Promise((resolve,reject)=>{const r=request(base+'/api/report',{headers:{Host:'evil.example'}},response=>{response.resume();resolve(response.statusCode);});r.on('error',reject);r.end();});assert.equal(hostStatus,403);
  const csv=await (await fetch(base+'/api/export?format=csv&provider=openai')).text();assert.match(csv,/'=danger/);assert.ok(!csv.includes('Parent total'));
  const json=await (await fetch(base+'/api/export?format=json&provider=openai')).json();assert.equal(json.summary.input.value,100);assert.equal(json.rows.length,1);
  assert.equal(json.legacy.rows[0].id,'legacy');assert.ok(!csv.includes('300'));
  assert.equal((await fetch(base+'/api/export?format=csv&format=json')).status,400);
 }finally{await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));db.close();}
});
