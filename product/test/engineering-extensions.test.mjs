import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {openStore} from '../dist/store.mjs';
import {compareEngineeringExperiment,recordEngineeringExperiment} from '../dist/engineering-learning.mjs';
import {authorizeMcpInvocation,invokeMcpTool,validateMcpArguments} from '../dist/mcp-tool-adapter.mjs';
import {planStoryWaves,assertWorktreeWriteScope} from '../dist/story-waves.mjs';
import {saveFeaturePrd,saveFeatureDesign,createFeatureStories} from '../dist/feature-plan.mjs';

test('paired holdout experiment recommends only a non-regressing candidate and never activates it',()=>{
 const experiment={datasetId:'fixture',datasetHash:'a'.repeat(64),graderVersion:'1',runtime:'codex',model:'fixture',baselineHash:'b'.repeat(64),candidateHash:'c'.repeat(64),source:'FIXTURE',trials:[1,2,3].map(n=>({taskId:`holdout-${n}`,trial:1,split:'HOLDOUT',baseline:{passed:true,tokens:100},candidate:{passed:true,tokens:60}}))};
 const report=compareEngineeringExperiment(experiment);assert.equal(report.recommendation,'REVIEW_CANDIDATE');assert.equal(report.automaticPromotion,false);assert.equal(report.candidate.tokens,180);
 const regressed=structuredClone(experiment);regressed.trials[0].candidate.passed=false;assert.equal(compareEngineeringExperiment(regressed).recommendation,'RETAIN_BASELINE');
 const leakage=structuredClone(experiment);leakage.trials.push({...leakage.trials[0],trial:2,split:'TRAIN'});assert.throws(()=>compareEngineeringExperiment(leakage));
 const db=openStore(mkdtempSync(join(tmpdir(),'cb-exp-')));try{const first=recordEngineeringExperiment(db,experiment);assert.equal(recordEngineeringExperiment(db,experiment).id,first.id);assert.equal(db.prepare('SELECT COUNT(*) AS n FROM engineering_experiments').get().n,1);}finally{db.close();}
});

const policy={serverId:'docs',endpoint:'https://example.invalid/mcp',protocolVersion:'2026-07-28',tools:[{name:'search',stages:['planning']}],maxResponseBytes:4096,timeoutSeconds:10,auth:'NONE'};
const invocation={serverId:'docs',tool:'search',stage:'planning',arguments:{query:'architecture'},allowNetwork:true,allowTool:true};
test('MCP policy denies unauthorized tools before transport and validates supported input schema',async()=>{
 let calls=0;const noFetch=async()=>{calls++;throw Error('must not call');};
 assert.throws(()=>authorizeMcpInvocation(policy,{...invocation,tool:'write'}));
 await assert.rejects(()=>invokeMcpTool(policy,{...invocation,allowNetwork:false},noFetch));assert.equal(calls,0);
 const schema={type:'object',properties:{query:{type:'string'}},required:['query'],additionalProperties:false};
 assert.equal(validateMcpArguments(schema,invocation.arguments),true);assert.equal(validateMcpArguments(schema,{query:'architecture',secret:'x'}),false);
 const response=(id,result)=>new Response(JSON.stringify({jsonrpc:'2.0',id,result}),{headers:{'content-type':'application/json'}});
 const fetcher=async(_url,options)=>{calls++;const message=JSON.parse(options.body);assert.equal(options.redirect,'error');
  if(message.method==='initialize')return response(1,{protocolVersion:policy.protocolVersion,capabilities:{tools:{}}});
  if(message.method==='notifications/initialized')return new Response(null,{status:202});
  if(message.method==='tools/list')return response(2,{tools:[{name:'search',annotations:{readOnlyHint:true},inputSchema:schema}]});
  assert.equal(message.method,'tools/call');return response(3,{content:[{type:'text',text:'architecture reference'}]});};
 const result=await invokeMcpTool(policy,invocation,fetcher);assert.equal(calls,4);assert.equal(result.trust,'UNTRUSTED_REFERENCE');assert.equal(result.acceptanceGranted,false);
});

