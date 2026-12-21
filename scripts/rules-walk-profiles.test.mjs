import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { isolatedGitEnv } from '../extensions/test-support/git-env.mjs';

const walker = join(import.meta.dirname, '../bin/gauntlet-rules-walk.mjs');
const profiles = ['hotfix', 'ticket-audit', 'housekeeping'];

function fixture(t, files = {}) {
  const root = mkdtempSync(join(tmpdir(), 'rules-profiles-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const options = { cwd: root, env: { ...process.env, ...isolatedGitEnv(root) }, encoding: 'utf8' };
  const git = (...args) => execFileSync('git', args, options).trim();
  const write = (name, text = '') => {
    const path = join(root, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    return path;
  };
  for (const [name, text] of Object.entries(files)) write(name, text);
  const commit = label => {
    git('add', '.');
    git('commit', '-qm', label);
    return git('rev-parse', 'HEAD');
  };
  const walk = (profile, ...args) => execFileSync(process.execPath,
    [walker, '--profile', profile, '--worktree', root, ...args], options);
  return { root, write, git, commit, walk };
}

function fails(args, hint) {
  const result = spawnSync(process.execPath, [walker, ...args], { encoding: 'utf8' });
  assert.equal(result.status, 1, args.join(' '));
  assert.equal(result.stdout, '');
  assert.match(result.stderr, hint, `${args.join(' ')}: ${result.stderr}`);
}

test('hotfix combines implicated paths and committed changes, then reports missing links', t => {
  const { git, commit, write, walk } = fixture(t, {
    'AGENTS.md': '[review](REVIEW.md) [overrides](.pi/gauntlet.md)', 'CLAUDE.md': '',
    'ARCHITECTURE.md': '[guide](guide.md)', 'guide.md': '[second hop](ignored.md)',
    'REVIEW.md': '[rubric](ignored.md)', '.pi/gauntlet.md': '',
    'web/AGENTS.md': '[baseline](review-baseline.md)', 'web/CLAUDE.md': '[missing](missing.md)',
    'web/ARCHITECTURE.md': '[local](local.md)', 'web/local.md': '', 'web/review-baseline.md': '',
    'tests/ARCHITECTURE.md': '',
  });
  git('init', '-q');
  const base = commit('Base');
  write('tests/regression.js');
  commit('Retain regression test');
  const implicated = ['--path', 'web/package.json', '--path', 'package-lock.json'];
  const paths = ['AGENTS.md', '.pi/gauntlet.md', 'CLAUDE.md', 'ARCHITECTURE.md', 'guide.md',
    'web/AGENTS.md', 'web/CLAUDE.md', 'web/ARCHITECTURE.md', 'web/local.md'];
  for (const args of [[], ['--base-sha', base]]) {
    const expected = args.length ? [...paths, 'tests/ARCHITECTURE.md'] : paths;
    assert.equal(walk('hotfix', ...implicated, ...args),
      expected.map(path => `Rules: ${path}\n`).join('') + 'Missing: web/missing.md\n');
  }
});

test('root-only walks mark unresolved hotfix paths and exclude rubric and baseline aliases', t => {
  for (const target of [null, 'gauntlet.md', 'REVIEW.md', 'review-baseline.md']) {
    const { root, write, walk } = fixture(t);
    if (target) {
      write(target);
      if (target !== 'gauntlet.md') symlinkSync(target, join(root, 'gauntlet.md'));
    }
    assert.equal(walk('hotfix'), `Rules: ${target === 'gauntlet.md' ? target : 'none'}\nUnresolved: true\n`);
    if (target === 'review-baseline.md') symlinkSync(target, join(root, 'REVIEW.md'));
    assert.equal(walk('ticket-audit'), `Rule: ${target === 'REVIEW.md' ? target : 'none'}\n`);
  }
});

test('ticket audit follows one hop from guides and review but excludes baseline aliases', t => {
  const { root, walk } = fixture(t, {
    'AGENTS.md': '[review](REVIEW.md)', 'CLAUDE.md': '', 'ARCHITECTURE.md': '[guide](guide.md#section)',
    'guide.md': '[second hop](ignored.md)', 'REVIEW.md': '[policy](policy.md) [excluded](alias.md)',
    'policy.md': '', 'gauntlet.md': '', 'web app/AGENTS.md': '[missing](missing.md)',
    'web app/CLAUDE.md': '[excluded](review-baseline.md)', 'web app/ARCHITECTURE.md': '[local](local.md)',
    'web app/local.md': '', 'web app/review-baseline.md': '[excluded](ignored.md)', 'tests/ARCHITECTURE.md': '',
  });
  symlinkSync('web app/review-baseline.md', join(root, 'alias.md'));
  assert.equal(walk('ticket-audit', '--path', 'web app/file', '--path', 'tests/future'), [
    'Rule: AGENTS.md', 'Rule: CLAUDE.md', 'Rule: ARCHITECTURE.md', 'Rule: guide.md',
    'Rule: web app/AGENTS.md', 'Rule: web app/CLAUDE.md', 'Rule: web app/ARCHITECTURE.md',
    'Rule: web app/local.md', 'Rule: tests/ARCHITECTURE.md', 'Rule: policy.md', 'Rule: REVIEW.md',
    'Missing: web app/missing.md', '',
  ].join('\n'));
});

test('housekeeping combines files and specs in first-seen order and preserves multiline paths', t => {
  const app = 'app with\nspaces';
  const { root, walk, write } = fixture(t, {
    'REVIEW.md': '[review](review-guide.md)', 'review-guide.md': '', 'AGENTS.md': '[missing](missing.md)',
    'ARCHITECTURE.md': '[root](root.md)', 'root.md': '[second](ignored.md)',
    'README.md': 'plain.md `code.md`', 'plain.md': '', 'code.md': '',
    [`${app}/CLAUDE.md`]: '[excluded](review-baseline.md)', [`${app}/review-baseline.md`]: '',
    [`${app}/ARCHITECTURE.md`]: '[local](local.md)', [`${app}/local.md`]: '',
    'pkg/AGENTS.md': '', 'pkg/ARCHITECTURE.md': '', '.pi/gauntlet.md': '',
  });
  const file = `${app}/file`, spec = 'pkg/doc/specs/new.md';
  const selection = write('selection.json', JSON.stringify({ files: [file], specs: [spec, file] }));
  for (const args of [['--selection-json', selection], ['--path', file, '--path', spec]]) {
    assert.deepEqual(JSON.parse(walk('housekeeping', ...args)), {
      mode: 'checkout', rev: null, pathsUnresolved: false, missing: ['missing.md'],
      sources: [
        { tier: 2, path: 'REVIEW.md', kind: 'review' },
        { tier: 3, path: 'AGENTS.md', kind: 'agents' },
        { tier: 3, path: `${app}/CLAUDE.md`, kind: 'agents' },
        { tier: 3, path: 'pkg/AGENTS.md', kind: 'agents' },
        { tier: 4, path: 'ARCHITECTURE.md', kind: 'architecture' },
        { tier: 4, path: `${app}/ARCHITECTURE.md`, kind: 'architecture' },
        { tier: 4, path: 'pkg/ARCHITECTURE.md', kind: 'architecture' },
        { tier: 4, path: 'README.md', kind: 'readme' },
        ...['root.md', `${app}/local.md`, 'review-guide.md', 'plain.md', 'code.md'].map(path => ({ tier: 5, path, kind: 'link' })),
        { tier: 6, path: '.pi/gauntlet.md', kind: 'overrides' },
      ],
    });
  }
  write('carriage\rreturn/AGENTS.md');
  for (const profile of ['hotfix', 'ticket-audit']) {
    for (const path of [file, 'carriage\rreturn/file']) {
      fails(['--profile', profile, '--worktree', root, '--path', path], /multiline/);
    }
  }
});

test('housekeeping follows specs-only symlinks at the merge base, not in the checkout', t => {
  const { root, git, write, walk, commit } = fixture(t, {
    'pkg/design.md': '[path skips](skips.md)', 'pkg/skips.md': '',
  });
  symlinkSync('design.md', join(root, 'pkg/ARCHITECTURE.md'));
  git('init', '-q');
  const rev = commit('Base');
  unlinkSync(join(root, 'pkg/design.md'));
  write('pkg/AGENTS.md');
  const selection = write('selection.json', JSON.stringify({ files: [], specs: ['pkg/doc/specs/new.md'] }));
  assert.deepEqual(JSON.parse(walk('housekeeping', '--selection-json', selection, '--rev', rev)), {
    mode: 'rev', rev, pathsUnresolved: false, missing: [], sources: [
      { tier: 4, path: 'pkg/design.md', kind: 'architecture' }, { tier: 5, path: 'pkg/skips.md', kind: 'link' },
    ],
  });
});

test('empty selections return only available root sources with paths unresolved', t => {
  const { write, walk } = fixture(t);
  const selection = write('selection.json', '{"files":[],"specs":[]}');
  for (const sources of [[], [{ tier: 3, path: 'AGENTS.md', kind: 'agents' }]]) {
    if (sources.length) write('AGENTS.md');
    assert.deepEqual(JSON.parse(walk('housekeeping', '--selection-json', selection)), {
      mode: 'checkout', rev: null, sources, missing: [], pathsUnresolved: true,
    });
  }
});

for (const consumer of ['A', 'B']) {
  test(`consumer ${consumer}: shared root guides across checkout and pinned profiles`, t => {
    const nested = consumer === 'A';
    const { root, git, write, walk, commit } = fixture(t, {
      'ARCHITECTURE.md': '', 'REVIEW.md': '', 'README.md': '', '.pi/gauntlet.md': '',
    });
    if (nested) {
      write('AGENTS.md');
      symlinkSync('AGENTS.md', join(root, 'CLAUDE.md'));
      write('sub/AGENTS.md');
      write('sub/ARCHITECTURE.md');
    } else write('CLAUDE.md');
    git('init', '-q');
    const rev = commit('Base');
    const path = nested ? 'sub/file' : 'file';
    const guide = nested ? 'AGENTS.md' : 'CLAUDE.md';
    const common = [guide, 'ARCHITECTURE.md', ...(nested ? ['sub/AGENTS.md', 'sub/ARCHITECTURE.md'] : [])];
    assert.equal(walk('hotfix', '--path', path), [...common, '.pi/gauntlet.md'].map(p => `Rules: ${p}\n`).join(''));
    assert.equal(walk('ticket-audit', '--path', path), [...common, 'REVIEW.md'].map(p => `Rule: ${p}\n`).join(''));
    const sources = ['REVIEW.md', guide, ...(nested ? ['sub/AGENTS.md'] : []), 'ARCHITECTURE.md',
      ...(nested ? ['sub/ARCHITECTURE.md'] : []), 'README.md', '.pi/gauntlet.md'];
    for (const args of [[], ['--rev', rev]]) {
      assert.deepEqual(JSON.parse(walk('housekeeping', '--path', path, ...args)).sources.map(s => s.path), sources);
    }
  });
}

test('profiles reject unknown names, incompatible options, invalid directories and unsafe paths', t => {
  const { root, write, git } = fixture(t);
  git('init', '-q');
  const file = write('AGENTS.md');
  const base = ['--worktree', root, '--path', 'file'];
  fails([...base, '--profile', 'unknown'], /profile/);
  fails([...base, '--root', root], /root/);
  for (const flag of ['--base-sha', '--selection-json']) fails([...base, flag, 'abc'], new RegExp(flag));
  for (const profile of profiles) {
    const options = ['--profile', profile];
    fails(options, /worktree/);
    for (const bad of [file, join(root, 'absent')]) fails([...options, '--worktree', bad, '--path', 'file'], /worktree/);
    const command = [...options, ...base];
    for (const path of ['', '/outside', '..', '../outside', 'web/../../outside']) fails([...command, '--path', path], /--path/);
    for (const flag of ['--format', '--diff', '--paths-file', '--paths-json', '--existing-rule', '--link-from', '--exclude-name']) {
      fails([...command, flag, 'lines'], new RegExp(flag));
    }
    for (const name of ['overrides', 'review', 'readme', 'entries', 'plain-paths']) {
      fails([...command, `--include-${name}`], new RegExp(`--include-${name}`));
    }
    if (profile !== 'hotfix') fails([...command, '--base-sha', 'abc'], /--base-sha/);
    if (profile !== 'housekeeping') {
      fails([...command, '--rev', 'HEAD'], /--rev/);
      fails([...command, '--selection-json', file], /--selection-json/);
    }
  }
  for (const sha of ['', 'HEAD', 'abc..def']) fails([...base, '--profile', 'hotfix', '--base-sha', sha], /--base-sha/);
  fails([...base, '--profile', 'hotfix', '--base-sha', 'deadbeef'], /deadbeef/);
  fails([...base, '--profile', 'housekeeping', '--rev', 'invalid'], /invalid/);
});

test('housekeeping requires one input mode and validates both selection arrays before walking', t => {
  const { root, write } = fixture(t, { 'AGENTS.md': '' });
  const args = ['--profile', 'housekeeping', '--worktree', root];
  const path = join(root, 'selection.json');
  fails(args, /--selection-json/);
  fails([...args, '--path', 'file', '--selection-json', path], /--path/);
  const malformedUtf8 = Buffer.from('{"files":["sub/\xff/file"],"specs":[]}', 'latin1');
  const withBom = '\uFEFF{"files":[],"specs":[]}';
  for (const selection of [undefined, malformedUtf8, withBom, '{', 'null', '[]', '{"files":[]}', '{"files":{},"specs":[]}',
    '{"files":[null],"specs":[]}', '{"files":["a"],"specs":["dir/../../outside"]}',
    '{"files":["/outside"],"specs":[]}', '{"files":[""],"specs":[]}', '{"files":[],"specs":["a\\u0000b"]}']) {
    if (selection !== undefined) write('selection.json', selection);
    fails([...args, '--selection-json', path], /--selection-json/);
  }
});
