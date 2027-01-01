import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync, realpathSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import * as pi from '@earendil-works/pi-coding-agent';
import { isolatedCheckout } from '../harness.mjs';
import { build, firstRequest, split, config } from './cases.mjs';
import { items, scores, finalists, eligible, confirm, validateReads, verdict, baselineStats } from './score.mjs';
import { indexArgs, checkedPath, lookupPass, scoutTools } from './tools.mjs';
import * as runner from './run.mjs';
import { E, N, variant } from './variants.mjs';
const { recordWrapper, assertBaseline, assertIndexRan } = runner;

test('the shipped scout template is E2 and replay removes only the E2 sentence for E1', () => {
  const shipped = readFileSync(new URL('../../../../skills/gauntlet/brainstorm/gatherer.md', import.meta.url), 'utf8');
  const addition = ' Also enter, as builds on, a spec whose read passage states a decision the change must respect.';
  assert.equal(shipped.split(addition).length - 1, 1);
  assert.equal(variant(shipped, 'N1', 'E1'), shipped.replace(addition, ''));
  assert.equal(variant(shipped, 'N1', 'E2'), shipped);
});

test('replay rejects an E1-only scout template missing the shipped entry anchor', () => {
  assert.throws(() => variant(`${N.N1}\n${E.E1}`, 'N1', 'E1'), /Missing starting instruction or variant: Write one entry per spec read/);
});

