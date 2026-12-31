import {createHash} from 'node:crypto';
import type {DatabaseSync} from 'node:sqlite';
import {inspectRuntimeOutput} from './runtime-adapters.mjs';
import {saveUsageObservation} from './usage-observations.mjs';
import {captureUsageTelemetry} from './telemetry.mjs';

/** Import user-supplied process output without treating it as trusted runtime evidence. */
export async function importRuntimeUsage(db:DatabaseSync,jobId:string,stage:string,runtime:string,stdout:string) {
 if(!['planning','implementation','review'].includes(stage))throw new Error('Geçerli aşama gerekli');
 const parsed=inspectRuntimeOutput(runtime,stdout);
 if(!parsed.terminalSuccess||!parsed.platformSession||parsed.usage==='UNKNOWN')throw new Error('Tek oturum, terminal çıktı ve kullanım verisi gerekli');
 const digest=createHash('sha256').update(stdout).digest('hex');
 const id=`user-jsonl:${digest}`;
 const saved=saveUsageObservation(db,{id,jobId,granularity:'turn_total',sessionId:parsed.platformSession,turnId:id,provider:'runtime_unknown',model:'UNKNOWN',stage:stage as 'planning'|'implementation'|'review',source:'USER_IMPORTED',usage:parsed.usage});
 let telemetry:unknown;
 try{telemetry=await captureUsageTelemetry(db,id);}catch{telemetry={status:'UNAVAILABLE',exportMode:'LOCAL_SQLITE',modelCallVerified:false};}
 return {...saved,telemetry,source:'USER_IMPORTED',runtime,modelCallVerified:false,acceptanceGranted:false} as const;
}
