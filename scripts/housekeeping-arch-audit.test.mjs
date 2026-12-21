import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { hash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync,
  symlinkSync, unlinkSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';

const script = join(import.meta.dirname, '../skills/housekeeping/scripts/arch-audit.mjs');
const walker = join(import.meta.dirname, '../bin/gauntlet-rules-walk.mjs');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const candidate = {
  class_id: 'arch-layer', caller_file: 'src/a', caller_line: 1, caller_quote: 'call service',
  callee_file: 'b', callee_line: 1, callee_quote: 'define service', boundary: 'entry to service',
  currently: 'direct call', target: 'use the interface', explanation: 'The entry bypasses the public interface.',
  rule_source: { kind: 'inferred' },
};
const payload = (candidates, not_reviewed = []) => ({ candidates, not_reviewed });
const inbound = { ...candidate, caller_file: 'b', caller_quote: 'define service', callee_file: 'src/a', callee_quote: 'call service' };
const rule = { kind: 'documented', file: 'ARCHITECTURE.md', line: 1, quote: 'public interface' };

function fixture(t, committed = false) {
  const run = realpathSync(mkdtempSync(join(tmpdir(), 'arch-')));
  t.after(() => rmSync(run, { recursive: true, force: true }));
  const env = { ...process.env, ...isolatedGitEnv(run) };
  const repo = join(run, 'repo');
  const file = name => join(repo, name);
  const put = (name, content = '') => {
    mkdirSync(dirname(file(name)), { recursive: true });
    writeFileSync(file(name), content);
  };
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { env, encoding: 'utf8' }).trim();
  put('src/a', 'call service\n');
  put('b', 'define service\n');
  git('init', '-q', '-b', 'feature');
  if (committed) {
    git('add', '.');
    git('commit', '-qm', 'Fixture');
  }
  const scope = join(run, 'arch-scope.json');
  function audit(args, error) {
    const result = spawnSync(process.execPath, [script, ...args], { cwd: run, env, encoding: 'utf8' });
    assert.equal(result.status, error ? 1 : 0, `${args[0]}: ${result.stderr}`);
    if (error) {
      assert.equal(result.stdout, '');
      assert.match(result.stderr, error);
      return result.stderr;
    }
    assert.equal(result.stderr, '');
    return JSON.parse(result.stdout);
  }
  function discover(args = [], error) {
    const summary = audit(['discover', '--repo', file('src'), '--dir', 'src', '--rules-walk', walker, '--out', scope, ...args], error);
    if (error) return;
    const data = read(scope);
    assert.deepEqual(summary, { eligible_count: data.eligible_count, omitted_by_budget_count: data.omitted_by_budget_count,
      selected_count: data.selected_files.length });
    return data;
  }
  function verify(changed = false) {
    const result = audit(['verify-clean', '--scope', scope], changed && /./);
    if (changed) return JSON.parse(result);
    assert.deepEqual(result, { clean: true });
  }
  function processFiles(mode, files, { shards = [], error, out = join(run, `${mode}.json`) } = {}) {
    const args = [mode, '--scope', scope, '--out', out];
    for (const [i, data] of files.entries()) {
      const path = join(run, `input-${i}.json`);
      writeFileSync(path, typeof data === 'string' ? data : JSON.stringify(data));
      args.push(mode === 'validate' ? '--candidates' : '--verified', path);
    }
    for (const shard of shards) args.push('--shard', join(run, shard));
    const summary = audit(args, error);
    if (error) return;
    const data = read(out);
    const key = mode === 'validate' ? 'candidates' : 'classes';
    assert.deepEqual(summary, { [key]: data[key].length, dropped: data.dropped.length, not_reviewed: data.not_reviewed.length });
    return data;
  }
  const validate = (files, options) => processFiles('validate', files, options);
  const summarize = (verified, options) => processFiles('summarize', [verified], options);
  return { run, repo, file, put, git, env, scope, discover, verify, validate, summarize };
}