test('first request and tracked write determine the case, filename determines its split', async t => {
  const events = [{type:'message',timestamp:'2026-03-01',message:{role:'user',content:'<skill>instructions</skill>\nChange delivery.'}}, {type:'message',message:{role:'assistant',content:[{type:'toolCall',name:'write',arguments:{path:'/tmp/test/doc/specs/a.md'}}]}}];
  const expected = {ask:'Change delivery.', time:'2026-03-01', path:'/tmp/test/doc/specs/a.md'};
  assert.deepEqual(firstRequest(events), expected);
  assert.equal(split('doc/specs/a.md'), split('docs/specs/a.md'));
  for (const [name, content, ticketOnly] of [
    ['hash reference', '#42', true],
    ['bare numeric reference', '42', true],
    ['qualified repository reference', 'owner/repo#42', true],
    ['numeric reference with intent', '42 adds retries.', false],
    ['qualified reference with intent', 'owner/repo#42 adds retries.', false],
  ]) await t.test(name, () => {
    events[0].message.content = content;
    assert.deepEqual(firstRequest(events), ticketOnly ? null : {...expected, ask:content});
  });
  assert.throws(() => config('absent/config.json'), /config.json.*consumer.*scout.*judge/i);
  const dir = mkdtempSync(join(tmpdir(),'lookup-config-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file = join(dir,'config.json');
  const input = { piPackage:'pi',agentDir:'agent',scoutPersona:'scout',scratch:'work',base:'base',consumers:Array(2).fill({repo:'repo',sessions:['sessions']}),models:{scout:'p/s',judges:['p/a:low','p/a:high','p/b']} };
  writeFileSync(file, JSON.stringify(input));
  assert.throws(() => config(file), /same judge model for all three calls/);
  input.models.judges.fill('p/a:low'); writeFileSync(file, JSON.stringify(input));
  assert.deepEqual(config(file), input);
});
test('distinct sessions writing the same spec survive duplicate observations', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-cases-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const repo=join(dir,'repo'), logs=join(dir,'logs'), copy=join(dir,'copy');
  const path='doc/specs/shared.md';
  mkdirSync(join(repo,'doc/specs'),{recursive:true}); mkdirSync(logs); mkdirSync(copy);
  const git=(...args)=>execFileSync('git',['-C',repo,'-c','user.name=Replay','-c','user.email=r@example.invalid','-c','commit.gpgsign=false',...args],{encoding:'utf8'}).trim();
  git('init','-q'); writeFileSync(join(repo,path),'# Shared\n'); git('add','.'); git('commit','-qm','Initial');
  git('update-ref','refs/remotes/origin/main','HEAD'); git('symbolic-ref','refs/remotes/origin/HEAD','refs/remotes/origin/main');
  const time=new Date(Date.now()+60_000).toISOString();
  const write=(file,id,ask)=>writeFileSync(file,[
    {type:'session',id,timestamp:time,cwd:repo},
    {type:'message',timestamp:time,message:{role:'user',content:ask}},
    {type:'message',message:{role:'assistant',content:[{type:'toolCall',name:'write',arguments:{path}}]}},
  ].map(event=>JSON.stringify(event)).join('\n'));
  write(join(logs,'first.jsonl'),'one','Change delivery.');
  write(join(logs,'second.jsonl'),'two','Change receipts.');
  write(join(copy,'renamed.jsonl'),'one','Change delivery.');
  const cases=await build({consumers:[{label:'A',repo,sessions:[logs,copy]}]});
  assert.deepEqual(cases.map(c=>[c.ask,c.split]),[['Change delivery.',split(path)],['Change receipts.',split(path)]]);
});
test('retries share one character budget per corpus', () => {
  const spec = {argv:['--read','--phrase','Name'],stdout:'passage\told.md\tDesign\t1\nName\n'};
  const docs = {...spec,argv:[...spec.argv,'--corpus','docs']};
  const limit = spec.stdout.length;
  assert.deepEqual(validateReads([spec,docs],limit),{specs:limit,docs:limit});
  assert.throws(()=>validateReads([spec,docs,spec],limit),new RegExp(`specs read ${2*limit} characters`));
  assert.doesNotThrow(()=>lookupPass('N1', [spec], docs.argv));
  assert.throws(()=>lookupPass('N1', [spec,docs], spec.argv), /already read/);
  const page2 = [...spec.argv,'--page','2'];
  assert.throws(()=>lookupPass('N1', [], page2), /page 1/);
  const fromPage1 = {...spec, pageCount:2};
  assert.doesNotThrow(()=>lookupPass('N1', [fromPage1], page2));
  assert.throws(()=>lookupPass('N1', [fromPage1], [...page2,'--named','other.md']), /same selectors/);
  const first = {...spec,argv:[...spec.argv,'--pass','1']};
  const second = [...spec.argv,'--pass','2','--added-phrase','More'];
  assert.doesNotThrow(()=>lookupPass('N3', [first], second));
  assert.throws(()=>lookupPass('N3', [first], [...second,'--named','other.md']), /original selectors/);
  assert.throws(()=>lookupPass('N3', [first,{argv:second}], second), /already read/);
});
test('read accounting rejoins split passages across pages before applying the corpus limit', () => {
  const argv=['--read','--phrase','Name'];
  const start='passage\told.md\tDesign\t2\nName\n', end='Second line\n';
  const doc='passage\tguide.md\tUsage\t1\nName\n';
  const calls=[
    {argv,stdout:start+'page\t1\t2\n'},
    {argv:[...argv,'--corpus','docs'],stdout:doc+'page\t1\t1\n'},
    {argv:[...argv,'--page','2'],stdout:end+'page\t2\t2\n'},
  ];
  const limit=start.length+end.length;
  assert.deepEqual(validateReads(calls,limit),{specs:limit,docs:doc.length});
  assert.throws(()=>validateReads(calls,limit-1),new RegExp(`specs read ${limit} characters`));
});
test('read accounting validates the uncut passage cost but reports delivered characters', t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-charge-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  execFileSync('git',['init','-q',dir]);
  mkdirSync(join(dir,'doc/specs'),{recursive:true}); mkdirSync(join(dir,'.pi'));
  const path='doc/specs/a.md', header=`passage\t${path}\tTitle\t`;
  const wrapper=recordWrapper(dir,join(import.meta.dirname,'../../../../bin/gauntlet-spec-index.mjs'),[]);
  const prefix='Relay '+'x'.repeat(7993), tail='\u00e9'+'x'.repeat(7998);
  for(const lastChunk of [tail.slice(0,-1),tail]){
    const source=['# Title','','~~~',prefix+tail.repeat(3)+lastChunk,'0','~~~'];
    const limit=[...`${header}${source.length}\n${source.join('\n')}\n`].length;
    writeFileSync(join(dir,path),source.join('\n')+'\n');
    writeFileSync(join(dir,'.pi/settings.json'),JSON.stringify({piGauntlet:{specIndex:{readLimit:limit},telemetry:{enabled:false}}}));
    for(const page of [1,2])execFileSync(process.execPath,[wrapper,'--read','--phrase','Relay','--page',String(page)],
      {cwd:dir,env:{...process.env,PI_CODING_AGENT_DIR:dir}});
    const calls=readFileSync(join(dir,'commands.jsonl'),'utf8').trimEnd().split('\n').slice(-2).map(JSON.parse);
    // Four wraps add four newlines and turn the row's one-digit count into two digits.
    assert.deepEqual(validateReads(calls,limit),{specs:limit+5,docs:0});
    assert.throws(()=>validateReads(calls,limit-1),new RegExp(`specs read ${limit} characters`));
    const historical=calls.map(({admissionCost,...rest})=>rest);
    assert.deepEqual(validateReads(historical,limit+5),{specs:limit+5,docs:0});
    assert.throws(()=>validateReads(historical,limit-1),lastChunk===tail ? /indeterminate/ : /read at least/);
  }
});
test('option-shaped phrases leave recorded reads in the spec corpus', () => {
  const stdout='passage\told.md\tDesign\t1\nName\n';
  for (const phrase of ['--corpus','docs','--read']) {
    const argv=['--phrase',phrase,'--read'];
    const args=[...argv,'--unit','passage','--order','rank'];
    assert.deepEqual(validateReads([{argv,args,stdout}]),{specs:stdout.length,docs:0},phrase);
  }
});
test('baseline items count every mentioned corpus spec once, except unread paths', () => {
  const p='doc/specs/old.md', other='decisions/b.md';
  const decision=`The exporter retries as required by ${p}.`;
  const mention=`${other} is linked from the README.`;
  const listed=`See \`${p}:8-10\` for details. It also covers retries.`;
  const contrast=`${p} was not opened, but ${other} was reviewed.`;
  const mixed=['but','and'].flatMap(joiner=>[
    [`read before unopened with ${joiner}`,`I read ${p} ${joiner} did not open ${other}.`],
    [`read after unopened with ${joiner}`,`I did not open ${other} ${joiner} read ${p}.`],
  ]);
  for (const [name,text,expected] of [
    ['decision and passing mention',`${decision} ${mention}`,[[p,decision],[other,mention]]],
    ['first mention wins',`- ${listed}\n${decision}`,[[p,listed]]],
    ['predecessor scope',`Predecessor: ${p}, retries\n${decision}`,[[p,'retries']]],
    ['not read',`${decision}\n${p} was not read. ${mention}`,[[other,mention]]],
    ['not opened',`The scout did not open ${p}.`,[]],
    ['unread path next to a reviewed path',contrast,[[other,contrast]]],
    ...mixed.map(([name,text])=>[name,text,[[p,text]]]),
    ...[
      `I read ${p} and ${other} is reported as not read.`,
      `${other} was not read and I read ${p}.`,
      `I read ${p} and ${other} was not opened.`,
      `I did not open ${other} and ${p} was reviewed.`,
    ].map(text=>[text,text,[[p,text]]]),
    ['one negation governs both paths',`I did not open ${p} or ${other}.`,[]],
    ['unread label',`Not read: ${p} - Links`,[]],
    ['corpus membership on label lines',`Rules: AGENTS.md\nDocs touched: doc/specs/unknown.md\nRules: ${other}`,[[other,`Rules: ${other}`]]],
    ['path boundaries',`See example/${p}, ${p}.bak, and ${p}-archive.`,[]],
  ]) assert.deepEqual(items(text,true,[p,other]),expected.map(([path,decision])=>({path,decision})),name);

  const receipt='doc/specs/receipt.md', queue='doc/specs/queue.md';
  const baselineHandoff = `- ${receipt}, Identity: retries retain the original receipt number.\n- ${queue} was requested as background but the index marks the document not read.`;
  const scored=items(baselineHandoff,true,[receipt,queue]);
  assert.deepEqual(scored.map(item=>item.path),[receipt]);
  assert.ok(scored[0].decision.includes('retries retain the original receipt number'));
});
test('new handoffs still score only Spec entries with their decision', () => {
  const p='doc/specs/old.md', other='doc/specs/b.md';
  assert.deepEqual(items(`Spec: ${p} - amends - Retries once.\nNot read: ${other} - Links\nSee ${other}.`,false,[p,other]),
    [{path:p,decision:'amends - Retries once.'}]);
});
test('historical lookup scores and selection rules use recall and the precision floor', () => {
  const p='doc/specs/old.md';
  assert.deepEqual(scores([{refs:['a','b'],paths:['a','c','d'],relevant:2}]),{recall:0.5,precision:2/3});
  const arm={name:'N1',unit:'passage',order:'rank',recall:0.6,nominations:20,precision:0.5};
  assert.equal(finalists([{...arm,unit:'block'},arm])[0],arm);
  assert.equal(eligible([arm])[0],arm); assert.throws(()=>eligible([{...arm,precision:0.4}]));
  assert.throws(()=>confirm(arm,0.6));
  assert.deepEqual(['Yes.','**no**','It depends'].map(verdict),['yes','no',undefined]);
  const stdout=`score\tpath\tsnippet\n1\t${p}\tHit\n`;
  const calls = [{argv:['--query','relay'],stdout},
    {argv:['--query','--corpus','--limit','10','--corpus','docs'],stdout}];
  const messages = [{role:'assistant',content:[{type:'toolCall',id:'r',name:'read',arguments:{path:p}}]},
    {role:'toolResult',toolCallId:'r',content:[{type:'text',text:'Four\n\n[2 more lines in file. Use offset=3 to continue.]'}]}];
  assert.deepEqual(baselineStats(calls, messages, [p]), {nominations:1,characters:7});
  assert.deepEqual(baselineStats(calls, messages, []), {nominations:0,characters:0});
});
test('paged confirmation reports single-run rows without choosing an arm', async () => {
  const p='doc/specs/old.md', cases=[{id:'B1',split:'confirmation'},{id:'B2',split:'confirmation'},{id:'B3',split:'tuning'}];
  const noEntry={refs:[p],paths:[],relevant:0,nominations:0,characters:0};
  const entry={...noEntry,paths:[p],relevant:1,nominations:1,characters:30};
  const calls=[],progress=[],reports=[];
  await runner.pagedConfirmation({cases,concurrency:1,
    async baseline(c){
      calls.push([c.id,'today']);
      return noEntry;
    },
    runCase(c,arm){
      calls.push([c.id,arm.entry]);
      return arm.entry==='E1'
        ? {...noEntry,incomplete:true,specFolderRefusalsOrRemovals:c.id==='B1'?3:0}
        : {...entry,phraseMismatch:true,specFolderResultsRemoved:c.id==='B2'?2:0};
    },
    progress:line=>progress.push(line),report:(...args)=>reports.push(args),
  });
  assert.deepEqual(calls,[['B1','today'],['B1','E1'],['B1','E2'],['B2','today'],['B2','E1'],['B2','E2']]);
  assert.equal(progress.length,2);
  assert.equal(reports.length,1);
  assert.equal(reports[0].length,1);
  const [[rows]]=reports;
  assert.deepEqual(rows[1],['3','N1/passage/rank/E1',2,2,'0/2 (0.0000)','0/0 (0.0000)',0,0,2,1,0]);
  assert.deepEqual(rows[2].slice(-2),[1,2]);
  assert.equal(rows[0][4],'0/2 (0.0000)');
  assert.deepEqual(rows[0].slice(-2),['-','-']);
});
test('paged confirmation returns its exit status after reporting every arm', async t => {
  const refs=['a.md','b.md'];
  const score=(paths,relevant)=>({refs,paths,relevant,nominations:0,characters:0});
  const empty=score([],0), miss=score(['other.md'],1), one=score(['a.md'],1), both=score(refs,2);
  for(const [name,baseline,e1,e2,fractions] of [
    ['both candidates below today',both,one,empty,'today: recall 2/2, relevant 2/2; E1: recall 1/2, relevant 1/1; E2: recall 0/2, relevant 0/0'],
    ['one candidate ties today',one,one,miss,'today: recall 1/2, relevant 1/1; E1: recall 1/2, relevant 1/1; E2: recall 0/2, relevant 1/1'],
    ['one candidate qualifies',one,empty,both],
    ['higher recall and sufficient relevance occur in different arms',one,score([...refs,'other.md'],1),miss,
      'today: recall 1/2, relevant 1/1; E1: recall 2/2, relevant 1/3; E2: recall 0/2, relevant 1/1'],
    ['exactly half relevant qualifies',one,score(refs,1),empty],
  ]) await t.test(name, async () => {
    const reports=[];
    const result=await runner.pagedConfirmation({cases:[{id:'A1',split:'confirmation'}],concurrency:1,
      baseline:()=>baseline,runCase:(_c,arm)=>arm.entry==='E1'?e1:e2,
      report:rows=>reports.push(rows.map(row=>row[1])),
    });
    assert.deepEqual(reports,[['today','N1/passage/rank/E1','N1/passage/rank/E2']]);
    assert.equal(result.exitCode,fractions?1:0);
    assert.equal(result.message,fractions?`No candidate beats today's recall with at least half its scored items relevant. ${fractions}`:undefined);
  });
});
test('rewriting the paged rows preserves tuning rows and the static confirmation section', () => {
  const tuning='| 2 | tuning |\n';
  const confirmation='\n## Paged confirmation runs\n\n| 3 | historical |\n\nSelected on the summed runs.\n';
  const results=tuning+'| 3 | old today |\n| 3 | old E1 |\n| 3 | old E2 |\n'+confirmation;
  assert.equal(runner.replacePagedRows(results,[['3','today'],['3','E1'],['3','E2']]),
    tuning+'| 3 | today |\n| 3 | E1 |\n| 3 | E2 |\n'+confirmation);
});
test('rescoring today counts saved handoff items and reports items missing votes', () => {
  const p='doc/specs/a.md', q='doc/specs/b.md', r='doc/specs/c.md';
  const cases=[{split:'confirmation',refs:[p,q],paths:[p,q,r]},{split:'tuning'}];
  const handoff=`I read ${p} and did not open ${q}.\nSee ${r}.`;
  const votes=new Map([[`0:${p}`,false],[`1:${p}`,true],[`2:${p}`,false],[`0:${r}`,true]]);
  assert.equal(runner.rescoreToday(cases,['judge','judge','judge'],c=>{
    assert.equal(c,cases[0]);
    return {handoff,savedVote:(item,i)=>votes.get(`${i}:${item.path}`)};
  }), 'Today: 2 scored items; recall 1/2 (0.5000); items missing any cached vote: 1.');
});
test('stage 3 recount totals delivered spec pages per arm without scoring handoffs', () => {
  const cases=[{id:'A1',split:'confirmation'},{id:'A2',split:'confirmation'},{id:'A3',split:'tuning'}];
  const header='passage\told.md\tTitle\t1\n', body='Name\n';
  const record={calls:[
    {argv:['--read','--phrase','--corpus'],stdout:header+'page\t1\t2\n'},
    {argv:['--read','--phrase','docs','--corpus','docs'],stdout:header+body+'page\t1\t1\n'},
    {argv:['--read','--phrase','--corpus','--page','2'],stdout:body+'page\t2\t2\n'},
  ]};
  assert.deepEqual(runner.recountStage3(cases,c=>{
    assert.notEqual(c.split,'tuning');
    return {stats:{characters:7}};
  },(id,arm)=>{
    assert.notEqual(id,'A3');
    return arm.entry==='E1' || id==='A1' ? record : {calls:[],incomplete:true};
  }),[
    ['today',14],['N1/passage/rank/E1',2*(header.length+body.length)],
    ['N1/passage/rank/E2',header.length+body.length],
  ]);
});
test('baseline judging reuses exact votes and saves each new vote for a rerun', async t => {
  const cache=mkdtempSync(join(tmpdir(),'lookup-votes-')); t.after(()=>rmSync(cache,{recursive:true,force:true}));
  const c={id:'A1'}, models=['judge','judge','judge'];
  const unchanged={path:'old.md',decision:'Retries once'}, changed={path:'changed.md',decision:'Retries twice'}, added={path:'added.md',decision:'See added.md.'};
  const scored=[unchanged,changed,added], calls=[];
  const savedVote=(item,i)=>[
    [unchanged,[false,true,false]],
    [{...changed,decision:'Retries once'},[false,false,false]],
  ].find(([old])=>old.path===item.path&&old.decision===item.decision)?.[1][i];
  assert.equal(await runner.judgeItems(c,scored,models,cache,(item,i)=>{
    calls.push([item.path,i]);
    return true;
  },savedVote),2);
  assert.deepEqual(calls,[...Array(3).keys()].map(i=>[changed.path,i]).concat([...Array(3).keys()].map(i=>[added.path,i])));
  assert.equal(await runner.judgeItems(c,scored,models,cache,()=>assert.fail('Cached votes must be reused'),savedVote),2);
});
test('a final scout handoff requires every requested corpus page untruncated', () => {
  const final={role:'assistant',content:[{type:'text',text:'Predecessor: none'}],stopReason:'stop'};
  const argv=['--read','--phrase','Name'];
  const specs=[{argv,pageCount:2},{argv:[...argv,'--page','2'],pageCount:2}];
  const docs={argv:[...argv,'--corpus','docs'],pageCount:1};
  for(const [label,pages,reply,expected] of [
    ['both corpora completed',[...specs,docs],final,true],
    ['different docs phrases still complete',[...specs,{...docs,argv:['--read','--corpus','docs','--phrase','Other']}],final,true],
    ['no selectors',[],final,true],
    ['missing page',[specs[0],docs],final,false],
    ['truncated page',[...specs,{...docs,pageCount:undefined}],final,false],
    ['blocked',[...specs,docs],{...final,content:[{type:'text',text:'**BLOCKED:** Need context\nPredecessor: none'}]},false],
    ['non-final reply',specs,{...final,stopReason:'length'},false],
  ]) assert.equal(runner.isCompleteHandoff([reply],pages),expected,label);
});
test('scout tools cannot leave the case or chain a shell command onto the index', () => {
  assert.deepEqual(indexArgs("node '/work/lookup' --read --phrase 'feature name'", '/work/lookup'), ['--read','--phrase','feature name']);
  for (const suffix of ['; env',' $(env)',' | env','\nenv']) {
    assert.throws(()=>indexArgs(`node /work/lookup --read${suffix}`,'/work/lookup'), /Run one node index command/);
  }
  assert.throws(()=>indexArgs('env','/work/lookup'), /Only the supplied index can run/);
  assert.throws(()=>checkedPath(import.meta.dirname,'..'));
});
test('scout recon counts refused paths and removed results from root and per-service spec folders', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-recon-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  mkdirSync(join(dir,'.pi'));
  const settings=value=>writeFileSync(join(dir,'.pi/settings.json'),JSON.stringify(value));
  const block={flowGuards:{specDirs:['design/decisions']}};
  settings({gauntlet:block});
  const folders=['design/decisions','service/design/decisions'];
  for(const [folder,body] of [...folders.map(p=>[p,'Name from a spec']),['src','Name from source']]){
    mkdirSync(join(dir,folder),{recursive:true});
    writeFileSync(join(dir,folder,'a.md'),body+'\n');
  }
  const recon={specFolderRefusalsOrRemovals:0};
  const tools=Object.fromEntries(scoutTools(pi,dir,'unused','N1',[],()=>{},recon).map(t=>[t.name,t]));
  const run=(tool,args)=>tools[tool].execute(tool,args);
  await assert.rejects(()=>run('ls',{path:folders[1]}),/spec folder/i);
  assert.equal(recon.specFolderRefusalsOrRemovals,1);
  const result=await run('grep',{pattern:'Name'});
  assert.equal(result.content[0].text,'src/a.md:1: Name from source');
  assert.equal(recon.specFolderRefusalsOrRemovals,3);
  const ls=value=>{
    settings(value);
    const [tool]=scoutTools(pi,dir,'unused','N1',[],()=>{},{specFolderRefusalsOrRemovals:0}).filter(t=>t.name==='ls');
    return tool.execute('ls',{path:folders[0]});
  };
  await assert.rejects(()=>ls({piGauntlet:block}),/spec folder/i);
  await ls({gauntlet:{},piGauntlet:block});
  settings({gauntlet:block});
  for(const [tool,args] of [
    ['read',{path:folders[0]+'/a.md'}],['find',{path:folders[1],pattern:'*.md'}],
  ]) await assert.rejects(()=>run(tool,args),/spec folder/i);
  assert.equal(recon.specFolderRefusalsOrRemovals,5);
  const found=await run('find',{pattern:'*.md'});
  assert.equal(found.content[0].text,'src/a.md');
  const listed=await run('ls',{path:'design'});
  assert.doesNotMatch(listed.content[0].text,/decisions/);
  assert.equal(recon.specFolderRefusalsOrRemovals,8);
});
test('unread reruns the last successful argv for each corpus in the case checkout', t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-unread-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const bin=join(dir,'index.mjs'), wrapper=recordWrapper(dir,bin,[]);
  writeFileSync(bin,`if(process.argv.includes('Unavailable')){
    process.stderr.write('first error\\nextra detail\\n'); process.exitCode=1;
  }else process.stdout.write('corpus\\t1\\nnot read\\t'+process.cwd()+'\\tLinks\\n');`);
  const spec=['--read','--phrase','Class Name','--named','old name.md'];
  const docs=['--corpus','docs','--read','--phrase','Class Name'];
  const call=(argv,status=0)=>({argv,status});
  const run=calls=>runner.replayUnread(calls,dir,wrapper);
  const result=run([call([...spec,'--phrase','Other']),call(docs),call([...spec,'--page','2']),call([...docs,'--phrase','Failed'],1)]);
  const row=`not read\t${realpathSync(dir)}\tLinks`;
  assert.deepEqual(result.unread,{specs:[row],docs:[row]});
  assert.equal(result.phraseMismatch,false);
  const calls=readFileSync(join(dir,'commands.jsonl'),'utf8').trimEnd().split('\n').map(JSON.parse);
  assert.deepEqual(calls.map(c=>c.argv),[[...spec,'--unread'],[...docs,'--unread']]);
  assert.equal(run([call(spec),call([...docs,'--phrase','Different'])]).phraseMismatch,true);
  const specOnly=run([call(spec)]);
  assert.deepEqual(specOnly.unread.docs,[]);
  assert.equal(specOnly.phraseMismatch,false);
  assert.deepEqual(run([call(spec,1)]).unreadNotices,{
    specs:'Not read: not listed - no spec lookup was recorded',
    docs:'Docs not read: not listed - no docs lookup was recorded',
  });
  const failed=run([call([...spec,'--phrase','Unavailable'])]);
  assert.deepEqual(failed.unread.specs,[]);
  assert.equal(failed.unreadNotices.specs,'Spec lookup unavailable: first error');
});
test('candidate scoring counts unread nominations but gives undelivered entries no judge or recall credit', async () => {
  const read='read.md', unread='unread.md';
  const c={paths:[read,unread],refs:[read,unread]};
  const record={
    handoff:`Spec: ${read} - amends - Retries once.\nSpec: ${unread} - amends - Retries twice.\nNot read: ${unread} - Limits`,
    calls:[{argv:['--read'],stdout:`doc\t${read}\tTitle\npage\t1\t1\n`},
      {argv:['--corpus','docs','--read'],stdout:`doc\t${unread}\tTitle\npage\t1\t1\n`}],
    unread:{specs:[`not read\t${read}\tLinks`,`not read\t${unread}\tLimits`],docs:['not read\tdocs.md\tNotes']},
    specFolderResultsRemoved:1,
  };
  const row=await runner.scorePagedHandoff(c,record,scored=>{
    assert.deepEqual(scored,[{path:read,decision:'amends - Retries once.'}]);
    return 1;
  });
  assert.equal(row.nominations,2);
  assert.equal(row.specFolderRefusalsOrRemovals,1);
  assert.deepEqual(scores([row]),{recall:0.5,precision:0.5});
});
test('spec pages returned with stderr warnings count toward a complete handoff', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-output-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const bin=join(dir,'index.mjs');
  writeFileSync(bin,"const page=process.argv.at(-1); process.stdout.write(`page\\t${page}\\t3\\n`); process.stderr.write('warning: fetch failed\\n');");
  const wrapper=recordWrapper(dir,bin,[]), pages=[];
  const calls=()=>readFileSync(join(dir,'commands.jsonl'),'utf8').trimEnd().split('\n').map(JSON.parse);
  const [bash]=scoutTools(pi,dir,wrapper,'N1',pages,()=>calls().at(-1));
  const selectors=String.raw`--phrase 'Relay'\''s port' --named 'doc/specs/owner'\''s guide.md'`;
  for(const page of [1,2,3]){
    const result=await bash.execute('index',{command:`node '${wrapper}' --read ${selectors} --page ${page}`});
    assert.match(result.content[0].text,/warning: fetch failed/);
  }
  assert.deepEqual(calls().map(({argv,status,stdout,stderr})=>[argv,status,stdout,stderr]),
    [1,2,3].map(page=>[['--read','--phrase',"Relay's port",'--named',"doc/specs/owner's guide.md",'--page',String(page)],
      0,`page\t${page}\t3\n`,'warning: fetch failed\n']));
  const final={role:'assistant',content:[{type:'text',text:'Predecessor: none'}],stopReason:'stop'};
  assert.equal(runner.isCompleteHandoff([final],pages),true);
});
test('a truncated index page only returns an unavailable line', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-output-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const bin=join(dir,'index.mjs');
  writeFileSync(bin,`process.stdout.write('x'.repeat(${pi.DEFAULT_MAX_BYTES})+'\\npage\\t1\\t1\\n')`);
  const pages=[];
  const [bash]=scoutTools(pi,dir,bin,'N1',pages,()=>assert.fail('Do not inspect a truncated page footer'));
  const result=await bash.execute('index',{command:`node '${bin}' --read --phrase Name`});
  assert.deepEqual(result,{content:[{type:'text',text:'Spec lookup unavailable: page 1 truncated'}],isError:true});
  assert.equal(pages.length,1);
  assert.equal(pages[0].pageCount,undefined);
});
test('isolated checkouts use the specified repository and revision; wrappers preserve long arguments and baseline failures', t=>{
  const dir=mkdtempSync(join(tmpdir(),'lookup-test-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  for(const name of ['one','two']) {
    const source=join(dir,name);execFileSync('git',['init','-q',source]);writeFileSync(join(source,'data'),name);
    const git=(...args)=>execFileSync('git',['-C',source,'-c','user.name=Replay','-c','user.email=r@example.invalid','-c','commit.gpgsign=false',...args],{encoding:'utf8'}).trim();git('add','.');git('commit','-qm','Fixture');const rev=git('rev-parse','HEAD');const dest=join(dir,name+'-checkout');isolatedCheckout(source,rev,dest);assert.equal(readFileSync(join(dest,'data'),'utf8'),name);
  }
  const bin=join(dir,'index.mjs');writeFileSync(bin,"process.stdout.write('corpus\\t0\\n');process.exitCode=2");
  const wrapped=recordWrapper(dir,bin,[]), arg='ab'.repeat(100);
  assert.throws(()=>execFileSync(process.execPath,[wrapped,'--phrase',arg]));
  const call=JSON.parse(readFileSync(join(dir,'commands.jsonl'),'utf8'));assert.deepEqual(call.argv,['--phrase',arg]);
  assert.throws(()=>assertBaseline('case-a',[call],''),/case-a/);
  assert.throws(()=>assertIndexRan('case-a',[call]),/case-a/);
  assert.doesNotThrow(()=>assertIndexRan('case-a',[{...call,status:1}]));
});
