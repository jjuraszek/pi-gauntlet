import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const script = join(import.meta.dirname, '../skills/gatekeep-pr/scripts/prior-delivery.mjs');
const oid = 'a'.repeat(40), tip = 'b'.repeat(40);
const base = { commit: { sha: tip } }, merged = { state: 'MERGED', mergeCommit: { oid } };
const partial = 'in-scope (partial)';

function parse(input, status = 0, ...args) {
  const result = spawnSync(process.execPath, [script, 'parse', ...args], { input, encoding: 'utf8' });
  assert.equal(result.status, status, `${input}: ${result.stderr}`);
  assert.equal(result.stderr, status ? 'Use one line, one valid ref and exactly one trailer for a nonempty partial share.\n' : '');
  return JSON.parse(result.stdout);
}

test('whole dispositions retain the full deferred or elsewhere body', () => {
  for (const [input, disposition, ref] of [
    ['', 'in-scope', ''], ['  in-scope\n', 'in-scope', ''],
    ['deferred: later\n  #1 and #2', 'deferred', 'later\n  #1 and #2'], ['deferred: later', 'deferred', ''],
    ['deviates: reason\n  continued', 'deviates', ''], ['elsewhere:\n  org/project', 'elsewhere', 'org/project'],
    ['delivered: via org/project#3', 'delivered', 'org/project#3'], [`delivered: ${oid}`, 'delivered', oid],
  ]) assert.deepEqual(parse(input), { disposition, ref, share: '', trailer: '' });
});

test('partial shares require exactly one reference of the trailer kind', () => {
  for (const [trailer, ref] of [
    ['deferred', '#232'], ['deferred', 'ABC-23'], ['deferred', 'docs/specs/ui.md'],
    ['deferred', 'https://tracker.test/ABC-23'], ['delivered', 'https://github.com/org/project/pull/3'],
    ['delivered', 'abcdef0'],
  ]) assert.deepEqual(parse(`  ${partial}: API ; ${trailer}: ${ref} (UI PR, phase 2)\n`),
    { disposition: partial, ref, share: 'API', trailer });
  const input = `${partial}: API; deferred: plans/ui.md`;
  assert.equal(parse(input, 1).ref, '');
  assert.equal(parse(input, 0, '--spec-dir', 'first', '--spec-dir', 'plans/').ref, 'plans/ui.md');
});

test('invalid partial and delivered dispositions emit a rejected row', () => {
  for (const body of [
    'API', 'API; deferred:', ' ; delivered: #12', 'API; deferred: later', 'API; deferred: #232; delivered: #12',
    'API; delivered: #12; delivered:', 'API;\n  deferred: #232', 'API; delivered: #12\n  confirmed',
    'API; deferred: abcdef0', 'API; delivered: ABC-23', 'API; delivered: https://example.org/issues/3',
    'API; delivered: #12 #12', 'API; deferred: #232, #233', 'API; delivered: #12 ABC-23',
    'API; deferred: doc/specs/../plans/ui.md',
  ]) {
    const row = parse(`${partial}: ${body}`, 1);
    assert.deepEqual([row.disposition, row.trailer, row.ref], [partial, 'invalid', '']);
  }
  for (const body of ['', 'later', '\n  #12', '#12\n  prior', '#12, #13', 'doc/specs/a.md', 'abcdef', oid + 'a',
    'https://gitlab.example/org/project/pull/3']) {
    assert.deepEqual(parse(`delivered: ${body}`, 1), { disposition: 'delivered', share: '', ref: '', trailer: '' });
  }
});

