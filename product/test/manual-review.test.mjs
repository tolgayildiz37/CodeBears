import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {openStore,registerProject,createJob,setDraftSpec} from '../dist/store.mjs';
import {recordManualReview,manualReviewReport} from '../dist/manual-review.mjs';
import {getLesson,recordLessonReview} from '../dist/vault.mjs';
function setup(){const root=mkdtempSync(join(tmpdir(),'cb-manual-review-')),repo=join(root,'repo'),home=join(root,'home');execFileSync('git',['init','--quiet',repo]);const db=openStore(home),p=registerProject(db,repo),job=createJob(db,p.id,'review');setDraftSpec(db,job.id,0,{scope:'test',acceptanceCriteria:['review']});return {root,home,db,job};}
const f=(fingerprint,severity='HIGH',adjudication='confirmed')=>({fingerprint,severity,adjudication,summary:'reported finding'});
const review=(round,findings,other={})=>({round,artifactHash:'a'.repeat(64),producer:'codex-session-a',reviewer:'opencode-session-b',result:'FAIL',findings,...other});
test('manual review is a user report; deduplicates findings and warns at five without accepting',()=>{
 const {db,job}=setup();try {
  assert.throws(()=>recordManualReview(db,job.id,1,review(1,[],{reviewer:'codex-session-a'}),5));
  assert.throws(()=>recordManualReview(db,job.id,0,review(1,[]),5),/güncel/i);
  const first=recordManualReview(db,job.id,1,review(1,[f('1'),f('2'),f('3')]),5);assert.equal(first.warning,false);assert.equal(first.independentIdentityVerified,false);assert.equal(first.lessonCandidates.length,3);
  const second=recordManualReview(db,job.id,1,review(2,[f('1'),f('4','CRITICAL'),f('5')],{artifactHash:'b'.repeat(64)}),5);
  assert.equal(second.highCriticalCount,5);assert.equal(second.warning,true);assert.equal(second.acceptanceGranted,false);assert.equal(second.artifactVerified,false);
  assert.throws(()=>recordManualReview(db,job.id,1,review(2,[]),5),/sırası/);
  setDraftSpec(db,job.id,1,{scope:'updated',acceptanceCriteria:['review']});assert.equal(manualReviewReport(db,job.id,5).rounds.length,0);
 }finally{db.close();}
});
test('later disputed finding invalidates a locally reviewed lesson',()=>{
 const {db,job}=setup();try {
  const first=recordManualReview(db,job.id,1,review(1,[f('1')]),5),project=job.project_id,id=first.lessonCandidates[0],lesson=getLesson(db,project,id);
  recordLessonReview(db,project,id,{digest:lesson.digest,decision:'REVIEWED',reviewer:'user',evidence:'local'});
  assert.equal(getLesson(db,project,id).reviewStatus,'LOCALLY_REVIEWED');
  recordManualReview(db,job.id,1,review(2,[f('1','HIGH','false_positive')]),5);
  assert.equal(getLesson(db,project,id).reviewStatus,'STALE');assert.equal(manualReviewReport(db,job.id,5).highCriticalCount,0);
 }finally{db.close();}
});
test('manual review works through CLI without granting acceptance',()=>{
 const {root,home,db,job}=setup();db.close();const cli=fileURLToPath(new URL('../dist/cli.mjs',import.meta.url)),file=join(root,'review.json');writeFileSync(file,JSON.stringify(review(1,[f('1')])));
 const run=(...args)=>JSON.parse(execFileSync(process.execPath,[cli,'--home',home,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe']}));
 assert.equal(run('manual-review-record',job.id,'1',file).source,'USER_REPORTED');assert.equal(run('manual-review-report',job.id).rounds.length,1);
});
