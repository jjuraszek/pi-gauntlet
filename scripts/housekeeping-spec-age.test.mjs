import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import test from 'node:test';

const reference = readFileSync(new URL('../skills/housekeeping/reference/check.md', import.meta.url), 'utf8');

function block(name) {
  const match = reference.match(new RegExp('<!-- ' + name + ' -->\\s*```bash\\n([\\s\\S]*?)\\n```'));
  assert.ok(match, `missing ${name} block`);
  return match[1];
}

test('spec age uses valid file-name dates strictly before the cutoff', t => {
  const root = mkdtempSync(join(tmpdir(), 'spec-age-'));
  t.after(() => rmSync(root, { force: true, recursive: true }));
  const marked = '2000-02-29-marked.md';
  writeFileSync(join(root, marked), '# Old spec\n> **Superseded by:** [new](new.md) - fully\n');
  const now = new Date();
  const daysAgo = days => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - days)).toISOString().slice(0, 10);
  const cases = [
    [`nested\nfolder/doc/specs/${daysAgo(91)}-old spec.md`, `old ${daysAgo(91)} `],
    ...[90, 89, -1].map(days => [`doc/specs/${daysAgo(days)}-not-old.md`, null]),
    [marked, 'old 2000-02-29 '], ['doc/specs/2024-02-29-leap.md', 'old 2024-02-29 '],
    ...['notes.md', '2026-13-40-x.md', '2025-02-29-x.md', '1900-02-29-x.md', '2025-04-31-x.md'].map(name => [`doc/specs/${name}`, 'undated ']),
  ];
  const run = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    cwd: root, env: { ...process.env, TZ: 'UTC', SPEC_AGE_DAYS: '90' },
    encoding: 'utf8', input: cases.map(([path]) => path + '\0').join(''),
  });
  assert.equal(run.status, 0, run.stderr);
  assert.equal(run.stderr.trim(), daysAgo(90));
  assert.equal(run.stdout, cases.filter(([, prefix]) => prefix !== null).map(([path, prefix]) => prefix + path + '\0').join(''));

  writeFileSync(join(root, 'date'), '#!/bin/sh\nexit 1\n', { mode: 0o755 });
  const failure = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    env: { ...process.env, SPEC_AGE_DAYS: '90', PATH: `${root}:${process.env.PATH}` },
    encoding: 'utf8', input: marked + '\0',
  });
  assert.equal(failure.status, 2);
  assert.equal(failure.stdout, '');
});

test('name search keeps only tracked readers outside the literal excluded dirs in each tree', t => {
  const scratch = mkdtempSync(join(tmpdir(), 'spec-readers-'));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const root = join(scratch, 'checkout');
  mkdirSync(root);
  function git(...args) {
    const result = spawnSync('git', ['-C', root, ...args], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  }
  function put(path, text) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  git('init', '-q');
  const source = 'src/a\nreader.js';
  const specs = ['doc/specs/2000-01-01-one.md', 'nested\ndir/doc/specs/2000-01-02-two.md', 'doc/specs/2000-01-03-three.md'];
  const [one, two] = specs;
  for (const spec of specs) put(spec, '# Spec\n');
  put(source, `see ${one}\n`);
  const newer = 'nested/doc/specs/2099-01-01-new.md';
  put(newer, basename(two));
  put('doc/plans/plan.md', basename(two));
  put('nested/do[c]/specs/reader.md', basename(one));
  git('add', '.');
  git('-c', 'user.name=Test', '-c', 'user.email=test@example.org', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'Fixture');
  const commit = git('rev-parse', 'HEAD');
  put('untracked.md', basename(two));

  const input = specs.join('\0') + '\0';
  const old = spawnSync('bash', ['-c', block('spec-age-list-shell')], {
    cwd: root, env: { ...process.env, SPEC_AGE_DAYS: '90' }, input, encoding: 'utf8',
  });
  assert.equal(old.status, 0, old.stderr);
  assert.equal(old.stdout, specs.map(path => `old ${basename(path).slice(0, 10)} ${path}\0`).join(''));
  const batch = old.stdout.split('\0').map(record => record.replace(/^old \S+ /, '')).join('\0');
  function search(tree, dirs, checkout = root, input = batch) {
    return spawnSync('bash', ['-c', 'EXCLUDE_DIRS=("$@")\n' + block('spec-name-search-shell'), 'bash', ...dirs], {
      env: { ...process.env, ROOT: checkout, TREE: tree, TMPDIR: scratch }, input, encoding: 'utf8',
    });
  }
  const excluded = ['doc/specs', 'doc/plans', 'do[c]/specs'];
  function check(tree, dirs, readers) {
    const result = search(tree, dirs);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, specs.map((spec, i) => {
      const files = readers[i];
      return [files.length ? 'referenced' : 'unreferenced', spec, ...files, '', ''].join('\0');
    }).join(''));
  }
  check('', excluded, [[source], [], []]);
  put(source, '');
  check('', excluded, [[], [], []]);
  check(commit, excluded, [[source], [], []]);
  check('', ['do[c]/specs', 'doc/plans'], [[], [newer], []]);

  const failed = search('missing-revision', excluded);
  assert.equal(failed.status, 0);
  const records = failed.stdout.split('\0\0');
  assert.equal(records.pop(), '');
  assert.deepEqual(records.map(record => record.split('\0').slice(0, 2)), specs.map(spec => ['failed', spec]));
  assert.ok(records.every(record => record.split('\0')[2]?.length));
  const invalid = search('', excluded, scratch);
  assert.notEqual(invalid.status, 0);
  assert.equal(invalid.stdout, '');

  const multiline = 'doc/specs/2000-01-04-notes\nindex.md';
  put(multiline, '# Spec\n');
  put(source, 'see index.md\n');
  const rejected = search('', excluded, root, `${multiline}\0`);
  assert.equal(rejected.status, 0, rejected.stderr);
  assert.equal(rejected.stdout, `failed\0${multiline}\0File name holds a newline and cannot be searched as one name\0\0`);
});

test('the same name search finds a reader for a fully superseded spec and none for the unnamed age candidate', t => {
  const root = mkdtempSync(join(tmpdir(), 'spec-precedence-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const marked = 'doc/specs/2000-01-01-form.md';
  const unnamed = 'doc/specs/2000-02-01-grid.md';
  mkdirSync(join(root, 'doc/specs'), { recursive: true });
  writeFileSync(join(root, marked), '# Form\n\n> **Superseded by:** [form](2026-11-02-form.md) - fully\n');
  writeFileSync(join(root, unnamed), '# Grid\n');
  writeFileSync(join(root, 'form.ts'), `// See ${marked}\n`);
  for (const args of [['init', '-q'], ['add', '.']]) {
    const git = spawnSync('git', args, { cwd: root, encoding: 'utf8' });
    assert.equal(git.status, 0, git.stderr);
  }
  const result = spawnSync('bash', ['-c', 'EXCLUDE_DIRS=(doc/specs doc/plans)\n' + block('spec-name-search-shell')], {
    env: { ...process.env, ROOT: root, TREE: '', TMPDIR: root }, input: `${marked}\0${unnamed}\0`, encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `referenced\0${marked}\0form.ts\0\0unreferenced\0${unnamed}\0\0`);
});
