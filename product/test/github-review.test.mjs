import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyGitHubPullRequestEvidence, GitHubApiReader } from '../dist/github-review-evidence.mjs';

const sha='a'.repeat(40);
const policy={owner:'example',repo:'project',pullNumber:4,repositoryId:7,expectedHead:sha,producerId:1,reviewerBotId:2,humanId:3};
function fixture(options={}){
 let pullReads=0;
 const pr={state:'open',draft:false,head:{sha},base:{repo:{id:7}},user:{id:1}};
 const reviews=[
  {id:10,state:'APPROVED',commit_id:sha,submitted_at:'2026-01-01T00:00:00Z',user:{id:2,type:'Bot',login:'reviewer[bot]'}},
  {id:11,state:'APPROVED',commit_id:sha,submitted_at:'2026-01-02T00:00:00Z',user:{id:3,type:'User',login:'human'}}
 ];
 return {evidenceSource:'FIXTURE',async get(path){
  if(options.fail)throw Error('network');
  if(path.endsWith('/pulls/4')){pullReads++;return options.changed && pullReads>1?{...pr,head:{sha:'b'.repeat(40)}}:pr;}
  if(path.includes('/reviews?'))return options.reviews??reviews;
  if(path.includes('reviewer%5Bbot%5D/permission'))return {permission:options.botPermission??'write',user:{id:2}};
  if(path.includes('/human/permission'))return {permission:'admin',user:{id:3}};
  throw Error('unexpected path');
 }};
}
test('GitHub evidence is bound to two different authorized actors and never grants acceptance',async()=>{
 const r=await verifyGitHubPullRequestEvidence(policy,fixture());
 assert.equal(r.status,'EVIDENCE_CONFIRMED');assert.equal(r.evidenceSource,'FIXTURE');assert.equal(r.acceptanceGranted,false);assert.equal(r.agentExecutionBound,false);assert.equal(r.humanPresenceVerified,false);assert.equal(r.reviewerAgentVerified,false);assert.equal(r.revalidationRequired,true);
});
test('GitHub evidence fails closed on stale or missing identity and permission',async()=>{
 assert.equal((await verifyGitHubPullRequestEvidence({...policy,humanId:2},fixture())).reason,'INVALID_POLICY');
 assert.equal((await verifyGitHubPullRequestEvidence({...policy,expectedHead:'b'.repeat(40)},fixture())).reason,'PR_NOT_CURRENT_OR_BOUND');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({changed:true}))).reason,'PR_CHANGED_DURING_CHECK');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({botPermission:'read'}))).reason,'ACTOR_PERMISSION_NOT_VERIFIED');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({reviews:[]}))).reason,'REVIEW_OR_HUMAN_APPROVAL_NOT_CURRENT');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({fail:true}))).reason,'GITHUB_EVIDENCE_UNAVAILABLE');
 assert.throws(()=>new GitHubApiReader(''));
});
test('dismissed, stale or incomplete reviews do not pass',async()=>{
 const bot={id:10,state:'APPROVED',commit_id:sha,submitted_at:'2026-01-01T00:00:00Z',user:{id:2,type:'Bot',login:'reviewer[bot]'}};
 const human={id:11,state:'APPROVED',commit_id:sha,submitted_at:'2026-01-02T00:00:00Z',user:{id:3,type:'User',login:'human'}};
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({reviews:[bot,human,{...human,id:12,state:'DISMISSED',submitted_at:'2026-01-03T00:00:00Z'}]}))).status,'BLOCKED');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({reviews:[bot,{...human,commit_id:'b'.repeat(40)}]}))).status,'BLOCKED');
 assert.equal((await verifyGitHubPullRequestEvidence(policy,fixture({reviews:Array(100).fill(bot)}))).reason,'REVIEW_PAGINATION_INCOMPLETE');
});
test('GitHub reader pins origin, rejects traversal and never includes token in errors',async()=>{
 const original=globalThis.fetch;let called=0;
 try {
  globalThis.fetch=async(url,options)=>{called++;assert.equal(url.origin,'https://api.github.com');assert.equal(options.redirect,'error');return new Response('{"ok":true}',{status:200});};
  const reader=new GitHubApiReader('fixture-secret');
  assert.deepEqual(await reader.get('/repos/a/b/pulls/1'),{ok:true});assert.equal(called,1);
  await assert.rejects(()=>reader.get('/repos/../../user'));assert.equal(called,1);
  globalThis.fetch=async()=>new Response('',{status:401});
  await assert.rejects(()=>reader.get('/repos/a/b/pulls/1'),e=>!e.message.includes('fixture-secret'));
 } finally {globalThis.fetch=original;}
});
