import {mkdtempSync,mkdirSync,writeFileSync,rmSync,realpathSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname,join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {assembleStageContext} from '../dist/stage-context.mjs';
import {retrieveRepoContext} from '../dist/repo-context.mjs';
import {hashText,promptContract,renderPrompt,runtimeInstruction} from '../dist/prompt-contract.mjs';

const tmp=realpathSync(tmpdir());
const results=[];
const dataset=[{id:'small',size:20,files:3},{id:'medium',size:150,files:12},{id:'large',size:3400,files:30}];
for(const spec of dataset){
 const root=mkdtempSync(join(tmp,'codebears-token-bench-'));
 try{
  execFileSync('git',['init','--quiet',root]);
  mkdirSync(join(root,'src'));
  for(let n=0;n<spec.files;n++){
   const text=Array.from({length:spec.size},(_,i)=>'// Neutral implementation detail '+i).join('\n');
   const target=n===0?'\nexport function normalizeSlug(value) { return value.trim(); }':'\nexport function helper'+n+'() {}';
   writeFileSync(join(root,'src',n===0?'normalize-slug.ts':'other'+n+'.ts'),text+target);
  }
  writeFileSync(join(root,'AGENTS.md'),'Run deterministic tests.');
  execFileSync('git',['-C',root,'-c','core.autocrlf=false','add','.']);
  execFileSync('git',['-C',root,'-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','--quiet','-m','fixture']);
  const commit=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const scope='Implement normalizeSlug';
  const criteria=['FR-1 trims spaces','Preserve Unicode','Handle empty input'];
  const story={revision:2,featureId:'fixture',current:true,projectId:'fixture',prd:{title:'Slug',goal:'Normalize slug',businessRules:[{id:'BR-1',text:'No destructive change'}],requirements:[{id:'FR-1',text:criteria[0]},...Array.from({length:spec.files},(_,i)=>({id:'OTHER-'+i,text:'Unrelated feature detail '.repeat(8)+i}))]},design:{summary:'Use existing function',implementationNotes:['Keep public signature'],testStrategy:['Run deterministic tests']},story:{id:'S-1',title:'Slug',userValue:'Trim slug',scope,acceptanceCriteria:criteria,requirementIds:['FR-1']}};
  const modes={};
  for(const mode of ['FULL','FOCUSED']){
   const repo=retrieveRepoContext(root,commit,scope,{maxFiles:6,maxBytes:32768,mode:mode==='FULL'?'FULL':'EXCERPTS'});
   const stages=['planning','implementation','review'].map(stage=>{
    const rendered=assembleStageContext({jobId:'fixture',revision:2,stage,commit,artifact:null,scope,acceptanceCriteria:criteria,story,plan:{steps:['Preserve signature']},vaultReferences:{lessons:[]},repoReferences:repo,contextMode:mode});
    const prompt=renderPrompt(promptContract(stage).instruction,rendered.text,runtimeInstruction('codex',stage).instruction);
    const checks=[criteria.every(value=>rendered.context.acceptanceCriteria.includes(value)),rendered.context.story.prd.businessRules.some(rule=>rule.id==='BR-1'),rendered.context.story.prd.requirements.some(rule=>rule.id==='FR-1'),repo.references.some(ref=>ref.content.includes('export function normalizeSlug'))];
    return {stage,bytes:Buffer.byteLength(prompt),checks,hash:hashText(prompt)};
   });
   modes[mode]={promptBytes:stages.reduce((sum,stage)=>sum+stage.bytes,0),passed:stages.reduce((sum,stage)=>sum+stage.checks.filter(Boolean).length,0),total:12,stages};
  }
  results.push({case:spec.id,baseline:modes.FULL,candidate:modes.FOCUSED,reduction:1-modes.FOCUSED.promptBytes/modes.FULL.promptBytes});
 }finally{
  if(dirname(realpathSync(root))===tmp)rmSync(root,{recursive:true,force:true});
 }
}
const totalBaseline=results.reduce((sum,result)=>sum+result.baseline.promptBytes,0);
const totalCandidate=results.reduce((sum,result)=>sum+result.candidate.promptBytes,0);
const report={version:1,datasetHash:hashText(JSON.stringify(dataset)),source:'OFFLINE_FIXTURE',measurement:'RENDERED_UTF8_BYTES',results,totalBaseline,totalCandidate,reduction:1-totalCandidate/totalBaseline,coverage:results.every(result=>result.candidate.passed===result.candidate.total),providerTokenSavings:null,modelQualityVerified:false};
console.log(JSON.stringify(report,null,2));
if(!report.coverage||report.reduction<0.2)process.exitCode=1;
