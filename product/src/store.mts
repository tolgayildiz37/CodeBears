import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, realpathSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export function openStore(home: string): DatabaseSync {
  if (!home || !resolve(home)) throw new Error('Çalışma alanı yolu gerekli');
  mkdirSync(home, { recursive: true });
  const db = new DatabaseSync(join(resolve(home), 'codebears.sqlite'));
  db.exec(`PRAGMA busy_timeout=10000; PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, name TEXT NOT NULL, path TEXT NOT NULL UNIQUE, git_common_dir TEXT NOT NULL, registered_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), title TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS job_specs(job_id TEXT PRIMARY KEY REFERENCES jobs(id), schema_version INTEGER NOT NULL, scope TEXT NOT NULL, acceptance_json TEXT NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS job_plans(job_id TEXT PRIMARY KEY REFERENCES jobs(id), schema_version INTEGER NOT NULL, steps_json TEXT NOT NULL, revision INTEGER NOT NULL, updated_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS job_readiness(job_id TEXT PRIMARY KEY REFERENCES jobs(id), job_revision INTEGER NOT NULL, spec_hash TEXT NOT NULL, policy TEXT NOT NULL, risk TEXT NOT NULL, limits_json TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS job_artifacts(job_id TEXT NOT NULL REFERENCES jobs(id), revision INTEGER NOT NULL, kind TEXT NOT NULL, content_json TEXT NOT NULL, recorded_at TEXT NOT NULL, PRIMARY KEY(job_id,revision,kind));
    CREATE TABLE IF NOT EXISTS feature_plan_revisions(project_id TEXT NOT NULL REFERENCES projects(id),feature_id TEXT NOT NULL,revision INTEGER NOT NULL,prd_json TEXT NOT NULL,design_json TEXT,created_at TEXT NOT NULL,PRIMARY KEY(project_id,feature_id,revision));
    CREATE TABLE IF NOT EXISTS feature_story_jobs(job_id TEXT PRIMARY KEY REFERENCES jobs(id),project_id TEXT NOT NULL,feature_id TEXT NOT NULL,feature_revision INTEGER NOT NULL,story_id TEXT NOT NULL,story_json TEXT NOT NULL,UNIQUE(project_id,feature_id,feature_revision,story_id),FOREIGN KEY(project_id,feature_id,feature_revision) REFERENCES feature_plan_revisions(project_id,feature_id,revision));
    CREATE TABLE IF NOT EXISTS worktrees(id TEXT PRIMARY KEY, job_id TEXT NOT NULL UNIQUE REFERENCES jobs(id), path TEXT NOT NULL UNIQUE, commit_hash TEXT NOT NULL, state TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS worktree_sources(worktree_id TEXT PRIMARY KEY REFERENCES worktrees(id), branch TEXT, dirty INTEGER NOT NULL, status_hash TEXT NOT NULL, map_hash TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS worktree_operation_receipts(worktree_id TEXT PRIMARY KEY REFERENCES worktrees(id), operation TEXT NOT NULL, outcome TEXT NOT NULL, commit_hash TEXT NOT NULL, completed_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS worktree_reconciliations(id INTEGER PRIMARY KEY AUTOINCREMENT, worktree_id TEXT NOT NULL REFERENCES worktrees(id), previous_state TEXT NOT NULL, new_state TEXT NOT NULL, commit_hash TEXT NOT NULL, observed_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS isolated_checkouts(id TEXT PRIMARY KEY, worktree_id TEXT NOT NULL UNIQUE REFERENCES worktrees(id), path TEXT NOT NULL UNIQUE, image_id TEXT NOT NULL, state TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS fixture_adapter_runs(id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), runtime TEXT NOT NULL, state TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS offline_adapter_runs(id TEXT PRIMARY KEY,job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,stage TEXT NOT NULL,runtime TEXT NOT NULL,image_id TEXT NOT NULL,state TEXT NOT NULL,session_id TEXT NOT NULL,commit_hash TEXT NOT NULL,output_hash TEXT,usage_json TEXT,created_at TEXT NOT NULL,finished_at TEXT);
    CREATE TABLE IF NOT EXISTS offline_write_grants(job_id TEXT PRIMARY KEY REFERENCES jobs(id),job_revision INTEGER NOT NULL,worktree_id TEXT NOT NULL REFERENCES worktrees(id),base_artifact TEXT NOT NULL,created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_codex_runs(id TEXT PRIMARY KEY,job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,stage TEXT NOT NULL,state TEXT NOT NULL,worktree_id TEXT NOT NULL,commit_hash TEXT NOT NULL,artifact_before TEXT NOT NULL,artifact_after TEXT,platform_session TEXT,output_hash TEXT,created_at TEXT NOT NULL,finished_at TEXT);
    CREATE INDEX IF NOT EXISTS live_codex_job ON live_codex_runs(job_id,job_revision,state);
    CREATE TABLE IF NOT EXISTS stage_context_evidence(run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),prompt_role TEXT NOT NULL,prompt_version TEXT NOT NULL,prompt_hash TEXT NOT NULL,rendered_hash TEXT NOT NULL,manifest_json TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_planning_checkpoints(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,run_id TEXT NOT NULL REFERENCES live_codex_runs(id),artifact_hash TEXT NOT NULL,summary TEXT NOT NULL,summary_hash TEXT NOT NULL,config_hash TEXT NOT NULL,started_at TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS live_loop_resume_claims(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,claimed_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS live_verification_checkpoints(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,producer_run_id TEXT NOT NULL REFERENCES live_codex_runs(id),artifact_hash TEXT NOT NULL,manifest_hash TEXT NOT NULL,run_count INTEGER NOT NULL,config_hash TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS live_verification_resume_claims(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,claimed_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS live_tool_observations(run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),output_hash TEXT NOT NULL,summary_json TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_isolation_evidence(run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),profile_json TEXT NOT NULL,volume_name TEXT NOT NULL,agent_id TEXT,broker_id TEXT,state TEXT NOT NULL,exit_code INTEGER,terminal_verified INTEGER NOT NULL DEFAULT 0,cleanup_status TEXT,created_at TEXT NOT NULL,finished_at TEXT);
    CREATE TABLE IF NOT EXISTS live_codex_receipts(run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),job_id TEXT NOT NULL,job_revision INTEGER NOT NULL,stage TEXT NOT NULL,worktree_id TEXT NOT NULL,commit_hash TEXT NOT NULL,artifact_before TEXT NOT NULL,artifact_after TEXT NOT NULL,platform_session TEXT NOT NULL,output_hash TEXT NOT NULL,usage_json TEXT,exit_code INTEGER NOT NULL,observed_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_codex_executable_evidence(run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),executable_path TEXT NOT NULL,sha256 TEXT NOT NULL,signer_thumbprint TEXT NOT NULL,observed_before TEXT NOT NULL,observed_after TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_review_observations(reviewer_run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),producer_run_id TEXT NOT NULL REFERENCES live_codex_runs(id),job_id TEXT NOT NULL,job_revision INTEGER NOT NULL,artifact_hash TEXT NOT NULL,output_hash TEXT NOT NULL,result TEXT NOT NULL,findings_json TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS live_test_results(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,producer_run_id TEXT NOT NULL REFERENCES live_codex_runs(id),artifact_hash TEXT NOT NULL,command_json TEXT NOT NULL,exit_code INTEGER NOT NULL,output TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision,producer_run_id));
    CREATE TABLE IF NOT EXISTS live_verification_evidence(producer_run_id TEXT PRIMARY KEY REFERENCES live_codex_runs(id),artifact_hash TEXT NOT NULL,manifest_hash TEXT NOT NULL,gates_json TEXT NOT NULL,all_passed INTEGER NOT NULL,recorded_at TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS offline_adapter_job ON offline_adapter_runs(job_id,job_revision,state);
    CREATE TABLE IF NOT EXISTS fixture_reviews(job_id TEXT NOT NULL REFERENCES jobs(id), round INTEGER NOT NULL, artifact_hash TEXT NOT NULL, findings_json TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(job_id,round));
    CREATE TABLE IF NOT EXISTS fixture_review_flow(job_id TEXT NOT NULL REFERENCES jobs(id), round INTEGER NOT NULL, job_revision INTEGER NOT NULL, artifact_hash TEXT NOT NULL, policy_hash TEXT NOT NULL, producer TEXT NOT NULL, reviewer TEXT NOT NULL, review_state TEXT NOT NULL, review_evidence TEXT, human_decision TEXT, human_ref TEXT, created_at TEXT NOT NULL, PRIMARY KEY(job_id,round));
    CREATE TABLE IF NOT EXISTS fixture_evaluations(id TEXT PRIMARY KEY, job_id TEXT NOT NULL UNIQUE REFERENCES jobs(id), job_revision INTEGER NOT NULL, initial_artifact TEXT NOT NULL, policy_hash TEXT NOT NULL, category TEXT NOT NULL, model TEXT NOT NULL, model_version TEXT NOT NULL, provider TEXT NOT NULL, runtime TEXT NOT NULL, rubric_version TEXT NOT NULL, harness_version TEXT NOT NULL, producer TEXT NOT NULL, reviewer TEXT NOT NULL, threshold INTEGER NOT NULL, outcome TEXT, created_at TEXT NOT NULL, completed_at TEXT);
    CREATE TABLE IF NOT EXISTS fixture_evaluation_rounds(evaluation_id TEXT NOT NULL REFERENCES fixture_evaluations(id), round INTEGER NOT NULL, artifact_hash TEXT NOT NULL, result TEXT NOT NULL, findings_json TEXT NOT NULL, created_at TEXT NOT NULL, PRIMARY KEY(evaluation_id,round));
    CREATE TABLE IF NOT EXISTS fixture_workflows(id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), job_revision INTEGER NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL, operation INTEGER NOT NULL, effect_state TEXT NOT NULL, observation TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS fixture_workflow_events(workflow_id TEXT NOT NULL REFERENCES fixture_workflows(id), revision INTEGER NOT NULL, event TEXT NOT NULL, from_state TEXT, to_state TEXT NOT NULL, details_json TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY(workflow_id,revision));
    CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, job_id TEXT NOT NULL REFERENCES jobs(id), revision INTEGER NOT NULL, event TEXT NOT NULL, at TEXT NOT NULL, UNIQUE(job_id,revision));
    CREATE TABLE IF NOT EXISTS findings(id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), fingerprint TEXT NOT NULL, severity TEXT NOT NULL, status TEXT NOT NULL, UNIQUE(job_id,fingerprint));
    CREATE TABLE IF NOT EXISTS usage_events(id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), provider TEXT NOT NULL, source TEXT NOT NULL, input_tokens INTEGER, output_tokens INTEGER, cache_read INTEGER, cache_write INTEGER, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS usage_observations(id TEXT PRIMARY KEY, job_id TEXT NOT NULL REFERENCES jobs(id), granularity TEXT NOT NULL, session_id TEXT NOT NULL, turn_id TEXT NOT NULL, request_id TEXT NOT NULL, provider TEXT NOT NULL, model TEXT NOT NULL, stage TEXT NOT NULL, source TEXT NOT NULL, revision INTEGER NOT NULL, input_tokens INTEGER, output_tokens INTEGER, cache_read INTEGER, cache_write INTEGER, reasoning INTEGER, recorded_at TEXT NOT NULL, UNIQUE(job_id,granularity,session_id,turn_id,request_id));
    CREATE TABLE IF NOT EXISTS usage_observation_history(observation_id TEXT NOT NULL REFERENCES usage_observations(id), revision INTEGER NOT NULL, normalized_json TEXT NOT NULL, recorded_at TEXT NOT NULL, PRIMARY KEY(observation_id,revision));
    CREATE TABLE IF NOT EXISTS telemetry_samples(observation_id TEXT NOT NULL REFERENCES usage_observations(id), revision INTEGER NOT NULL, sample_json TEXT NOT NULL, captured_at TEXT NOT NULL, PRIMARY KEY(observation_id,revision));
    CREATE TABLE IF NOT EXISTS manual_handoffs(id INTEGER PRIMARY KEY AUTOINCREMENT, job_id TEXT NOT NULL REFERENCES jobs(id), job_revision INTEGER NOT NULL, stage TEXT NOT NULL, runtime TEXT NOT NULL, summary TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(job_id,job_revision,stage));
    CREATE TABLE IF NOT EXISTS manual_review_rounds(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,round INTEGER NOT NULL,artifact_hash TEXT NOT NULL,producer TEXT NOT NULL,reviewer TEXT NOT NULL,result TEXT NOT NULL,findings_json TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision,round));
    CREATE TABLE IF NOT EXISTS manual_completion_evidence(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,artifact_hash TEXT NOT NULL,producer TEXT NOT NULL,reviewer TEXT NOT NULL,review_round INTEGER NOT NULL,test_command_json TEXT NOT NULL,test_exit_code INTEGER NOT NULL,test_output TEXT NOT NULL,created_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS manual_verification_evidence(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,artifact_hash TEXT NOT NULL,manifest_hash TEXT NOT NULL,gates_json TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS offline_review_bindings(reviewer_run_id TEXT PRIMARY KEY REFERENCES offline_adapter_runs(id),producer_run_id TEXT NOT NULL REFERENCES offline_adapter_runs(id),job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,round INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS vault_lessons(id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id), title TEXT NOT NULL, body TEXT NOT NULL, keywords_json TEXT NOT NULL, source TEXT NOT NULL, status TEXT NOT NULL, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS vault_reviews(id INTEGER PRIMARY KEY AUTOINCREMENT, lesson_id TEXT NOT NULL REFERENCES vault_lessons(id), digest TEXT NOT NULL, decision TEXT NOT NULL, reviewer TEXT NOT NULL, evidence TEXT NOT NULL, valid_until TEXT, created_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS vault_fixture_origins(project_id TEXT NOT NULL REFERENCES projects(id), origin TEXT NOT NULL, lesson_id TEXT NOT NULL REFERENCES vault_lessons(id), PRIMARY KEY(project_id,origin));
    CREATE TABLE IF NOT EXISTS vault_manual_origins(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,fingerprint TEXT NOT NULL,lesson_id TEXT NOT NULL REFERENCES vault_lessons(id),PRIMARY KEY(job_id,job_revision,fingerprint));
    CREATE TABLE IF NOT EXISTS engineering_experiments(id TEXT PRIMARY KEY,report_json TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS repo_embedding_cache(project_id TEXT NOT NULL REFERENCES projects(id),model_id TEXT NOT NULL,text_hash TEXT NOT NULL,vector_json TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(project_id,model_id,text_hash));
    CREATE TABLE IF NOT EXISTS live_wave_runs(id TEXT PRIMARY KEY,project_id TEXT NOT NULL REFERENCES projects(id),plan_hash TEXT NOT NULL,state TEXT NOT NULL,created_at TEXT NOT NULL,finished_at TEXT);
    CREATE TABLE IF NOT EXISTS live_wave_members(wave_id TEXT NOT NULL REFERENCES live_wave_runs(id),job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,settings_hash TEXT NOT NULL,state TEXT NOT NULL,result_json TEXT,PRIMARY KEY(wave_id,job_id),UNIQUE(job_id,job_revision));
    CREATE TABLE IF NOT EXISTS job_mcp_references(id TEXT PRIMARY KEY,job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,spec_hash TEXT NOT NULL,stage TEXT NOT NULL,server_id TEXT NOT NULL,tool TEXT NOT NULL,policy_hash TEXT NOT NULL,result_hash TEXT NOT NULL,content_json TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS review_attestation_policies(job_id TEXT PRIMARY KEY REFERENCES jobs(id),enrolled_revision INTEGER NOT NULL,policy_json TEXT NOT NULL,policy_hash TEXT NOT NULL,recorded_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS review_attestations(job_id TEXT NOT NULL REFERENCES jobs(id),job_revision INTEGER NOT NULL,policy_hash TEXT NOT NULL,payload_hash TEXT NOT NULL,producer_signature TEXT NOT NULL,reviewer_signature TEXT NOT NULL,recorded_at TEXT NOT NULL,PRIMARY KEY(job_id,job_revision));
  `);
  // FTS is a derived index; source rows remain the existing SQLite records.
  db.exec('BEGIN IMMEDIATE');
  try {
  const runColumns=db.prepare('PRAGMA table_info(offline_adapter_runs)').all().map(r=>r.name);
  if(!runColumns.includes('artifact_before'))db.exec('ALTER TABLE offline_adapter_runs ADD COLUMN artifact_before TEXT');
  if(!runColumns.includes('artifact_after'))db.exec('ALTER TABLE offline_adapter_runs ADD COLUMN artifact_after TEXT');
  if(!runColumns.includes('platform_session'))db.exec('ALTER TABLE offline_adapter_runs ADD COLUMN platform_session TEXT');
  if(!runColumns.includes('failure_code'))db.exec('ALTER TABLE offline_adapter_runs ADD COLUMN failure_code TEXT');
  if(!runColumns.includes('retry_after_ms'))db.exec('ALTER TABLE offline_adapter_runs ADD COLUMN retry_after_ms INTEGER');
  const liveColumns=db.prepare('PRAGMA table_info(live_codex_runs)').all().map(r=>r.name);
  if(!liveColumns.includes('runtime'))db.exec("ALTER TABLE live_codex_runs ADD COLUMN runtime TEXT NOT NULL DEFAULT 'codex'");
  if(!liveColumns.includes('requested_model'))db.exec('ALTER TABLE live_codex_runs ADD COLUMN requested_model TEXT');
  if(!liveColumns.includes('failure_code'))db.exec('ALTER TABLE live_codex_runs ADD COLUMN failure_code TEXT');
  if(!liveColumns.includes('retry_after_ms'))db.exec('ALTER TABLE live_codex_runs ADD COLUMN retry_after_ms INTEGER');
  const existed=!!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='vault_fts'").get();
  db.exec(`CREATE VIRTUAL TABLE IF NOT EXISTS vault_fts USING fts5(id UNINDEXED,project_id UNINDEXED,title,body,keywords,source,tokenize='unicode61 remove_diacritics 2');
    CREATE TRIGGER IF NOT EXISTS vault_fts_insert AFTER INSERT ON vault_lessons BEGIN INSERT INTO vault_fts(id,project_id,title,body,keywords,source) VALUES(new.id,new.project_id,new.title,new.body,new.keywords_json,new.source); END;
    CREATE TRIGGER IF NOT EXISTS vault_fts_delete AFTER DELETE ON vault_lessons BEGIN DELETE FROM vault_fts WHERE id=old.id; END;
    CREATE TRIGGER IF NOT EXISTS vault_fts_update AFTER UPDATE ON vault_lessons BEGIN DELETE FROM vault_fts WHERE id=old.id; INSERT INTO vault_fts(id,project_id,title,body,keywords,source) VALUES(new.id,new.project_id,new.title,new.body,new.keywords_json,new.source); END;`);
  if(!existed)db.exec('INSERT INTO vault_fts(id,project_id,title,body,keywords,source) SELECT id,project_id,title,body,keywords_json,source FROM vault_lessons');
  db.exec('COMMIT');
  } catch(e) {db.exec('ROLLBACK');db.close();throw e;}
  return db;
}
function git(path: string, ...args: string[]): string {
  return execFileSync('git', ['-C', path, ...args], { encoding: 'utf8', windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}
export function registerProject(db: DatabaseSync, path: string, name?: string) {
  const canonical=realpathSync(resolve(path));
  if (!statSync(canonical).isDirectory()) throw new Error('Proje bir dizin olmalı');
  let top, common;
  try { top=realpathSync(git(canonical, 'rev-parse', '--show-toplevel')); common=realpathSync(resolve(canonical, git(canonical, 'rev-parse', '--git-common-dir'))); }
  catch { throw new Error('Proje erişilebilir bir Git çalışma ağacı olmalı'); }
  const pathKey = (value: string) => process.platform === 'win32' ? value.toLowerCase() : value;
  if (pathKey(top) !== pathKey(canonical)) throw new Error('Proje yolu Git kökü olmalı');
  const id=randomUUID();
  db.prepare('INSERT INTO projects VALUES (?, ?, ?, ?, ?)').run(id, name || canonical, canonical, common, new Date().toISOString());
  return db.prepare('SELECT * FROM projects WHERE id=?').get(id);
}
export function createJob(db: DatabaseSync, projectId: string, title: string) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const job=insertDraftJob(db,projectId,title);
    db.exec('COMMIT');return job;
  } catch (e) { db.exec('ROLLBACK'); throw e; }
}
/** Insert within the caller's transaction, optionally with the initial story spec. */
export function insertDraftJob(db:DatabaseSync,projectId:string,title:string,spec?:JobSpec){
  if(!title?.trim())throw new Error('İş adı gerekli');
  const id=randomUUID(),now=new Date().toISOString();
  db.prepare('INSERT INTO jobs VALUES (?, ?, ?, ?, ?, ?)').run(id,projectId,title.trim(),'DRAFT',spec?1:0,now);
  db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES (?,?,?,?)').run(id,0,'CREATED',now);
  if(spec){
    db.prepare('INSERT INTO job_specs VALUES (?,?,?,?,?)').run(id,1,spec.scope,JSON.stringify(spec.acceptanceCriteria),now);
    db.prepare('INSERT INTO job_artifacts VALUES(?,?,?,?,?)').run(id,1,'SPEC',JSON.stringify(spec),now);
    db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES (?,?,?,?)').run(id,1,'SPEC_UPDATED',now);
  }
  return getJob(db,id)!;
}
export function getJob(db: DatabaseSync,id: string) { return db.prepare('SELECT * FROM jobs WHERE id=?').get(id) ?? null; }
export function getProjects(db: DatabaseSync) { return db.prepare('SELECT * FROM projects ORDER BY registered_at').all(); }
export function getJobs(db: DatabaseSync, projectId?: string) {
  return projectId ? db.prepare('SELECT * FROM jobs WHERE project_id=? ORDER BY created_at, id').all(projectId) : db.prepare('SELECT * FROM jobs ORDER BY created_at, id').all();
}
export interface JobSpec { scope: string; acceptanceCriteria: string[] }
export function setDraftSpec(db: DatabaseSync, id: string, expectedRevision: number, spec: JobSpec) {
  if (!spec || typeof spec.scope!=='string' || !spec.scope.trim() || !Array.isArray(spec.acceptanceCriteria) || !spec.acceptanceCriteria.length || spec.acceptanceCriteria.some(x=>typeof x!=='string'||!x.trim())) throw new Error('Kapsam ve en az bir kabul kriteri gerekli');
  db.exec('BEGIN IMMEDIATE');
  try {
    if(db.prepare('SELECT 1 FROM feature_story_jobs WHERE job_id=?').get(id))throw new Error('Story kapsamı ve kabul kriterleri özellik planından gelir; yeni story oluşturun.');
    const priorSpec=getDraftSpec(db,id), priorPlan=getDraftPlan(db,id);
    const result=db.prepare("UPDATE jobs SET state='DRAFT',revision=revision+1 WHERE id=? AND state IN ('DRAFT','READY') AND revision=?").run(id,expectedRevision);
    if (result.changes !== 1) throw new Error('İş bulunamadı, durum uygun değil veya revision eski');
    const now=new Date().toISOString();
    if(priorSpec)db.prepare('INSERT OR IGNORE INTO job_artifacts VALUES(?,?,?,?,?)').run(id,expectedRevision,'SPEC',JSON.stringify(priorSpec),now);
    if(priorPlan)db.prepare('INSERT OR IGNORE INTO job_artifacts VALUES(?,?,?,?,?)').run(id,expectedRevision,'PLAN',JSON.stringify(priorPlan),now);
    db.prepare('INSERT INTO job_specs(job_id,schema_version,scope,acceptance_json,updated_at) VALUES (?,1,?,?,?) ON CONFLICT(job_id) DO UPDATE SET schema_version=1,scope=excluded.scope,acceptance_json=excluded.acceptance_json,updated_at=excluded.updated_at').run(id,spec.scope.trim(),JSON.stringify(spec.acceptanceCriteria),now);
    db.prepare('INSERT INTO job_artifacts VALUES(?,?,?,?,?)').run(id,expectedRevision+1,'SPEC',JSON.stringify({scope:spec.scope.trim(),acceptanceCriteria:spec.acceptanceCriteria}),now);
    db.prepare('DELETE FROM job_plans WHERE job_id=?').run(id);
    db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES (?,?,?,?)').run(id,expectedRevision+1,'SPEC_UPDATED',now);
    db.exec('COMMIT');return getJob(db,id);
  } catch(e) {db.exec('ROLLBACK');throw e;}
}
export function getDraftSpec(db: DatabaseSync, id:string): JobSpec | null {
  const row=db.prepare('SELECT scope,acceptance_json FROM job_specs WHERE job_id=?').get(id);
  if (!row || typeof row.scope!=='string' || typeof row.acceptance_json!=='string') return null;
  return {scope:row.scope,acceptanceCriteria:JSON.parse(row.acceptance_json) as string[]};
}
export interface JobPlan { steps:string[] }
export function setDraftPlan(db:DatabaseSync,id:string,expectedRevision:number,plan:JobPlan) {
  if(!plan || !Array.isArray(plan.steps) || !plan.steps.length || plan.steps.length>100 || plan.steps.some(s=>typeof s!=='string'||!s.trim()||s.length>4000)) throw new Error('En az bir geçerli plan adımı gerekli');
  db.exec('BEGIN IMMEDIATE');
  try {
    if(!getDraftSpec(db,id))throw new Error('Önce iş kapsamı ve kabul kriterleri gerekli');
    const r=db.prepare("UPDATE jobs SET state='DRAFT',revision=revision+1 WHERE id=? AND state IN ('DRAFT','READY') AND revision=?").run(id,expectedRevision);
    if(r.changes!==1)throw new Error('İş bulunamadı, durum uygun değil veya revision eski');
    const now=new Date().toISOString();
    db.prepare('INSERT INTO job_plans(job_id,schema_version,steps_json,revision,updated_at) VALUES(?,1,?,?,?) ON CONFLICT(job_id) DO UPDATE SET schema_version=1,steps_json=excluded.steps_json,revision=excluded.revision,updated_at=excluded.updated_at').run(id,JSON.stringify(plan.steps.map(s=>s.trim())),expectedRevision+1,now);
    db.prepare('INSERT INTO job_artifacts VALUES(?,?,?,?,?)').run(id,expectedRevision+1,'PLAN',JSON.stringify({steps:plan.steps.map(s=>s.trim())}),now);
    db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES(?,?,?,?)').run(id,expectedRevision+1,'PLAN_UPDATED',now);
    db.exec('COMMIT');return getJob(db,id);
  } catch(e){db.exec('ROLLBACK');throw e;}
}
export function getDraftPlan(db:DatabaseSync,id:string):JobPlan|null {
 const row=db.prepare('SELECT steps_json FROM job_plans WHERE job_id=?').get(id);
 return row && typeof row.steps_json==='string'?{steps:JSON.parse(row.steps_json) as string[]}:null;
}
export function getJobHistory(db:DatabaseSync,id:string) {
 if(!getJob(db,id))throw new Error('İş bulunamadı');
 return {events:db.prepare('SELECT revision,event,at FROM events WHERE job_id=? ORDER BY revision').all(id),artifacts:db.prepare('SELECT revision,kind,content_json,recorded_at FROM job_artifacts WHERE job_id=? ORDER BY revision,kind').all(id).map(r=>({revision:r.revision,kind:r.kind,content:JSON.parse(r.content_json as string),recordedAt:r.recorded_at}))};
}
// Drafts can be cancelled; transitions requiring actual identity, gates or independent
// evidence are deliberately unavailable until a trustworthy enforcement path exists.
export function cancelDraft(db: DatabaseSync,id: string,expectedRevision: number) {
  if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw new Error('Geçerli revision gerekli');
  db.exec('BEGIN IMMEDIATE');
  try {
    const result=db.prepare("UPDATE jobs SET state='CANCELLED', revision=revision+1 WHERE id=? AND state IN ('DRAFT','READY','RUNNING','REVIEW_READY','REVIEWING','AWAITING_HUMAN','NEEDS_ATTENTION','BLOCKED','OUTCOME_UNKNOWN') AND revision=?").run(id,expectedRevision);
    if (result.changes !== 1) throw new Error('İş bulunamadı, durum uygun değil veya revision eski');
    db.prepare('INSERT INTO events(job_id,revision,event,at) VALUES (?,?,?,?)').run(id,expectedRevision+1,'CANCELLED',new Date().toISOString());
    db.exec('COMMIT'); return getJob(db,id);
  } catch(e) { db.exec('ROLLBACK'); throw e; }
}
