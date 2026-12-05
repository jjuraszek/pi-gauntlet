import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { parseRead, recordedCorpus } from './tools.mjs';

export function output(s) {
  const read = [], nom = new Set(), lines = s.split('\n');
  let chars = 0, possibleWrapOverhead = 0;
  for (let i = 0; i < lines.length; i++) {
    const [kind, path, , count] = lines[i].split('\t');
    if (kind === 'doc') read.push(path);
    if (kind === 'doc' || kind === 'not read') nom.add(path);
    if (kind === 'passage') {
      const end = i + Number(count);
      chars += [...lines.slice(i, end + 1).join('\n')].length + 1;
      // A break can be a wrap only if the next code point would overflow the chunk.
      let wraps = 0;
      for (let j = i + 1; j < end && lines[j + 1] !== undefined; j++) {
        const bytes = Buffer.byteLength(lines[j]), next = lines[j + 1].codePointAt(0);
        if (bytes <= 8000 && next !== undefined && bytes + Buffer.byteLength(String.fromCodePoint(next)) > 8000) wraps++;
      }
      possibleWrapOverhead += wraps + count.length - String(Number(count) - wraps).length;
      i = end;
    }
  }
  return { read, nom: [...nom], chars, possibleWrapOverhead };
}

export function baselineStats(calls, messages, paths) {
  const known = new Set(paths), nominated = new Set(), reads = new Set();
  let characters = 0;
  for (const call of calls) {
    if (recordedCorpus(call) === 'docs') continue;
    const [header, ...rows] = call.stdout.trimEnd().split('\n');
    const columns = header.split('\t');
    for (const row of rows) {
      const cells = row.split('\t'), path = cells[columns.indexOf('path')];
      if (!known.has(path)) continue;
      nominated.add(path);
      characters += [...(cells[columns.indexOf('snippet')] || '')].length;
    }
  }
  for (const m of messages) {
    if (m.role === 'assistant') for (const part of m.content) {
      if (part.type !== 'toolCall' || part.name !== 'read') continue;
      const path = part.arguments.path?.replace(/^\.\//, '');
      if (known.has(path) || (path?.startsWith('/') && paths.some(p => path.endsWith('/' + p)))) reads.add(part.id);
    }
    if (m.role !== 'toolResult' || m.isError || !reads.has(m.toolCallId)) continue;
    const text = m.details?.truncation?.content ?? m.content.filter(p => p.type === 'text').map(p => p.text).join('').replace(/\n\n\[\d+ more lines in file\. Use offset=\d+ to continue\.\]$/, '');
    characters += [...text].length;
  }
  return { nominations: nominated.size, characters };
}

export function validateReads(calls, limit = 100000) {
  const totals = { specs: 0, docs: 0 }, minimum = {...totals}, maximum = {...totals};
  const lookups = [], paged = new Map();
  for (const {args,argv,stdout,admissionCost} of calls) {
    const {corpus,pass} = parseRead(args ?? argv,{recorded:true});
    const footer = /(^|\n)page\t(\d+)\t(\d+)\n?$/.exec(stdout);
    if (!footer) {
      const {chars} = output(stdout);
      totals[corpus] += chars;
      minimum[corpus] += chars;
      maximum[corpus] += chars;
      continue;
    }
    const key = `${corpus}/${pass}`;
    let lookup = footer[2] === '1' ? undefined : paged.get(key);
    if (!lookup) {
      // Each page repeats the whole plan's charge. Count it once per lookup.
      lookup = {corpus,pages:[],admissionCost};
      lookups.push(lookup);
    }
    lookup.pages.push(stdout.slice(0,footer.index + footer[1].length));
    if (footer[2] === footer[3]) paged.delete(key);
    else paged.set(key,lookup);
  }
  for (const {corpus,pages,admissionCost} of lookups) {
    const {chars, possibleWrapOverhead} = output(pages.join(''));
    totals[corpus] += chars;
    minimum[corpus] += admissionCost ?? (chars - possibleWrapOverhead);
    maximum[corpus] += admissionCost ?? chars;
  }
  for (const corpus of Object.keys(totals)) {
    const min = minimum[corpus], max = maximum[corpus];
    if (min > limit) throw Error(`${corpus} read ${min === max ? '' : 'at least '}${min} characters across invocations; limit ${limit}`);
    if (max > limit) throw Error(`${corpus} admission cost indeterminate: ${min} to ${max} characters across invocations; limit ${limit}`);
  }
  return totals;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [record] = process.argv.slice(2);
  if (!record) throw Error('Usage: node score.mjs <private scout record.json>');
  const { calls } = JSON.parse(readFileSync(record, 'utf8'));
  console.log(validateReads(calls));
}

const readVerbs=/\b(?:(?<negative>(?:not|never|didn't)\s+(?:read|open(?:ed)?))|(?<affirmative>read|open(?:ed)?|review(?:ed)?)|but|while|whereas)\b/gi;
function* reportedUnread(clause,mentions){
  const paths=[...clause.matchAll(mentions)];
  let end=0, negated=false;
  for(const [i,[match,path]] of paths.entries()){
    const offset=paths[i].index, next=paths[i+1];
    const prefix=clause.slice(end,offset);
    end=offset+match.length;
    const suffix=clause.slice(end,next?.index);
    const after=[...suffix.matchAll(readVerbs)], first=after[0];
    const passive=first && /^[\s`*]*(?:(?:is|are|was|were)\s+(?:reported as\s+)?|(?:reported|marked)\s+as\s+)$/i.test(suffix.slice(0,first.index));
    const verb=passive?first:[...prefix.matchAll(readVerbs)].at(-1);
    // A negated verb can govern a list; a passive predicate only describes its subject.
    negated=verb?Boolean(verb.groups.negative):negated&&/^[\s`*,]*(?:(?:and|or)[\s`*]+)?$/i.test(prefix);
    if(negated || (!next && !verb?.groups.affirmative && after.at(-1)?.groups.negative))yield path;
    if(passive){end+=first.index+first[0].length;negated=false;}
  }
}

function baselineItems(text,paths){
  if(!paths.length)return [];
  const names=paths.map(path=>RegExp.escape(path)).join('|');
  const pathToken=String.raw`(?<![\p{L}\p{N}_./-])(?:\./)?(${names})(?![\p{L}\p{N}_/-]|\.[\p{L}\p{N}_-])`;
  const mentions=new RegExp(pathToken,'gu');
  const found=new Map(), unread=new Set();
  for(const raw of text.split('\n')){
    const line=raw.trim().replace(/^(?:[-*+]|\d+[.)])\s+/,'');
    const label=line.replaceAll('**','').replaceAll('`','');
    if(/^(?:Docs )?Not read:/i.test(label)){
      for(const [,path] of line.matchAll(mentions))unread.add(path);
      continue;
    }
    const predecessor=/^Predecessor:\s*(.+?),\s*(.+)$/.exec(label);
    const wholeLine=line!==raw.trim() || line.startsWith('|') || predecessor;
    // Mask punctuation inside paths before splitting prose into sentences.
    const prose=line.replace(mentions,match=>match.replace(/[.!?]/g,'_'));
    const ends=[...prose.matchAll(/[.!?]["'`)\]]*(?=\s|$)/g)].map(m=>m.index+m[0].length);
    let start=0;
    for(const end of [...ends,line.length]){
      const sentence=line.slice(start,end).trim();
      start=end;
      for(const [,path] of sentence.matchAll(mentions)){
        if(!found.has(path)){
          const decision=path===predecessor?.[1] ? predecessor[2] : wholeLine ? line : sentence;
          found.set(path,decision);
        }
      }
      for(const clause of sentence.split(';')){
        for(const path of reportedUnread(clause,mentions))unread.add(path);
      }
    }
  }
  return [...found].filter(([path])=>!unread.has(path)).map(([path,decision])=>({path,decision}));
}

export function items(text,baseline,paths){
  if(baseline)return baselineItems(text,paths);
  const found=new Map();
  for(const raw of text.split('\n')){
    const line=raw.trim().replace(/^[-*] /,'').replaceAll('`','').replaceAll('**','');
    const m=/^Spec:\s*(.+?\.md) - ((?:builds on|replaces|amends) - .+)/.exec(line);
    if(m)found.set(m[1],m[2]);
  }
  return [...found].map(([path,decision])=>({path,decision}));
}
export const verdict = text => /^\W*(yes|no)\b/i.exec(text)?.[1].toLowerCase();
export function scoreCounts(rows){
  let ref=0,hit=0,items=0,relevant=0;
  for(const r of rows){
    ref+=r.refs.length;
    hit+=r.refs.filter(x=>(r.recallPaths??r.paths).includes(x)).length;
    items+=r.paths.length;
    relevant+=r.relevant??0;
  }
  return {ref,hit,items,relevant};
}
export function scores(rows){const {ref,hit,items,relevant}=scoreCounts(rows);return {recall:ref?hit/ref:0,precision:items?relevant/items:0};}
const changes = a=>+(a.name!=='N1') + +(a.unit!=='passage') + +(a.order!=='rank');
export const finalists = arms=>arms.toSorted((a,b)=>b.recall-a.recall||changes(a)-changes(b)||a.nominations-b.nominations||a.name.localeCompare(b.name)||Number(a.unit==='block')-Number(b.unit==='block')||Number(a.order==='rarity')-Number(b.order==='rarity')).slice(0,2);
export function eligible(arms){const sorted=arms.filter(a=>a.precision>=0.5).sort((a,b)=>b.recall-a.recall);if(!sorted.length)throw Error('No arm meets the precision floor; human decision required');return sorted;}
export function confirm(winner,baselineRecall){if(winner.recall<=baselineRecall)throw Error("Confirmation recall not above today's; human decision required");return winner;}
