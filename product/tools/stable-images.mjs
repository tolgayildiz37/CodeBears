import {createHash} from 'node:crypto';
import {readFileSync,readdirSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const product=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const stableImages=[
 ['CODEBEARS_CHECKOUT_IMAGE','codebears-checkout:local'],
 ['CODEBEARS_FIXTURE_IMAGE','codebears-fixture-adapters:local'],
 ['CODEBEARS_ISOLATION_FIXTURE_IMAGE','codebears-isolation-fixture:local'],
 ['CODEBEARS_PLATFORM_IMAGE','codebears-platform-probe:local']
];
export function stableImageKey(){
 const dockerfile=readFileSync(join(product,'Dockerfile'),'utf8').replaceAll('\r\n','\n');
 const boundary=dockerfile.indexOf('\nFROM checkout AS product-test');
 if(boundary<0)throw new Error('Stable checkout stage boundary missing');
 const files=['docker-bake.hcl','Dockerfile.fixtures','Dockerfile.isolation-fixture','Dockerfile.platform-probe',...readdirSync(join(product,'fixtures')).sort().map(name=>`fixtures/${name}`)];
 const hash=createHash('sha256').update(`stable-v1:${process.arch}\n`).update(dockerfile.slice(0,boundary));
 for(const name of files){const bytes=readFileSync(join(product,name));hash.update(`\n${name}:${bytes.length}\n`).update(bytes);}
 return hash.digest('hex');
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(stableImageKey());
