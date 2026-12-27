import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstatSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import type { DatabaseSync } from 'node:sqlite';

function runGit(path: string, args: string[]): string {
  return execFileSync('git',['-C',path,...args],{encoding:'utf8',stdio:['ignore','pipe','pipe'],windowsHide:true,maxBuffer:4*1024*1024});
}
function excluded(path: string): boolean {
  const parts=path.toLowerCase().replaceAll('\\','/').split('/');
  return parts.some(part=>part==='.git' || part==='node_modules' || part==='.env' || part.startsWith('.env.') || /\.(pem|key|p12|pfx)$/.test(part));
}
export interface ProjectMap { schemaVersion:1; projectId:string; revision:string|null; files:string[]; excludedCount:number; mapHash:string; contentsRead:false }
// Only Git file names are mapped. Contents, ignored files, symlinks and secrets are not read.
export function inspectProject(db:DatabaseSync, projectId:string): ProjectMap {
  const row=db.prepare('SELECT path FROM projects WHERE id=?').get(projectId);
  if (!row || typeof row.path!=='string') throw new Error('Proje bulunamadı');
  const root=resolve(row.path); let revision:string|null=null;
  try { revision=runGit(root,['rev-parse','--verify','HEAD']).trim(); } catch { /* unborn repository */ }
  const paths=runGit(root,['ls-files','--cached','--others','--exclude-standard','-z']).split('\0').filter(Boolean);
  let excludedCount=0;
  const files:string[]=[];
  for(const path of paths) {
    const target=resolve(root,path), rel=relative(root,target);
    if (!rel || rel==='..' || rel.startsWith('..'+sep) || isAbsolute(rel) || excluded(path)) { excludedCount++;continue; }
    try { if(!lstatSync(target).isFile()){excludedCount++;continue;} } catch {excludedCount++;continue;}
    files.push(path);
  }
  files.sort();
  const mapHash=createHash('sha256').update(JSON.stringify({revision,files})).digest('hex');
  return {schemaVersion:1,projectId,revision,files,excludedCount,mapHash,contentsRead:false};
}
