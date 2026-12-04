import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import * as pi from '@earendil-works/pi-coding-agent';
import { isolatedCheckout } from '../harness.mjs';
import { build, firstRequest, split, config } from './cases.mjs';
import { items, scores, finalists, eligible, confirm, validateReads, verdict, baselineStats } from './score.mjs';
import { indexArgs, checkedPath, lookupPass, scoutTools } from './tools.mjs';
import * as runner from './run.mjs';
const { recordWrapper, assertBaseline, assertIndexRan } = runner;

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
  assert.doesNotThrow(()=>validateReads([spec,docs],limit));
  assert.throws(()=>validateReads([spec,docs,spec],limit),/specs read .* characters/);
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
test('earlier decisions, not incidental paths, are scored', () => {
  const p='doc/specs/old.md';
  const other='doc/specs/b.md';
  const receipt='doc/specs/receipt.md', queue='doc/specs/queue.md';
  const baselineHandoff = `- ${receipt}, Identity: retries retain the original receipt number.\n- ${queue} was requested as background but the index marks the document not read.`;
  for (const [name,text,baseline,decision,path=p,incidental=other] of [
    ['new entry',`Spec: ${p} - amends - Retries once.\nNot read: ${other} - Links`,false,'amends - Retries once.'],
    ['baseline predecessor',`Predecessor: ${p}, retries\nPredecessor anchors\n${other}`,true,'retries'],
    ['baseline recon',`${p} - the exporter gives up after the first timeout\nSee ${other} for details.`,true,'the exporter gives up after the first timeout'],
    ['baseline table',`| \`${p}:8-10\` | The exporter gives up after the first timeout. |\nRules: ${other}`,true,'The exporter gives up after the first timeout.'],
    ['baseline inline citation',`The exporter gives up after the first timeout (\`${p}:8-10\`; notes.md:11).\nSee \`${other}:1-8\` for details.`,true,'The exporter gives up after the first timeout'],
    ['baseline citation as subject',`\`${p}:8-10\` says the exporter gives up after the first timeout.\n${other} (linked above)`,true,'says the exporter gives up after the first timeout.'],
    ['unread recon citation',baselineHandoff,true,'retries retain the original receipt number',receipt,queue],
  ]) {
    const scored=items(text,baseline,[path,incidental]);
    assert.deepEqual(scored.map(item=>item.path),[path],name);
    assert.ok(scored[0].decision.includes(decision),name);
  }
  assert.deepEqual(scores([{refs:['a','b'],paths:['a','c','d'],relevant:2}]),{recall:0.5,precision:2/3});
  const arm={name:'N1',unit:'passage',order:'rank',recall:0.6,nominations:20,precision:0.5};
  assert.equal(finalists([{...arm,unit:'block'},arm])[0],arm);
  assert.equal(eligible([arm])[0],arm); assert.throws(()=>eligible([{...arm,precision:0.4}]));
  assert.throws(()=>confirm(arm,0.6));
  const e1={...arm,entry:'E1'}, e2={...arm,entry:'E2'}, today={recall:0.4};
  assert.equal(runner.selectPagedArm(today,e1,e2), e1);
  assert.equal(runner.selectPagedArm(today,e1,{...e2,recall:0.7}).entry, 'E2');
  assert.equal(runner.selectPagedArm(today,e1,{...e2,recall:0.7,precision:0.49}), e1);
  assert.equal(runner.selectPagedArm({recall:0.6},e1,e2), undefined);
  assert.deepEqual(['Yes.','**no**','It depends'].map(verdict),['yes','no',undefined]);
  const calls = [{argv:['--query','relay'],stdout:`score\tpath\tsnippet\n1\t${p}\tHit\n`}];
  const messages = [{role:'assistant',content:[{type:'toolCall',id:'r',name:'read',arguments:{path:p}}]},
    {role:'toolResult',toolCallId:'r',content:[{type:'text',text:'Four\n\n[2 more lines in file. Use offset=3 to continue.]'}]}];
  assert.deepEqual(baselineStats(calls, messages, [p]), {nominations:1,characters:7});
  assert.deepEqual(baselineStats(calls, messages, []), {nominations:0,characters:0});
});
test('paged confirmation runs both arms only for confirmation cases and reports before deciding', async () => {
  const p='doc/specs/old.md', cases=[{id:'B1',split:'confirmation'},{id:'B2',split:'confirmation'},{id:'B3',split:'tuning'}];
  const noEntry={refs:[p],paths:[],relevant:0,nominations:0,characters:0};
  const entry={...noEntry,paths:[p],relevant:1,nominations:1,characters:30};
  for(const [label,baseline,qualifies] of [['winner',noEntry,true],['neither',entry,false]]){
    const calls=[],progress=[],reports=[];
    const run=runner.pagedConfirmation({cases,concurrency:1,baseline:()=>baseline,
      runCase(c,arm){
        calls.push([c.id,arm.entry]);
        return arm.entry==='E1'?{...noEntry,incomplete:true}:entry;
      },
      progress:line=>progress.push(line),report:(rows,winner)=>reports.push([rows,winner]),
    });
    if(qualifies)await run;
    else await assert.rejects(run,/today: recall.*N1\/passage\/rank\/E1: recall.*N1\/passage\/rank\/E2: recall/);
    assert.deepEqual(calls,[['B1','E1'],['B1','E2'],['B2','E1'],['B2','E2']],label);
    assert.equal(progress.length,2,label);
    assert.equal(reports.length,1,label);
    const [[rows,winner]]=reports;
    assert.deepEqual(rows[1],['3','N1/passage/rank/E1',2,2,'0/2 (0.0000)','0/0 (0.0000)',0,0,2],label);
    assert.equal(winner,qualifies?'E2':undefined,label);
  }
});
test('a final scout handoff requires every requested corpus page untruncated', () => {
  const final={role:'assistant',content:[{type:'text',text:'Predecessor: none'}],stopReason:'stop'};
  const argv=['--read','--phrase','Name'];
  const specs=[{argv,pageCount:2},{argv:[...argv,'--page','2'],pageCount:2}];
  const docs={argv:[...argv,'--corpus','docs'],pageCount:1};
  for(const [label,pages,reply,expected] of [
    ['both corpora completed',[...specs,docs],final,true],
    ['no selectors',[],final,true],
    ['missing page',[specs[0],docs],final,false],
    ['truncated page',[...specs,{...docs,pageCount:undefined}],final,false],
    ['blocked',[...specs,docs],{...final,content:[{type:'text',text:'**BLOCKED:** Need context\nPredecessor: none'}]},false],
    ['non-final reply',specs,{...final,stopReason:'length'},false],
  ]) assert.equal(runner.isCompleteHandoff([reply],pages),expected,label);
});
test('scout tools cannot leave the case or chain a shell command onto the index', () => {
  assert.deepEqual(indexArgs("node '/work/lookup' --read --phrase 'feature name'", '/work/lookup'), ['--read','--phrase','feature name']);
  for (const command of ['env','node /work/lookup --read; env','node /work/lookup $(env)']) assert.throws(()=>indexArgs(command,'/work/lookup'));
  assert.throws(()=>checkedPath(import.meta.dirname,'..'));
});
test('spec pages returned with stderr warnings count toward a complete handoff', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-output-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const bin=join(dir,'index.mjs');
  writeFileSync(bin,"const page=process.argv.at(-1); process.stdout.write(`page\\t${page}\\t3\\n`); process.stderr.write('warning: fetch failed\\n');");
  const wrapper=recordWrapper(dir,bin,[]), pages=[];
  const calls=()=>readFileSync(join(dir,'commands.jsonl'),'utf8').trimEnd().split('\n').map(JSON.parse);
  const [bash]=scoutTools(pi,dir,wrapper,'N1',pages,()=>calls().at(-1));
  for(const page of [1,2,3]){
    const result=await bash.execute('index',{command:`node '${wrapper}' --read --phrase Name --page ${page}`});
    assert.match(result.content[0].text,/warning: fetch failed/);
  }
  assert.deepEqual(calls().map(({status,stdout,stderr})=>[status,stdout,stderr]),
    [1,2,3].map(page=>[0,`page\t${page}\t3\n`,'warning: fetch failed\n']));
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
