import {execFileSync} from 'node:child_process';
import {lstatSync,realpathSync,statSync,openSync,closeSync,fstatSync,readSync} from 'node:fs';
import {basename,dirname,isAbsolute,join,relative,sep} from 'node:path';
import {hashText} from './prompt-contract.mjs';
import {containsCredentialPattern} from './stage-context.mjs';
import {embedLocalTexts,cosineSimilarity,type SemanticProfile} from './local-embeddings.mjs';
import type {DatabaseSync} from 'node:sqlite';

export interface RepoContextOptions {maxFiles:number;maxBytes:number;semantic?:SemanticProfile;mode?:'EXCERPTS'|'FULL'}
const allowed=/\.(md|mdx|txt|ts|mts|cts|js|mjs|cjs|py|cs|go|rs|java|yaml|yml|json|toml|html|css|sql)$/i;
const excluded=/(?:^|\/)(?:\.git|node_modules|dist|build|vendor|\.env(?:\.[^/]*)?|secret[^/]*|credential[^/]*|package-lock\.json)(?:\/|$)|\.(?:pem|key|p12|pfx)$/i;

function trackedFiles(root:string):string[] {
  return [...new Set(execFileSync('git',['-C',root,'ls-files','--cached','-z'],{encoding:'utf8',timeout:10000,maxBuffer:4*1024*1024,windowsHide:true}).split('\0').filter(Boolean))].sort();
}

function safeFile(root:string,name:string):string|null {
  if(excluded.test(name.replaceAll('\\','/'))||!allowed.test(name))return null;
  const target=join(root,name),rel=relative(root,target);
  if(!rel||rel==='..'||rel.startsWith(`..${sep}`)||isAbsolute(rel))return null;
  try {
    let part=target;while(part!==root){if(lstatSync(part).isSymbolicLink())return null;part=dirname(part);}
    const actual=realpathSync(target),inside=relative(root,actual);
    const info=statSync(actual);
    if(!inside||inside==='..'||inside.startsWith(`..${sep}`)||isAbsolute(inside)||!info.isFile()||info.nlink!==1)return null;
    return actual;
  }catch{return null;}
}

function readBoundedFile(path:string,size:number):Buffer|null {
  const fd=openSync(path,'r');
  try{
    const info=fstatSync(fd);if(!info.isFile()||info.nlink!==1||info.size!==size)return null;
    const bytes=Buffer.alloc(size+1);const count=readSync(fd,bytes,0,bytes.length,0);
    if(count!==size||fstatSync(fd).size!==size)return null;
    return bytes.subarray(0,count);
  }finally{closeSync(fd);}
}

function excerpt(content:string,terms:string[],maxBytes:number,anchorLine?:number) {
  const lines=content.split('\n');
  if(Buffer.byteLength(content)<=maxBytes)return {content,lineStart:1,lineEnd:lines.length,complete:true,partialLine:false};
  const scores=lines.map(line=>{
    const lower=line.toLowerCase();
    const matches=terms.filter(term=>lower.includes(term)).length;
    return matches*(/\b(?:function|class|interface|def|func|const|type)\b/.test(line)?3:1);
  });
  let anchor=anchorLine??0;
  if(anchorLine===undefined)for(let i=1;i<scores.length;i++)if(scores[i]>scores[anchor])anchor=i;
  let start=anchor,end=anchor+1;
  if(Buffer.byteLength(lines[anchor])>maxBytes){
    let prefix='',bytes=0;
    for(const char of lines[anchor]){const size=Buffer.byteLength(char);if(bytes+size>maxBytes)break;prefix+=char;bytes+=size;}
    return {content:prefix,lineStart:anchor+1,lineEnd:anchor+1,complete:false,partialLine:true};
  }
  let bytes=Buffer.byteLength(lines[anchor]);
  while(start>0||end<lines.length){
    const left=start>0?Buffer.byteLength(lines[start-1])+1:Infinity;
    const right=end<lines.length?Buffer.byteLength(lines[end])+1:Infinity;
    const preferLeft=anchor-start<=end-anchor-1;
    if(preferLeft&&bytes+left<=maxBytes||bytes+right>maxBytes&&bytes+left<=maxBytes){start--;bytes+=left;}
    else if(bytes+right<=maxBytes){end++;bytes+=right;}
    else break;
  }
  return {content:lines.slice(start,end).join('\n'),lineStart:start+1,lineEnd:end,complete:false,partialLine:false};
}

