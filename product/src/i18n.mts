import {readFileSync} from 'node:fs';

export type Language='en'|'tr';
export const languageOf=(value:unknown):Language=>value==='tr'?'tr':'en';
const load=(filename:string)=>JSON.parse(readFileSync(new URL(filename,import.meta.url),'utf8'));
export const packageVersion:string=load('../package.json').version;
const catalogs:Record<Language,Record<string,string>>={en:load('../locales/en.json'),tr:load('../locales/tr.json')};
export const messages=(language:Language)=>catalogs[language];
export function message(language:Language,key:string,values:Record<string,string>={}) {
 const template=catalogs[language][key];
 if(!template)throw new Error(`Missing translation: ${key}`);
 return template.replace(/\{(\w+)\}/g,(match,name)=>values[name]??match);
}
