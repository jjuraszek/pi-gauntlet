import { realpathSync, rmSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';

// Parse only the documented index invocation. No part of a scout command is evaluated by a shell.
export function indexArgs(command, wrapper) {
  const token = /\s*(?:'([^']*)'|"([^"`$]*)"|([^\s'"`$;&|<>()\\]+))/y;
  const words = [];
  while (token.lastIndex < command.trimEnd().length) {
    const m = token.exec(command);
    if (!m) throw Error('Run one node index command; use the other tools for code recon.');
    words.push(m[1] ?? m[2] ?? m[3]);
  }
  if (words.shift() !== 'node' || words.shift() !== wrapper) throw Error('Only the supplied index can run.');
  return words;
}

export function checkedPath(cwd, path) {
  const root = realpathSync(cwd), resolved = realpathSync(resolve(root,path || '.'));
  if (resolved !== root && !resolved.startsWith(root+sep)) throw Error('Outside the replay checkout.');
  return resolved;
}

function parseRead(argv) {
  const call = { corpus:'specs', pass:0, page:1, selectors:[], added:[], read:false };
  for (let i=0; i<argv.length; i++) {
    const flag = argv[i];
    if (flag === '--read') { call.read = true; continue; }
    const value = argv[++i];
    if (!value) throw Error(`Missing value for ${flag}`);
    if (flag === '--corpus' && ['docs','specs'].includes(value)) call.corpus = value;
    else if (flag === '--pass' && ['1','2'].includes(value)) call.pass = Number(value);
    else if (flag === '--phrase' || flag === '--named') call.selectors.push(JSON.stringify([flag,value]));
    else if (flag === '--page' && /^[1-9]\d*$/.test(value)) call.page = Number(value);
    else if (flag === '--added-phrase') call.added.push(value);
    else throw Error(`Unexpected lookup argument: ${flag}`);
  }
  if (!call.read) throw Error('Use --read for the lookup.');
  return call;
}

const same = (a,b) => JSON.stringify(a.toSorted()) === JSON.stringify(b.toSorted());
export function lookupPass(name, completed, argv) {
  const call = parseRead(argv);
  const prior = completed.map(c => ({...parseRead(c.argv), pageCount:c.pageCount})).filter(c => c.corpus === call.corpus);
  if (name === 'N3' ? !call.pass : call.pass) throw Error('Use the pass specified by the name instruction.');
  const pages = prior.filter(c => c.pass === call.pass), last = pages.at(-1);
  if (pages.some(c => c.page === call.page)) throw Error('Page already read for this corpus and pass.');
  if (!last && call.page !== 1) throw Error('Start the lookup at page 1.');
  if (last) {
    if (!same(last.selectors,call.selectors) || !same(last.added,call.added)) throw Error('Use the same selectors on every page.');
    if (call.page !== last.page + 1 || !(call.page <= last.pageCount)) throw Error('Read pages in order, through the reported page count.');
  }
  if (call.pass === 2) {
    const first = prior.findLast(c => c.pass === 1);
    if (!first || !same(first.selectors,call.selectors)) throw Error('Pass 2 needs the original selectors from pass 1.');
  } else if (call.added.length) throw Error('Use added names only on pass 2.');
  return call;
}

export function allPagesReturned(completed) {
  const lookups = Map.groupBy(completed, ({argv}) => {
    const {corpus,pass} = parseRead(argv);
    return `${corpus}/${pass}`;
  });
  return [...lookups.values()].every(pages => pages.every(({argv,pageCount},i) =>
    pageCount === pages.length && parseRead(argv).page === i + 1));
}

export function scoutTools(pi, cwd, wrapper, name, completed, readLastCall) {
  const bash = pi.createBashToolDefinition(cwd, {operations:{async exec(command,_cwd,{onData}) {
    const argv = indexArgs(command,wrapper);
    const {page,corpus} = lookupPass(name,completed,argv);
    const r = spawnSync(process.execPath,[wrapper,...argv],{cwd,maxBuffer:32<<20,timeout:120_000});
    if (r.status !== 1) completed.push({argv,page,corpus});
    if (r.error) throw r.error;
    onData(r.stdout); onData(r.stderr); return {exitCode:r.status??1};
  }}});
  // Resolve a page's footer before admitting another call in the same scout turn.
  let pending = Promise.resolve();
  async function execute(id,args,signal,_update,ctx){
    const before = completed.length;
    const result = await bash.execute(id,args,signal,undefined,ctx);
    const call = completed[before];
    if (!call) return result;
    if (result.details?.truncation?.truncated) {
      if (result.details.fullOutputPath) rmSync(result.details.fullOutputPath,{force:true});
      const text = `${call.corpus === 'docs' ? 'Docs' : 'Spec'} lookup unavailable: page ${call.page} truncated`;
      return {content:[{type:'text',text}],isError:true};
    }
    if (!result.isError) {
      const footer = /(?:^|\n)page\t(\d+)\t(\d+)\n?$/.exec(readLastCall()?.stdout ?? '');
      if (footer && Number(footer[1]) === call.page) call.pageCount = Number(footer[2]);
    }
    return result;
  }
  return [{...bash, execute(...args){
    const result = pending.then(() => execute(...args));
    pending = result.catch(() => {});
    return result;
  }}, ...[pi.createReadToolDefinition,pi.createGrepToolDefinition,pi.createFindToolDefinition,pi.createLsToolDefinition].map(make=>{
    const tool=make(cwd);
    return {...tool, execute(id,args,signal,update,ctx){
      const path=checkedPath(cwd,args.path);
      return tool.execute(id,{...args,path},signal,update,{...ctx,cwd});
    }};
  })];
}