test('detached HEAD, dirty staged files and untracked spaces survive observation', t => {
  const { git, put, discover, verify } = fixture(t, true);
  git('switch', '-q', '--detach');
  put('src/a', 'staged');
  git('add', 'src/a');
  put('src/a', 'dirty');
  put('src/space name', 'new');
  const data = discover();
  assert.equal(data.head_sym, 'DETACHED');
  assert.equal(data.head_oid, git('rev-parse', 'HEAD'));
  assert.deepEqual(data.selected_files, ['src/a', 'src/space name']);
  assert.equal(data.worktree_entries['src/a'].sha256, hash('sha256', 'dirty'));
  verify();
});

test('a directory replaced with a symlink never exposes the external tracked child', t => {
  const { file, put, git, discover, verify } = fixture(t);
  put('src/pkg/nested/a', 'tracked');
  git('add', 'src/pkg');
  renameSync(file('src/pkg'), file('../outside'));
  symlinkSync(file('../outside'), file('src/pkg'));
  const data = discover();
  assert.deepEqual(data.selected_files, ['src/a']);
  assert.equal(data.worktree_entries['src/pkg'].kind, 'symlink');
  assert.deepEqual(data.worktree_entries['src/pkg/nested/a'], { kind: 'missing', mode: null, sha256: null });
  put('../outside/nested/a', 'external edit');
  verify();
});

test('stale stat cache stays untouched until a manual index refresh', t => {
  const { file, git, discover, verify } = fixture(t, true);
  const index = file('.git/index');
  const before = readFileSync(index);
  utimesSync(file('src/a'), 1, 1);
  assert.equal(discover().index_bytes_sha256, hash('sha256', before));
  verify();
  assert.deepEqual(readFileSync(index), before);
  git('update-index', '--refresh');
  assert.deepEqual(Object.keys(verify(true)), ['index_bytes_sha256']);
});

test('verify-clean detects same-tip branch switches, dirty edits, index, mode and ref changes', t => {
  const { git, put, file, discover, verify } = fixture(t, true);
  git('branch', 'peer');
  put('b', 'dirty');
  put('new', 'first');
  symlinkSync('b', file('link'));
  discover();
  git('symbolic-ref', 'HEAD', 'refs/heads/peer');
  assert.deepEqual(Object.keys(verify(true)), ['head_sym']);
  git('branch', 'another');
  git('add', 'b');
  unlinkSync(file('src/a'));
  put('b', 'dirtier');
  put('new', 'second');
  unlinkSync(file('link'));
  symlinkSync('src/a', file('link'));
  put('added');
  const diff = verify(true);
  assert.deepEqual(Object.keys(diff).sort(), ['head_sym', 'index_bytes_sha256', 'refs_sha256', 'worktree_entries']);
  assert.deepEqual(diff.worktree_entries, ['added', 'b', 'link', 'new', 'src/a']);
  discover();
  chmodSync(file('b'), 0o755);
  unlinkSync(file('new'));
  git('commit', '-qm', 'change tip');
  const changed = verify(true);
  assert.ok(changed.head_oid);
  assert.deepEqual(changed.worktree_entries, ['b', 'new']);
});

test('root discovery in an unborn repository creates no index and skips metadata', t => {
  const { file, discover, verify } = fixture(t);
  const data = discover(['--dir', '.']);
  assert.equal(data.head_sym, 'refs/heads/feature');
  assert.equal(data.head_oid, 'UNBORN');
  assert.equal(data.index_bytes_sha256, 'ABSENT');
  assert.equal(data.refs_sha256, hash('sha256', ''));
  assert.deepEqual(data.selected_files, ['b', 'src/a']);
  assert.deepEqual(Object.keys(data.worktree_entries), data.selected_files);
  verify();
  assert.ok(!existsSync(file('.git/index')));
});

test('reject outside, missing and metadata directories and checkout output through aliases', t => {
  const { run, file, discover } = fixture(t);
  symlinkSync('..', file('outside'));
  symlinkSync('.git', file('metadata'));
  for (const dir of ['.git', '.git/refs', 'metadata', '..', 'outside', 'missing', 'b', '']) discover(['--dir', dir], /./);
  symlinkSync(file('b'), join(run, 'alias'));
  for (const path of [file('b'), join(run, 'alias')]) discover(['--out', path], /outside/);
  assert.equal(readFileSync(file('b'), 'utf8'), 'define service\n');
});

