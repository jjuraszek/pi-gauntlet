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

export function items(text,baseline,paths){
  const known=new Set(paths), found=new Map();
  for(const raw of text.split('\n')){
    const line=raw.trim().replace(/^[-*] /,'').replaceAll('`','');
    const m=baseline ? /^Predecessor:\s*(.+?\.md),\s*(.+)/.exec(line) : /^Spec:\s*(.+?\.md) - ((?:builds on|replaces|amends) - .+)/.exec(line);
    if(m){if(known.has(m[1])) found.set(m[1],m[2]);continue;}
    if(!baseline||/^(?:Not read|Rules|Docs touched|Docs not read):/.test(line))continue;
    for(const p of paths){
      if(!line.includes(p)||found.has(p))continue;
      const description=line.replace(p,'').replace(/^[\s\d.:(),\[\]#*-]+/,'').trim();
      if(description && /\b(?:requires?|uses?|keeps?|defines?|decid\w*|replac\w*|amend\w*|must|only|reject\w*|scope|decision)\b/i.test(description))found.set(p,description);
    }
  }
  return [...found].map(([path,decision])=>({path,decision}));
}
export function scores(rows){let ref=0,hit=0,items=0,relevant=0;for(const r of rows){ref+=r.refs.length;hit+=r.refs.filter(x=>r.paths.includes(x)).length;items+=r.paths.length;relevant+=r.relevant??0;}return {recall:ref?hit/ref:0,precision:items?relevant/items:0};}
const changes = a=>+(a.name!=='N1') + +(a.unit!=='passage') + +(a.order!=='rank');
export const finalists = arms=>arms.toSorted((a,b)=>b.recall-a.recall||changes(a)-changes(b)||a.nominations-b.nominations||a.name.localeCompare(b.name)||Number(a.unit==='block')-Number(b.unit==='block')||Number(a.order==='rarity')-Number(b.order==='rarity')).slice(0,2);
export function eligible(arms){const sorted=arms.filter(a=>a.precision>=0.5).sort((a,b)=>b.recall-a.recall);if(!sorted.length)throw Error('No arm meets the precision floor; human decision required');return sorted;}
export function confirm(winner,baselineRecall){if(winner.recall<=baselineRecall)throw Error("Confirmation recall not above today's; human decision required");return winner;}
