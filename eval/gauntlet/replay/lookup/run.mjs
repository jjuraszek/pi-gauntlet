import { realpathSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, renameSync, existsSync, rmSync, symlinkSync } from 'node:fs';
import { join, resolve, basename } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { scoutTools, allPagesReturned, parseRead, recordedCorpus } from './tools.mjs';
import { config, here } from './cases.mjs';
import { isolatedCheckout, loadPi } from '../harness.mjs';
import { E, variant, judge } from './variants.mjs';
import { output, items, scoreCounts, verdict } from './score.mjs';

const root=resolve(here,'../../../..'), indexPath='bin/gauntlet-spec-index.mjs', index=join(root,indexPath), gather='skills/gauntlet/brainstorm/gatherer.md';
const text=p=>readFileSync(p,'utf8'), json=p=>JSON.parse(text(p));
const hash=s=>createHash('sha256').update(s).digest('hex');
const recordPath=(dir,key)=>join(dir,hash(JSON.stringify(key))+'.json');
const readRecord=(dir,key)=>{const file=recordPath(dir,key);return existsSync(file)?json(file):undefined;};
const source=(rev,path)=>execFileSync('git',['-C',root,'show',`${rev}:${path}`],{encoding:'utf8',maxBuffer:32<<20});
const scoutKey=(stage,id,arm)=>[stage,id,arm];
const voteKey=(id,item,i,model)=>['vote',id,item,i,model];
const today={name:'today'}, e1={name:'N1',unit:'passage',order:'rank',entry:'E1'}, e2={...e1,entry:'E2'};
const pagedReplayVersion=3;
const pagedCache=(version,cfg,cases,template,indexText,persona)=>join(here,'runs-paged-'+hash(JSON.stringify([version,cfg.models,cases,template,indexText,persona,E,judge])).slice(0,16));
const armName=a=>[a.name,a.unit,a.order,a.entry].filter(Boolean).join('/');
async function cached(dir,key,fn,reusable=()=>true){
  mkdirSync(dir,{recursive:true});const path=recordPath(dir,key);
  if(existsSync(path)){const value=json(path);if(reusable(value))return value;}
  // Concurrent sessions can contend for the credential store's refresh lock.
  for(let left=3;;left--)try{
    const value=await fn();writeFileSync(path+'.tmp',JSON.stringify(value));renameSync(path+'.tmp',path);return value;
  }catch(e){if(!left||!/Lock file is already being held/.test(e?.message))throw e;await new Promise(r=>setTimeout(r,2000));}
}
export function recordWrapper(dir,bin,flags){
  const path=join(dir,'lookup.mjs'), file=join(dir,'commands.jsonl');
  if(bin===index){
    // Observe the charge on a private descriptor, never in the scout's output.
    const charge='remaining -= cost;', bundle=text(bin);
    if(bundle.split(charge).length!==2)throw Error('Replay cannot locate the index admission charge');
    bin=join(dir,'recording-index.mjs');
    writeFileSync(bin,bundle.replace(charge,charge+` process.getBuiltinModule('node:fs').writeSync(3, cost+'\\n');`));
  }
  writeFileSync(path,`import {appendFileSync} from 'node:fs';import {spawnSync} from 'node:child_process';
const argv=process.argv.slice(2),args=[...argv,...${JSON.stringify(flags)}];
const r=spawnSync(process.execPath,[${JSON.stringify(bin)},...args],{encoding:'utf8',stdio:['ignore','pipe','pipe','pipe'],maxBuffer:32<<20});
const charges=r.output?.[3]?.trim();
const admissionCost=charges ? charges.split('\\n').reduce((sum,cost)=>sum+Number(cost),0) : undefined;
appendFileSync(${JSON.stringify(file)},JSON.stringify({argv,args,status:r.status,stdout:r.stdout,stderr:r.stderr,admissionCost})+'\\n');
process.stdout.write(r.stdout||'');process.stderr.write(r.stderr||'');process.exitCode=r.status??1;
`);
  return path;
}
// A usage refusal (exit 1) is shown to the scout, which corrects the command as in a real run.
export function assertIndexRan(id,calls){if(calls.some(c=>c.status!==0&&c.status!==1))throw Error(`Index command failed: ${id}`);}
export function assertBaseline(id,calls,handoff){if(calls.some(c=>c.status!==0)||/predecessor check used directory listing/i.test(handoff))throw Error(`Baseline index unavailable: ${id}`);}
const lastAssistant = trace => trace.findLast(m=>m.role==='assistant');
const replyText = message => message?.content.filter(p=>p.type==='text').map(p=>p.text).join('\n') ?? '';
export function isCompleteHandoff(trace,pages){
  const last=lastAssistant(trace), reply=replyText(last);
  return last?.stopReason==='stop' && !/^\W*blocked\b/i.test(reply)
    && /^\s*(?:[-*] )?\**Predecessor:/im.test(reply) && allPagesReturned(pages);
}
function readCalls(log){
  const file=join(log,'commands.jsonl');
  return existsSync(file)?text(file).trim().split('\n').filter(Boolean).map(JSON.parse):[];
}
function prompt(template,ask,wrapper){
  const block=template.split('Scout (always dispatched):')[1]?.split(/\n(?:For a rework PR subject|Context-builder \(conditional\):)/)[0];
  if(!block)throw Error('Scout task not found');
  return block.split('\n').filter(l=>l.startsWith('>')).map(l=>l.replace(/^> ?/,'')).join('\n').replace('<initial prompt verbatim>',()=>ask).replaceAll('<SPEC_INDEX>',wrapper) + '\nUse read, grep, find and ls for code recon. Bash accepts only a single node invocation of the supplied index, with no shell operators. Tracker access is unavailable. Write nothing; return the handoff in your final message.';
}
export function replayUnread(calls,cwd,bin){
  const last=new Map(), unread={specs:[],docs:[]}, unreadNotices={};
  for(const {argv,status} of calls)if(status===0){
    const call=parseRead(argv);
    last.set(call.corpus,call);
  }
  for(const [corpus,label] of [['specs','Spec'],['docs','Docs']]){
    const call=last.get(corpus);
    if(!call){
      unreadNotices[corpus]=corpus==='specs'
        ? 'Not read: not listed - no spec lookup was recorded'
        : 'Docs not read: not listed - no docs lookup was recorded';
      continue;
    }
    const r=spawnSync(process.execPath,[bin,...call.unpaged,'--unread'],{cwd,encoding:'utf8',maxBuffer:32<<20,timeout:120_000});
    if(r.status===0)unread[corpus]=r.stdout.split('\n').filter(l=>l.startsWith('not read\t'));
    else{
      const error=(r.stderr?.trim()||r.stdout?.trim()||r.error?.message||`exit ${r.status}`).split('\n')[0];
      unreadNotices[corpus]=`${label} lookup unavailable: ${error}`;
    }
  }
  const phrases=corpus=>JSON.stringify([...new Set(last.get(corpus).phrases)].sort());
  const phraseMismatch=last.size===2&&phrases('specs')!==phrases('docs');
  return {unread,unreadNotices,phraseMismatch};
}
const specFolderRefusalsOrRemovals = record => record.specFolderRefusalsOrRemovals ?? record.specFolderResultsRemoved;
function pagedSpecOutput(calls){
  // Join pages before parsing passage counts: a passage may straddle a page boundary.
  const specs=calls.filter(call=>recordedCorpus(call)==='specs');
  return output(specs.map(c=>c.stdout.replace(/(^|\n)page\t\d+\t\d+\n$/,'$1')).join(''));
}
export async function scorePagedHandoff(c,record,votesFor){
  const {read,chars}=pagedSpecOutput(record.calls);
  const nominations=new Set([...read,...output(record.unread.specs.join('\n')).nom]).size;
  const readPaths=new Set(read), scored=record.incomplete?[]:items(record.handoff,false,c.paths);
  const delivered=scored.filter(item=>readPaths.has(item.path));
  return {refs:c.refs,paths:scored.map(i=>i.path),recallPaths:delivered.map(i=>i.path),
    relevant:delivered.length?await votesFor(delivered):0,nominations,characters:chars,
    incomplete:record.incomplete,specFolderRefusalsOrRemovals:specFolderRefusalsOrRemovals(record),phraseMismatch:record.phraseMismatch};
}
const median=noms=>{
  const sorted=noms.toSorted((a,b)=>a-b);
  return (sorted[Math.floor(sorted.length/2)]+sorted[Math.floor((sorted.length-1)/2)])/2;
};
function summary(arm,rows){
  const {ref,hit,items:count,relevant}=scoreCounts(rows);
  const recall=ref?hit/ref:0,precision=count?relevant/count:0;
  const row=['3',armName(arm),rows.length,ref,`${hit}/${ref} (${recall.toFixed(4)})`,`${relevant}/${count} (${precision.toFixed(4)})`,median(rows.map(r=>r.nominations)),rows.reduce((n,r)=>n+r.characters,0),rows.filter(r=>r.incomplete).length];
  row.push(...(arm.entry?[rows.filter(r=>specFolderRefusalsOrRemovals(r)>0).length,rows.filter(r=>r.phraseMismatch).length]:['-','-']));
  return {row,label:arm.entry??arm.name,ref,hit,count,relevant};
}
export async function pagedConfirmation({cases,concurrency,baseline,runCase,progress=()=>{},report=()=>{}}){
  const confirmation=cases.filter(c=>c.split==='confirmation');
  if(!confirmation.length)throw Error('Build confirmation replay cases first');
  const results=Array(confirmation.length);
  let next=0, failed=false;
  const workers=await Promise.allSettled(Array.from({length:Math.min(concurrency,confirmation.length)},async()=>{
    try{
      while(!failed&&next<confirmation.length){
        const i=next++, c=confirmation[i];
        results[i]=[await baseline(c),await runCase(c,e1),await runCase(c,e2)];
        progress(`${c.id} complete (${results[i].filter(r=>r.incomplete).length} incomplete handoffs)`);
      }
    }catch(error){failed=true;throw error;}
  }));
  const failure=workers.find(w=>w.status==='rejected');
  if(failure)throw failure.reason;
  const arms=[today,e1,e2].map((arm,i)=>summary(arm,results.map(r=>r[i])));
  report(arms.map(({row})=>row));
  const [baselineScore,...candidates]=arms;
  if(candidates.some(({hit,count,relevant})=>hit>baselineScore.hit&&count>0&&2*relevant>=count))return {exitCode:0};
  const fractions=arms.map(({label,ref,hit,count,relevant})=>`${label}: recall ${hit}/${ref}, relevant ${relevant}/${count}`);
  return {exitCode:1,message:`No candidate beats today's recall with at least half its scored items relevant. ${fractions.join('; ')}`};
}

