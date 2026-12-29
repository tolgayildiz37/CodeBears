// Executed inside an isolated, networkless container; no user credentials or model calls.
const fs=require('node:fs'),{spawn,spawnSync}=require('node:child_process');
fs.mkdirSync('/tmp/home/.agents/skills/codebears',{recursive:true});
fs.copyFileSync('/bundle/SKILL.md','/tmp/home/.agents/skills/codebears/SKILL.md');
fs.mkdirSync('/tmp/workspace');
if(spawnSync('git',['init','--quiet','/tmp/workspace']).status!==0)process.exit(2);
const child=spawn('opencode',['serve','--hostname','127.0.0.1','--port','4137'],{
 cwd:'/tmp/workspace',stdio:'ignore',env:{HOME:'/tmp/home',PATH:process.env.PATH,XDG_DATA_HOME:'/tmp/home/data',XDG_CONFIG_HOME:'/tmp/home/config',XDG_CACHE_HOME:'/tmp/home/cache',OPENCODE_PASSWORD:'fixture-only'}
});
(async()=>{
 let found=false,status=null;
 for(let i=0;i<48;i++) {
  try {
   const response=await fetch('http://127.0.0.1:4137/api/skill',{headers:{Authorization:'Basic '+Buffer.from('opencode:fixture-only').toString('base64')}});
   status=response.status;
   if(response.ok) {
    const body=await response.json();
    const walk=value=>!!value&&typeof value==='object'&&(value.name==='codebears'||Object.values(value).some(walk));
    if(walk(body)){found=true;break;}
   }
  }catch{/* Server has not started yet. */}
  await new Promise(resolve=>setTimeout(resolve,250));
 }
 console.log(JSON.stringify({httpStatus:status,codebearsSkill:found?'DISCOVERED':'NOT_DISCOVERED',modelCalls:'NONE',network:'none'}));
 child.kill('SIGTERM');process.exit(found?0:1);
})();
