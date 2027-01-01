import {spawnSync} from 'node:child_process';
import {isAbsolute} from 'node:path';
import {snapshotWorktree} from './workspace-artifact.mjs';

export function validTestCommand(command:unknown):command is string[]{
 return Array.isArray(command)&&command.length>0&&command.every(x=>typeof x==='string'&&!!x.trim()&&!x.includes('\0'))&&isAbsolute(command[0]);
}

/** The operator explicitly authorizes this host test command for a registered worktree. */
export function executeLocalTests(path:string,commit:string,artifact:string,command:string[],timeoutSeconds:number){
 if(!validTestCommand(command)||!Number.isSafeInteger(timeoutSeconds)||timeoutSeconds<10||timeoutSeconds>180)throw new Error('Geçerli test komutu ve süre limiti gerekli');
 const before=snapshotWorktree(path,commit,false,true);
 if(before.digest!==artifact)throw new Error('Testten önce artifact değişti');
 const result=spawnSync(command[0]!,command.slice(1),{cwd:path,encoding:'utf8',timeout:timeoutSeconds*1000,maxBuffer:1024*1024,windowsHide:true});
 const output=`${result.stdout??''}\n${result.stderr??''}`.slice(0,1024*1024);
 const after=snapshotWorktree(path,commit,false,true);
 if(result.error||result.status===null||after.digest!==before.digest)throw new Error('Test sonucu veya artifact belirsiz');
 return {exitCode:result.status,artifact:before.digest,output};
}