function recordedBaseline(cfg,cases,persona,pagedVotes){
  const original='f6eedc325f47fc97b9501f00db6dee3e7589a494', corrected='947dbc459fd9540b48a80531cbfb6cf58f9afd59';
  const paths=[gather,indexPath,...['variants','run','tools'].map(n=>`eval/gauntlet/replay/lookup/${n}.mjs`)];
  const sources=rev=>paths.map(p=>source(rev,p));
  const name=(list,input)=>join(here,'runs-'+hash(JSON.stringify([cfg.models,list,...input,persona,cfg.base])).slice(0,16));
  const added=cases.find(c=>c.id==='B25');
  if(added?.split!=='confirmation')throw Error('Missing added confirmation case B25');
  let count=0;
  const prior=new Map(cases.filter(c=>c!==added).map(c=>[c.id,c.consumer===added.consumer?{...c,id:`${c.consumer}${++count}`}:c]));
  const oldSources=sources(original), oldCache=name([...prior.values()],oldSources), correctedCache=name(cases,[...sources(corrected),...oldSources]);
  return c=>{
    const isAdded=c===added, id=isAdded?c.id:prior.get(c.id).id, dir=isAdded?correctedCache:oldCache;
    const record=readRecord(dir,scoutKey('entries-3',id,today));
    if(!record?.baseline)throw Error(`Missing recorded baseline handoff for ${c.id} in ${basename(dir)}`);
    assertBaseline(c.id,record.calls,record.handoff);
    const savedVote=(item,i,model)=>{
      const key=voteKey(c.id,item,i,model);
      return readRecord(dir,voteKey(id,item,i,model))??(!isAdded?readRecord(correctedCache,key):undefined)??(pagedVotes?readRecord(pagedVotes,key):undefined);
    };
    return {handoff:record.handoff,stats:record.baseline,savedVote};
  };
}
export function rescoreToday(cases,models,baseline){
  let missing=0;
  const rows=cases.filter(c=>c.split==='confirmation').map(c=>{
    const {handoff,savedVote}=baseline(c);
    const scored=items(handoff,true,c.paths);
    missing+=scored.filter(item=>models.some((model,i)=>typeof savedVote(item,i,model)!=='boolean')).length;
    return {refs:c.refs,paths:scored.map(i=>i.path)};
  });
  const {ref,hit,items:count}=scoreCounts(rows);
  return `Today: ${count} scored items; recall ${hit}/${ref} (${(ref?hit/ref:0).toFixed(4)}); items missing any cached vote: ${missing}.`;
}
export function recountStage3(cases,baseline,readScout){
  const confirmation=cases.filter(c=>c.split==='confirmation');
  // Today's lookup counts query snippets and direct reads, not paged phrases.
  const baselineCharacters=confirmation.reduce((total,c)=>total+baseline(c).stats.characters,0);
  return [[today.name,baselineCharacters],...[e1,e2].map(arm=>{
    const label=armName(arm);
    const characters=confirmation.reduce((total,c)=>{
      const record=readScout(c.id,arm);
      if(!record)throw Error(`Missing run 4 scout record for ${c.id} (${label})`);
      return total+pagedSpecOutput(record.calls).chars;
    },0);
    return [label,characters];
  })];
}
export async function judgeItems(c,scored,models,cache,vote,savedVote){
  let relevant=0;
  for(const item of scored){
    const votes=await Promise.all(models.map((model,i)=>savedVote?.(item,i,model)??
      cached(cache,voteKey(c.id,item,i,model),()=>vote(item,i,model))));
    relevant+=Number(votes.filter(Boolean).length>=2);
  }
  return relevant;
}
export function replacePagedRows(results,rows){
  const table=rows.map(row=>'| '+row.join(' | ')+' |').join('\n');
  return results.replace(/^\| 3 \|.*(?:\n\| 3 \|.*)*/m,()=>table);
}
function writeResults(rows){
  const path=join(here,'results.md');
  writeFileSync(path,replacePagedRows(text(path),rows));
}
function recordedInputs(){
  const cfg=config(),cases=json(join(here,'cases/all.json'));
  const persona=text(cfg.scoutPersona).replace(/^---[\s\S]*?---\s*/,'');
  const confirmation=cases.filter(c=>c.split==='confirmation');
  if(confirmation.length!==57||confirmation.reduce((n,c)=>n+c.refs.length,0)!==99)throw Error('Recorded confirmation case or reference count changed');
  return {cfg,cases,persona,confirmation};
}
async function experiment(){
  const concurrency=Number(process.env.LOOKUP_CONCURRENCY??4);
  if(!Number.isSafeInteger(concurrency)||concurrency<1)throw Error('LOOKUP_CONCURRENCY must be a positive integer');
  const {cfg,cases,persona,confirmation}=recordedInputs();
  const shipped=text(join(root,gather));
  const templates={E1:variant(shipped,e1.name,e1.entry),E2:variant(shipped,e2.name,e2.entry)};
  const baseline=recordedBaseline(cfg,cases,persona);
  const recorded=new Map(confirmation.map(c=>[c.id,baseline(c)]));
  const cache=pagedCache(pagedReplayVersion,cfg,cases,templates.E1,text(index),persona);
  const pi=await loadPi(cfg.piPackage), runtime=await pi.ModelRuntime.create({authPath:join(cfg.agentDir,'auth.json'),modelsPath:join(cfg.agentDir,'models.json'),modelsStorePath:join(cfg.agentDir,'models-store.json')});
  const work=mkdtempSync(join(cfg.scratch,'lookup-')),home=join(work,'home');mkdirSync(home);process.env.TMPDIR=work;
  try{
    const cli=join(work,'bin');mkdirSync(cli);
    for(const prog of ['node','git','rg','fd']){
      const paths=execFileSync('which',['-a',prog],{encoding:'utf8'}).trim().split('\n');
      const bin=paths.map(p=>realpathSync(p)).find(p=>basename(p)===prog);
      if(!bin)throw Error(`Replay tool not installed: ${prog}`);
      symlinkSync(bin,join(cli,prog));
    }
    for(const k of Object.keys(process.env))if(/(?:_TOKEN|_SECRET|_API_KEY)$/.test(k))delete process.env[k];
    Object.assign(process.env,{HOME:home,PATH:`${cli}:/usr/bin:/bin`,PI_CODING_AGENT_DIR:home,GIT_ALLOW_PROTOCOL:'file',GIT_TERMINAL_PROMPT:'0'});
    const checkouts=new Map();
    async function ask(spec,system,user,customTools,trace){
      const [provider,rest]=spec.split('/'),[id,thinkingLevel='medium']=rest.split(':');const model=runtime.getModel(provider,id);if(!model)throw Error('Configured replay model is unavailable');
      const cwd=home, tools=customTools.map(t=>t.name);
      const settingsManager=pi.SettingsManager.inMemory({retry:{enabled:false,provider:{maxRetries:0}}}), loader=new pi.DefaultResourceLoader({cwd,agentDir:home,settingsManager,noExtensions:true,noSkills:true,noPromptTemplates:true,noThemes:true,noContextFiles:true,systemPromptOverride:()=>system,appendSystemPromptOverride:()=>[]});await loader.reload();
      const {session}=await pi.createAgentSession({cwd,agentDir:home,modelRuntime:runtime,model,thinkingLevel,tools,customTools,excludeTools:['mcp__*'],settingsManager,resourceLoader:loader,sessionManager:pi.SessionManager.inMemory(cwd)});
      try{await session.prompt(user);const last=lastAssistant(session.messages);if(!last||last.stopReason==='error'||last.stopReason==='aborted')throw Error(last?.errorMessage||'Scout or judge returned no answer');return replyText(last);}finally{if(trace)writeFileSync(trace,JSON.stringify(session.messages));session.dispose();}
    }
    const votesFor=(c,scored,savedVote)=>judgeItems(c,scored,cfg.models.judges,cache,async(item,_i,model)=>{
      const v=verdict(await ask(model,judge,JSON.stringify({request:c.ask,shipped:c.shipped,item}),[]));
      if(!v)throw Error(`Invalid judge vote: ${c.id}`);
      return v==='yes';
    },savedVote);
    async function scoreBaseline(c){
      const {handoff,stats,savedVote}=recorded.get(c.id);
      const scored=items(handoff,true,c.paths);
      const relevant=await votesFor(c,scored,savedVote);
      return {refs:c.refs,paths:scored.map(i=>i.path),relevant,...stats,incomplete:false};
    }
    async function runCase(c,arm){
      return cached(cache,['case',c.id,arm],async()=>{
        const record=await cached(cache,scoutKey('scout',c.id,arm),async()=>{
          if(!checkouts.has(c.id)){
            const dir=mkdtempSync(join(work,'checkout-'));isolatedCheckout(c.repo,c.revision,dir);checkouts.set(c.id,dir);
          }
          const log=mkdtempSync(join(cache,'scout-')), wrapper=recordWrapper(log,index,[]), file=join(log,'trace.json'), pages=[];
          const cwd=checkouts.get(c.id), recon={specFolderRefusalsOrRemovals:0};
          const tools=scoutTools(pi,cwd,wrapper,arm.name,pages,()=>readCalls(log).at(-1),recon);
          let failed=false;
          try{await ask(cfg.models.scout,persona,prompt(templates[arm.entry],c.ask,wrapper),tools,file);}
          catch(error){if(!existsSync(file)||/Lock file is already being held/.test(error?.message))throw error;failed=true;}
          const trace=json(file), handoff=replyText(lastAssistant(trace));
          const incomplete=failed||!isCompleteHandoff(trace,pages);
          const calls=readCalls(log);
          if(!incomplete)assertIndexRan(c.id,calls);
          // The command can exit 0 even when the scout's tool result is truncated.
          const delivered=new Set(pages.filter(p=>p.pageCount!==undefined).map(p=>JSON.stringify(p.argv)));
          return {handoff,calls:calls.filter(x=>x.status===0&&delivered.has(JSON.stringify(x.argv))),
            ...recon,...replayUnread(calls,cwd,index),incomplete,trace:`${basename(log)}/trace.json`};
        },r=>!r.incomplete);
        return scorePagedHandoff(c,record,scored=>votesFor(c,scored));
      });
    }
    return await pagedConfirmation({cases,concurrency,baseline:scoreBaseline,runCase,progress:console.log,report:writeResults});
  }finally{rmSync(work,{recursive:true,force:true});}
}
if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const mode=process.argv.slice(2).join(' ');
  if(mode==='--rescore-today'||mode==='--recount-stage-3'){
    const {cfg,cases,persona}=recordedInputs();
    const run4='f78288b165bcefaaced8f7103bad3a3540c88129';
    const template=variant(source(run4,gather),e1.name,e1.entry);
    const cache=pagedCache(3,cfg,cases,template,source(run4,indexPath),persona);
    const baseline=recordedBaseline(cfg,cases,persona,cache);
    if(mode==='--rescore-today')console.log(rescoreToday(cases,cfg.models.judges,baseline));
    else for(const [arm,characters] of recountStage3(cases,baseline,(id,arm)=>readRecord(cache,scoutKey('scout',id,arm)))){
      console.log(`${arm}: ${characters} characters read`);
    }
  }else if(mode==='--confirm-paged'){
    const {exitCode,message}=await experiment();
    if(message)console.error(message);
    process.exitCode=exitCode;
  }else throw Error('Usage: node run.mjs --confirm-paged | --rescore-today | --recount-stage-3');
}
