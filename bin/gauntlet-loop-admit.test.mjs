import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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
  const alias = join(scratch, 'alias');
  symlinkSync(cwd, alias, 'dir');
  rmSync(path);
  assert.deepEqual(home(0, alias, 'ledger.md', tuple), admitted);
  assert.deepEqual(home(0, alias, join(alias, 'ledger.md'), tuple), admitted);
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

test('companion preserves the first miss and the exact success record', async t => {
  const scratch = mkdtempSync(join(tmpdir(), 'companion-admit-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const cwd = join(scratch, 'checkout');
  mkdirSync(cwd);
  const env = { ...process.env, ...isolatedGitEnv(scratch) };
  const git = (...args) => execFileSync('git', args, { cwd, env, encoding: 'utf8' }).trim();
  git('init', '-q'); git('commit', '--allow-empty', '-qm', 'Before dispatch');
  const before = git('rev-parse', 'HEAD');
  git('commit', '--allow-empty', '-qm', 'Worker result');
  const sha = git('rev-parse', 'HEAD');
  const unrelated = git('commit-tree', 'HEAD^{tree}', '-m', 'Separate history');
  const saved = join(scratch, 'ledger'), output = join(scratch, 'return');
  const row = (id, status, attempts, evidence = '') => `| ${id} | ${status} | ${attempts} | ${evidence} |`;
  const open = row(1, 'open', 0), second = row(2, 'open', 0), done = row(1, 'done', 1, 'cmd');
  const first = 'row 1 done | Checked total | Reuse total';
  const seedDecision = 'row 0 done | seeded 1 rows, closed 1 on baseline | row 2';
  const mapping = '## Leg mapping\n| 1 | 1 | away |\n| 2 | 2 | away |\n| 3 | 3 | home |';
  const seed = { target: 'seed', rows: [row(1, 'done', 0, 'cmd'), second], decisions: [seedDecision] };
  for (const [name, reason, fixture] of [
    ['ordinary', null, {}],
    ['no mapping', 'missing mapping', { mapping: '' }],
    ['seed replaces done evidence', null, { ...seed, old: row(1, 'done', 0, 'old') }],
    ['seed nonzero attempts', 'attempt mismatch', { ...seed, old: row(1, 'open', 1), rows: [done, second] }],
    ['seed omits a row', 'missing target or seed row', { ...seed, rows: [seed.rows[0]] }],
    ['seed substitutes foreign row', 'foreign row', { ...seed, rows: [seed.rows[0], row(3, 'open', 0)] }],
    ['closed target', 'changed cut or closed row', { old: row(1, 'done', 0, 'old') }],
    ['zero seeded', 'seed counts mismatch', { ...seed, rows: [open, second], decisions: [seedDecision.replace('1 rows, closed 1', '0 rows, closed 0')] }],
    ['angle bracket', 'unbounded evidence', { rows: [done.replace('cmd', '<cmd>')] }],
    ['empty first segment', null, { rows: [done.replace('cmd', '; passed')] }],
    ['invalid decision set', 'invalid decision set', { decisions: [first, first] }],
    ['decision order before pairing', 'decision order or duplicate', { decisions: [first.replace('1 done', '2 failed')] }],
    ['decision pairing', 'unmatched decision', { decisions: [first.replace('done', 'failed')] }],
    ['tuple before dirty tree', 'invalid pending', { invalid: true, dirty: true }],
    ['saved ledger before dirty tree', 'pending already applied or iteration mismatch', { consumed: 0, dirty: true }],
    ['git before file head', 'dirty companion', { dirty: true, filePending: 'wrong' }],
    ['unrelated commit', `Command failed: git -C ${cwd} merge-base --is-ancestor ${unrelated} HEAD`, { base: unrelated }],
    ['shape before row status', 'malformed row', { rows: [open, '| bad |'] }],
    ['status before attempts', 'invalid status', { rows: [open] }],
    ['attempts before decision', 'attempt mismatch', { rows: [row(1, 'done', 0)], decisions: [first.replace('done', 'failed')] }],
  ]) await t.test(name, () => {
    const { target = '1', old = open, rows = [done], decisions = [first], dirty, invalid, consumed = 1 } = fixture;
    const pending = invalid ? 'bad tuple' : `pending: ${target} | away | ${fixture.base ?? before}`;
    const ledger = [pending, `iterations: ${consumed}`, old, second, row(3, 'open', 0), fixture.mapping ?? mapping, '## Decisions'].join('\n');
    writeFileSync(saved, ledger);
    writeFileSync(output, [fixture.filePending ?? pending, 'iteration: 1', '', ...rows, '', ...decisions].join('\n'));
    const dirt = join(cwd, 'dirty');
    if (dirty) writeFileSync(dirt, 'changed');
    else rmSync(dirt, { force: true });
    const statusBefore = git('status', '--porcelain');
    const result = spawnSync(process.execPath, [cli, 'companion', cwd, pending, '1', saved, output], { encoding: 'utf8', env });
    assert.equal(result.status, reason ? 1 : 0, result.stdout + result.stderr);
    assert.equal(result.stderr, reason ? reason + '\n' : '');
    assert.equal(result.stdout, reason ? '' : JSON.stringify({ sha, rows, decisions, decision: decisions[0] }) + '\n');
    assert.equal(git('status', '--porcelain'), statusBefore);
    assert.equal(git('rev-parse', 'HEAD'), sha);
    assert.equal(readFileSync(saved, 'utf8'), ledger);
  });
});