export function retrieveRepoContext(workspace:string,commit:string,query:string,options:RepoContextOptions,db?:DatabaseSync,projectId?:string) {
  if(!options||!Number.isSafeInteger(options.maxFiles)||options.maxFiles<1||options.maxFiles>12||!Number.isSafeInteger(options.maxBytes)||options.maxBytes<1024||options.maxBytes>65536)throw new Error('Geçerli repo context bütçesi gerekli');
  const mode=options.mode??'EXCERPTS';
  if(mode!=='EXCERPTS'&&mode!=='FULL')throw new Error('Geçerli repo context modu gerekli');
  const root=realpathSync(workspace);
  const actual=execFileSync('git',['-C',root,'rev-parse','HEAD'],{encoding:'utf8',timeout:10000,windowsHide:true}).trim();
  if(actual!==commit)throw new Error('Repo context commit değişti');
  const queryTerms=query.replace(/([a-z0-9])([A-Z])/g,'$1 $2');
  const terms=[...new Set((`${query} ${queryTerms}`.toLowerCase().match(/[\p{L}\p{N}_-]{3,}/gu)??[]))].slice(0,24);
  const ranked=trackedFiles(root).map(path=>{
    const name=path.toLowerCase(),file=basename(name);
    const overview=file==='agents.md'?10:file==='readme.md'?6:/\b(?:architecture|adr|design)\b/.test(name)?3:0;
    return {path,score:overview+terms.reduce((sum,term)=>sum+(name.includes(term)?2:0),0)};
  }).sort((a,b)=>b.score-a.score||a.path.localeCompare(b.path));
  const candidates:Array<{path:string;score:number;content:string;size:number;matchedSymbols:string[];semanticScore?:number;lexicalScore?:number;semanticAnchor?:number}>=[];
  let scannedBytes=0,scannedFiles=0;
  for(const candidate of ranked){
    if(scannedFiles>=120||scannedBytes>=512*1024)break;
    const path=safeFile(root,candidate.path);if(!path)continue;
    const size=statSync(path).size;if(size>(mode==='EXCERPTS'?131072:16384)||scannedBytes+size>512*1024)continue;
    scannedFiles++;scannedBytes+=size;
    const bytes=readBoundedFile(path,size);if(!bytes||bytes.includes(0))continue;
    const content=bytes.toString('utf8');if(containsCredentialPattern(content))continue;
    const symbols=[...new Set(Array.from(content.matchAll(/\b(?:function|class|interface|type|enum|struct|def|func|const|let|var)\s+([\p{L}_$][\p{L}\p{N}_$]*)/gu),match=>match[1]))];
    const matchedSymbols=symbols.filter(symbol=>terms.some(term=>symbol.toLowerCase().includes(term))).slice(0,12);
    const lower=content.toLowerCase();
    const contentScore=terms.reduce((sum,term)=>sum+(lower.includes(term)?1:0),0);
    const score=candidate.score+matchedSymbols.length*4+contentScore;
    if(score>0||options.semantic)candidates.push({path:candidate.path,score,content,size,matchedSymbols});
  }
  let semanticMetadata:null|{modelId:string;modelRevision:string;cacheHits:number;inferred:number;chunks:number}=null;
  if(options.semantic&&candidates.length){
    const fragments:Array<{candidate:number;content:string;line:number}>=[];
    // Give every candidate one excerpt before assigning additional chunks; split by Unicode code point.
    const chunks=candidates.map(candidate=>{
      const chars=[...candidate.content],parts:Array<{content:string;line:number;score:number}>=[];
      let line=0;
      for(let start=0;start<chars.length;start+=1200){
        const content=chars.slice(start,start+1500).join('');
        parts.push({content,line,score:terms.filter(term=>content.toLowerCase().includes(term)).length});
        line+=chars.slice(start,start+1200).filter(char=>char==='\n').length;
      }
      return parts.sort((a,b)=>b.score-a.score||a.line-b.line).slice(0,4);
    });
    for(let round=0;round<4&&fragments.length<255;round++)for(let i=0;i<candidates.length&&fragments.length<255;i++)if(chunks[i][round]!==undefined)fragments.push({candidate:i,line:chunks[i][round].line,content:`${candidates[i].path}\n${chunks[i][round].content}`.slice(0,1800)});
    const evaluation=embedLocalTexts(options.semantic,[query.slice(0,1800),...fragments.map(fragment=>fragment.content)],db,projectId);
    for(let i=0;i<fragments.length;i++){
      const candidate=candidates[fragments[i].candidate],similarity=cosineSimilarity(evaluation.vectors[0],evaluation.vectors[i+1]);
      if(similarity>(candidate.semanticScore??-Infinity)){candidate.semanticScore=similarity;candidate.semanticAnchor=fragments[i].line;}
    }
    for(const candidate of candidates){candidate.lexicalScore=candidate.score;candidate.score=Math.min(1,candidate.score/12)*0.4+Math.max(0,candidate.semanticScore??0)*0.6;}
    semanticMetadata={modelId:evaluation.modelId,modelRevision:evaluation.modelRevision,cacheHits:evaluation.cacheHits,inferred:evaluation.inferred,chunks:fragments.length};
  }
  const references=[];let used=0;
  for(const candidate of candidates.sort((a,b)=>b.score-a.score||a.path.localeCompare(b.path))){
    if(references.length>=options.maxFiles)break;
    if(options.semantic&&candidate.score<0.15&&!(candidate.lexicalScore??0))continue;
    const remaining=options.maxBytes-used;
    if(remaining<=0)break;
    if(mode==='FULL'&&candidate.size>remaining)continue;
    const selected=mode==='EXCERPTS'?excerpt(candidate.content,terms,Math.min(2048,remaining),candidate.semanticAnchor):{content:candidate.content,lineStart:1,lineEnd:candidate.content.split('\n').length,complete:true,partialLine:false};
    used+=Buffer.byteLength(selected.content);references.push({path:candidate.path,commit,hash:hashText(candidate.content),score:candidate.score,matchedSymbols:candidate.matchedSymbols,...(candidate.semanticScore!==undefined?{semanticScore:candidate.semanticScore,lexicalScore:candidate.lexicalScore}:{}),...selected,excerptHash:hashText(selected.content)});
  }
  return {source:'REPOSITORY',trust:'UNTRUSTED_REFERENCE',commit,bytes:used,scannedFiles,scannedBytes,mode,retrieval:options.semantic?'LOCAL_EMBEDDING_HYBRID':'BOUNDED_LEXICAL_SYMBOL',semantic:semanticMetadata,references} as const;
}

