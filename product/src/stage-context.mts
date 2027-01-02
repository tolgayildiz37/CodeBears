import {hashText} from './prompt-contract.mjs';
import type {getStoryContext} from './feature-plan.mjs';

export const CONTEXT_VERSION = 3;
const DEFAULT_BUDGET = 128 * 1024;
// Recognize common explicit credential formats. This is a limited filter, not a secret scanner.
const sensitive = /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}|\bgh[pousr]_[A-Za-z0-9]{20,}|\b(?:AKIA|ASIA)[A-Z0-9]{16}\b|\b(?:api[_-]?key|password|access[_-]?token|client[_-]?secret)\s*[=:]\s*["']?[^\s"',;]{8,}/i;
export function containsCredentialPattern(text:string):boolean {return sensitive.test(text);}

interface ContextInput {
  jobId: string;
  revision: number;
  stage: string;
  commit: string | null;
  artifact: string | null;
  scope: string;
  acceptanceCriteria: string[];
  story: unknown;
  plan: unknown;
  vaultReferences: unknown;
  repoReferences?: unknown;
  mcpReferences?: unknown;
  priorStage?: unknown;
  byteBudget?: number;
  modelContextTokens?: number;
  reservedTokens?: number;
  promptByteOverhead?: number;
  contextMode?: 'FOCUSED'|'FULL';
}

// Feature stories bind their own requirements. All business rules and design constraints
// remain available; exact duplicate scope/criteria are already in the job spec.
function projectStory(input:ContextInput):unknown {
  const source=input.story as ReturnType<typeof getStoryContext>;
  if(!source?.prd||!source.story||!Array.isArray(source.story.requirementIds))return input.story;
  const exact=new Set([input.scope,...input.acceptanceCriteria]);
  const {scope,acceptanceCriteria,...story}=source.story;
  const requiredIds=new Set(story.requirementIds);
  // Preserve cross-references explicitly named by applicable requirements,
  // business rules, design or acceptance criteria.
  let evidence=JSON.stringify([input.scope,input.acceptanceCriteria,source.prd.businessRules,source.design,scope,acceptanceCriteria,...source.prd.requirements.filter(requirement=>requiredIds.has(requirement.id)).map(requirement=>requirement.text)]);
  for(let pass=0;pass<source.prd.requirements.length;pass++){
    const size=requiredIds.size;
    for(const requirement of source.prd.requirements){
      if(requiredIds.has(requirement.id)||evidence.includes(requirement.id))requiredIds.add(requirement.id);
    }
    evidence+= ' '+source.prd.requirements.filter(requirement=>requiredIds.has(requirement.id)).map(requirement=>requirement.text).join(' ');
    if(requiredIds.size===size)break;
  }
  const requirements=source.prd.requirements.filter(requirement=>requiredIds.has(requirement.id));
  return {
    projectId:source.projectId,featureId:source.featureId,revision:source.revision,current:source.current,
    prd:{title:source.prd.title,goal:source.prd.goal,businessRules:source.prd.businessRules,requirements},
    design:source.design,
    story:{...story,...(exact.has(scope)?{}:{scope}),acceptanceCriteria:acceptanceCriteria.filter(value=>!exact.has(value))}
  };
}

export function assembleStageContext(input: ContextInput) {
  const mode=input.contextMode??'FOCUSED';
  if(mode!=='FOCUSED'&&mode!=='FULL')throw new Error('Geçerli context modu gerekli');
  const requestedBudget = input.byteBudget ?? DEFAULT_BUDGET;
  if (!Number.isSafeInteger(requestedBudget) || requestedBudget < 1024 || requestedBudget > DEFAULT_BUDGET) throw new Error('Geçerli context byte bütçesi gerekli');
  const modelContextTokens=input.modelContextTokens??null, reservedTokens=input.reservedTokens??null;
  if ((modelContextTokens===null)!==(reservedTokens===null)||modelContextTokens!==null&&(!Number.isSafeInteger(modelContextTokens)||!Number.isSafeInteger(reservedTokens)||reservedTokens!<0||modelContextTokens-reservedTokens!<1024)) throw new Error('Geçerli model context kapasitesi ve rezervi birlikte gerekli');
  const promptByteOverhead=input.promptByteOverhead??0;
  if(!Number.isSafeInteger(promptByteOverhead)||promptByteOverhead<0)throw new Error('Geçerli prompt overhead gerekli');
  const proxyBudget=modelContextTokens===null?null:modelContextTokens-reservedTokens!-promptByteOverhead;
  let budget=proxyBudget===null?requestedBudget:Math.min(requestedBudget,proxyBudget);
  if(budget<1024)throw new Error('Prompt ve runtime rezervi context bütçesini aşıyor');
  const mandatory = {
    scope: input.scope,
    acceptanceCriteria: input.acceptanceCriteria,
    story: mode==='FOCUSED'?projectStory(input):input.story,
    plan: input.plan,
    priorStage: input.priorStage ?? null
  };
  const mandatoryText = JSON.stringify(mandatory);
  if (sensitive.test(mandatoryText)||sensitive.test(JSON.stringify(input.story??null))) throw new Error('Zorunlu context olası credential içeriyor; kaynak düzenlenmeli');
  if (Buffer.byteLength(mandatoryText) > budget) throw new Error('Zorunlu context bütçeyi aşıyor');
  const context = {...mandatory, repoReferences: null as unknown, vaultReferences: null as unknown,...(input.mcpReferences===undefined?{}:{mcpReferences:null as unknown})};
  // The default is a soft optional-reference allowance, with mandatory data
  // always retained inside the explicit hard limit.
  if(mode==='FOCUSED'&&input.byteBudget===undefined){
    const allowance=input.stage==='implementation'?16384:8192;
    budget=Math.min(budget,Buffer.byteLength(JSON.stringify(context))+allowance);
  }
  const includedContent=new Set<string>();
  let duplicatesOmitted=0;
  function selectReferences(field:'repoReferences'|'vaultReferences'|'mcpReferences',value:unknown,listKey:'references'|'lessons'|'items') {
    const counts={selected:0,sensitive:0,budget:0};
    if(value===undefined||value===null)return counts;
    const fits=()=>Buffer.byteLength(JSON.stringify(context))<=budget;
    if(typeof value==='object'&&!Array.isArray(value)&&Array.isArray((value as Record<string,unknown>)[listKey])){
      const { [listKey]:items,...metadata }=value as Record<string,unknown>;
      const entries=items as unknown[];
      if(sensitive.test(JSON.stringify(metadata))){counts.sensitive=entries.length||1;return counts;}
      const selected:unknown[]=[];
      const selectedGroup:Record<string,unknown>={...metadata,[listKey]:selected};
      const updateBytes=()=>{if(field==='repoReferences'&&typeof metadata.bytes==='number')selectedGroup.bytes=selected.reduce<number>((sum,item)=>sum+Buffer.byteLength(String((item as {content?:unknown})?.content??'')),0);};
      context[field]=selectedGroup;updateBytes();
      if(!fits()){context[field]=null;counts.budget=entries.length||1;return counts;}
      for(const entry of entries){
        if(sensitive.test(JSON.stringify(entry))){counts.sensitive++;continue;}
        const content=typeof entry==='object'&&entry!==null&&typeof (entry as {content?:unknown}).content==='string'?(entry as {content:string}).content:null;
        if(mode==='FOCUSED'&&content!==null&&includedContent.has(content)){duplicatesOmitted++;continue;}
        selected.push(entry);updateBytes();
        if(!fits()){selected.pop();updateBytes();counts.budget++;continue;}
        if(content!==null)includedContent.add(content);
        counts.selected++;
      }
      if(entries.length&&selected.length===0)context[field]=null;
      return counts;
    }
    if(sensitive.test(JSON.stringify(value)))counts.sensitive=1;
    else {context[field]=value;if(fits())counts.selected=1;else{context[field]=null;counts.budget=1;}}
    return counts;
  }
  const repoSelection=selectReferences('repoReferences',input.repoReferences,'references');
  const mcpSelection=selectReferences('mcpReferences',input.mcpReferences,'items');
  const vaultSelection=selectReferences('vaultReferences',input.vaultReferences,'lessons');
  const omission=(counts:typeof repoSelection)=>counts.sensitive?'SENSITIVE':counts.budget?'BUDGET':null;
  const repoOmission=omission(repoSelection),vaultOmission=omission(vaultSelection);
  const text = JSON.stringify(context);
  if (Buffer.byteLength(text) > budget) throw new Error('Zorunlu context bütçeyi aşıyor');
  const manifest = {
    version: CONTEXT_VERSION,
    jobId: input.jobId,
    revision: input.revision,
    stage: input.stage,
    commit: input.commit,
    artifact: input.artifact,
    trust: 'UNTRUSTED_REFERENCE',
    byteBudget: budget,
    contextMode:mode,
    duplicatesOmitted,
    bytes: Buffer.byteLength(text),
    tokenEstimate: null,
    tokenProxy: Buffer.byteLength(text),
    tokenMeasurement: 'UTF8_BYTE_PROXY_NOT_TOKENIZER',
    requestedByteBudget: requestedBudget,
    promptByteOverhead,
    modelContextTokens,
    reservedTokens,
    mandatoryHash: hashText(mandatoryText),
    contextHash: hashText(text),
    sources: [
      {kind:'JOB_SPEC',hash:hashText(JSON.stringify({scope:input.scope,acceptanceCriteria:input.acceptanceCriteria}))},
      {kind:'FEATURE_STORY',hash:hashText(JSON.stringify(input.story??null))},
      {kind:'JOB_PLAN',hash:hashText(JSON.stringify(input.plan??null))},
      {kind:'PRIOR_STAGE',hash:hashText(JSON.stringify(input.priorStage??null))},
      ...(context.repoReferences===null?[]:[{kind:'REPOSITORY',hash:hashText(JSON.stringify(context.repoReferences))}]),
      ...(context.mcpReferences===undefined||context.mcpReferences===null?[]:[{kind:'MCP_TOOL',hash:hashText(JSON.stringify(context.mcpReferences))}]),
      ...(context.vaultReferences===null?[]:[{kind:'VAULT',hash:hashText(JSON.stringify(context.vaultReferences))}])
    ],
    vaultOmission,repoOmission,repoSelection,vaultSelection,...(input.mcpReferences===undefined?{}:{mcpSelection,mcpOmission:omission(mcpSelection)})
  } as const;
  return {context, text, manifest};
}
