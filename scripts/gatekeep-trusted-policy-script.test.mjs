import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';

const script = join(import.meta.dirname, '../skills/gatekeep-pr/scripts/trusted-policy.mjs');

function fixture(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'policy-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const env = { ...process.env, ...isolatedGitEnv(root) };
  const git = (...args) => execFileSync('git', ['-C', root, ...args], { env, encoding: 'utf8' }).trim();
  git('init', '-q', '-b', 'main');
  function commit(files) {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), content);
    }
    git('add', '.');
    git('commit', '-qm', 'fixture');
    return git('rev-parse', 'HEAD');
  }
  function build({ role = 'review', base = 'HEAD', mb = 'HEAD', error, args = [] } = {}) {
    const result = spawnSync(process.execPath, [script, 'build', '--role', role, '--worktree', root,
      '--base-ref', base, '--merge-base', mb, '--head', 'HEAD', ...args], { cwd: dirname(root), env, encoding: 'utf8' });
    if (error) {
      assert.notEqual(result.status, 0);
      assert.ok(result.stderr.includes(error), result.stderr);
      assert.equal(result.stdout, '');
    } else assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  return { root, git, commit, build };
}

const examined = bundle => JSON.parse(bundle.match(/^examined_dirs: (.*)$/m)[1]);
function sections(bundle) {
  const lines = bundle.split('\n');
  const data = {};
  for (const line of lines.filter(line => line.startsWith('source_index: '))) {
    const labels = line.slice('source_index: '.length).split('\tbytes:')[0];
    const fields = Object.fromEntries(line.slice('source_index: '.length).split('\t').map(field => field.split(/: (.*)/s)));
    const { start_line: start, end_line: end, bytes } = fields;
    assert.equal(lines[start - 2], `section_begin: ${labels}`);
    assert.equal(lines[end], `section_end: ${labels}`);
    const content = Buffer.from(lines.slice(start - 1, end).join('\n') + '\n');
    assert.ok([0, 1].includes(content.length - bytes));
    const path = JSON.parse(fields.path);
    assert.ok(!Object.hasOwn(data, path));
    data[path] = { ...fields, content: content.subarray(0, bytes).toString() };
  }
  return data;
}

test('pinned policies, links and omissions ignore later ref moves and checkout edits', t => {
  const { root, git, commit, build } = fixture(t);
  symlinkSync('docs/rubric.md', join(root, 'REVIEW.md'));
  symlinkSync('docs/override.md', join(root, 'gauntlet.md'));
  const mb = commit({ 'docs/rubric.md': 'merge rubric', 'docs/override.md': 'merge overrides' });
  mkdirSync(join(root, 'web'));
  symlinkSync('../docs/boundaries.md', join(root, 'web/ARCHITECTURE.md'));
  symlinkSync('AGENTS.md', join(root, 'web/CLAUDE.md'));
  const base = commit({
    'docs/rubric.md': 'tip rubric', 'docs/override.md': 'tip overrides',
    'AGENTS.md': '[links](rules.md) [skip](docs/rubric.md) [tip](docs/override.md) [absent](missing.md)',
    'rules.md': 'one hop\n[more](two.md)', 'two.md': 'second hop',
    'web/AGENTS.md': '[baseline](review-baseline.md) [blocked](../../escape.md)',
    'web/review-baseline.md': 'linked baseline', 'docs/boundaries.md': 'trusted boundaries\r\n',
    'web/src/CLAUDE.md': 'nested guide', 'web/src/ARCHITECTURE.md': 'ancestor rule', 'other/AGENTS.md': 'out of scope',
  });
  git('update-ref', 'refs/remotes/origin/main', base);
  const pin = git('rev-parse', 'origin/main');
  const head = commit(Object.fromEntries(['AGENTS.md', 'web/src/new/AGENTS.md', 'web/src/new/file', 'docs/boundaries.md',
    'docs/rubric.md', 'docs/override.md'].map(name => [name, 'head policy'])));
  git('update-ref', 'refs/remotes/origin/main', head);
  writeFileSync(join(root, 'web/AGENTS.md'), 'uncommitted policy');
  for (const role of ['review', 'repair']) {
    const options = { role, base: pin, mb };
    const bundle = build(options);
    assert.equal(build({ ...options, args: ['--worktree', join(root, 'web')] }), bundle);
    assert.ok(bundle.startsWith(`role: ${role}\nworktree_root: ${root}\nbase_ref: ${pin}\nbase_sha: ${base}\nmerge_base_sha: ${mb}\nhead_sha: ${head}\n`));
    assert.doesNotMatch(bundle, /head policy|tip rubric|tip overrides|uncommitted policy|second hop|out of scope/);
    for (const omitted of ['missing.md', '../../escape.md', 'reserved for merge-base overrides']) {
      assert.ok(bundle.split('\n').some(line => line.startsWith('omission: ') && line.includes(omitted)));
    }
    const data = sections(bundle);
    const guide = data['docs/boundaries.md'];
    assert.deepEqual([guide.content, guide.kind, guide.revision, JSON.parse(guide.governing_dirs)], ['trusted boundaries\r\n', 'guide', base, ['web']]);
    assert.equal(data['rules.md'].kind, 'linked');
    assert.ok(data['web/src/CLAUDE.md'] && data['web/AGENTS.md']);
    assert.equal(data['web/src/ARCHITECTURE.md'].content, 'ancestor rule');
    const kinds = Object.values(data).map(field => ['role_policy', 'guide', 'linked'].indexOf(field.kind));
    assert.deepEqual(kinds, kinds.toSorted());
    if (role === 'review') {
      assert.deepEqual(Object.keys(data).slice(0, 2), ['review-baseline.md', 'docs/rubric.md']);
      assert.equal(data['review-baseline.md'].content, readFileSync(join(dirname(script), '../review-baseline.md'), 'utf8'));
      assert.equal(data['docs/rubric.md'].revision, mb);
      assert.equal(data['docs/rubric.md'].content, 'merge rubric');
      assert.doesNotMatch(bundle, /merge overrides/);
    } else {
      assert.equal(Object.keys(data)[0], 'docs/override.md');
      assert.equal(data['docs/override.md'].content, 'merge overrides');
      assert.match(bundle, /excluded by repair role/);
      assert.doesNotMatch(bundle, /linked baseline|merge rubric/);
      assert.ok(!data['review-baseline.md'] && !data['docs/rubric.md']);
    }
  }
});

