import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob} from '../dist/store.mjs';
import {saveUsageObservation,summarizeUsageObservations} from '../dist/usage-observations.mjs';
import {sampleUsageTelemetry,captureUsageTelemetry,usageTelemetryHistory} from '../dist/telemetry.mjs';
import {estimateUsageCost} from '../dist/usage-pricing.mjs';

function setup(){const root=mkdtempSync(join(tmpdir(),'cb-usage-')),repo=join(root,'repo');execFileSync('git',['init','--quiet',repo]);const db=openStore(join(root,'home')),p=registerProject(db,repo),job=createJob(db,p.id,'usage fixture');return {root,db,job};}
const openai={input_tokens:1000,output_tokens:100,input_tokens_details:{cached_tokens:400,cache_write_tokens:0},output_tokens_details:{reasoning_tokens:20}};
function input(job,more={}){return {id:'a',jobId:job.id,granularity:'per_model_call',sessionId:'s',turnId:'t',requestId:'r',provider:'openai',model:'model-x',stage:'implementation',source:'FIXTURE',usage:openai,...more};}
test('job/session/turn aggregates never double count children and unknown is not zero',()=>{
 const {db,job}=setup();try{
  saveUsageObservation(db,input(job));
  saveUsageObservation(db,input(job,{id:'b',requestId:'r2',usage:{input_tokens:0,output_tokens:0,input_tokens_details:{cached_tokens:0,cache_write_tokens:0}}}));
  let r=summarizeUsageObservations(db,job.id);assert.equal(r.selected,2);assert.equal(r.input.value,1000);assert.equal(r.output.value,100);assert.equal(r.cacheReadRatio,.4);
  saveUsageObservation(db,input(job,{id:'turn',granularity:'turn_total',requestId:undefined,usage:{input_tokens:1500,output_tokens:200,input_tokens_details:{cached_tokens:500}}}));
  r=summarizeUsageObservations(db,job.id);assert.equal(r.selected,1);assert.equal(r.excludedOverlappingOrUnknown,2);assert.equal(r.input.value,1500);assert.equal(r.cacheWrite.value,null);
  saveUsageObservation(db,input(job,{id:'session',granularity:'session_total',turnId:undefined,requestId:undefined,usage:{input_tokens:2500,output_tokens:300}}));
  r=summarizeUsageObservations(db,job.id);assert.equal(r.input.value,2500);assert.equal(r.cacheRead.value,null);assert.equal(r.cacheReadRatio,null);
  saveUsageObservation(db,input(job,{id:'job',granularity:'job_total',sessionId:undefined,turnId:undefined,requestId:undefined,usage:{input_tokens:3000,output_tokens:400}}));
  r=summarizeUsageObservations(db,job.id);assert.equal(r.input.value,3000);assert.equal(r.selected,1);assert.equal(r.excludedOverlappingOrUnknown,4);
 }finally{db.close();}
});
test('deduplication, corrections and partial provider coverage remain explicit',()=>{
 const {db,job}=setup();try{
  const first=input(job);assert.equal(saveUsageObservation(db,first).status,'RECORDED');assert.equal(saveUsageObservation(db,first).status,'DUPLICATE');
  assert.throws(()=>saveUsageObservation(db,input(job,{usage:{input_tokens:1001,output_tokens:100}})),/revision/);
  assert.equal(saveUsageObservation(db,input(job,{usage:{input_tokens:1001,output_tokens:100},expectedRevision:0})).status,'CORRECTED');
  assert.throws(()=>saveUsageObservation(db,input(job,{id:'duplicate'})));
  saveUsageObservation(db,input(job,{id:'anthropic',requestId:'another',provider:'anthropic',usage:{input_tokens:500,output_tokens:100,cache_read_input_tokens:400,cache_creation_input_tokens:100}}));
  const report=summarizeUsageObservations(db,job.id);assert.equal(report.input.value,2001);assert.equal(report.output.value,200);assert.equal(report.cacheRead.value,null);assert.equal(report.cacheRead.knownValue,400);assert.equal(report.cacheRatioCoverage.eligible,1);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM usage_observation_history WHERE observation_id=?').get('a').n,2);
 }finally{db.close();}
});
test('OpenTelemetry captures linked local spans and low-cardinality token histograms',async()=>{
 const {db,job}=setup();try{
  saveUsageObservation(db,input(job));const sample=await sampleUsageTelemetry(db,'a');
  assert.equal(sample.exportMode,'IN_MEMORY_ONLY');assert.equal(sample.modelCallVerified,false);assert.equal(sample.spans.length,3);
  const stage=sample.spans.find(x=>x.name==='codebears.stage.context'),operation=sample.spans.find(x=>x.name==='codebears.usage.ingest');
  assert.equal(operation.parentSpanId,stage.spanId);assert.equal(operation.attributes['gen_ai.usage.input_tokens'],1000);assert.equal(operation.attributes['gen_ai.usage.cache_read.input_tokens'],400);
  const metric=sample.metrics.find(x=>x.name==='gen_ai.client.token.usage');assert.ok(metric);assert.equal(metric.dataPoints.length,2);assert.ok(metric.dataPoints.every(p=>!('codebears.job.id' in p.attributes)));
  assert.equal(JSON.stringify(sample).includes('prompt content'),false);
 }finally{db.close();}
});
test('local OTel diagnostics persist by observation revision without duplicate samples',async()=>{
 const {root,db,job}=setup();try{
  saveUsageObservation(db,input(job));assert.equal((await captureUsageTelemetry(db,'a')).status,'CAPTURED');assert.equal((await captureUsageTelemetry(db,'a')).status,'EXISTING');
  saveUsageObservation(db,input(job,{expectedRevision:0,usage:{...openai,input_tokens:1200}}));assert.equal((await captureUsageTelemetry(db,'a')).revision,1);
  assert.equal(usageTelemetryHistory(db,'a').samples.length,2);
 }finally{db.close();}
 const reopened=openStore(join(root,'home'));try{const history=usageTelemetryHistory(reopened,'a');assert.equal(history.exportMode,'LOCAL_SQLITE');assert.equal(history.modelCallVerified,false);assert.deepEqual(history.samples.map(x=>x.revision),[0,1]);assert.equal(history.samples[0].sample.source,'FIXTURE');}finally{reopened.close();}
});
test('cost estimate needs complete data, matching versioned prices and remains non-billing',()=>{
 const {db,job}=setup();try{
  saveUsageObservation(db,input(job));const quote={version:'test-1',provider:'openai',model:'model-x',currency:'USD',validFrom:'2020-01-01T00:00:00Z',validUntil:'2100-01-01T00:00:00Z',inputPerMillion:10,cacheReadPerMillion:2,cacheWritePerMillion:10,outputPerMillion:20,billingBasis:'API_TOKEN'};
  const cost=estimateUsageCost(db,'a',quote);assert.ok(Math.abs(cost.value-.0088)<1e-12);assert.equal(cost.billingVerified,false);
  assert.equal(estimateUsageCost(db,'a',{...quote,model:'different'}).value,null);
  saveUsageObservation(db,input(job,{id:'partial',requestId:'partial',usage:{input_tokens:100,output_tokens:1}}));assert.equal(estimateUsageCost(db,'partial',quote).value,null);
 }finally{db.close();}
});
test('CLI records usage, reports it, and produces an explicitly local OpenTelemetry sample',()=>{
 const {root,db,job}=setup();db.close();const file=join(root,'usage.json');writeFileSync(file,JSON.stringify(input(job)));
 const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url));const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,'--home',join(root,'home'),...args],{encoding:'utf8'}));
 const saved=run('usage-record',file);assert.equal(saved.status,'RECORDED');assert.equal(saved.telemetry.status,'CAPTURED');assert.equal(run('usage-report',job.id).input.value,1000);
 const sample=run('otel-sample','a');assert.equal(sample.exportMode,'IN_MEMORY_ONLY');assert.equal(sample.spans.length,3);assert.equal(sample.source,'FIXTURE');
 assert.equal(run('otel-capture','a').status,'EXISTING');assert.equal(run('otel-history','a').samples.length,1);
});
