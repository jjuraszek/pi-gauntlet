#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { admitCompanionReturn, admitHomeReturn, checkCompanionDispatch } from '../../extensions/lib/loop-admission.ts';

function home(args) {
  if (args.length !== 3) throw new Error('expected home <worktree> <ledger path> <tuple>');
  const [checkout, path, tuple] = args;
  const sha = /^(?:seed|[1-9]\d*) \| \S+ \| ([a-f0-9]{7,40})$/.exec(tuple)?.[1];
  if (!sha) throw new Error('invalid dispatched tuple');
  const git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: Infinity });
  const root = realpathSync(git('rev-parse', '--show-toplevel').trimEnd());
  const outside = rel => rel === '..' || rel.startsWith(`..${sep}`);
  let absolute = resolve(root, path);
  if (isAbsolute(path)) {
    const fromCheckout = relative(resolve(checkout), absolute);
    if (!outside(fromCheckout)) absolute = resolve(realpathSync(checkout), fromCheckout);
  }
  const rel = relative(root, absolute);
  if (outside(rel)) throw new Error('ledger path outside worktree');
  const snapshot = rev => git('show', `${rev}:${rel}`);
  return admitHomeReturn({ before: snapshot(sha), after: snapshot('HEAD'), tuple });
}

function companion([checkout, pending, iteration, savedPath, returnPath]) {
  // The old recipe checks the tuple before opening the saved ledger.
  let saved;
  const input = { pending, iteration, get saved() { return saved ??= readFileSync(savedPath, 'utf8'); } };
  const dispatch = checkCompanionDispatch(input);
  if (dispatch.reason) throw new Error(dispatch.reason);
  const git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8', env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' }, stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  if (git('status', '--porcelain')) throw new Error('dirty companion');
  if (git('merge-base', '--is-ancestor', dispatch.before, 'HEAD')) throw new Error('unrelated HEAD');
  if (git('rev-list', '--count', `${dispatch.before}..HEAD`) !== '1') throw new Error('expected one companion commit');
  const sha = git('rev-parse', 'HEAD');
  const result = admitCompanionReturn({ ...input, returnText: readFileSync(returnPath, 'utf8') });
  if (result.reason) throw new Error(result.reason);
  return { sha, ...result };
}

const [mode, ...args] = process.argv.slice(2);
try {
  if (mode === 'companion') {
    console.log(JSON.stringify(companion(args)));
  } else {
    if (mode !== 'home') throw new Error('expected home or companion mode');
    const result = home(args);
    console.log(JSON.stringify(result));
    process.exitCode = { admitted: 0, miss: 1, 'cannot-judge': 2 }[result.verdict];
  }
} catch (err) {
  if (mode === 'companion') {
    console.error(err.message.trimEnd());
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify({ verdict: 'cannot-judge', reason: err.message }));
    process.exitCode = 2;
  }
}
