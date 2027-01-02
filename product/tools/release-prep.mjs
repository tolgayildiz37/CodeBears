import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync,lstatSync,readdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs';
import {basename,dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

// Offline preparation only: never publishes, signs, or treats local evidence as attestation.
const product=resolve(dirname(fileURLToPath(import.meta.url)),'..');
execFileSync(process.execPath,[join(product,'tools','check-docs.mjs')],{cwd:product,stdio:['ignore','ignore','inherit']});
const destination=process.argv[2];
if(!destination || process.argv.length!==3) throw new Error('Usage: npm run release:prepare -- <existing empty output directory>');
const output=resolve(destination);
if(!existsSync(output)||lstatSync(output).isSymbolicLink()||!lstatSync(output).isDirectory()||readdirSync(output).length) throw new Error('Output must be an existing, empty, non-symlink directory');
if(!existsSync(join(product,'dist','cli.mjs'))) throw new Error('Build first: npm run build');
const npm=process.env.npm_execpath;
if(!npm || !existsSync(npm)) throw new Error('Run with npm run release:prepare so the local npm CLI is available');
const run=(...args)=>execFileSync(process.execPath,[npm,...args],{cwd:product,encoding:'utf8',env:{...process.env,npm_config_offline:'true',npm_config_audit:'false',npm_config_fund:'false'}});
const packed=JSON.parse(run('pack','--offline','--json','--ignore-scripts','--pack-destination',realpathSync(output)))[0];
if(!packed || basename(packed.filename)!==packed.filename) throw new Error('Invalid package output');
const tar=join(output,packed.filename),sum=(data)=>createHash('sha256').update(data).digest('hex');
const sbom=JSON.parse(run('sbom','--offline','--package-lock-only','--sbom-format','cyclonedx','--sbom-type','application'));
const lock=JSON.parse(readFileSync(join(product,'package-lock.json'),'utf8'));
const manifest=JSON.parse(readFileSync(join(product,'package.json'),'utf8'));
if(manifest.private!==true) throw new Error('Release preparation requires private package');
const bundledPaths=Object.entries(lock.packages).filter(([path,p])=>path.startsWith('node_modules/')&&p.inBundle===true).map(([path])=>path+'/');
if(packed.files.some(x=>!/^(?:package\.json|(?:README(?:\.tr)?|CHANGELOG(?:\.tr)?|USAGE\.tr|RELEASE-HISTORY\.tr)\.md|dist\/|dashboard\/|skills\/|locales\/)/.test(x.path)&&!bundledPaths.some(prefix=>x.path.startsWith(prefix)))) throw new Error('Unexpected file in package');
for(const required of ['README.md','README.tr.md','CHANGELOG.md','CHANGELOG.tr.md','USAGE.tr.md','RELEASE-HISTORY.tr.md','locales/en.json','locales/tr.json','dist/i18n.mjs'])if(!packed.files.some(file=>file.path===required))throw new Error(`Missing package file: ${required}`);
const licenses=Object.entries(lock.packages).filter(([path])=>path).map(([path,p])=>({path,version:p.version??null,license:p.license??'UNKNOWN',integrity:p.integrity??null}));
const inventory={source:'PACKAGE_LOCK_METADATA',projectLicense:lock.packages['']?.license??'UNDECIDED',dependencies:licenses,licenseCompatibilityVerified:false};
const files=[{file:packed.filename,sha256:sum(readFileSync(tar))}];
for(const [name,data] of [['sbom.cyclonedx.json',sbom],['licenses.json',inventory]]) {
 const bytes=Buffer.from(JSON.stringify(data,null,2)+'\n');writeFileSync(join(output,name),bytes,{flag:'wx'});files.push({file:name,sha256:sum(bytes)});
}
const report={schemaVersion:1,status:'BLOCKED_FOR_PUBLIC_RELEASE',source:'LOCAL_OFFLINE_SELF_REPORTED',package:{name:packed.name,version:packed.version,private:manifest.private,files:packed.files.map(x=>x.path)},artifacts:files,lockfileSha256:sum(readFileSync(join(product,'package-lock.json'))),provenanceAttested:false,signatureVerified:false,buildFreshnessVerified:false,published:false,blockers:['PROJECT_LICENSE_UNDECIDED','DEPENDENCY_LICENSE_REVIEW_PENDING','SIGNED_PROVENANCE_MISSING','BUILD_FRESHNESS_UNVERIFIED','PUBLIC_RELEASE_AUTHORITY_NOT_VERIFIED','PUBLICATION_REQUIRES_USER_AUTHORIZATION']};
writeFileSync(join(output,'release-report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(report,null,2));
