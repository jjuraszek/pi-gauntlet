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
  const first = {...spec,argv:[...spec.argv,'--pass','1']};
  const second = [...spec.argv,'--pass','2','--added-phrase','More'];
  assert.doesNotThrow(()=>lookupPass('N3', [first], second));
  assert.throws(()=>lookupPass('N3', [first], [...second,'--named','other.md']), /original selectors/);
  assert.throws(()=>lookupPass('N3', [first,{argv:second}], second), /already read/);
});
test('earlier decisions, not incidental paths, are scored', () => {
  const p='doc/specs/old.md';
  const other='doc/specs/b.md';
  const { text: baselineHandoff } = JSON.parse(readFileSync(new URL('../../results/lookup-handoff-entries/baseline.json', import.meta.url))).outputs['github-copilot/gpt-6.1-sol'];
  const receipt='doc/specs/receipt.md', queue='doc/specs/queue.md';
  for (const [name,text,baseline,decision,path=p,incidental=other] of [
    ['new entry',`Spec: ${p} - amends - Retries once.\nNot read: ${other} - Links`,false,'amends - Retries once.'],
    ['baseline predecessor',`Predecessor: ${p}, retries\nPredecessor anchors\n${other}`,true,'retries'],
    ['baseline recon',`${p} - the exporter gives up after the first timeout\nSee ${other} for details.`,true,'the exporter gives up after the first timeout'],
    ['baseline table',`| \`${p}:8-10\` | The exporter gives up after the first timeout. |\nRules: ${other}`,true,'The exporter gives up after the first timeout.'],
    ['baseline inline citation',`The exporter gives up after the first timeout (\`${p}:8-10\`; notes.md:11).\nSee \`${other}:1-8\` for details.`,true,'The exporter gives up after the first timeout'],
    ['baseline citation as subject',`\`${p}:8-10\` says the exporter gives up after the first timeout.\n${other} (linked above)`,true,'says the exporter gives up after the first timeout.'],
    ['committed handoff',baselineHandoff,true,'retries retain the original receipt number',receipt,queue],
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
  assert.deepEqual(['Yes.','**no**','It depends'].map(verdict),['yes','no',undefined]);
  const calls = [{argv:['--query','relay'],stdout:`score\tpath\tsnippet\n1\t${p}\tHit\n`}];
  const messages = [{role:'assistant',content:[{type:'toolCall',id:'r',name:'read',arguments:{path:p}}]},
    {role:'toolResult',toolCallId:'r',content:[{type:'text',text:'Four\n\n[2 more lines in file. Use offset=3 to continue.]'}]}];
  assert.deepEqual(baselineStats(calls, messages, [p]), {nominations:1,characters:7});
  assert.deepEqual(baselineStats(calls, messages, []), {nominations:0,characters:0});
});
test('confirmation resume scouts only the added case and judges only missing items', async () => {
  const old='doc/specs/old.md', other='doc/specs/other.md';
  const cases=[
    {id:'B1',consumer:'B',split:'confirmation',refs:[old],paths:[old]},
    {id:'B2',consumer:'B',split:'confirmation',refs:[old],paths:[old,other]},
    {id:'B3',consumer:'B',split:'tuning'},
  ];
  const baseline={handoff:`Predecessor: ${old}, retries\nPredecessor: ${other}, file names`,calls:[],baseline:{nominations:2,characters:30}};
  const candidate={handoff:`Spec: ${old} - amends - Retries once.`,calls:[]};
  const unrelated={handoff:`Spec: ${old} - builds on - File names.`,calls:[]};
  const scouts=[], votes=[];
  const rows=await runner.resumeConfirmation({cases,addedId:'B1',
    savedScout(id,arm){assert.equal(id,'B1');return arm.name==='today'?baseline:{...candidate,incomplete:arm.entry==='E1'};},
    savedVotes(id,item){assert.equal(id,'B1');return item.path===other?[undefined,undefined,undefined]:[true,true,false];},
    scout(c,arm){
      scouts.push([c.id,arm.entry??arm.name]);
      if(arm.name==='today')return {...baseline,handoff:'Predecessor: none',baseline:{nominations:1,characters:30}};
      return arm.entry==='E2'?unrelated:candidate;
    },
    vote(c,item,i){votes.push([c.id,item.path,i]);return item.decision==='amends - Retries once.';},
  });
  assert.deepEqual(scouts,[['B1','today'],['B1','E1'],['B1','E2']]);
  assert.deepEqual(votes,[['B2',other],['B1',old],['B1',old]].flatMap(row=>[0,1,2].map(i=>[...row,i])));
  assert.deepEqual(rows,[
    ['3','today',2,2,'1/2 (0.5000)','1/2 (0.5000)',1.5,60,0],
    ['3','N1/passage/rank/E1',2,2,'1/2 (0.5000)','1/1 (1.0000)',0,0,1],
    ['3','N1/passage/rank/E2',2,2,'2/2 (1.0000)','1/2 (0.5000)',0,0,0],
  ]);
});
test('confirmation resume reports scores and stops when the selected arm cannot win', async t => {
  const path='doc/specs/old.md';
  const cases=[{id:'B1',consumer:'B',split:'confirmation',refs:[path],paths:[path]}];
  for(const [name,baselineHandoff,winnerRelevant,error] of [
    ['tied recall',`Predecessor: ${path}, retries`,true,/Confirmation recall not above today's/],
    ['below the precision floor','Predecessor: none',false,/measure the other eligible arms/i],
  ]) await t.test(name,async()=>{
    const reports=[];
    await assert.rejects(runner.resumeConfirmation({cases,addedId:'B1',
      scout(c,arm){return arm.name==='today'
        ?{handoff:baselineHandoff,calls:[],baseline:{nominations:0,characters:0}}
        :{handoff:`Spec: ${path} - amends - Retries once.`,calls:[]};},
      vote(c,item,i,label){return !label.includes('/E2')||winnerRelevant;},
      report(rows){reports.push(rows);},
    }),error);
    assert.equal(reports.length,1);
    const [baseline,starting,selected]=reports[0];
    assert.equal(starting[5],'1/1 (1.0000)');
    assert.equal(baseline[4],winnerRelevant?'1/1 (1.0000)':'0/1 (0.0000)');
    assert.equal(selected[4],'1/1 (1.0000)');
    assert.equal(selected[5],winnerRelevant?'1/1 (1.0000)':'0/1 (0.0000)');
  });
});
test('a final scout handoff requires gapless reads of every saved output', () => {
  const assistant = (content, stopReason = 'toolUse') => ({role:'assistant', content, stopReason});
  const result = (toolName, toolCallId, text, details) => ({role:'toolResult', toolName, toolCallId, content:[{type:'text',text}], details});
  const bash = path => result('bash', path, 'tail', {fullOutputPath:path, truncation:{truncated:true, totalBytes:4, totalLines:2}});
  const chunk = (path, id, range, text, details) => [assistant([{type:'toolCall', id, name:'read', arguments:{path,...range}}]),result('read',id,text,details)];
  const bytes = [...chunk('/specs','a',{byteOffset:0},'a\n',{savedOutputBytes:2}),...chunk('/specs','b',{byteOffset:2},'b\n',{savedOutputBytes:2})];
  const lines = [...chunk('/docs','c',{offset:1,limit:1},'a\n\n[2 more lines in file. Use offset=2 to continue.]'),...chunk('/docs','d',{offset:2},'b\n')];
  const final = assistant([{type:'text',text:'Predecessor: none'}], 'stop');
  const all = [bash('/specs'),bash('/docs'),...bytes,...lines];
  for (const [label, trace, expected] of [
    ['both outputs read', [...all,final], true],
    ['docs output unread', [bash('/specs'),bash('/docs'),...bytes,final], false],
    ['EOF without the first chunk', [bash('/specs'),...bytes.slice(2),final], false],
    ['first chunk without EOF', [bash('/specs'),...bytes.slice(0,2),final], false],
    ['blocked despite complete reads', [...all,assistant([{type:'text',text:'**BLOCKED:** Need context\nPredecessor: none'}], 'stop')], false],
    ['non-final reply', [...all,{...final,stopReason:'length'}], false],
  ]) assert.equal(runner.isCompleteHandoff(trace), expected, label);
});
test('scout tools cannot leave the case or chain a shell command onto the index', () => {
  assert.deepEqual(indexArgs("node '/work/lookup' --read --phrase 'feature name'", '/work/lookup'), ['--read','--phrase','feature name']);
  for (const command of ['env','node /work/lookup --read; env','node /work/lookup $(env)']) assert.throws(()=>indexArgs(command,'/work/lookup'));
  assert.throws(()=>checkedPath(import.meta.dirname,'..',new Set()));
});
test('saved index output can be read across an oversized line and into the next row', async t => {
  const dir=mkdtempSync(join(tmpdir(),'lookup-output-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const bin=join(dir,'index.mjs'), spec=join(dir,'doc/specs/old.md');
  mkdirSync(join(dir,'doc/specs'),{recursive:true}); writeFileSync(spec,'Private draft\n');
  const stdout='passage\told.md\tDecision\t1\n'+'😃'.repeat(Math.ceil(pi.DEFAULT_MAX_BYTES/4))+' end\nnot read\tother.md\n';
  writeFileSync(bin,`process.stdout.write(${JSON.stringify(stdout)})`);
  const tools=scoutTools(pi,dir,bin,'N1');
  const bash=tools.find(t=>t.name==='bash'), read=tools.find(t=>t.name==='read');
  const {details:{fullOutputPath:path}}=await bash.execute('index',{command:`node '${bin}' --read --phrase Name`});
  t.after(()=>rmSync(path,{force:true}));
  const oversized=await read.execute('line',{path,offset:2});
  assert.match(oversized.content[0].text,/Use byteOffset=0/);
  await assert.rejects(read.execute('spec',{path:spec,byteOffset:0}), /saved index output/);
  let byteOffset=0, recovered='', pieces=0;
  for (;;) {
    const {content,details}=await read.execute('part',{path,byteOffset});
    const text=content[0].text;
    assert.equal(details.savedOutputBytes,Buffer.byteLength(text));
    assert.ok(details.savedOutputBytes<pi.DEFAULT_MAX_BYTES);
    recovered+=text; pieces++;
    const next=/Use byteOffset=(\d+)/.exec(content[1]?.text??'');
    if(!next)break;
    assert.equal(Number(next[1]),byteOffset+Buffer.byteLength(text));
    assert.ok(Number(next[1])>byteOffset);
    byteOffset=Number(next[1]);
  }
  assert.ok(pieces>1);
  assert.ok(recovered===stdout,'recovered bytes include the end of the oversized line and the following row');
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
