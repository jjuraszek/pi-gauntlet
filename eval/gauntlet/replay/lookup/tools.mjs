import { realpathSync } from 'node:fs';
import { open } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { Type } from 'typebox';

const outputChunkBytes = 16 * 1024;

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

export function checkedPath(cwd, path, outputs) {
  const root = realpathSync(cwd), resolved = realpathSync(resolve(root,path || '.'));
  if (resolved !== root && !resolved.startsWith(root+sep) && !outputs.has(resolved)) throw Error('Outside the replay checkout.');
  return resolved;
}

function parseRead(argv) {
  const call = { corpus:'specs', pass:0, selectors:[], added:0, read:false };
  for (let i=0; i<argv.length; i++) {
    const flag = argv[i];
    if (flag === '--read') { call.read = true; continue; }
    const value = argv[++i];
    if (!value) throw Error(`Missing value for ${flag}`);
    if (flag === '--corpus' && ['docs','specs'].includes(value)) call.corpus = value;
    else if (flag === '--pass' && ['1','2'].includes(value)) call.pass = Number(value);
    else if (flag === '--phrase' || flag === '--named') call.selectors.push(JSON.stringify([flag,value]));
    else if (flag === '--added-phrase') call.added++;
    else throw Error(`Unexpected lookup argument: ${flag}`);
  }
  if (!call.read) throw Error('Use --read for the lookup.');
  return call;
}

export function lookupPass(name, completed, argv) {
  const call = parseRead(argv);
  const prior = completed.map(c => parseRead(c.argv)).filter(c => c.corpus === call.corpus);
  if (name === 'N3' ? !call.pass : call.pass) throw Error('Use the pass specified by the name instruction.');
  if (prior.some(c => c.pass === call.pass)) throw Error('Corpus already read for this pass; use the saved output.');
  if (call.pass === 2) {
    const first = prior.find(c => c.pass === 1);
    if (!first || JSON.stringify(first.selectors.sort()) !== JSON.stringify(call.selectors.sort())) throw Error('Pass 2 needs the original selectors from pass 1.');
  } else if (call.added) throw Error('Use added names only on pass 2.');
}

async function readOutput(path, offset) {
  if (!Number.isSafeInteger(offset) || offset < 0) throw Error('byteOffset must be a nonnegative safe integer.');
  // Look one byte ahead so the next range starts at a UTF-8 character boundary.
  const buf = Buffer.alloc(outputChunkBytes + 1), file = await open(path, 'r');
  let length = 0;
  try {
    while (length < buf.length) {
      const {bytesRead} = await file.read(buf, length, buf.length - length, offset + length);
      if (!bytesRead) break;
      length += bytesRead;
    }
  } finally { await file.close(); }
  const continuation = i => (buf[i] & 0xc0) === 0x80;
  if (length && continuation(0)) throw Error('Start at byteOffset=0 or use the byteOffset from the previous chunk.');
  let end = Math.min(length, outputChunkBytes);
  while (end < length && continuation(end)) end--;
  const text = buf.toString('utf8', 0, end);
  const content = [{type:'text',text}];
  const note = end < length ? `Use byteOffset=${offset + end} to continue reading this saved output.` : '';
  if (note) content.push({type:'text',text:note});
  return {content,structuredContent:note ? `${text}\n\n${note}` : text};
}

export function scoutTools(pi, cwd, wrapper, name) {
  const outputs = new Set(), completed = [];
  const bash = pi.createBashToolDefinition(cwd, {operations:{async exec(command,_cwd,{onData}) {
    const argv = indexArgs(command,wrapper);
    if (name !== 'today') lookupPass(name,completed,argv);
    const r = spawnSync(process.execPath,[wrapper,...argv],{cwd,maxBuffer:32<<20,timeout:120_000});
    if (r.error) throw r.error;
    if (r.status === 0) completed.push({argv});
    onData(r.stdout); onData(r.stderr); return {exitCode:r.status??1};
  }}});
  return [{...bash, async execute(...args){
    const result = await bash.execute(...args);
    if (result.details?.fullOutputPath) outputs.add(realpathSync(result.details.fullOutputPath));
    return result;
  }}, ...[pi.createReadToolDefinition,pi.createGrepToolDefinition,pi.createFindToolDefinition,pi.createLsToolDefinition].map(make=>{
    const tool=make(cwd), isRead=tool.name==='read';
    return {...tool, ...(isRead && {
      description: `${tool.description} For saved index output, start with byteOffset=0 and follow the continuation offsets to read all bytes in bounded chunks.`,
      parameters: {...tool.parameters, properties:{...tool.parameters.properties,
        byteOffset:Type.Optional(Type.Integer({minimum:0,description:'Zero-based byte offset for saved index output only; omit offset and limit.'})),
      }},
    }), async execute(id,args,signal,update,ctx){
      const path=checkedPath(cwd,args.path,isRead?outputs:new Set());
      if (isRead && args.byteOffset !== undefined) {
        if (!outputs.has(path)) throw Error('Byte ranges are limited to saved index output.');
        if (args.offset !== undefined || args.limit !== undefined) throw Error('Use byteOffset without a line offset or limit.');
        return readOutput(path,args.byteOffset);
      }
      const result=await tool.execute(id,{...args,path},signal,update,{...ctx,cwd});
      if (isRead && outputs.has(path) && result.details?.truncation?.firstLineExceedsLimit) {
        const text='Line exceeds the read limit. Use byteOffset=0 and follow continuation offsets to read the saved index output.';
        return {...result, content:[{type:'text',text}], structuredContent:text};
      }
      return result;
    }};
  })];
}