test('story waves enforce dependency ordering, declared path conflicts and aggregate budgets',()=>{
 const db=openStore(mkdtempSync(join(tmpdir(),'cb-waves-')));try{
  db.prepare('INSERT INTO projects VALUES(?,?,?,?,?)').run('project','Test','path','git',new Date().toISOString());
  saveFeaturePrd(db,'project','feature',0,{title:'Feature',goal:'Goal',businessRules:[],requirements:[{id:'FR-1',text:'Requirement'}]});
  saveFeatureDesign(db,'project','feature',1,{summary:'Design',implementationNotes:['Note'],testStrategy:['Test']});
  const stories=createFeatureStories(db,'project','feature',2,['A','B','C'].map(id=>({id,title:id,userValue:'Value',scope:'Scope',requirementIds:['FR-1'],acceptanceCriteria:['Test']}))).stories;
  const [a,b,c]=stories.map(s=>s.jobId),items=[{jobId:a,dependsOn:[],writePaths:['src/a'],maxOperations:3,maxTokens:100},{jobId:b,dependsOn:[],writePaths:['src/b'],maxOperations:3,maxTokens:100},{jobId:c,dependsOn:[a],writePaths:['src/a/file.ts'],maxOperations:3,maxTokens:100}];
  const plan=planStoryWaves(db,{items,maxConcurrency:2,maxOperations:9,maxTokens:300});assert.deepEqual(plan.waves.map(w=>w.jobs),[[a,b],[c]]);assert.equal(plan.executionAuthorized,false);
  const conflicting=structuredClone(items);conflicting[1].writePaths=['src/a/child'];assert.deepEqual(planStoryWaves(db,{items:conflicting,maxConcurrency:2,maxOperations:9,maxTokens:300}).waves[0].jobs,[a]);
  assert.throws(()=>planStoryWaves(db,{items,maxConcurrency:2,maxOperations:8,maxTokens:300}));
  const cyclic=structuredClone(items);cyclic[0].dependsOn=[c];assert.throws(()=>planStoryWaves(db,{items:cyclic,maxConcurrency:2,maxOperations:9,maxTokens:300}));
  assert.throws(()=>planStoryWaves(db,{items:[items[2]],maxConcurrency:1,maxOperations:3,maxTokens:100}));
  db.prepare("UPDATE jobs SET state='ACCEPTED' WHERE id=?").run(a);
  assert.deepEqual(planStoryWaves(db,{items:[items[2]],maxConcurrency:1,maxOperations:3,maxTokens:100}).waves[0].jobs,[c]);
 }finally{db.close();}
});