test('separate git dirs under the root are not included in discovery', t => {
  const { file, put, discover } = fixture(t);
  renameSync(file('.git'), file('admin'));
  put('.git', `gitdir: ${file('admin')}\n`);
  assert.deepEqual(discover(['--dir', '.']).selected_files, ['b', 'src/a']);
  discover(['--dir', 'admin'], /metadata/);
});

test('linked worktrees hash their own index and reject a foreign baseline', t => {
  const { run, git, discover, scope, verify } = fixture(t, true);
  const other = join(run, 'linked');
  git('worktree', 'add', '-q', '--detach', other);
  discover();
  discover(['--repo', other, '--baseline', scope], /Use a baseline from this checkout/);
  const data = discover(['--repo', other]);
  assert.equal(data.index_bytes_sha256, hash('sha256', readFileSync(git('-C', other, 'rev-parse', '--git-path', 'index'))));
  verify();
});

test('skip tracked ignores, binaries, symlinks, spec and plan trees and matching globs across slashes', t => {
  const { put, file, discover } = fixture(t, true);
  put('.gitignore', 'src/a\nignored\n');
  put('src/ignored');
  put('src/bin', 'x\0');
  symlinkSync('a', file('src/link'));
  for (const path of ['doc/specs/a', 'x/docs/plans/a', 'generated/a', 'a.skip', 'nested/1a', 'nested/2b']) put(`src/${path}`);
  const args = ['--skip-path', 'src/generated/', '--skip-path', '*.skip', '--skip-path', '*[1-2][!c]'];
  const data = discover(args);
  assert.deepEqual(data.selected_files, []);
  assert.equal(data.eligible_count, 0);
  assert.ok(!data.worktree_entries['src/ignored']);
  assert.deepEqual([...new Set(data.skipped.map(item => item.reason))].sort(), ['binary', 'ignored', 'skip-path', 'spec/plan', 'symlink']);
  for (const name of ['b.SKIP', 'nested/2c', 'nested/3b', 'x/orders/item', 'x/tasks/item', 'foo/a', 'generatedX/a']) put(`src/${name}`);
  const next = discover([...args, '--spec-dir', 'orders', '--plan-dir', 'tasks', '--skip-path', 'src/foo?a']);
  assert.deepEqual(next.selected_files, ['src/b.SKIP', 'src/doc/specs/a', 'src/generatedX/a', 'src/nested/2c', 'src/nested/3b', 'src/x/docs/plans/a']);
});

test('raw symlink targets and non-UTF-8 Git names are not replaced during snapshotting', t => {
  const { file, discover, verify, env } = fixture(t);
  const bytes = Buffer.from([0x61, 0xff]);
  symlinkSync(bytes, file('src/link'));
  writeFileSync(file('../git'), `#!/bin/sh
if [ "$4" = ls-files ] && [ "$5" = -z ]; then printf 'raw\\377\\000'; exit 0; fi
PATH="$ORIGINAL_PATH" exec git "$@"
`, { mode: 0o755 });
  env.ORIGINAL_PATH = env.PATH;
  env.PATH = `${file('..')}:${env.PATH}`;
  const data = discover();
  assert.equal(data.worktree_entries['raw\udcff'].kind, 'missing');
  assert.equal(data.worktree_entries['src/link'].sha256, hash('sha256', bytes));
  verify();
});

test('budget omissions differ from failed or incomplete Git observations', t => {
  const { put, env, run, discover } = fixture(t);
  put('src/aa');
  const data = discover(['--budget', '1']);
  assert.deepEqual(data.selected_files, ['src/a']);
  assert.equal(data.eligible_count, 2);
  assert.equal(data.omitted_by_budget_count, 1);
  assert.ok(data.worktree_entries['src/aa']);
  discover(['--budget=-1'], /positive/);
  writeFileSync(join(run, 'git'), `#!/bin/sh
[ "$1" = --no-optional-locks ] && [ "$GIT_OPTIONAL_LOCKS" = 0 ] && [ "$GIT_NO_LAZY_FETCH" = 1 ] || exit 99
if [ "$4" = "$FAIL" ]; then
  [ "$SILENT" = 1 ] || echo 'cannot enumerate' >&2
  exit "$STATUS"
fi
PATH="$ORIGINAL_PATH" exec git "$@"
`, { mode: 0o755 });
  env.ORIGINAL_PATH = env.PATH;
  env.PATH = `${run}:${env.PATH}`;
  for (const command of ['ls-files', 'show-ref', 'check-ignore']) {
    // Exceed the stdin buffer so the stub exits while Node is still writing paths.
    if (command === 'check-ignore') {
      for (let i = 0; i < 2048; i++) put(`src/${'x'.repeat(200)}${i}`);
    }
    for (const status of ['0', '1']) {
      Object.assign(env, { FAIL: command, STATUS: status });
      discover([], /cannot enumerate/);
    }
  }
  Object.assign(env, { FAIL: 'ls-files', SILENT: '1' });
  discover([], /ls-files/);
});

