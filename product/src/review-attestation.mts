import {createPublicKey,verify} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {getJob} from './store.mjs';
import {hashText} from './prompt-contract.mjs';

type Principal={id:string;publicKey:string};
type Policy={producer:Principal;reviewer:Principal};

function normalizePrincipal(principal:Principal){
 if(!principal||typeof principal.id!=='string'||! /^[A-Za-z0-9._:@-]{1,128}$/.test(principal.id)||typeof principal.publicKey!=='string'||principal.publicKey.length>2048)throw new Error('Geçerli principal ve Ed25519 public key gerekli');
 const key=createPublicKey(principal.publicKey);
 if(key.asymmetricKeyType!=='ed25519')throw new Error('Ed25519 public key gerekli');
 const publicKey=key.export({format:'pem',type:'spki'}).toString();
 return {id:principal.id,publicKey,fingerprint:hashText(key.export({format:'der',type:'spki'}).toString('base64'))};
}

export function enrollReviewPolicy(db:DatabaseSync,jobId:string,revision:number,policy:Policy){
 const producer=normalizePrincipal(policy?.producer),reviewer=normalizePrincipal(policy?.reviewer);
 if(producer.id===reviewer.id||producer.fingerprint===reviewer.fingerprint)throw new Error('Farklı principal ve public key gerekli');
 const value={version:1,producer,reviewer,authority:'LOCAL_OPERATOR_ENROLLED_KEYS'};
 const serialized=JSON.stringify(value),policyHash=hashText(serialized);
 db.exec('BEGIN IMMEDIATE');try{
  const job=getJob(db,jobId);
  if(!job||job.revision!==revision||!['DRAFT','READY'].includes(String(job.state))||db.prepare('SELECT 1 FROM live_codex_runs WHERE job_id=?').get(jobId))throw new Error('Yürütme öncesi güncel iş gerekli');
  db.prepare('INSERT INTO review_attestation_policies VALUES(?,?,?,?,?)').run(jobId,revision,serialized,policyHash,new Date().toISOString());
  db.exec('COMMIT');return {jobId,revision,policyHash,authority:value.authority,producer:producer.id,reviewer:reviewer.id,acceptanceGranted:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}

function policyFor(db:DatabaseSync,jobId:string){
 const row=db.prepare('SELECT * FROM review_attestation_policies WHERE job_id=?').get(jobId);
 if(!row)return null;
 const serialized=String(row.policy_json);
 if(hashText(serialized)!==row.policy_hash)throw new Error('Review policy hash uyuşmuyor');
 return {policy:JSON.parse(serialized) as {producer:ReturnType<typeof normalizePrincipal>;reviewer:ReturnType<typeof normalizePrincipal>},hash:String(row.policy_hash)};
}

export function reviewAttestationPacket(db:DatabaseSync,jobId:string,revision:number){
 const configured=policyFor(db,jobId),job=getJob(db,jobId);
 if(!configured||!job||job.revision!==revision||job.state!=='AWAITING_HUMAN')throw new Error('Güncel insan kararı bekleyen ve policy kayıtlı iş gerekli');
 const evidence=db.prepare("SELECT r.reviewer_run_id,r.producer_run_id,r.artifact_hash,r.output_hash,r.result,p.output_hash AS producer_output_hash,p.platform_session AS producer_session,q.platform_session AS reviewer_session,p.runtime AS producer_runtime,q.runtime AS reviewer_runtime,v.manifest_hash FROM live_review_observations r JOIN live_codex_runs p ON p.id=r.producer_run_id JOIN live_codex_runs q ON q.id=r.reviewer_run_id JOIN live_verification_evidence v ON v.producer_run_id=p.id AND v.artifact_hash=r.artifact_hash AND v.all_passed=1 JOIN live_test_results t ON t.producer_run_id=p.id AND t.artifact_hash=r.artifact_hash AND t.exit_code=0 WHERE r.job_id=? AND r.job_revision=? AND r.result='PASS' ORDER BY r.rowid DESC LIMIT 1").get(jobId,revision-1);
 if(!evidence||Object.values(evidence).some(value=>typeof value!=='string'||!value))throw new Error('Güncel tam canlı review ve verification kanıtı gerekli');
 const base={version:1,jobId,revision,policyHash:configured.hash,evidence};
 return {policyHash:configured.hash,producerPayload:JSON.stringify({...base,role:'producer',principal:configured.policy.producer.id}),reviewerPayload:JSON.stringify({...base,role:'reviewer',principal:configured.policy.reviewer.id}),authority:'LOCAL_OPERATOR_ENROLLED_KEYS',acceptanceGranted:false};
}

function validSignature(publicKey:string,payload:string,signature:unknown){
 return typeof signature==='string'&&/^[A-Za-z0-9+/]{86}==$/.test(signature)&&verify(null,Buffer.from(payload),publicKey,Buffer.from(signature,'base64'));
}

export function recordReviewAttestation(db:DatabaseSync,jobId:string,revision:number,signatures:{producer:string;reviewer:string}){
 db.exec('BEGIN IMMEDIATE');try{
  const packet=reviewAttestationPacket(db,jobId,revision),configured=policyFor(db,jobId)!;
  if(!validSignature(configured.policy.producer.publicKey,packet.producerPayload,signatures?.producer)||!validSignature(configured.policy.reviewer.publicKey,packet.reviewerPayload,signatures?.reviewer))throw new Error('Review attestation imzası geçersiz');
  db.prepare('INSERT INTO review_attestations VALUES(?,?,?,?,?,?,?)').run(jobId,revision,packet.policyHash,hashText(packet.producerPayload+'\n'+packet.reviewerPayload),signatures.producer,signatures.reviewer,new Date().toISOString());
  db.exec('COMMIT');return {jobId,revision,policyHash:packet.policyHash,distinctKeyAttestationVerified:true,authority:packet.authority,acceptanceGranted:false};
 }catch(e){db.exec('ROLLBACK');throw e;}
}

/** Called within the human acceptance transaction; preserve the existing local path for unenrolled jobs. */
export function requireReviewAttestation(db:DatabaseSync,jobId:string,revision:number,artifact:string){
 const configured=policyFor(db,jobId);if(!configured)return false;
 const packet=reviewAttestationPacket(db,jobId,revision),row=db.prepare('SELECT * FROM review_attestations WHERE job_id=? AND job_revision=?').get(jobId,revision);
 if(!row||row.policy_hash!==packet.policyHash||row.payload_hash!==hashText(packet.producerPayload+'\n'+packet.reviewerPayload)||JSON.parse(packet.producerPayload).evidence.artifact_hash!==artifact||!validSignature(configured.policy.producer.publicKey,packet.producerPayload,row.producer_signature)||!validSignature(configured.policy.reviewer.publicKey,packet.reviewerPayload,row.reviewer_signature))throw new Error('Güncel iki ayrı key attestation gerekli');
 return true;
}