test('write scope detects tracked and newly-created files outside a declared story scope',()=>{
 const repo=mkdtempSync(join(tmpdir(),'cb-wave-scope-'));execFileSync('git',['init','--quiet',repo]);writeFileSync(join(repo,'a.txt'),'base');writeFileSync(join(repo,'b.txt'),'base');execFileSync('git',['-C',repo,'add','.']);execFileSync('git',['-C',repo,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
 writeFileSync(join(repo,'a.txt'),'changed');assert.deepEqual(assertWorktreeWriteScope(repo,['a.txt']).changedPaths,['a.txt']);
 writeFileSync(join(repo,'b.txt'),'outside');assert.throws(()=>assertWorktreeWriteScope(repo,['a.txt']));
 writeFileSync(join(repo,'b.txt'),'base');writeFileSync(join(repo,'new.txt'),'outside');assert.throws(()=>assertWorktreeWriteScope(repo,['a.txt']));
});

test('MCP streams, pagination, session and version negotiation bind a reference to the current job',async()=>{
 const {fetchMcpReference,loadMcpReferences}=await import('../dist/mcp-references.mjs');
 const {insertDraftJob,setDraftSpec}=await import('../dist/store.mjs');
 const {assembleStageContext}=await import('../dist/stage-context.mjs');
 const {readMcpResponse}=await import('../dist/mcp-tool-adapter.mjs');
 const db=openStore(mkdtempSync(join(tmpdir(),'cb-mcp-ref-')));
 try{
  db.prepare('INSERT INTO projects VALUES(?,?,?,?,?)').run('p','Test','path','git',new Date().toISOString());
  const job=insertDraftJob(db,'p','Task',{scope:'Scope',acceptanceCriteria:['Test']});
  const alternate={...policy,acceptedVersions:['2025-11-25']};
  const schema={type:'object',properties:{query:{type:'string',minLength:1,maxLength:30}},required:['query']};
  const calls=[];
  const fetcher=async(_url,options)=>{
   const m=JSON.parse(options.body);calls.push(m.method);
   if(m.method!=='initialize'){assert.equal(options.headers['Mcp-Session-Id'],'fixture-session');assert.equal(options.headers['MCP-Protocol-Version'],'2025-11-25');}
   if(m.method==='notifications/initialized')return new Response(null,{status:202});
   const result=m.method==='initialize'?{protocolVersion:'2025-11-25',capabilities:{tools:{}}}:m.method==='tools/list'?(m.params.cursor?{tools:[{name:'search',annotations:{readOnlyHint:true},inputSchema:schema}]}:{tools:[],nextCursor:'next'}):{content:[{type:'text',text:'Relevant docs'}]};
   return new Response(`event: message\ndata: ${JSON.stringify({jsonrpc:'2.0',method:'notifications/progress'})}\n\nevent: message\ndata: ${JSON.stringify({jsonrpc:'2.0',id:m.id,result})}\n\n`,{headers:{'content-type':'text/event-stream','mcp-session-id':'fixture-session'}});
  };
  const ref=await fetchMcpReference(db,job.id,1,alternate,invocation,fetcher);
  assert.deepEqual(calls,['initialize','notifications/initialized','tools/list','tools/list','tools/call']);assert.equal(ref.protocolVersion,'2025-11-25');assert.equal(ref.acceptanceGranted,false);
  const references=loadMcpReferences(db,job.id,'planning',[ref.id]);assert.equal(references.items[0].content.content[0].text,'Relevant docs');assert.deepEqual(loadMcpReferences(db,job.id,'review',[ref.id]).items,[]);
  const context=assembleStageContext({jobId:job.id,revision:1,stage:'planning',commit:null,artifact:null,scope:'Scope',acceptanceCriteria:['Test'],story:null,plan:null,vaultReferences:null,mcpReferences:references});
  assert.equal(context.manifest.mcpSelection.selected,1);assert.ok(context.manifest.sources.some(s=>s.kind==='MCP_TOOL'));
  db.prepare("UPDATE jobs SET revision=2,state='RUNNING' WHERE id=?").run(job.id);db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(job.id,2,'LOCAL_RUN_STARTED',new Date().toISOString());assert.equal(loadMcpReferences(db,job.id,'planning',[ref.id]).items.length,1);
  db.prepare("UPDATE jobs SET revision=1,state='DRAFT' WHERE id=?").run(job.id);db.prepare('DELETE FROM events WHERE job_id=? AND revision=2').run(job.id);setDraftSpec(db,job.id,1,{scope:'Changed',acceptanceCriteria:['Test']});assert.throws(()=>loadMcpReferences(db,job.id,'planning',[ref.id]));
  await assert.rejects(()=>readMcpResponse(new Response('data: {"jsonrpc":"2.0","id":999,"result":{}}\n\n',{headers:{'content-type':'text/event-stream'}}),1,1024));
  await assert.rejects(()=>readMcpResponse(new Response('x'.repeat(2048),{headers:{'content-type':'application/json'}}),1,1024));
 }finally{db.close();}
});
