/** The broker code runs in a trusted, separate Node Docker container. */
export const EGRESS_BROKER_PROGRAM = String.raw`
const http = require('node:http');
const net = require('node:net');
const dns = require('node:dns').promises;
const fs = require('node:fs');
const hosts = new Set(JSON.parse(process.env.CB_ALLOWED_HOSTS));
const socketPath = '/broker/egress.sock';
const active = new Set();
let transferred = 0;
const maxBytes = 64 * 1024 * 1024;
function publicIPv4(ip) {
  if (net.isIP(ip) !== 4) return false;
  const [a,b,c] = ip.split('.').map(Number);
  return a > 0 && a < 224 && ![10,127].includes(a) && !(a===100&&b>=64&&b<=127) && !(a===169&&b===254) && !(a===172&&b>=16&&b<=31) && !(a===192&&(b===168||b===0||b===88&&c===99)) && !(a===198&&(b===18||b===19||b===51&&c===100)) && !(a===203&&b===0&&c===113);
}
function end(client,code) { client.end('HTTP/1.1 '+code+'\r\nConnection: close\r\n\r\n'); }
const server=http.createServer({maxHeaderSize:8192},(_req,res)=>{res.writeHead(405);res.end();});
server.maxConnections=64;
server.on('connect',async(req,client,head)=>{
  client.on('error',()=>client.destroy());
  const match=/^([a-z0-9][a-z0-9.-]{0,252}):443$/i.exec(req.url||'');
  if(!match||!hosts.has(match[1].toLowerCase())||active.size>=32||transferred>=maxBytes){end(client,'403 Forbidden');return;}
  let addresses;
  try{addresses=await dns.lookup(match[1],{all:true,family:4});}catch{end(client,'502 Bad Gateway');return;}
  if(!addresses.length||addresses.some(a=>!publicIPv4(a.address))){end(client,'403 Forbidden');return;}
  if(active.size>=32||client.destroyed){client.destroy();return;}
  const upstream=net.connect({host:addresses[0].address,port:443});
  active.add(upstream);
  function close(){active.delete(upstream);client.destroy();upstream.destroy();}
  upstream.setTimeout(60000,close);client.setTimeout(60000,close);
  upstream.once('connect',()=>{client.write('HTTP/1.1 200 Connection established\r\n\r\n');if(head.length)upstream.write(head);client.pipe(upstream);upstream.pipe(client);});
  for(const connection of [client,upstream]){connection.on('data',bytes=>{transferred+=bytes.length;if(transferred>maxBytes)close();});connection.on('error',close);connection.on('close',close);}
});
server.on('clientError',(_e,socket)=>socket.destroy());
server.listen(socketPath,()=>{fs.chmodSync(socketPath,0o660);console.log('CODEBEARS_EGRESS_READY');});
`;

/** The agent container has no network interface except loopback; this bridges localhost to the broker socket. */
export const ISOLATED_AGENT_PROGRAM = String.raw`
const net=require('node:net');
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const runtime=process.env.CB_RUNTIME;
const stage=process.env.CB_STAGE;
let prompt='';
process.stdin.setEncoding('utf8');
process.stdin.on('data',data=>{prompt+=data;if(Buffer.byteLength(prompt)>256*1024)process.exit(2);});
process.stdin.on('end',()=>{
 const proxy=net.createServer(client=>{
  const broker=net.connect('/broker/egress.sock');
  client.on('error',()=>broker.destroy());broker.on('error',()=>client.destroy());
  client.on('close',()=>broker.destroy());broker.on('close',()=>client.destroy());client.pipe(broker);broker.pipe(client);
 });
 proxy.listen(0,'127.0.0.1',()=>{
  const address='http://127.0.0.1:'+proxy.address().port;
  const env={...process.env,HTTP_PROXY:address,HTTPS_PROXY:address,http_proxy:address,https_proxy:address,NO_PROXY:'127.0.0.1,localhost,::1',no_proxy:'127.0.0.1,localhost,::1'};
  const tuning=JSON.parse(process.env.CB_TUNING??'{"args":[],"openCodeConfig":{}}');
  let executable,args,input='';
  if(runtime==='opencode'){
   const config='/tmp/cb-config/opencode';fs.mkdirSync(config,{recursive:true});
   const permissions=[{action:'*',resource:'*',effect:'deny'},...['read','glob','grep'].map(action=>({action,resource:'*',effect:'allow'})),{action:'edit',resource:'*',effect:stage==='implementation'?'allow':'deny'},{action:'read',resource:'*.env*',effect:'deny'},{action:'edit',resource:'.git*',effect:'deny'}];
   const provider=process.env.CB_MODEL.split('/')[0];
   const policies=[{action:'provider.use',resource:'*',effect:'deny'},{action:'provider.use',resource:provider,effect:'allow'},...['plugin.use','mcp.use','skill.use'].map(action=>({action,resource:'*',effect:'deny'})),...['shell:*','external_directory:*','subagent:*','edit:.git*'].map(resource=>({action:'tool.use',resource,effect:'deny'})),...(stage==='implementation'?[]:[{action:'tool.use',resource:'edit:*',effect:'deny'}])];
   fs.writeFileSync(config+'/opencode.json',JSON.stringify({update:'disable',snapshots:false,formatter:false,permissions,policies,...tuning.openCodeConfig}));fs.writeFileSync('/tmp/cb-task.txt',prompt);
   env.XDG_CONFIG_HOME='/tmp/cb-config';env.XDG_CACHE_HOME='/tmp/cb-cache';env.XDG_DATA_HOME='/tmp/cb-data';
   executable='opencode';args=['run','--standalone','--format','json','--model',process.env.CB_MODEL,'--file','/tmp/cb-task.txt','Follow the attached task instructions.'];
  }else if(runtime==='codex'){
   executable='codex';args=[...tuning.args,...(process.env.CB_MODEL?['-c','model='+JSON.stringify(process.env.CB_MODEL)]:[]),'exec','--ephemeral','--json','--skip-git-repo-check','--sandbox',stage==='implementation'?'workspace-write':'read-only','-C','/workspace','-'];input=prompt;
  }else process.exit(2);
  const child=spawn(executable,args,{env,cwd:'/workspace',stdio:['pipe','pipe','pipe']});
  child.stdout.pipe(process.stdout);child.stderr.pipe(process.stderr);child.stdin.end(input);
  child.on('error',()=>process.exit(2));child.on('exit',code=>{proxy.close();process.exit(code??2);});
 });
});
`;
