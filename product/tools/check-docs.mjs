import {existsSync,readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const product=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const root=dirname(product);
const read=path=>readFileSync(path,'utf8').replace(/\r\n/g,'\n');
const write=process.argv.includes('--write');
const version=JSON.parse(read(join(product,'package.json'))).version;
const marker=/<!-- recent-releases:start -->[\s\S]*?<!-- recent-releases:end -->/g;
const languages=['en','tr'];
const versions=[];
for(const language of languages){
 const suffix=language==='en'?'':'.tr';
 const changelog=join(product,`CHANGELOG${suffix}.md`);
 const text=read(changelog);
 const notes=[...text.matchAll(/^## (\d+\.\d+\.\d+-private)\n\n- (.+)$/gm)];
 assert.equal(notes.length,[...text.matchAll(/^## /gm)].length,'Each release needs one concise summary');
 assert.equal(notes[0]?.[1],version,`Changelog must start with ${version}`);
 const ids=notes.map(note=>note[1]);
 assert.equal(new Set(ids).size,ids.length,'Duplicate release');
 for(let i=1;i<ids.length;i++)assert.ok(ids[i-1].localeCompare(ids[i],undefined,{numeric:true})>0,'Sort releases newest first');
 versions.push(ids);
 const summary='<!-- recent-releases:start -->\n'+notes.slice(0,3).map(([,id,note])=>`- **${id}** — ${note}`).join('\n')+'\n<!-- recent-releases:end -->';
 const paths=[join(product,`README${suffix}.md`)];
 if(existsSync(join(root,'AGENTS.md')))paths.push(join(root,`README${suffix}.md`));
 for(const path of paths){
  const existing=read(path);
  assert.equal([...existing.matchAll(marker)].length,1,`One release section required: ${path}`);
  const expected=existing.replace(marker,summary);
  if(write)writeFileSync(path,expected);else assert.equal(existing,expected,`Stale release section: ${path}. Run npm run docs:generate`);
  assert.ok(expected.split('\n').length<=100,`README exceeds 100 lines: ${path}`);
  for(const [,link] of expected.matchAll(/\]\(([^)]+)\)/g))if(!/^(?:https?:|#)/.test(link))assert.ok(existsSync(resolve(dirname(path),link.split('#')[0])),`Broken link: ${link} in ${path}`);
 }
}
assert.deepEqual(versions[0],versions[1],'Changelogs must agree on versions');
const dictionaries=languages.map(language=>JSON.parse(read(join(product,'locales',`${language}.json`))));
const keys=Object.keys(dictionaries[0]).sort();
assert.deepEqual(keys,Object.keys(dictionaries[1]).sort(),'Translation keys must match');
for(const key of keys){
 const [en,tr]=dictionaries.map(dictionary=>dictionary[key]);
 assert.ok(typeof en==='string'&&en.trim()&&typeof tr==='string'&&tr.trim(),`Missing translation: ${key}`);
 const placeholders=value=>[...value.matchAll(/\{(\w+)\}/g)].map(match=>match[1]).sort();
 assert.deepEqual(placeholders(en),placeholders(tr),`Placeholder mismatch: ${key}`);
}
for(const path of ['dashboard/index.html','dashboard/app.js','src/cli.mts']){
 const contents=read(join(product,path));
 for(const match of contents.matchAll(/\{\{((?:ui|cli)\.[\w.]+)\}\}|\bt\('((?:ui|cli)\.[\w.]+)'/g))assert.ok(keys.includes(match[1]??match[2]),`Missing translation in ${path}: ${match[1]??match[2]}`);
 assert.ok(!/[ğĞıİşŞçÇöÖüÜ]/u.test(contents.replace('Türkçe','')) ,`Move Turkish UI/CLI strings into locales: ${path}`);
}
for(const entry of readdirSync(join(product,'skills'),{withFileTypes:true}))if(entry.isDirectory()){
 const skill=read(join(product,'skills',entry.name,'SKILL.md'));
 assert.ok(!/[ğĞıİşŞçÇöÖüÜ]/u.test(skill),`Keep skill instructions in English: ${entry.name}`);
}
console.log('Documentation and localization checks passed.');