export function inspectRepoReadiness(workspace:string) {
  const root=realpathSync(workspace),files=trackedFiles(root);
  const locate=(names:string[])=>files.filter(path=>names.includes(basename(path).toLowerCase())&&!!safeFile(root,path)).slice(0,20);
  return {trackedFiles:files.length,instructions:locate(['agents.md']),documentation:locate(['readme.md','architecture.md']),projectManifests:locate(['package.json','pyproject.toml','cargo.toml','go.mod']),testFiles:files.filter(path=>/(?:^|\/)(?:test|tests)\/|\.(?:test|spec)\.[^.]+$/.test(path)).length,contentsRead:false,source:'GIT_TRACKED_PATHS'};
}

/** Bounded check of local Markdown links in tracked repo documentation. */
export function inspectRepositoryDocLinks(workspace:string) {
  const root=realpathSync(workspace),files=trackedFiles(root),tracked=new Set(files),missing:Array<{source:string;target:string}>=[];
  const candidates=files.filter(path=>/\.md$/i.test(path)&&!excluded.test(path));let checked=0,skipped=0;
  for(const name of candidates.slice(0,200)){
    const path=safeFile(root,name);if(!path){skipped++;continue;}
    const size=statSync(path).size;if(size>65536){skipped++;continue;}
    const bytes=readBoundedFile(path,size);if(!bytes||bytes.includes(0)){skipped++;continue;}
    const content=bytes.toString('utf8');if(containsCredentialPattern(content)){skipped++;continue;}
    checked++;
    const links=content.matchAll(/\[[^\]\n]+\]\(<?([^\s)>#]+)(?:#[^\s)>]*)?>?\)/g);
    for(const match of links){
      const target=match[1];if(/^[a-z][a-z0-9+.-]*:/i.test(target)||target.startsWith('/')||target.startsWith('#'))continue;
      let decoded:string;try{decoded=decodeURIComponent(target);}catch{continue;}
      const relativeTarget=relative(root,join(dirname(path),decoded)).replaceAll('\\','/');
      if(relativeTarget==='..'||relativeTarget.startsWith('../')||!tracked.has(relativeTarget)&&!files.some(file=>file.startsWith(`${relativeTarget}/`)))missing.push({source:name,target});
      if(missing.length>=100)return {checked,skipped,missing,truncated:true};
    }
  }
  return {checked,skipped:skipped+Math.max(0,candidates.length-200),missing,truncated:false};
}
