import { readdirSync, readFileSync, realpathSync, rmSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { extractGauntletSection, mergeGauntlet, resolveFlowGuards } from '../../../../extensions/lib/gauntlet-settings.ts';

// Parse only the documented index invocation. No part of a scout command is evaluated by a shell.
export function indexArgs(command, wrapper) {
  const segment = /([ \t]*)(?:'([^']*)'|"([^"`$]*)"|\\(')|([^\s'"`$;&|<>()\\]+))/y;
  const words = [], end = command.trimEnd().length;
  while (segment.lastIndex < end) {
    const m = segment.exec(command);
    if (!m) throw Error('Run one node index command; use the other tools for code recon.');
    if (m[1] || !words.length) words.push('');
    words[words.length - 1] += m[2] ?? m[3] ?? m[4] ?? m[5];
  }
  if (words.shift() !== 'node' || words.shift() !== wrapper) throw Error('Only the supplied index can run.');
  return words;
}

const inside = (root,path) => path === root || path.startsWith(root.endsWith(sep)?root:root+sep);
export function checkedPath(cwd, path) {
  const root = realpathSync(cwd), resolved = realpathSync(resolve(root,path || '.'));
  if (!inside(root,resolved)) throw Error('Outside the replay checkout.');
  return resolved;
}

function specFolders(root) {
  const settings = path => {
    try { return extractGauntletSection(JSON.parse(readFileSync(path,'utf8'))).block; }
    catch { return undefined; }
  };
  const agentDir = process.env.PI_CODING_AGENT_DIR || join(homedir(),'.pi','agent');
  const {specDirs} = resolveFlowGuards(mergeGauntlet(settings(join(agentDir,'settings.json')),settings(join(root,'.pi','settings.json'))));
  // Match the index's one-level service discovery; the index CLI doesn't export its directory walk.
  const bases = [root,...readdirSync(root,{withFileTypes:true}).filter(e =>
    (e.isDirectory() || e.isSymbolicLink()) && !e.name.startsWith('.') && !['node_modules','build'].includes(e.name))
    .map(e=>join(root,e.name))];
  const folders = new Set();
  for (const dir of specDirs) for (const base of bases) {
    const path = join(base,dir);
    try {
      const real = checkedPath(root,path);
      if (statSync(real).isDirectory()) { folders.add(path); folders.add(real); }
    } catch { /* Not a directory the index scans. */ }
  }
  return folders;
}

const recordedSwitches = new Set(['--prepare','--prepared','--unread','--last']);
const recordedValues = new Set(['--query','--full-mark','--exclude','--limit','--unit','--order','--after']);

export function parseRead(argv, {recorded=false} = {}) {
  const call = { corpus:'specs', pass:0, page:1, selectors:[], phrases:[], added:[], read:false, unpaged:[] };
  for (let i=0; i<argv.length; i++) {
    const flag = argv[i];
    if (flag === '--read') { call.read = true; call.unpaged.push(flag); continue; }
    if (recorded && recordedSwitches.has(flag)) continue;
    const value = argv[++i];
    if (value === undefined || (!recorded && !value)) throw Error(`Missing value for ${flag}`);
    if (recorded && recordedValues.has(flag)) continue;
    if (flag !== '--page') call.unpaged.push(flag,value);
    if (flag === '--corpus' && ['docs','specs'].includes(value)) call.corpus = value;
    else if (flag === '--pass' && ['1','2'].includes(value)) call.pass = Number(value);
    else if (flag === '--phrase' || flag === '--named') {
      call.selectors.push(JSON.stringify([flag,value]));
      if (flag === '--phrase') call.phrases.push(value);
    } else if (flag === '--page' && /^[1-9]\d*$/.test(value)) call.page = Number(value);
    else if (flag === '--added-phrase') call.added.push(value);
    else throw Error(`Unexpected lookup argument: ${flag}`);
  }
  if (!recorded && !call.read) throw Error('Use --read for the lookup.');
  return call;
}

export const recordedCorpus = ({args,argv}) => parseRead(args ?? argv,{recorded:true}).corpus;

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

export function scoutTools(pi, cwd, wrapper, name, completed, readLastCall, recon={specFolderRefusalsOrRemovals:0}) {
  const root = realpathSync(cwd), folders = specFolders(root);
  const inFolder = path => {
    for (const folder of folders) if (inside(folder,path)) return true;
    return false;
  };
  function hidden(path) {
    if (inFolder(path)) return true;
    try { return inFolder(realpathSync(path)); } catch { return false; }
  }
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
    return {...tool, async execute(id,args,signal,update,ctx){
      if (hidden(resolve(root,args.path || '.'))) {
        recon.specFolderRefusalsOrRemovals++;
        throw Error('Path is inside a spec folder; use the index.');
      }
      const path=checkedPath(root,args.path), params={...args,path};
      if (tool.name==='read' || !folders.size) return tool.execute(id,params,signal,update,{...ctx,cwd});
      const result=await tool.execute(id,params,signal,undefined,{...ctx,cwd});
      let removed=0;
      const content=result.content.map(part=>{
        if (part.type!=='text') return part;
        const lines=part.text.split('\n').filter(line=>{
          const paths=tool.name==='grep'
            ? [...line.matchAll(/:\d+: |-\d+- /g)].map(m=>line.slice(0,m.index))
            : [line];
          if (!paths.some(p=>hidden(resolve(path,p)))) return true;
          removed++;
          return false;
        });
        return {...part,text:lines.join('\n').trimEnd() || 'No results outside spec folders.'};
      });
      recon.specFolderRefusalsOrRemovals+=removed;
      return removed ? {...result,content,details:undefined} : result;
    }};
  })];
}
