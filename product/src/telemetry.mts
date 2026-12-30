import {ROOT_CONTEXT,trace} from '@opentelemetry/api';
import {TracerProvider,InMemorySpanExporter,SimpleSpanProcessor} from '@opentelemetry/sdk-trace';
import {MeterProvider,InMemoryMetricExporter,PeriodicExportingMetricReader,AggregationTemporality} from '@opentelemetry/sdk-metrics';
import type {DatabaseSync} from 'node:sqlite';
import {getUsageObservation} from './usage-observations.mjs';

/** An explicit local diagnostic sample; it is not a persistent exporter or proof of a live call. */
export async function sampleUsageTelemetry(db:DatabaseSync,id:string) {
 const row=getUsageObservation(db,id);if(!row)throw new Error('Kullanım kaydı bulunamadı');
 const spans=new InMemorySpanExporter(),tracerProvider=new TracerProvider({spanProcessors:[new SimpleSpanProcessor({exporter:spans})]});
 const metrics=new InMemoryMetricExporter(AggregationTemporality.CUMULATIVE);
 const reader=new PeriodicExportingMetricReader({exporter:metrics,exportIntervalMillis:60000});
 const meterProvider=new MeterProvider({readers:[reader]});
 try {
  const tracer=tracerProvider.getTracer('codebears.usage','1.0.0');
  const job=tracer.startSpan('codebears.job.context',{attributes:{'codebears.job.id':row.job_id}});
  const stage=tracer.startSpan('codebears.stage.context',{attributes:{'codebears.stage':row.stage}},trace.setSpan(ROOT_CONTEXT,job));
  const span=tracer.startSpan('codebears.usage.ingest',{attributes:{'codebears.usage.source':row.source,'codebears.usage.granularity':row.granularity,'gen_ai.provider.name':row.provider,'gen_ai.request.model':row.model}},trace.setSpan(ROOT_CONTEXT,stage));
  for(const [key,value] of [['gen_ai.usage.input_tokens',row.input_tokens],['gen_ai.usage.output_tokens',row.output_tokens],['gen_ai.usage.cache_read.input_tokens',row.cache_read],['gen_ai.usage.cache_creation.input_tokens',row.cache_write],['gen_ai.usage.reasoning.output_tokens',row.reasoning]] as const)if(value!==null)span.setAttribute(key,value);
  span.addEvent('codebears.usage.observed',{'codebears.usage.source':row.source});span.end();stage.end();job.end();
  if(row.granularity==='per_model_call') {
   const histogram=meterProvider.getMeter('codebears.usage','1.0.0').createHistogram('gen_ai.client.token.usage',{unit:'{token}'});
   for(const [type,value] of [['input',row.input_tokens],['output',row.output_tokens]] as const)if(value!==null)histogram.record(value,{'gen_ai.provider.name':row.provider,'gen_ai.token.type':type,'codebears.usage.source':row.source});
  }
  await tracerProvider.forceFlush();await meterProvider.forceFlush();
  const finished=spans.getFinishedSpans(),exported=metrics.getMetrics();
  return {source:row.source,granularity:row.granularity,exportMode:'IN_MEMORY_ONLY',modelCallVerified:false,
   spans:finished.map(s=>({name:s.name,traceId:s.spanContext().traceId,spanId:s.spanContext().spanId,parentSpanId:s.parentSpanContext?.spanId??null,attributes:s.attributes})),
   metrics:exported.flatMap(r=>r.scopeMetrics.flatMap(s=>s.metrics.map(m=>({name:m.descriptor.name,dataPoints:m.dataPoints}))))} as const;
 } finally {await meterProvider.shutdown();await tracerProvider.shutdown();}
}

/** Persists a local diagnostic once per observation revision; no external export. */
export async function captureUsageTelemetry(db:DatabaseSync,id:string) {
 const row=getUsageObservation(db,id);if(!row)throw new Error('Kullanım kaydı bulunamadı');
 const sample=await sampleUsageTelemetry(db,id);
 db.exec('BEGIN IMMEDIATE');
 try {
  const current=getUsageObservation(db,id);if(!current||current.revision!==row.revision)throw new Error('Kullanım revision değişti; yeniden deneyin');
  const result=db.prepare('INSERT OR IGNORE INTO telemetry_samples(observation_id,revision,sample_json,captured_at) VALUES(?,?,?,?)').run(id,row.revision,JSON.stringify(sample),new Date().toISOString());
  db.exec('COMMIT');return {id,revision:row.revision,status:result.changes?'CAPTURED':'EXISTING',exportMode:'LOCAL_SQLITE',modelCallVerified:false} as const;
 } catch(e) {db.exec('ROLLBACK');throw e;}
}
export function usageTelemetryHistory(db:DatabaseSync,id:string) {
 if(!getUsageObservation(db,id))throw new Error('Kullanım kaydı bulunamadı');
 const rows=db.prepare('SELECT revision,sample_json,captured_at FROM telemetry_samples WHERE observation_id=? ORDER BY revision').all(id);
 return {id,exportMode:'LOCAL_SQLITE',modelCallVerified:false,samples:rows.map(row=>({revision:row.revision,capturedAt:row.captured_at,sample:JSON.parse(String(row.sample_json))}))} as const;
}