test('rule skips reallocate budget without resetting the original snapshot', t => {
  const { put, file, run, scope, discover, verify } = fixture(t);
  put('AGENTS.md', 'Skip src/generated during housekeeping.\n');
  put('src/generated/a');
  renameSync(file('src/a'), file('src/main'));
  const first = discover(['--budget', '1']);
  assert.ok(first.rules.includes('AGENTS.md'));
  assert.deepEqual(first.selected_files, ['src/generated/a']);
  put('b', 'changed during rule review');
  const final = discover(['--budget', '1', '--baseline', scope, '--skip-path', 'src/generated']);
  assert.deepEqual(final.selected_files, ['src/main']);
  assert.equal(final.omitted_by_budget_count, 0);
  assert.deepEqual(read(join(run, final.shards[0])), ['src/main']);
  assert.equal(readFileSync(join(run, 'arch-walker-paths.txt'), 'utf8'), 'src/main\nsrc\n');
  assert.deepEqual(verify(true), { worktree_entries: ['b'] });
});

test('nested guides deduplicate root aliases and include linked sources and review', t => {
  const { file, run, put, discover } = fixture(t);
  put('AGENTS.md', '[guide](guide.md) [absent](missing.md) [review](REVIEW.md)');
  symlinkSync('AGENTS.md', file('CLAUDE.md'));
  for (const path of ['guide.md', 'ARCHITECTURE.md', 'REVIEW.md', 'src/AGENTS.md', 'src/nested/ARCHITECTURE.md', '.pi/gauntlet.md']) put(path);
  const data = discover(['--dir', 'src/nested']);
  assert.deepEqual(data.rules, ['AGENTS.md', 'guide.md', 'ARCHITECTURE.md', 'src/AGENTS.md', 'src/nested/ARCHITECTURE.md']);
  assert.equal(data.review, 'REVIEW.md');
  assert.deepEqual(data.missing, ['missing.md']);
  assert.equal(readFileSync(join(run, 'arch-walker-paths.txt'), 'utf8'), [...data.selected_files, 'src/nested', ''].join('\n'));
});

test('empty targets still walk target rules and root-only CLAUDE repositories', t => {
  const { run, put, discover } = fixture(t);
  put('ARCHITECTURE.md');
  put('src/ARCHITECTURE.md');
  const data = discover(['--skip-path', 'src']);
  assert.deepEqual(data.selected_files, []);
  assert.deepEqual(data.rules, ['ARCHITECTURE.md', 'src/ARCHITECTURE.md']);
  assert.equal(data.review, null);
  const manifest = join(run, 'arch-walker-paths.txt');
  assert.equal(readFileSync(manifest, 'utf8'), 'src\n');
  unlinkSync(manifest);
  for (const name of ['CLAUDE.md', 'REVIEW.md', 'README.md', '.pi/gauntlet.md']) put(name);
  const root = discover(['--skip-path', '*', '--dir', '.']);
  assert.deepEqual(root.rules, ['CLAUDE.md', 'ARCHITECTURE.md']);
  assert.equal(root.review, 'REVIEW.md');
  assert.ok(!existsSync(manifest));
});

test('shards cover every selected path once in order, including numeric filenames', t => {
  const { run, put, discover } = fixture(t);
  for (let i = 0; i < 42; i++) put(String(i));
  const data = discover(['--dir', '.', '--budget', '41']);
  assert.deepEqual(data.selected_files.slice(0, 4), ['0', '1', '10', '11']);
  const shards = data.shards.map(name => read(join(run, name)));
  assert.deepEqual(shards.map(batch => batch.length), [20, 20, 1]);
  assert.deepEqual(shards.flat(), data.selected_files);
});

