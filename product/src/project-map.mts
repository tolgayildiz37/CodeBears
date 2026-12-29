import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

function runGit(path: string, args: string[]): string {
  return execFileSync('git',['-C',path,'-c','core.fsmonitor=false',...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],windowsHide:true,maxBuffer:4*1024*1024,timeout:10000,env:{...process.env,GIT_OPTIONAL_LOCKS:'0'}});
}
function excluded(path: string): boolean {
  const parts=path.toLowerCase().replaceAll('\\','/').split('/');
  return parts.some(part=>part==='.git' || part==='node_modules' || part==='.env' || part.startsWith('.env.') || /\.(pem|key|p12|pfx)$/.test(part));
}
export interface ProjectMap { schemaVersion:2; projectId:string; revision:string|null; branch:string|null; dirty:boolean; statusHash:string; files:string[]; excludedCount:number; mapHash:string; contentsRead:false }
// Only Git file names are mapped. Contents, ignored files, symlinks and secrets are not read.
export function inspectProject(db:DatabaseSync, projectId:string): ProjectMap {
  const row=db.prepare('SELECT path,git_common_dir FROM projects WHERE id=?').get(projectId);
  if (!row || typeof row.path!=='string' || typeof row.git_common_dir!=='string') throw new Error('Proje bulunamadı');
  const root=realpathSync(resolve(row.path));
  const key=(p:string)=>process.platform==='win32'?p.toLowerCase():p;
  const actualRoot=realpathSync(runGit(root,['rev-parse','--show-toplevel']).trim());
  const actualCommon=realpathSync(resolve(root,runGit(root,['rev-parse','--git-common-dir']).trim()));
  if(key(actualRoot)!==key(root)||key(actualCommon)!==key(realpathSync(row.git_common_dir))) throw new Error('Kayıtlı Git proje kimliği değişmiş');
  let revision:string|null=null, branch:string|null=null;
  try { revision=runGit(root,['rev-parse','--verify','HEAD']).trim(); } catch { /* unborn repository */ }
  try {branch=runGit(root,['symbolic-ref','--quiet','--short','HEAD']).trim()||null;} catch { /* detached */ }
  const status=runGit(root,['status','--porcelain=v1','-z','--untracked-files=all']);
  const statusHash=createHash('sha256').update(status).digest('hex'),dirty=status.length>0;
  const paths=runGit(root,['ls-files','--cached','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
  let excludedCount=0;
  const files:string[]=[];
  for(const path of paths) {
    const target=resolve(root,path), rel=relative(root,target);
    if (!rel || rel==='..' || rel.startsWith('..'+sep) || isAbsolute(rel) || excluded(path)) { excludedCount++;continue; }
    try { const actual=realpathSync(target), actualRel=relative(root,actual);if(!lstatSync(target).isFile() || !actualRel || actualRel==='..' || actualRel.startsWith('..'+sep) || isAbsolute(actualRel)){excludedCount++;continue;} } catch {excludedCount++;continue;}
    files.push(path);
  }
  files.sort();
  const mapHash=createHash('sha256').update(JSON.stringify({revision,branch,statusHash,files})).digest('hex');
  return {schemaVersion:2,projectId,revision,branch,dirty,statusHash,files,excludedCount,mapHash,contentsRead:false};
}