function check(t, ref, responses, reason = '', { branch = 'release/x', missing, repo = 'base/project', worktree = '.' } = {}) {
  const cwd = mkdtempSync(join(tmpdir(), 'prior-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const calls = join(cwd, 'calls');
  writeFileSync(calls, '');
  for (const tool of ['git', 'gh']) {
    if (tool === missing) continue;
    writeFileSync(join(cwd, tool), `#!${process.execPath}
const fs = require('node:fs');
const index = fs.readFileSync('calls', 'utf8').split('\\n').length - 1;
fs.appendFileSync('calls', JSON.stringify(['${tool}', ...process.argv.slice(2)]) + '\\n');
if ('${tool}' === 'git' && (process.env.GIT_NO_LAZY_FETCH !== '1' || process.env.GIT_NO_REPLACE_OBJECTS !== '1')) process.exit(99);
const response = JSON.parse(process.env.RESPONSES)[index];
if (typeof response === 'number') { console.error('lookup failed'); process.exit(response); }
console.log(typeof response === 'string' ? response : JSON.stringify(response));
`, { mode: 0o755 });
  }
  const result = spawnSync(process.execPath, [script, 'verify', '--', repo, branch, worktree, ref], {
    encoding: 'utf8', cwd, env: { ...process.env, PATH: cwd, RESPONSES: JSON.stringify(responses) },
  });
  assert.equal(result.status, reason ? 1 : 0, `${ref}: ${result.stderr}`);
  const record = JSON.parse(result.stdout);
  assert.equal(record.prior_verified, !reason);
  if (reason) {
    assert.ok(record.reason.includes(reason), result.stderr);
    assert.equal(result.stderr, `Check ${ref} on ${repo}/${branch}: ${record.reason}\n`);
  } else assert.equal(result.stderr, '');
  const commands = readFileSync(calls, 'utf8').split('\n').filter(Boolean).map(line => JSON.parse(line));
  assert.equal(commands.length, responses.length, JSON.stringify(commands));
  return commands;
}

test('PR citations prove ancestry against the live assessed base, not the fork', t => {
  for (const [ref, repo] of [['#3', 'base/project'], ['fork/project#3', 'fork/project']]) {
    assert.deepEqual(check(t, ref, [merged, base, 0]), [
      ['gh', 'pr', 'view', '3', '-R', repo, '--json', 'state,mergeCommit'],
      ['gh', 'api', 'repos/base/project/branches/release%2Fx'],
      ['git', '-C', '.', 'merge-base', '--is-ancestor', oid, tip],
    ]);
  }
});

test('remote comparison quotes the base branch and requires a zero integer ahead count', t => {
  for (const [comparison, reason] of [
    [{ ahead_by: 0, status: 'behind' }, ''], [{ ahead_by: 0, status: 'identical' }, ''],
    [{ ahead_by: 1, status: 'diverged' }, 'not an ancestor'], [{ status: 'behind' }, 'incomplete'],
    [{ ahead_by: false, status: 'behind' }, 'incomplete'], ['{"ahead_by":0.0,"status":"behind"}', 'incomplete'],
  ]) {
    const calls = check(t, 'https://github.com/fork/project/pull/3', [merged, base, 128, comparison], reason,
      { branch: "release/x!'()*~" });
    assert.ok(calls[0].includes('fork/project'));
    const encoded = 'release%2Fx%21%27%28%29%2A~';
    assert.deepEqual(calls[1], ['gh', 'api', `repos/base/project/branches/${encoded}`]);
    assert.deepEqual(calls.at(-1), ['gh', 'api', `repos/base/project/compare/${encoded}...${oid}`]);
  }
});

test('disambiguate short OIDs and fall back on unavailable objects or shallow negatives', t => {
  const short = oid.slice(0, 7);
  const calls = check(t, short, [base, oid, 0]);
  assert.deepEqual(calls[1], ['git', '-C', '.', 'rev-parse', `--disambiguate=${short}`]);
  assert.deepEqual(calls.at(-1).slice(-2), [oid, tip]);
  const identical = { ahead_by: 0, status: 'identical' };
  check(t, short, [base, '', identical]);
  check(t, short, [base, `${oid}\n${tip}`, identical]);
  check(t, oid, [base, 1, 'true', identical]);
});

test('invalid or unavailable citations fail closed with a reason', t => {
  for (const [ref, responses, reason, options] of [
    ['#3 #4', [], 'invalid'], ['https://other.example/a/b/pull/3', [], 'invalid'],
    ['#3', [1], 'lookup failed'], ['#3', ['{'], 'unreadable'], ['#3', [[]], 'incomplete'],
    ['#3', [{}], 'incomplete PR state'], ['#3', [{ state: 'OPEN' }], 'unmerged'],
    ['#3', [{ state: 'CLOSED' }], 'unmerged'], ['#3', [{ state: 'MERGED', mergeCommit: null }], 'merge commit'],
    ['abcdef0', [{}], 'base tip'], [oid, [base, 1, 'false'], 'not an ancestor'], [oid, [base, 1, 'true', 1], 'lookup failed'],
    [oid, [], 'make git available', { missing: 'git' }], [oid, [], 'make gh available', { missing: 'gh' }],
    [oid, [], 'owner/repo', { repo: 'one' }], [oid, [], 'base branch', { branch: '' }],
    [oid, [], 'existing worktree', { worktree: 'absent' }],
  ]) check(t, ref, responses, reason, options);
});
