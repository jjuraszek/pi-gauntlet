import { realpathSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, renameSync, existsSync, rmSync, symlinkSync, readdirSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { scoutTools, savedOutputsConsumed } from './tools.mjs';
import { config, here, git } from './cases.mjs';
import { isolatedCheckout, loadPi } from '../harness.mjs';
import { N, E, variant, judge, grid } from './variants.mjs';
import { output, validateReads, items, scores, scoreCounts, finalists, eligible, confirm, verdict, baselineStats } from './score.mjs';

const root=resolve(here,'../../../..'), index=join(root,'bin/gauntlet-spec-index.mjs'), gather='skills/gauntlet/brainstorm/gatherer.md';
const text=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(text(p));
const hash=s=>createHash('sha256').update(s).digest('hex');
const recordPath=(dir,key)=>join(dir,hash(JSON.stringify(key))+'.json');
const scoutKey=(stage,id,arm)=>[stage,id,arm];
const voteKey=(id,item,i,model)=>['vote',id,item,i,model];
const start={name:'N1',unit:'passage',order:'rank',entry:'E1'};
const armName=a=>[a.name,a.unit,a.order,a.entry].filter(Boolean).join('/');
async function cached(dir,key,fn){
  mkdirSync(dir,{recursive:true});const path=recordPath(dir,key);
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
const lastAssistant = trace => trace.findLast(m=>m.role==='assistant');
const replyText = message => message?.content.filter(p=>p.type==='text').map(p=>p.text).join('\n') ?? '';
export function isCompleteHandoff(trace){
  const last=lastAssistant(trace), reply=replyText(last);
  return last?.stopReason==='stop' && !/^\W*blocked\b/i.test(reply)
    && /^\s*(?:[-*] )?\**Predecessor:/im.test(reply) && savedOutputsConsumed(trace);
}
function readCalls(log){
  const file=join(log,'commands.jsonl');
  return existsSync(file)?text(file).trim().split('\n').filter(Boolean).map(JSON.parse):[];
}
function cachedHandoffs(dir){
  // Legacy scout records have no trace path; match both the reply and the recorded commands.
  const signature = (handoff,calls) => hash(JSON.stringify([handoff,calls]));
  const status=new Map();
  for(const name of readdirSync(dir).filter(n=>n.startsWith('scout-'))){
    const log=join(dir,name), file=join(log,'trace.json');
    if(!existsSync(file))continue;
    const trace=json(file), key=signature(replyText(lastAssistant(trace)),readCalls(log).filter(c=>c.status===0));
    status.set(key,(status.get(key) ?? true) && isCompleteHandoff(trace));
  }
  return record=>{
    if(record.incomplete)return record;
    const file=record.trace&&join(dir,record.trace);
    const complete=file ? existsSync(file)&&isCompleteHandoff(json(file)) : status.get(signature(record.handoff,record.calls));
    return {...record,incomplete:!complete};
  };
}
function prompt(template,ask,wrapper){
  const block=template.split('Scout (always dispatched):')[1]?.split(/\n(?:For a rework PR subject|Context-builder \(conditional\):)/)[0];
  if(!block)throw Error('Scout task not found');
  return block.split('\n').filter(l=>l.startsWith('>')).map(l=>l.replace(/^> ?/,'')).join('\n').replace('<initial prompt verbatim>',()=>ask).replaceAll('<SPEC_INDEX>',wrapper) + '\nUse read, grep, find and ls for code recon. Bash accepts only a single node invocation of the supplied index, with no shell operators. After each truncated index result, read its saved output starting with byteOffset=0. Follow each continuation offset through the end before proceeding. Tracker access is unavailable. Write nothing; return the handoff in your final message.';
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

function priorCases(cases,addedId){
  const added=cases.find(c=>c.id===addedId);
  if(added?.split!=='confirmation')throw Error(`Not a confirmation case: ${addedId}`);
  let count=0;
  return cases.filter(c=>c!==added).map(c=>c.consumer===added.consumer?{...c,id:`${c.consumer}${++count}`}:c);
}
const handoffItems=(c,record,baseline)=>record.incomplete?[]:items(record.handoff,baseline,c.paths);
function judgedRow(c,record,baseline,scored,relevant){
  const row=stat(c,record.calls);
  if(baseline){
    if(!record.baseline)throw Error(`Missing baseline read counts: ${c.id}`);
    Object.assign(row,record.baseline);
  }
  return {...row,paths:scored.map(i=>i.path),relevant,incomplete:record.incomplete??false};
}
const median=noms=>{
  const sorted=noms.toSorted((a,b)=>a-b);
  return (sorted[Math.floor(sorted.length/2)]+sorted[Math.floor((sorted.length-1)/2)])/2;
};
export async function resumeConfirmation({cases,addedId,savedScout,savedVotes,scout,vote,progress=()=>{},report=()=>{}}){
  const prior=priorCases(cases,addedId);
  const added=cases.find(c=>c.id===addedId), existing=cases.filter(c=>c!==added);
  const arms=[{name:'today'},start,{...start,entry:'E2'}];
  const plans=arms.map(arm=>existing.flatMap((c,i)=>{
    if(c.split!=='confirmation')return [];
    const id=prior[i].id, record=savedScout(id,arm), baseline=arm.name==='today';
    if(!record)throw Error(`Missing saved scout: ${c.id} ${armName(arm)}`);
    if(baseline)assertBaseline(c.id,record.calls,record.handoff);
    const scored=handoffItems(c,record,baseline), votes=scored.map(item=>savedVotes(id,item));
    if(!baseline && votes.some(v=>v.includes(undefined)))throw Error(`Missing saved judge vote: ${c.id} ${armName(arm)}`);
    return [{c,record,scored,votes}];
  }));
  progress(`Resume ${addedId}: three scout records and ${plans[0].reduce((n,p)=>n+p.votes.filter(v=>v.includes(undefined)).length,0)} previously unjudged baseline items`);
  async function judgeCase(arm,{c,record,scored,votes}){
    let relevant=0;
    for(const [j,item] of scored.entries()){
      const label=`${c.id} ${armName(arm)} item ${j+1}`;
      const settled=await Promise.allSettled(votes[j].map(async (saved,i)=>saved??vote(c,item,i,`${label} vote ${i+1}`)));
      const failed=settled.find(v=>v.status==='rejected');
      if(failed)throw failed.reason;
      relevant+=Number(settled.filter(v=>v.value===true).length>=2);
    }
    return judgedRow(c,record,arm.name==='today',scored,relevant);
  }
  const results=[];
  for(const [i,arm] of arms.entries()){
    const rows=[];
    for(const plan of plans[i])rows.push(await judgeCase(arm,plan));
    const record=await scout(added,arm,`${addedId} ${armName(arm)}`);
    const scored=handoffItems(added,record,arm.name==='today');
    rows.push(await judgeCase(arm,{c:added,record,scored,votes:scored.map(()=>[undefined,undefined,undefined])}));
    const {ref,hit,items:count,relevant}=scoreCounts(rows);
    const recall=ref?hit/ref:0,precision=count?relevant/count:0;
    const row=['3',armName(arm),rows.length,ref,`${hit}/${ref} (${recall.toFixed(4)})`,`${relevant}/${count} (${precision.toFixed(4)})`,median(rows.map(r=>r.nominations)),rows.reduce((n,r)=>n+r.characters,0),rows.filter(r=>r.incomplete).length];
    results.push({recall,precision,row});
  }
  const rows=results.map(r=>r.row);
  report(rows);
  const [baseline,,selected]=results;
  if(selected.precision<0.5)throw Error('Selected arm is below the confirmation precision floor; measure the other eligible arms before selecting a replacement');
  confirm(selected,baseline.recall);
  return rows;
}
async function measure(label,fn){
  for(let attempt=1;;attempt++){
    console.log(`${label}, attempt ${attempt}`);
    try{return await fn();}catch(cause){
      if(attempt===2)throw Error(`Unmeasured after two tries: ${label}`,{cause});
    }
  }
}

async function experiment(resume){
  const cfg=config(),cases=json(join(here,'cases/all.json')); if(!cases.length)throw Error('Build replay cases first');
  const persona=text(cfg.scoutPersona).replace(/^---[\s\S]*?---\s*/,'');
  const sources=[gather,'bin/gauntlet-spec-index.mjs',...['variants','run','tools'].map(n=>`eval/gauntlet/replay/lookup/${n}.mjs`)];
  const local=sources.map(p=>text(join(root,p)));
  const historical=resume&&sources.map(p=>execFileSync('git',['-C',root,'show',`${resume.revision}:${p}`],{encoding:'utf8',maxBuffer:32<<20}));
  const cacheFor=(c,sources)=>join(here,'runs-'+hash(JSON.stringify([cfg.models,c,...sources,persona,cfg.base])).slice(0,16));
  const saved=resume&&cacheFor(priorCases(cases,resume.addedId),historical);
  if(resume&&!existsSync(saved))throw Error('No matching cache for the experiment revision and prior case list');
  const cache=cacheFor(cases,resume?[...local,...historical]:local);
  const template=resume?historical[0]:local[0];
  const pi=await loadPi(cfg.piPackage), runtime=await pi.ModelRuntime.create({authPath:join(cfg.agentDir,'auth.json'),modelsPath:join(cfg.agentDir,'models.json'),modelsStorePath:join(cfg.agentDir,'models-store.json')});
  const work=mkdtempSync(join(cfg.scratch,'lookup-')),home=join(work,'home');mkdirSync(home);process.env.TMPDIR=work;
  const candidateIndex=resume?join(work,'gauntlet-spec-index.mjs'):index;
  if(resume){writeFileSync(candidateIndex,historical[1]);symlinkSync(join(root,'node_modules'),join(work,'node_modules'));}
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
    const settingsManager=pi.SettingsManager.inMemory(resume?{retry:{enabled:false,provider:{maxRetries:0}}}:{}), loader=new pi.DefaultResourceLoader({cwd,agentDir:home,settingsManager,noExtensions:true,noSkills:true,noPromptTemplates:true,noThemes:true,noContextFiles:true,systemPromptOverride:()=>system,appendSystemPromptOverride:()=>[]});await loader.reload();
    const {session}=await pi.createAgentSession({cwd,agentDir:home,modelRuntime:runtime,model,thinkingLevel,tools,customTools,excludeTools:['mcp__*'],settingsManager,resourceLoader:loader,sessionManager:pi.SessionManager.inMemory(cwd)});
    try{await session.prompt(user);const last=lastAssistant(session.messages);if(!last||last.stopReason==='error'||last.stopReason==='aborted')throw Error(last?.errorMessage||'Scout or judge returned no answer');return replyText(last);}finally{if(trace)writeFileSync(trace,JSON.stringify(session.messages));session.dispose();}
  }
  const checkouts=new Map();
  async function checkout(c,fn){
    const key=c.revision??c.id;
    if(!checkouts.has(key)){const dir=mkdtempSync(join(work,'checkout-'));if(c.repo)isolatedCheckout(c.repo,c.revision,dir);else fixture(dir,c.positive);checkouts.set(key,dir);}
    return fn(checkouts.get(key));
  }
  async function scout(c,a,stage,label){return cached(cache,scoutKey(stage,c.id,a),()=>checkout(c,async dir=>{
    const baseline=a.name==='today',instructions=baseline?text(join(before,gather)):variant(template,a.name,a.entry??'E1');
    const call=async()=>{
      const log=mkdtempSync(join(cache,'scout-'));
      const wrapper=recordWrapper(log,baseline?join(before,'bin/gauntlet-spec-index.mjs'):candidateIndex,baseline?[]:['--unit',a.unit,'--order',a.order]);
      const file=join(log,'trace.json');
      let failed=false;
      try{await ask(cfg.models.scout,persona,prompt(instructions,c.ask,wrapper),scoutTools(pi,dir,wrapper,a.name),file);}
      catch(error){
        if(!stage.startsWith('entries-')||!existsSync(file))throw error;
        failed=true;
      }
      const calls=readCalls(log), trace=json(file), handoff=replyText(lastAssistant(trace));
      const incomplete=failed||!isCompleteHandoff(trace);
      if(baseline)assertBaseline(c.id,calls,handoff);
      else if(!incomplete||!stage.startsWith('entries-'))assertIndexRan(c.id,calls);
      return {handoff,calls:calls.filter(x=>x.status===0),incomplete,trace:`${basename(log)}/trace.json`,
        ...(baseline && {baseline:baselineStats(calls,trace,c.paths)})};
    };
    return label?measure(`Scout ${label}`,call):call();
  }));}
  try{
    if(resume){
      const read=key=>{const file=recordPath(saved,key);return existsSync(file)?json(file):undefined;};
      const classify=cachedHandoffs(saved);
      await resumeConfirmation({cases,addedId:resume.addedId,progress:console.log,
        report:rows=>{for(const row of rows)console.log('| '+row.join(' | ')+' |');},
        savedScout:(id,a)=>{const record=read(scoutKey('entries-3',id,a));return record&&classify(record);},
        savedVotes:(id,item)=>cfg.models.judges.map((model,i)=>read(voteKey(id,item,i,model))),
        scout:(c,a,label)=>scout(c,a,'entries-3',label),
        vote:(c,item,i,label)=>{
          const model=cfg.models.judges[i];
          return cached(cache,voteKey(c.id,item,i,model),()=>measure(`Judge ${label}`,async()=>{
            const v=verdict(await ask(model,judge,JSON.stringify({request:c.ask,shipped:c.shipped,item}),[]));
            if(!v)throw Error('Invalid judge vote');
            return v==='yes';
          }));
        },
      });
      return;
    }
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
    const {recall,precision}=scores(rows), noms=rows.map(r=>r.nominations);
    results.push([stage,armName(a),rows.length,rows.reduce((n,r)=>n+r.refs.length,0),recall.toFixed(4),judged?precision.toFixed(4):'-',median(noms),rows.reduce((n,r)=>n+r.characters,0),judged?rows.filter(r=>r.incomplete).length:'-']);
    return {...a,recall,precision,nominations:noms.reduce((a,b)=>a+b,0)};
  }
  const table=()=>['# Design-start lookup replay','','Consumers A and B combined. Recall and precision are fractions. Characters count admitted spec passages and their row headers; for today they count index snippets and spec text returned by the read tool. Incomplete handoffs stay in the case and reference totals but supply no entries.','','| Stage | Variant | Cases | Reference specs | Recall | Precision | Median nominations | Characters read | Incomplete |','|---|---|---|---|---|---|---|---|---|',...results.map(row=>'| '+row.join(' | ')+' |')].join('\n')+'\n';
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
      const record=await scout(c,a,`entries-${stage}`), baseline=a.name==='today';
      const scored=handoffItems(c,record,baseline);let relevant=0;
      for(const item of scored){
        const votes=await Promise.all(cfg.models.judges.map((model,i)=>cached(cache,voteKey(c.id,item,i,model),async()=>{const v=verdict(await ask(model,judge,JSON.stringify({request:c.ask,shipped:c.shipped,item}),[]));if(!v)throw Error(`Invalid judge vote: ${c.id}`);return v==='yes';})));
        relevant+=Number(votes.filter(Boolean).length>=2);
      }
      return judgedRow(c,record,baseline,scored,relevant);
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
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const [mode,revision,addedId,...rest]=process.argv.slice(2).filter(arg=>arg!=='--cached-only');
  if(mode && (mode!=='--resume-confirmation'||!revision||!addedId||rest.length))throw Error('Usage: node run.mjs [--resume-confirmation <experiment-revision> <added-case-id>] [--cached-only]');
  await experiment(mode?{revision,addedId}:undefined);
}
