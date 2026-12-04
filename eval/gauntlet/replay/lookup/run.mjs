import { realpathSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, renameSync, existsSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { scoutTools } from './tools.mjs';
import { config, here, git } from './cases.mjs';
import { isolatedCheckout, loadPi } from '../harness.mjs';
import { N, E, variant, judge, grid } from './variants.mjs';
import { output, validateReads, items, scores, finalists, eligible, confirm, verdict, baselineStats } from './score.mjs';

const root=resolve(here,'../../../..'), index=join(root,'bin/gauntlet-spec-index.mjs'), gather='skills/gauntlet/brainstorm/gatherer.md';
const text=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(text(p));
const hash=s=>createHash('sha256').update(s).digest('hex');
async function cached(dir,key,fn){
  mkdirSync(dir,{recursive:true});const path=join(dir,hash(JSON.stringify(key))+'.json');
  if(existsSync(path))return json(path);
  if(process.argv.includes('--cached-only'))throw Error(`Missing cached replay input: ${key[0]}`);
  // Concurrent sessions contend for the credential store's lock on a token refresh; the work is rerun from its start.
  for(let left=3;;left--)try{
    const value=await fn();writeFileSync(path+'.tmp',JSON.stringify(value));renameSync(path+'.tmp',path);return value;
  }catch(e){if(!left||!/Lock file is already being held/.test(e?.message))throw e;await new Promise(r=>setTimeout(r,2000));}
}
export function recordWrapper(dir,bin,flags){
  const path=join(dir,'lookup.mjs'), file=join(dir,'commands.jsonl');
  writeFileSync(path,`import {appendFileSync} from 'node:fs';import {spawnSync} from 'node:child_process';\nconst argv=process.argv.slice(2),args=[...argv,...${JSON.stringify(flags)}];\nconst r=spawnSync(process.execPath,[${JSON.stringify(bin)},...args],{encoding:'utf8',maxBuffer:32<<20});\nappendFileSync(${JSON.stringify(file)},JSON.stringify({argv,args,status:r.status,stdout:r.stdout,stderr:r.stderr})+'\\n');\nprocess.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exitCode=r.status??1;\n`);
  return path;
}
// A usage refusal (exit 1) is shown to the scout, which corrects the command as in a real run.
export function assertIndexRan(id,calls){if(calls.some(c=>c.status!==0&&c.status!==1))throw Error(`Index command failed: ${id}`);}
export function assertBaseline(id,calls,handoff){if(calls.some(c=>c.status!==0)||/predecessor check used directory listing/i.test(handoff))throw Error(`Baseline index unavailable: ${id}`);}
function prompt(template,ask,wrapper){
  const block=template.split('Scout (always dispatched):')[1]?.split(/\n(?:For a rework PR subject|Context-builder \(conditional\):)/)[0];
  if(!block)throw Error('Scout task not found');
  return block.split('\n').filter(l=>l.startsWith('>')).map(l=>l.replace(/^> ?/,'')).join('\n').replace('<initial prompt verbatim>',()=>ask).replaceAll('<SPEC_INDEX>',wrapper) + '\nUse read, grep, find and ls for code recon. Bash accepts only a single node invocation of the supplied index, with no shell operators. Use read on its saved output after truncation. Tracker access is unavailable. Write nothing; return the handoff in your final message.';
}
function fixture(dir,positive){
  mkdirSync(join(dir,'doc/specs'),{recursive:true});git(dir,'init','-q');
  writeFileSync(join(dir,'delivery.js'),'export class ParcelRelay { forward(parcel) { return parcel; } }\n');
  for(let i=0;i<30;i++)writeFileSync(join(dir,`doc/specs/archive-${i}.md`),`# Archive ${i}\n\n## Decision\n\n${positive&&i<12?'Forward using ParcelRelay.':'Try again when delivery fails.'}\n`);
}
const values=(args,key)=>args.flatMap((x,i)=>x===key?[args[i+1]]:[]);
const docsCall=c=>values(c.argv,'--corpus').includes('docs');
function stat(c, calls) {
  const { specs: characters } = validateReads(calls);
  const spec = calls.filter(x => !docsCall(x)).map(x => output(x.stdout));
  return { refs: c.refs, paths: [...new Set(spec.flatMap(x => x.read))], nominations: new Set(spec.flatMap(x => x.nom)).size, characters };
}

async function experiment(){
  const cfg=config(),cases=json(join(here,'cases/all.json')); if(!cases.length)throw Error('Build replay cases first');
  const pi=await loadPi(cfg.piPackage), runtime=await pi.ModelRuntime.create({authPath:join(cfg.agentDir,'auth.json'),modelsPath:join(cfg.agentDir,'models.json'),modelsStorePath:join(cfg.agentDir,'models-store.json')});
  const work=mkdtempSync(join(cfg.scratch,'lookup-')),home=join(work,'home');mkdirSync(home);process.env.TMPDIR=work;
  const template=text(join(root,gather)),persona=text(cfg.scoutPersona).replace(/^---[\s\S]*?---\s*/,'');
  const cache=join(here,'runs-'+hash(JSON.stringify([cfg.models,cases,template,text(index),text(join(here,'variants.mjs')),text(join(here,'run.mjs')),text(join(here,'tools.mjs')),persona,cfg.base])).slice(0,16));
  const before=join(work,'before');mkdirSync(before);symlinkSync(join(root,'node_modules'),join(before,'node_modules'));
  const archived=execFileSync('git',['-C',root,'archive',cfg.base,'skills','bin/gauntlet-spec-index.mjs'],{maxBuffer:32<<20});execFileSync('tar',['-x','-C',before],{input:archived});
  const cli=join(work,'bin');mkdirSync(cli);
  for(const prog of ['node','git','rg','fd']){
    const paths=execFileSync('which',['-a',prog],{encoding:'utf8'}).trim().split('\n');
    const bin=paths.map(p=>realpathSync(p)).find(p=>basename(p)===prog);
    if(!bin)throw Error(`Replay tool not installed: ${prog}`);
    symlinkSync(bin,join(cli,prog));
  }
  for(const k of Object.keys(process.env))if(/(?:_TOKEN|_SECRET|_API_KEY)$/.test(k))delete process.env[k];
  Object.assign(process.env,{HOME:home,PATH:`${cli}:/usr/bin:/bin`,PI_CODING_AGENT_DIR:home,GIT_ALLOW_PROTOCOL:'file',GIT_TERMINAL_PROMPT:'0'});
  async function ask(spec,system,user,customTools,trace){
    const [provider,rest]=spec.split('/'),[id,thinkingLevel='medium']=rest.split(':');const model=runtime.getModel(provider,id);if(!model)throw Error('Configured replay model is unavailable');
    const cwd=home, tools=customTools.map(t=>t.name);
    const settingsManager=pi.SettingsManager.inMemory({}), loader=new pi.DefaultResourceLoader({cwd,agentDir:home,settingsManager,noExtensions:true,noSkills:true,noPromptTemplates:true,noThemes:true,noContextFiles:true,systemPromptOverride:()=>system,appendSystemPromptOverride:()=>[]});await loader.reload();
    const {session}=await pi.createAgentSession({cwd,agentDir:home,modelRuntime:runtime,model,thinkingLevel,tools,customTools,excludeTools:['mcp__*'],settingsManager,resourceLoader:loader,sessionManager:pi.SessionManager.inMemory(cwd)});
    try{await session.prompt(user);const last=session.messages.filter(m=>m.role==='assistant').at(-1);if(trace)writeFileSync(trace,JSON.stringify(session.messages));if(!last||last.stopReason==='error'||last.stopReason==='aborted')throw Error(last?.errorMessage||'Scout or judge returned no answer');return last.content.filter(p=>p.type==='text').map(p=>p.text).join('\n');}finally{session.dispose();}
  }
  const checkouts=new Map();
  async function checkout(c,fn){
    const key=c.revision??c.id;
    if(!checkouts.has(key)){const dir=mkdtempSync(join(work,'checkout-'));if(c.repo)isolatedCheckout(c.repo,c.revision,dir);else fixture(dir,c.positive);checkouts.set(key,dir);}
    return fn(checkouts.get(key));
  }
  const start={name:'N1',unit:'passage',order:'rank',entry:'E1'};
  async function scout(c,a,stage){return cached(cache,[stage,c.id,a],()=>checkout(c,async dir=>{
    const log=mkdtempSync(join(cache,'scout-')),baseline=a.name==='today';
    const wrapper=recordWrapper(log,baseline?join(before,'bin/gauntlet-spec-index.mjs'):index,baseline?[]:['--unit',a.unit,'--order',a.order]);
    const instructions=baseline?text(join(before,gather)):variant(template,a.name,a.entry??'E1');
    const handoff=await ask(cfg.models.scout,persona,prompt(instructions,c.ask,wrapper),scoutTools(pi,dir,wrapper,a.name),join(log,'trace.json'));
    const file=join(log,'commands.jsonl'),calls=existsSync(file)?text(file).trim().split('\n').map(l=>JSON.parse(l)):[];
    if(baseline)assertBaseline(c.id,calls,handoff);else assertIndexRan(c.id,calls);
    return {handoff,calls:calls.filter(x=>x.status===0), ...(baseline && {baseline:baselineStats(calls,json(join(log,'trace.json')),c.paths)})};
  }));}
  try{
    const allowed=[];
    for(const name of Object.keys(N)){
      let passed=true;
      for(const positive of [true,false]){const c={id:positive?'positive':'negative',positive,ask:'Try again when delivery fails.'};const {calls}=await scout(c,{...start,name},'fixture');const specs=calls.filter(x=>!docsCall(x));
        passed &&= positive? specs.some(x=>values(x.argv,'--phrase').includes('ParcelRelay')&&output(x.stdout).nom.length===12) : specs.every(x=>output(x.stdout).nom.length===0);
      }if(passed)allowed.push(name);
    }
    if(!allowed.length)throw Error('No name instruction passed both fixtures');
    await stages({cfg,cases,cache,start,allowed,scout,checkout,ask,home,work});
  }finally{rmSync(work,{recursive:true,force:true});}
}
export async function stages({cfg,cases,cache,start,allowed,scout,checkout,ask,home,work}) {
  const tuning=cases.filter(c=>c.split==='tuning'),confirmation=cases.filter(c=>c.split==='confirmation');
  const results=[];
  function summary(stage,a,rows,judged){
    const {recall,precision}=scores(rows), noms=rows.map(r=>r.nominations).sort((a,b)=>a-b),mid=Math.floor(noms.length/2);
    results.push([stage,[a.name,a.unit,a.order,a.entry].filter(Boolean).join('/'),rows.length,rows.reduce((n,r)=>n+r.refs.length,0),recall.toFixed(4),judged?precision.toFixed(4):'-',(noms[mid]+noms[Math.floor((noms.length-1)/2)])/2,rows.reduce((n,r)=>n+r.characters,0)]);
    return {...a,recall,precision,nominations:noms.reduce((a,b)=>a+b,0)};
  }
  const table=()=>['# Design-start lookup replay','','Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool.','','| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read |','|---|---|---|---|---|---|---|---|',...results.map(row=>'| '+row.join(' | ')+' |')].join('\n')+'\n';
  async function mapCases(cases,fn){const rows=Array(cases.length);let next=0;await Promise.all(Array.from({length:cfg.concurrency??3},async()=>{while(next<cases.length){const i=next++;rows[i]=await fn(cases[i]);}}));return rows;}
  const arms=[];
  for(const a of grid.filter(a=>allowed.includes(a.name))){
    const rows=await mapCases(tuning,async c=>cached(cache,['mechanical',c.id,a],async()=>{
      const picked=await scout(c,{...start,name:a.name},'names');
      const initial=picked.calls.filter(x=>!values(x.argv,'--pass').includes('2'));
      if(!initial.length)return stat(c,[]);
      return checkout(c,async dir=>{
        const replay=(argv)=>{const args=[...argv,'--unit',a.unit,'--order',a.order],stdout=execFileSync(process.execPath,[index,...args],{cwd:dir,encoding:'utf8',maxBuffer:32<<20});return {argv,args,stdout};};
        const out=initial.map(x=>replay(x.argv));
        if(a.name==='N3'){
          if(initial.some(x=>!values(x.argv,'--pass').includes('1')))throw Error(`Missing N3 first pass: ${c.id}`);
          const bytes=out.map(x=>x.stdout).join('\n');
          const added=await cached(cache,['second-pass',c.id,hash(bytes)],async()=>{
            if(out.every((x,i)=>x.stdout===initial[i].stdout))return [...new Set(picked.calls.flatMap(x=>values(x.argv,'--added-phrase')))];
            const reply=await ask(cfg.models.scout,'Return a JSON array of additional code names found in the supplied first-pass passages. Never add ordinary words.',JSON.stringify({request:c.ask,firstPass:out.map(x=>({argv:x.argv,output:x.stdout}))}),[]);
            const list=JSON.parse(reply.trim().replace(/^```(?:json)?\s*|\s*```$/g,''));if(!Array.isArray(list)||!list.every(x=>typeof x==='string'))throw Error(`Invalid second-pass names: ${c.id}`);return list;
          });
          for(const first of initial){const argv=[...first.argv];argv[argv.indexOf('--pass')+1]='2';out.push(replay([...argv,...added.filter(x=>/[\p{L}\p{N}]/u.test(x)).flatMap(x=>['--added-phrase',x])]));}
        }
        return stat(c,out);
      });
    }));arms.push(summary('1',a,rows,false));writeFileSync(join(here,'report.md'),table());
  }
  async function judgeArm(stage,a,part){
    const rows=await mapCases(part,async c=>{
      const {handoff,calls,baseline:usage}=await scout(c,a,`entries-${stage}`), baseline=a.name==='today';
      const scored=items(handoff,baseline,c.paths);let relevant=0;
      for(const item of scored){
        const votes=await Promise.all(cfg.models.judges.map((model,i)=>cached(cache,['vote',c.id,item,i,model],async()=>{const v=verdict(await ask(model,judge,JSON.stringify({request:c.ask,shipped:c.shipped,item}),[]));if(!v)throw Error(`Invalid judge vote: ${c.id}`);return v==='yes';})));
        relevant+=Number(votes.filter(Boolean).length>=2);
      }
      const row=stat(c,calls);
      if(baseline){if(!usage)throw Error(`Missing baseline read counts: ${c.id}`);Object.assign(row,usage);}
      return {...row,paths:scored.map(i=>i.path),relevant};
    });const scored=summary(stage,a,rows,true);writeFileSync(join(here,'report.md'),table());return scored;
  }
  const candidates=[];
  for(const {name,unit,order} of finalists(arms))for(const entry of Object.keys(E))candidates.push(await judgeArm('2',{name,unit,order,entry},tuning));
  const ordered=eligible(candidates),baseline=await judgeArm('3',{name:'today'},confirmation);
  const initial=await judgeArm('3',start,confirmation);let winner;
  for(const {name,unit,order,entry} of ordered){const a={name,unit,order,entry};const check=JSON.stringify(a)===JSON.stringify(start)?initial:await judgeArm('3',a,confirmation);if(check.precision>=0.5){winner=confirm(check,baseline.recall);break;}}
  if(!winner)throw Error('No arm meets the confirmation precision floor; human decision required');
  writeFileSync(join(here,'results.md'),table()+`\nSelected: ${winner.name}/${winner.unit}/${winner.order}/${winner.entry}.\n`);
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url) await experiment();
