import { realpathSync } from 'node:fs';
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

export function checkedPath(cwd, path, outputs) {
  const root = realpathSync(cwd), resolved = realpathSync(resolve(root,path || '.'));
  if (resolved !== root && !resolved.startsWith(root+sep) && !outputs.has(resolved)) throw Error('Outside the replay checkout.');
  return resolved;
}

export function scoutTools(pi, cwd, wrapper) {
  const outputs = new Set();
  const bash = pi.createBashToolDefinition(cwd, {operations:{async exec(command,_cwd,{onData}) {
    const argv = indexArgs(command,wrapper);
    const r = spawnSync(process.execPath,[wrapper,...argv],{cwd,maxBuffer:32<<20,timeout:120_000});
    if (r.error) throw r.error;
    onData(r.stdout); onData(r.stderr); return {exitCode:r.status??1};
  }}});
  return [{...bash, async execute(...args){
    const result = await bash.execute(...args);
    if (result.details?.fullOutputPath) outputs.add(realpathSync(result.details.fullOutputPath));
    return result;
  }}, ...[pi.createReadToolDefinition,pi.createGrepToolDefinition,pi.createFindToolDefinition,pi.createLsToolDefinition].map(make=>{
    const tool=make(cwd);
    return {...tool,async execute(id,args,signal,update,ctx){
      const path=checkedPath(cwd,args.path,tool.name==='read'?outputs:new Set());
      return tool.execute(id,{...args,path},signal,update,{...ctx,cwd});
    }};
  })];
}