test('divergent base tip and merge base match the review and repair wire goldens', t => {
  const { root, git, commit, build } = fixture(t);
  const mb = commit({ 'REVIEW.md': 'review', 'gauntlet.md': 'repair' });
  const base = commit({ 'REVIEW.md': 'new', 'gauntlet.md': 'new', 'AGENTS.md': '[skip](absent.md)\r\n', 'app/AGENTS.md': 'caf\u00e9' });
  git('checkout', '-q', '--detach', mb);
  const head = commit({ 'app/path': 'edit' });
  const baseline = join(root, 'baseline');
  writeFileSync(baseline, 'baseline');
  const shipped = 'kind: role_policy\tpath: "review-baseline.md"\trevision: shipped\tgoverning_dirs: ["."]';
  const guide = `kind: guide\tpath: "AGENTS.md"\trevision: ${base}\tgoverning_dirs: ["."]`;
  const nested = `kind: guide\tpath: "app/AGENTS.md"\trevision: ${base}\tgoverning_dirs: ["app"]`;
  for (const role of ['review', 'repair']) {
    const review = role === 'review';
    const policy = `kind: role_policy\tpath: "${review ? 'REVIEW.md' : 'gauntlet.md'}"\trevision: ${mb}\tgoverning_dirs: ["."]`;
    const expected = [
      `role: ${role}`, `worktree_root: ${root}`, `base_ref: ${base}`, `base_sha: ${base}`, `merge_base_sha: ${mb}`, `head_sha: ${head}`,
      'examined_dirs: [".", "app"]',
      `precedence: merge-base ${review ? 'REVIEW.md over shipped baseline' : 'overrides'}; base guides and links govern architecture and conventions`,
      ...(review ? [`source_index: ${shipped}\tbytes: 8\tstart_line: 15\tend_line: 15`] : []),
      `source_index: ${policy}\tbytes: 6\tstart_line: ${review ? 18 : 14}\tend_line: ${review ? 18 : 14}`,
      `source_index: ${guide}\tbytes: 19\tstart_line: ${review ? 21 : 17}\tend_line: ${review ? 21 : 17}`,
      `source_index: ${nested}\tbytes: 5\tstart_line: ${review ? 24 : 20}\tend_line: ${review ? 24 : 20}`,
      'omission: path: "absent.md"\treason: missing or outside repository',
      ...(review ? [`section_begin: ${shipped}`, 'baseline', `section_end: ${shipped}`] : []),
      `section_begin: ${policy}`, role, `section_end: ${policy}`,
      `section_begin: ${guide}`, '[skip](absent.md)\r', `section_end: ${guide}`,
      `section_begin: ${nested}`, 'caf\u00e9', `section_end: ${nested}`, '',
    ].join('\n');
    assert.equal(build({ role, base, mb, args: ['--baseline', baseline] }), expected);
  }
});

test('net renames cover both directories without truncating large guides', t => {
  const { git, commit, build } = fixture(t);
  const dest = 'caf\u00e9';
  const base = commit({ 'AGENTS.md': `${'z'.repeat(25)}\n`.repeat(2100), 'old/AGENTS.md': 'source', 'old/file': 'move',
    [`${dest}/ARCHITECTURE.md`]: 'destination \u00e9' });
  git('mv', 'old/file', `${dest}/file`);
  commit({});
  const bundle = build({ base });
  const data = sections(bundle);
  assert.equal(data['old/AGENTS.md'].content, 'source');
  const guide = data[`${dest}/ARCHITECTURE.md`];
  assert.equal(guide.content, 'destination \u00e9');
  assert.ok(guide.start_line > 2000 && bundle.indexOf('destination') > 50 * 1024);
});

