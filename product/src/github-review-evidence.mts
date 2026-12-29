/** Read-only GitHub PR evidence adapter; it never approves, merges or accepts a job. */
export interface GitHubReader { readonly evidenceSource:'GITHUB_HTTPS'|'FIXTURE'; get(path:string):Promise<unknown> }
export interface GitHubReviewPolicy {
 owner:string; repo:string; pullNumber:number; repositoryId:number; expectedHead:string;
 producerId:number; reviewerBotId:number; humanId:number;
}
export type EvidenceResult={status:'EVIDENCE_CONFIRMED'|'BLOCKED';reason:string;acceptanceGranted:false;agentExecutionBound:false;humanPresenceVerified:false;reviewerAgentVerified:false;revalidationRequired:true;evidenceSource?:'GITHUB_HTTPS'|'FIXTURE'};
type Obj=Record<string,unknown>;
const object=(x:unknown):Obj|null=>x!==null&&typeof x==='object'&&!Array.isArray(x)?x as Obj:null;
const id=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>0;
const goodName=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9_.-]{1,100}$/.test(x)&&x!=='.'&&x!=='..';
const goodLogin=(x:unknown):x is string=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9-]{0,38}(\[bot\])?$/.test(x);
const blocked=(reason:string):EvidenceResult=>({status:'BLOCKED',reason,acceptanceGranted:false,agentExecutionBound:false,humanPresenceVerified:false,reviewerAgentVerified:false,revalidationRequired:true});

/** Token stays in memory; requests are pinned to GitHub HTTPS, without redirects. */
export class GitHubApiReader implements GitHubReader {
 readonly evidenceSource='GITHUB_HTTPS' as const;
 #token:string;
 constructor(token:string){if(typeof token!=='string'||!token.trim()||/[\r\n]/.test(token))throw new Error('GitHub token gerekli');this.#token=token;}
 async get(path:string):Promise<unknown> {
  if(!path.startsWith('/repos/')||path.startsWith('//')||/[\r\n]/.test(path))throw new Error('Geçersiz API yolu');
  const url=new URL(path,'https://api.github.com');if(url.origin!=='https://api.github.com'||!url.pathname.startsWith('/repos/'))throw new Error('Geçersiz API origin veya yol');
  const response=await fetch(url,{headers:{Accept:'application/vnd.github+json',Authorization:`Bearer ${this.#token}`,'X-GitHub-Api-Version':'2022-11-28','User-Agent':'CodeBears-Evidence'},redirect:'error',signal:AbortSignal.timeout(10000)});
  if(!response.ok || !response.body)throw new Error(`GitHub API HTTP ${response.status}`);
  const reader=response.body.getReader();let size=0;const chunks:Uint8Array[]=[];
  try {while(true){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>2_000_000)throw new Error('GitHub yanıtı çok büyük');chunks.push(r.value);}}finally{reader.releaseLock();}
  return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown;
 }
}

function prData(x:unknown) {
 const p=object(x),head=object(p?.head),base=object(p?.base),repo=object(base?.repo),user=object(p?.user);
 if(!p||!head||!repo||!user||!id(repo.id)||!id(user.id)||typeof head.sha!=='string'||typeof p.state!=='string'||typeof p.draft!=='boolean')return null;
 return {repositoryId:repo.id,producerId:user.id,head:head.sha,state:p.state,draft:p.draft};
}
type Review={id:number;state:string;commitId:string;actorId:number;actorType:string;login:string;submittedAt:string};
function reviewData(x:unknown):Review|null {
 const r=object(x),u=object(r?.user);
 if(!r||!u||!id(r.id)||!id(u.id)||typeof r.state!=='string'||typeof r.commit_id!=='string'||typeof u.type!=='string'||!goodLogin(u.login)||typeof r.submitted_at!=='string'||!Number.isFinite(Date.parse(r.submitted_at)))return null;
 return {id:r.id,state:r.state,commitId:r.commit_id,actorId:u.id,actorType:u.type,login:u.login,submittedAt:r.submitted_at};
}

/** GitHub confirms only account/PR evidence at observation time, not agent execution or full approval. */
export async function verifyGitHubPullRequestEvidence(policy:GitHubReviewPolicy,api:GitHubReader):Promise<EvidenceResult> {
 if(!policy||!goodName(policy.owner)||!goodName(policy.repo)||!id(policy.pullNumber)||!id(policy.repositoryId)||!id(policy.producerId)||!id(policy.reviewerBotId)||!id(policy.humanId)||!/^([a-f0-9]{40}|[a-f0-9]{64})$/.test(policy.expectedHead)||new Set([policy.producerId,policy.reviewerBotId,policy.humanId]).size!==3)return blocked('INVALID_POLICY');
 const root=`/repos/${encodeURIComponent(policy.owner)}/${encodeURIComponent(policy.repo)}`,pull=`${root}/pulls/${policy.pullNumber}`;
 try {
  const first=prData(await api.get(pull));
  if(!first||first.state!=='open'||first.draft||first.repositoryId!==policy.repositoryId||first.producerId!==policy.producerId||first.head!==policy.expectedHead)return blocked('PR_NOT_CURRENT_OR_BOUND');
  const all:Review[]=[];let complete=false;
  for(let page=1;page<=10;page++){
   const batch=await api.get(`${pull}/reviews?per_page=100&page=${page}`);
   if(!Array.isArray(batch)||batch.length>100)return blocked('REVIEW_DATA_INVALID');
   for(const raw of batch){const r=reviewData(raw);if(r)all.push(r);else if(object(raw)?.state!=='PENDING')return blocked('REVIEW_DATA_INVALID');}
   if(batch.length<100){complete=true;break;}
  }
  if(!complete)return blocked('REVIEW_PAGINATION_INCOMPLETE');
  const latest=(actorId:number)=>all.filter(r=>r.actorId===actorId).sort((a,b)=>Date.parse(b.submittedAt)-Date.parse(a.submittedAt)||b.id-a.id)[0];
  const bot=latest(policy.reviewerBotId),human=latest(policy.humanId);
  if(!bot||!human||bot.actorType!=='Bot'||human.actorType!=='User'||bot.state!=='APPROVED'||human.state!=='APPROVED'||bot.commitId!==policy.expectedHead||human.commitId!==policy.expectedHead)return blocked('REVIEW_OR_HUMAN_APPROVAL_NOT_CURRENT');
  for(const actor of [bot,human]) {
   const permission=object(await api.get(`${root}/collaborators/${encodeURIComponent(actor.login)}/permission`)),user=object(permission?.user);
   if(!permission||!user||user.id!==actor.actorId||!['admin','write'].includes(String(permission.permission)))return blocked('ACTOR_PERMISSION_NOT_VERIFIED');
  }
  const last=prData(await api.get(pull));
  if(!last||last.state!=='open'||last.draft||last.repositoryId!==first.repositoryId||last.producerId!==first.producerId||last.head!==first.head)return blocked('PR_CHANGED_DURING_CHECK');
  return {status:'EVIDENCE_CONFIRMED',reason:'GITHUB_ACCOUNT_AND_REVIEW_SNAPSHOT_ONLY',acceptanceGranted:false,agentExecutionBound:false,humanPresenceVerified:false,reviewerAgentVerified:false,revalidationRequired:true,evidenceSource:api.evidenceSource};
 } catch {return blocked('GITHUB_EVIDENCE_UNAVAILABLE');}
}
