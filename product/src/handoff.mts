import { createHash } from 'node:crypto';
import type { DatabaseSync } from 'node:sqlite';
import { getJob, getDraftSpec, getDraftPlan } from './store.mjs';
import { inspectProject } from './project-map.mjs';
import type { WorkstationConfig } from './config.mjs';
import {assertCurrentStory} from './feature-plan.mjs';

/** Produce portable planning data; it never authorizes or starts a platform. */
export function draftHandoff(db: DatabaseSync, id: string, config: WorkstationConfig) {
  const job=getJob(db,id), spec=getDraftSpec(db,id);
  if (!job || !spec || job.state!=='DRAFT' || typeof job.project_id!=='string') throw new Error('Handoff için spec içeren DRAFT iş gerekli');
  const project=inspectProject(db,job.project_id);
  const storyContext=assertCurrentStory(db,id);
  const payload={schemaVersion:2, job, spec, plan:getDraftPlan(db,id), ...(storyContext?{storyContext}:{}), project, routes:config.routes, execution:'DISABLED', approval:'NOT_GRANTED'} as const;
  return {...payload, contentHash:createHash('sha256').update(JSON.stringify(payload)).digest('hex')};
}