test('missing, failing and malformed rule walkers stop discovery', t => {
  const { run, put, discover } = fixture(t);
  const bad = join(run, 'bad.mjs');
  for (const program of ['', 'process.exit(1)', "console.log('not JSON')", "console.log('{}')", "console.error('warning')"]) {
    if (program) writeFileSync(bad, program);
    discover(['--rules-walk', bad], /rules-walk/);
  }
  put('src/line\nbreak');
  discover([], /one nonblank path/);
});

test('five classes accept discovered rule quotations only', t => {
  const { put, discover, validate } = fixture(t);
  const files = ['ARCHITECTURE.md', 'src/AGENTS.md', 'REVIEW.md', 'other.md'];
  for (const file of files) put(file, 'Use the public interface.\n');
  discover();
  const classes = ['arch-layer', 'arch-dependency', 'arch-contract', 'arch-ownership', 'arch-execution'];
  const valid = classes.map((class_id, i) => ({ ...candidate, class_id, rule_source: i < 3 ? { ...rule, file: files[i] } : candidate.rule_source }));
  const rejected = [{ ...candidate, class_id: 'arch-other' }, ...[{ ...rule, file: 'other.md' }, { ...rule, quote: 'invented' },
    { ...rule, line: 2 }, { kind: 'inferred', file: 'other.md' }, null].map(rule_source => ({ ...candidate, rule_source }))];
  const result = validate([payload([...valid, ...rejected])]);
  assert.deepEqual(result.candidates.map(item => item.class_id), classes);
  assert.deepEqual(result.dropped.filter(item => item.reason).map(item => item.candidate), rejected);
});

test('invalid snippets, non-integer lines, escapes and unselected endpoints are dropped', t => {
  const { put, file, discover, validate } = fixture(t);
  put('../outside', 'define service\n');
  symlinkSync('../outside', file('outside-link'));
  symlinkSync('..', file('outside-dir'));
  put('other', 'call service\n');
  discover();
  const rejected = [{ caller_quote: 'another service' }, { callee_quote: ' ' }, { caller_line: 0 }, { callee_line: 2 },
    { caller_line: true }, { callee_line: JSON.rawJSON('1.0') }, { caller_line: 1.5 }, { callee_file: 'missing' },
    { callee_file: '.git/HEAD', callee_quote: 'ref: refs/heads/feature' }, { callee_file: '../outside' }, { callee_file: 'outside-link' },
    { callee_file: 'outside-dir/../b' }, { caller_file: 'other' },
    ...['boundary', 'currently', 'target', 'explanation'].map(key => ({ [key]: ' ' }))]
    .map(change => ({ ...candidate, ...change }));
  const checked = validate([payload(rejected)]);
  assert.deepEqual(checked.candidates, []);
  assert.deepEqual(checked.dropped.filter(item => item.reason).map(item => item.candidate), JSON.parse(JSON.stringify(rejected)));
});

test('canonical aliases reject same-file edges and order ownership peers but not inbound calls', t => {
  const { file, discover, validate } = fixture(t);
  symlinkSync('src/a', file('alias'));
  discover();
  const aliases = ['./src/a', 'alias'].map(callee_file => ({ ...candidate, callee_file, callee_quote: 'call service' }));
  const valid = { ...candidate, caller_file: 'alias', callee_file: './b', callee_quote: ' define service ' };
  const peer = { ...inbound, class_id: 'arch-ownership' };
  const checked = validate([payload([valid, ...aliases, inbound, peer, { ...candidate, class_id: 'arch-ownership' }])]);
  assert.deepEqual(checked.candidates, [candidate, inbound, peer, peer]);
  assert.deepEqual(checked.dropped.map(item => item.candidate), aliases);
});