test('delta ranges, absent role policy and prospective files cover both sides of the first edit', t => {
  const { git, commit, build } = fixture(t);
  const names = ['prior', 'replay', 'restored', 'resolved', 'inline', 'target', 'tests'];
  const base = commit({ 'AGENTS.md': 'root', ...Object.fromEntries(names.map(name => [`${name}/AGENTS.md`, name])) });
  const prior = commit({ 'prior/a': 'x' });
  const boundary = commit({ 'restored/b': 'x' });
  git('rm', 'restored/b');
  const restored = commit({});
  const replay = commit({ 'replay/c': 'x' });
  git('checkout', '-qb', 'resolved', base);
  for (const role of ['review', 'repair']) {
    const bundle = build({ role });
    assert.ok(bundle.includes(`role_policy_absent: ${role === 'review' ? 'REVIEW.md' : 'overrides'}\n`));
    assert.deepEqual(examined(bundle), ['.']);
    assert.deepEqual(Object.keys(sections(bundle)).filter(p => p.endsWith('AGENTS.md')), ['AGENTS.md']);
  }
  for (const [args, expected] of [
    [['--delta-range', `${base}...${prior}`, '--delta-range', `${boundary}..${restored}`], ['prior', 'restored']],
    [['--delta-range', 'HEAD..HEAD', '--delta-range', `${restored}...${replay}`, '--extra-path', 'resolved/x'], ['replay', 'resolved']],
    [['--extra-path', 'inline/comment'], ['inline']],
  ]) {
    const bundle = build({ args });
    assert.deepEqual(examined(bundle), ['.', ...expected]);
    assert.deepEqual(Object.keys(sections(bundle)).sort(), ['AGENTS.md', 'review-baseline.md', ...expected.map(d => `${d}/AGENTS.md`)].sort());
  }
  const first = sections(build({ role: 'repair', args: ['--extra-path', './target/file', '--extra-path', 'tests/case'] }));
  assert.deepEqual(Object.keys(first).sort(), ['AGENTS.md', 'target/AGENTS.md', 'tests/AGENTS.md']);
  commit({ 'target/file': 'edit' });
  const next = sections(build({ role: 'repair', base, mb: base, args: ['--extra-path', 'tests/case'] }));
  assert.deepEqual(Object.keys(next).sort(), Object.keys(first).sort());
});

test('examined directories include parents lacking guides and preserve newline paths', t => {
  const { commit, build } = fixture(t);
  const base = commit({ 'AGENTS.md': 'root', 'app/sibling/file': 'unchanged' });
  const head = commit({ 'app/new/src/file': 'edit', 'app,other/line\nbreak/file': 'edit' });
  const bundle = build({ role: 'repair', base, mb: base, args: ['--extra-path', './app/new/test'] });
  assert.ok(bundle.includes(`head_sha: ${head}\nexamined_dirs: `));
  assert.deepEqual(examined(bundle), ['.', 'app', 'app,other', 'app,other/line\nbreak', 'app/new', 'app/new/src']);
  const data = sections(bundle);
  assert.deepEqual(Object.keys(data), ['AGENTS.md']);
  assert.equal(data['AGENTS.md'].governing_dirs, '["."]');
});

test('input, walker and blob errors leave stdout empty', t => {
  const { root, commit, build } = fixture(t);
  symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'));
  const mb = commit({ 'AGENTS.md': 'root' });
  const walker = join(root, 'fake.mjs');
  for (const [flag, value, error] of [
    ['--rules-walk', walker, 'fake.mjs'], ['--baseline', join(root, 'absent'), 'absent'], ['--head', 'missing-ref', 'missing-ref'],
    ['--delta-range', 'HEAD..bad-ref', 'bad-ref'], ['--delta-range', 'HEAD', 'range'], ['--extra-path', '../outside', 'path'],
    ['--worktree', join(root, 'bad-root'), 'bad-root'], ['--format', 'json', '--format'],
  ]) build({ args: [flag, value], error });
  for (const [program, error] of [
    ["console.error('walker stopped'); process.exit(1)", 'walker stopped'],
    ["console.error('walker output truncated'); console.log('{')", 'walker output truncated'], ["console.log('{}')", 'walker'],
    ["console.log(JSON.stringify({rev: process.argv[5], entries: [], missing: [], overrides: null, review: 'CLAUDE.md'}))", '120000'],
  ]) {
    writeFileSync(walker, program);
    build({ args: ['--rules-walk', walker], error });
  }
  const base = commit({ 'ARCHITECTURE.md': Buffer.from([255]) });
  build({ base, mb, error: 'ARCHITECTURE.md' });
});
