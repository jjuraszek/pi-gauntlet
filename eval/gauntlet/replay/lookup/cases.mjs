import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const here = import.meta.dirname;
export const split = path => createHash('sha256').update(basename(path)).digest()[0] % 2 ? 'confirmation' : 'tuning';
export const git = (repo,...args) => execFileSync('git',['-C',repo,...args],{encoding:'utf8',maxBuffer:64<<20});
export function config(file = join(here,'config.json')) {
  const needs = `${file} needs two consumer repositories and session folders, piPackage, agentDir, scoutPersona, scratch, base, models.scout and three judge assignments`;
  let c; try { c=JSON.parse(readFileSync(file,'utf8')); } catch { throw Error(needs); }
  if (!c.piPackage || !c.agentDir || !c.scoutPersona || !c.scratch || !c.base || !c.models?.scout || c.models.judges?.length!==3 || c.consumers?.length!==2 || !c.consumers.every(x=>x.repo && x.sessions?.length)) throw Error(needs);
  if (!Array.isArray(c.models.judges) || !c.models.judges.every(model => typeof model === 'string' && model.trim() && model === c.models.judges[0])) throw Error(`${file} needs the same judge model for all three calls`);
  return c;
}
const spec = /(?:^|\/)docs?\/specs\/[^/]+\.md$/;
function accept(state,e) {
  if(e.type!=='message') return;
  const m=e.message;
  if(m.role==='user' && !state.time) {
    state.time=e.timestamp;
    state.ask=(typeof m.content==='string'?m.content:m.content.filter(p=>p.type==='text').map(p=>p.text).join('\n')).replace(/<skill\b[\s\S]*?<\/skill>/g,'').trim();
  }
  if(m.role==='assistant' && Array.isArray(m.content)) {
    const w=m.content.find(p=>p.type==='toolCall'&&p.name==='write'&&spec.test(p.arguments?.path));
    if(w) {state.path=w.arguments.path;return true;}
  }
}
const ticketOnly = /^(?:[A-Z][A-Z\d]*-\d+|\d+|(?:[A-Za-z0-9-]+\/[A-Za-z0-9._-]+)?#\d+|https?:\/\/\S+)[\s.,]*$/;
const request = s => s.path && s.ask && !ticketOnly.test(s.ask) ? s : null;
export function firstRequest(events) { const state={};for(const e of events) if(accept(state,e)) break;return request(state); }
async function session(file) {
  const input=createReadStream(file), rl=createInterface({input,crlfDelay:Infinity}), state={};
  try { for await (const line of rl) {let e; try{e=JSON.parse(line);}catch{continue;} if(e.type==='session')state.id=e.id; if(accept(state,e))break;} }finally{rl.close();input.destroy();}
  return request(state);
}
export async function build(c) {
  const cases=[];
  for(const {label,repo,sessions} of c.consumers){
    const branch=git(repo,'symbolic-ref','refs/remotes/origin/HEAD').trim();
    const docs=git(repo,'ls-tree','-r','--name-only','HEAD').split('\n').filter(x=>spec.test(x));
    const texts=new Map(docs.map(p=>[p,git(repo,'show',`HEAD:${p}`)]));
    const seen=new Set();
    for(const folder of sessions) for(const f of readdirSync(folder).filter(x=>x.endsWith('.jsonl')).sort()){
      const s=await session(join(folder,f));if(!s)continue;
      const p=docs.find(p=>s.path===p||s.path.endsWith('/'+p));if(!p)continue;
      if(typeof s.id!=='string'||!s.id)throw Error(`Missing session ID: ${f}`);
      if(seen.has(s.id))continue;seen.add(s.id);
      const revision=git(repo,'rev-list','--first-parent','-1',`--before=${s.time}`,branch).trim();if(!revision)throw Error(`No revision before ${s.time}`);
      const paths=git(repo,'ls-tree','-r','--name-only',revision).split('\n').filter(x=>spec.test(x));
      const shipped=texts.get(p), refs=paths.filter(q=>q!==p && (shipped.includes(basename(q)) || (texts.get(q)||'').split('\n').some(l=>l.startsWith('> **Superseded by:**')&&l.includes(basename(p)))));
      cases.push({id:`${label}${cases.filter(x=>x.consumer===label).length+1}`,consumer:label,ask:s.ask,repo,revision,shipped,paths,refs,split:split(p)});
    }
  }
  return cases;
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) {
  const cases=await build(config());
  mkdirSync(join(here,'cases'),{recursive:true});writeFileSync(join(here,'cases/all.json'),JSON.stringify(cases));
  console.log(`${cases.length} cases`);
}
