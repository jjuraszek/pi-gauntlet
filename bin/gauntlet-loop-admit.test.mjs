import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';

const cli = fileURLToPath(new URL('./gauntlet-loop-admit.mjs', import.meta.url));

test('home reads only the committed snapshots and pairs every verdict with its exit code', t => {
  const scratch = realpathSync(mkdtempSync(join(tmpdir(), 'loop-admit-')));
  t.after(() => rmSync(scratch, { force: true, recursive: true }));
  const cwd = join(scratch, 'checkout');
  mkdirSync(cwd);
  const env = { ...process.env, ...isolatedGitEnv(scratch) };
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  git('init', '-q');
  const path = join(cwd, 'ledger.md');
  const commit = text => {
    writeFileSync(path, text);
    git('add', 'ledger.md'); git('commit', '-qm', 'Save ledger');
    return git('rev-parse', '--short', 'HEAD');
  };
  const old = '# Ledger - loop engine\niterations: 0\nreturned: none\n\n| row | status | attempts | evidence |\n|---|---|---|---|\n| 1 | open | 0 | |\n\n## Decisions\n';
  let sha = commit(old);
  const tuple = `1 | home | ${sha}`;
  const decision = 'row 1 done | Checked | Reuse the check';
  const after = old.replace('iterations: 0', 'iterations: 1').replace('none', tuple).replace('open | 0 | |', 'done | 1 | test |') + decision + '\n';
  commit(after);
  writeFileSync(path, 'uncommitted bytes');
  const snapshot = () => [git('rev-parse', 'HEAD'), git('status', '--porcelain'), readFileSync(path)];
  const unchanged = snapshot();
  function home(code, ...args) {
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, 'home', ...args], { cwd, env, encoding: 'utf8' });
    assert.equal(stderr, ''); assert.equal(status, code, stdout);
    const payload = JSON.parse(stdout);
    assert.equal(stdout, JSON.stringify(payload) + '\n');
    assert.equal(payload.verdict, ['admitted', 'miss', 'cannot-judge'][code]);
    if (code) assert.ok(payload.reason);
    return payload;
  }
  const admitted = home(0, cwd, 'ledger.md', tuple);
  assert.deepEqual(admitted, { verdict: 'admitted', decision, rows: [1], decisions: [decision] });
  assert.deepEqual(home(0, cwd, path, tuple), admitted);
  assert.deepEqual(home(0, cwd, 'ledger.md', tuple), admitted);
  assert.deepEqual(snapshot(), unchanged);
  home(2); home(2, cwd, '../ledger.md', tuple); home(2, cwd, 'absent.md', tuple);
  for (const target of ['Seed', 'word', '0', '2']) home(2, cwd, path, `${target} | home | ${sha}`);
  home(2, cwd, path, '1 | home | invalid');
  home(2, cwd, path, '1 | home | deadbeef');
  commit(after.replace(decision, 'malformed'));
  assert.equal(home(1, cwd, path, tuple).reason, 'decision 1: malformed');
  commit(after.replace(tuple, 'none')); home(2, cwd, path, tuple);
  commit(after.replace('iterations: 1', 'iterations: 0')); home(2, cwd, path, tuple);
  for (const input of [old.replace('## Decisions', 'broken'), old.replace('returned: none', 'pending: stale'), old.replace('open', 'done'), old.replace('## Decisions', '## Leg mapping\n| row | ac | leg |\n|---|---|---|\n| 1 | 1 | away |\n\n## Decisions')]) {
    sha = commit(input);
    commit(after.replace(tuple, `1 | home | ${sha}`));
    home(2, cwd, path, `1 | home | ${sha}`);
  }
  git('rm', '-q', path); git('commit', '-qm', 'Remove ledger');
  home(2, cwd, path, tuple);
});
