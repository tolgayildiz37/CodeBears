import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync,readFileSync,realpathSync} from 'node:fs';
import {dirname,isAbsolute,join,relative,sep} from 'node:path';

/** Hash a bounded, non-symlink working tree including index and untracked content. */
export function snapshotWorktree(workspace:string,expectedCommit:string,requireClean:boolean,allowIgnored=false) {
 const root=realpathSync(workspace),opts={encoding:'utf8' as const,stdio:['ignore','pipe','pipe'] as ['ignore','pipe','pipe'],timeout:15000,windowsHide:true,maxBuffer:8*1024*1024};
 const git=(...args:string[])=>execFileSync('git',['-C',root,'-c','core.fsmonitor=false',...args],opts);
 const commit=git('rev-parse','--verify','HEAD^{commit}').trim();if(commit!==expectedCommit)throw new Error('Worktree commit değişti');
 const status=git('status','--porcelain=v1','-z','--untracked-files=all');if(requireClean&&status)throw new Error('Worktree temiz değil');
 // Ignored data cannot be reliably included in a bounded review artifact.
 if(!allowIgnored&&git('ls-files','--others','--ignored','--exclude-standard','-z'))throw new Error('İhmal edilmiş dosyalar var; worktree kapsamı belirsiz');
 const index=git('ls-files','--stage','-z'),names=[...new Set(git('ls-files','--cached','--others','--exclude-standard','-z').split('\0').filter(Boolean))].sort();
 if(names.length>10000)throw new Error('Worktree dosya limiti aşıldı');
 const h=createHash('sha256'),feed=(s:string|Buffer)=>{const b=typeof s==='string'?Buffer.from(s):s;h.update(String(b.length)+':');h.update(b);};feed('CODEBEARS_WORKTREE_V1');feed(commit);feed(index);feed(status);
 let total=0;for(const name of names){
  const path=join(root,name),rel=relative(root,path);if(!rel||rel==='..'||rel.startsWith('..'+sep)||isAbsolute(rel)||name.split(/[\\/]/).includes('.git'))throw new Error('Geçersiz worktree yolu');
  feed(name);let part=path;
  try {
   const file=lstatSync(path);while(part!==root){if(lstatSync(part).isSymbolicLink())throw new Error('Worktree symlink desteklenmiyor');part=dirname(part);}
   if(!file.isFile()||file.nlink>1||file.size>16*1024*1024||(total+=file.size)>128*1024*1024)throw new Error('Worktree dosya türü veya boyutu desteklenmiyor');
   const real=realpathSync(path),inside=relative(root,real);if(!inside||inside==='..'||inside.startsWith('..'+sep)||isAbsolute(inside))throw new Error('Worktree dosyası sınır dışında');
   feed(String(file.mode&0o777));feed(readFileSync(path));
  }catch(e){if((e as NodeJS.ErrnoException).code==='ENOENT'){feed('DELETED');continue;}throw e;}
 }
 return {commit,digest:h.digest('hex'),files:names.length,clean:!status} as const;
}
