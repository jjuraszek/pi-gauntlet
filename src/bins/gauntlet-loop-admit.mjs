#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';
import { admitHomeReturn } from '../../extensions/lib/loop-admission.ts';

function home(args) {
  if (args.length !== 3) throw new Error('expected home <worktree> <ledger path> <tuple>');
  const [checkout, path, tuple] = args;
  const sha = /^(?:seed|[1-9]\d*) \| \S+ \| ([a-f0-9]{7,40})$/.exec(tuple)?.[1];
  if (!sha) throw new Error('invalid dispatched tuple');
  const git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: Infinity });
  const root = realpathSync(git('rev-parse', '--show-toplevel').trimEnd());
  const rel = relative(root, resolve(root, path));
  if (rel === '..' || rel.startsWith(`..${sep}`)) throw new Error('ledger path outside worktree');
  const snapshot = rev => git('show', `${rev}:${rel}`);
  return admitHomeReturn({ before: snapshot(sha), after: snapshot('HEAD'), tuple });
}

const [mode, ...args] = process.argv.slice(2);
let result;
try {
  if (mode !== 'home') throw new Error('expected home mode');
  result = home(args);
} catch (err) {
  result = { verdict: 'cannot-judge', reason: err.message };
}
console.log(JSON.stringify(result));
process.exitCode = { admitted: 0, miss: 1, 'cannot-judge': 2 }[result.verdict];