test('not-reviewed files must belong to their paired shard and carry reasons', t => {
  const { put, discover, validate } = fixture(t);
  for (let i = 0; i < 21; i++) put(`src/file${i}`);
  const { shards, selected_files } = discover(['--budget', '21']);
  const missing = [1, 20].map(i => ({ path: selected_files[i], reason: 'failed twice' }));
  const first = payload([candidate], missing.slice(0, 1));
  const last = payload([], missing.slice(1));
  const result = validate([first, last], { shards });
  assert.deepEqual(result.not_reviewed, missing);
  assert.deepEqual(result.candidates, [candidate]);
  assert.equal(result.omitted_by_budget_count, 1);
  validate([last], { shards: shards.slice(0, 1), error: /Unassigned/ });
  validate([first], { shards, error: /Pair/ });
  validate([payload([], [{ path: 'src/a', reason: ' ' }])], { error: /reason/ });
});

test('malformed candidates leave no partial output', t => {
  const { run, discover, validate } = fixture(t);
  discover();
  for (const value of ['{', [], {}, { not_reviewed: [] }, { candidates: [] }, payload([], null)]) validate([value], { error: /Invalid shard/ });
  validate([payload([]), '{'], { error: /Invalid shard/ });
  assert.ok(!existsSync(join(run, 'validate.json')));
});

test('cards deduplicate edges, retain rule provenance and recommend clear inferred findings', t => {
  const { put, discover, summarize, verify } = fixture(t);
  put('ARCHITECTURE.md', 'Use the public interface.\n');
  put('src/a', 'call service\n'.repeat(4));
  discover();
  const { classes } = summarize({ ...payload([
    { ...candidate, class_id: 'arch-ownership' }, { ...inbound, class_id: 'arch-ownership' },
    { ...candidate, class_id: 'arch-dependency', clear: true }, candidate,
    { ...candidate, caller_file: './src/a', rule_source: rule }, ...[2, 3, 4].map(caller_line => ({ ...candidate, caller_line })),
  ]), dropped: [] });
  const [layer, dependency, ownership] = classes;
  const list = [1, 2, 3, 4].map(i => `${i}. src/a:${i} -> b:1 | entry to service | currently direct call -> target use the interface`);
  assert.deepEqual(layer, { class_id: 'arch-layer', count: 4, rule_sources: [rule], recommended: 1, hotspots: list.slice(0, 3), list });
  assert.deepEqual([dependency.class_id, dependency.count, dependency.recommended], ['arch-dependency', 1, 1]);
  assert.deepEqual([ownership.class_id, ownership.count, ownership.recommended], ['arch-ownership', 1, 2]);
  assert.ok(ownership.list[0].startsWith('1. b:1 -> src/a:1 |'));
  for (const group of [dependency, ownership]) assert.deepEqual(group.rule_sources, [{ kind: 'inferred' }]);
  verify();
});

test('empty survivors retain dropped, unreviewed and omitted counts', t => {
  const { put, discover, validate, summarize } = fixture(t);
  put('src/skipped');
  put('src/z');
  put('unrelated', 'define service\n');
  discover(['--budget', '2']);
  const skipped = [{ path: 'src/skipped', reason: 'unread' }];
  const checked = validate([payload([{ ...candidate, callee_file: 'unrelated' }, { ...candidate, caller_line: 0 }], skipped)]);
  checked.dropped.push({ candidate: checked.candidates.pop(), reason: 'Different binding' });
  assert.deepEqual(summarize(checked), { classes: [], dropped: checked.dropped, not_reviewed: skipped, omitted_by_budget_count: 1 });
});

test('summaries recheck evidence including float literals and reject checkout output', t => {
  const { run, file, put, discover, validate, summarize } = fixture(t);
  put('ARCHITECTURE.md', 'Use the public interface.\n');
  discover();
  const checked = validate([payload([candidate])]);
  summarize(checked, { out: file('b'), error: /outside/ });
  validate([payload([])], { out: file('b'), error: /outside/ });
  assert.equal(readFileSync(file('b'), 'utf8'), 'define service\n');
  summarize({ ...checked, candidates: {} }, { error: /array/ });
  for (const change of [{ caller_line: JSON.rawJSON('1.0') }, { rule_source: { ...rule, line: JSON.rawJSON('1e0') } }]) {
    summarize({ ...checked, candidates: [{ ...candidate, ...change }] }, { error: /Invalid line/ });
  }
  put('b', 'changed\n');
  summarize(checked, { error: /Missing quotation/ });
  assert.ok(!existsSync(join(run, 'summarize.json')));
});
