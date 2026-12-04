import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export function output(s) {
  const read = [], nom = new Set(), lines = s.split('\n');
  let chars = 0;
  for (let i = 0; i < lines.length; i++) {
    const [kind, path, , count] = lines[i].split('\t');
    if (kind === 'doc') read.push(path);
    if (kind === 'doc' || kind === 'not read') nom.add(path);
    if (kind === 'passage') {
      const end = i + Number(count);
      chars += [...lines.slice(i, end + 1).join('\n')].length + 1;
      i = end;
    }
  }
  return { read, nom: [...nom], chars };
}

export function baselineStats(calls, messages, paths) {
  const known = new Set(paths), nominated = new Set(), reads = new Set();
  let characters = 0;
  for (const { argv, stdout } of calls) {
    if (argv.includes('--corpus') && argv[argv.indexOf('--corpus') + 1] === 'docs') continue;
    const [header, ...rows] = stdout.trimEnd().split('\n');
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
  const totals = { specs: 0, docs: 0 };
  for (const { argv, stdout } of calls) {
    const corpus = argv.includes('--corpus') ? argv[argv.indexOf('--corpus') + 1] : 'specs';
    totals[corpus] += output(stdout).chars;
  }
  for (const [corpus, cost] of Object.entries(totals)) {
    if (cost > limit) throw Error(`${corpus} read ${cost} characters across invocations; limit ${limit}`);
  }
  return totals;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [record] = process.argv.slice(2);
  if (!record) throw Error('Usage: node score.mjs <private scout record.json>');
  const { calls } = JSON.parse(readFileSync(record, 'utf8'));
  console.log(validateReads(calls));
}

function reconDecision(line, path) {
  const citation = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?::[0-9,–-]+)?';
  const entry = new RegExp(`^(?:\\d+\\. )?${citation}(?:\\s*[-–—:]\\s+|,\\s+[^:]+:\\s+|\\s+(?=\\p{L}))(.+)$`, 'u').exec(line);
  const table = new RegExp(`^\\|\\s*${citation}\\s*\\|\\s*([^|]+)`).exec(line);
  const group = new RegExp(`(?:^|[;,]\\s*)${citation}(?=$|[,;])`);
  const inline = [...line.matchAll(/\(([^()]*)\)/g)].find(m => group.test(m[1].trim()));
  const decision = (entry?.[1] ?? table?.[1] ?? (inline && line.replace(inline[0], '')) ?? '').trim();
  if (/^(?:see\b|cf\.|refer to\b|for details\b|(?:(?:is|was) (?:explicitly )?(?:reported as )?)?not read\b)/i.test(decision) || !/\p{L}/u.test(decision)) return '';
  // Keep the handoff wording so existing votes still match unchanged citations.
  return line.replace(path, '').replace(/^[\s\d.:(),\[\]#*-]+/, '').trim();
}

export function items(text,baseline,paths){
  const known=new Set(paths), found=new Map(), unread=new Set();
  for(const raw of text.split('\n')){
    const line=raw.trim().replace(/^[-*] /,'').replaceAll('`','');
    const label=line.replaceAll('**','');
    const reportsUnread=/^Not read:/i.test(label) || /\b(?:was|is|marks? (?:the document|it)) not read\b|\b(?:index|lookup) did not read\b/i.test(line);
    if(reportsUnread){
      for(const path of paths)if(line.includes(path))unread.add(path);
      continue;
    }
    const m=baseline ? /^Predecessor:\s*(.+?\.md),\s*(.+)/.exec(line) : /^Spec:\s*(.+?\.md) - ((?:builds on|replaces|amends) - .+)/.exec(line);
    if(m){if(known.has(m[1])) found.set(m[1],m[2]);continue;}
    if(!baseline||/^(?:Not read|Rules|Docs touched|Docs not read|Implicit dependencies|Owning leg):/i.test(label))continue;
    for(const p of paths){
      if(!line.includes(p)||found.has(p))continue;
      const decision=reconDecision(line,p);
      if(decision)found.set(p,decision);
    }
  }
  return [...found].filter(([path])=>!unread.has(path)).map(([path,decision])=>({path,decision}));
}
export const verdict = text => /^\W*(yes|no)\b/i.exec(text)?.[1].toLowerCase();
export function scoreCounts(rows){let ref=0,hit=0,items=0,relevant=0;for(const r of rows){ref+=r.refs.length;hit+=r.refs.filter(x=>r.paths.includes(x)).length;items+=r.paths.length;relevant+=r.relevant??0;}return {ref,hit,items,relevant};}
export function scores(rows){const {ref,hit,items,relevant}=scoreCounts(rows);return {recall:ref?hit/ref:0,precision:items?relevant/items:0};}
const changes = a=>+(a.name!=='N1') + +(a.unit!=='passage') + +(a.order!=='rank');
export const finalists = arms=>arms.toSorted((a,b)=>b.recall-a.recall||changes(a)-changes(b)||a.nominations-b.nominations||a.name.localeCompare(b.name)||Number(a.unit==='block')-Number(b.unit==='block')||Number(a.order==='rarity')-Number(b.order==='rarity')).slice(0,2);
export function eligible(arms){const sorted=arms.filter(a=>a.precision>=0.5).sort((a,b)=>b.recall-a.recall);if(!sorted.length)throw Error('No arm meets the precision floor; human decision required');return sorted;}
export function confirm(winner,baselineRecall){if(winner.recall<=baselineRecall)throw Error("Confirmation recall not above today's; human decision required");return winner;}
