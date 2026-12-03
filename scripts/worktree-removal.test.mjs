import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, chmodSync, existsSync, lstatSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintWorktreeRemovalScope } from './stage-skill-lint.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const procedure = join(root, 'skills/gauntlet/worktree-removal.md');
const reference = readFileSync(procedure, 'utf8');
const block = reference.match(/<!-- worktree-remove-shell -->\s*```bash\n([\s\S]*?)\n```/)[1];

test('only the shared procedure and the named non-executed lines spell worktree remove', () => {
  const findings = lintWorktreeRemovalScope(root);
  assert.deepEqual(findings, [], findings.map(({ file, line, text }) => `${file}:${line}: ${text}`).join('\n'));
});

test('lint direct removals in skill fences and wrapped persona prose, outside the stage scope', t => {
  const tmp = mkdtempSync(join(tmpdir(), 'worktree-removal-lint-'));
  t.after(() => rmSync(tmp, { recursive: true, force: true }));
  for (const [file, text] of [
    ['skills/example/reference/cleanup.md', '```bash\ngit worktree remove tree\n```'],
    ['agents/example.md', 'Run git worktree\n  \tremove tree.'],
    ['skills/gauntlet/worktree-removal.md', 'git worktree remove tree'],
    ['agents/nested/ignored.md', 'git worktree remove tree'],
    ['doc/ignored.md', 'git worktree remove tree'],
    ['skills/gauntlet/legs.md', '- destroy: git worktree remove <home> && git worktree prune\nRun git worktree remove tree.'],
  ]) {
    const path = join(tmp, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  assert.deepEqual(lintWorktreeRemovalScope(tmp).map(({ file, line, rule }) => `${file}:${line}:${rule}`).sort(), [
    'agents/example.md:1:worktree-remove',
    'skills/example/reference/cleanup.md:2:worktree-remove',
    'skills/gauntlet/legs.md:2:worktree-remove',
  ]);
});

for (const [file, calls, protectedCall = -1] of [
  ['gauntlet/implement/waves/waves.md', 1],
  ['gauntlet/ship/ship.md', 1],
  ['gauntlet/ship/legs.md', 1],
  ['gauntlet/brainstorm/spec-pr.md', 1, 0],
  ['gatekeep-pr/reference/cleanup.md', 2],
  ['housekeeping/reference/fix.md', 2, 1],
  ['housekeeping/SKILL.md', 1],
  ['chase-bug/hotfix.md', 2],
]) {
  test(`${file} links the procedure and supplies its inputs for each removal`, () => {
    const caller = join(root, 'skills', file);
    const sites = readFileSync(caller, 'utf8').split(/\r?\n[ \t]*\r?\n/).flatMap(paragraph =>
      [...paragraph.matchAll(/\[[^\]\n]+\]\(([^)\n]*worktree-removal\.md)\)/g)].map(([, href]) => ({ href, paragraph })),
    );
    assert.equal(sites.length, calls);
    sites.forEach(({ href, paragraph }, index) => {
      assert.equal(resolve(dirname(caller), href), procedure);
      for (const name of ['RM_FROM', 'RM_TREE', 'RM_COMMAND', 'RM_FORCE', 'RM_HOOK_CHECK']) {
        assert.ok(paragraph.includes(`\`${name}`), `${file}: missing ${name} on call ${index + 1}`);
      }
      assert.equal(paragraph.includes('`RM_HOOK_CHECK=required`'), index === protectedCall, `${file}: check hook safety on call ${index + 1}`);
    });
  });
}

test('record and select removal commands by presence', () => {
  const readSkill = file => readFileSync(join(root, 'skills/gauntlet', file), 'utf8');
  const record = readSkill('legs.md');
  assert.match(record, /\[worktree removal\]\(worktree-removal\.md\)/);
  assert.match(record, /^\| Owned built-in \|.*with no `destroy:`/m);
  assert.match(readSkill('ship/legs.md'), /select the recorded cleanup worktree command, else the recorded `destroy:`, else empty/);
  const ship = readSkill('ship/ship.md');
  assert.match(ship, /matching legacy spec with `destroy:`, select the command/);
  assert.match(ship, /matching legacy spec without `destroy:`, select the built-in \(empty command\)/);
  const gate = readFileSync(join(root, 'skills/gatekeep-pr/reference/cleanup.md'), 'utf8');
  assert.equal([...gate.matchAll(/`RM_COMMAND` set to the recorded `worktree\.destroy` \(empty when null\)/g)].length, 2);
  assert.match(reference, /Provenance, not command text, decides/);
});

function fixture(t, nested = false) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'removal-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const primary = join(root, "primary's checkout");
  const run = join(root, 'run');
  const tree = join(nested ? join(primary, '.worktrees') : run, 'repair base');
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null',
    HOME: root, PI_CODING_AGENT_DIR: '~/agent', RM_TREE: tree, RM_FROM: primary, RM_FORCE: '1', RM_COMMAND: '', RM_HOOK_CHECK: '',
    GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid' };
  const git = (...args) => execFileSync('git', ['-C', primary, ...args], { encoding: 'utf8', env }).trim();
  mkdirSync(primary);
  git('init', '-q'); git('commit', '--allow-empty', '-qm', 'Fixture');
  git('worktree', 'add', '-q', '--detach', run); git('worktree', 'add', '-q', '--detach', tree);
  const hook = join(primary, 'release');
  const marker = join(root, 'invoked');
  const projectSettings = join(primary, '.pi', 'settings.json');
  const userSettings = join(root, 'agent', 'settings.json');
  const settings = (path, data) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof data === 'string' ? data : JSON.stringify({ subagents: data }));
  };
  settings(projectSettings, { worktreeTeardownHook: './release' });
  const script = body => writeFileSync(hook, '#!/bin/sh\nset -e\n' + body + '\n', { mode: 0o755 });
  script('cat > "$HOME/invoked"\npwd -P > "$HOME/cwd"\ngit worktree list --porcelain > "$HOME/inventory"');
  const remove = (inputs = {}, input) => {
    const result = spawnSync('/bin/bash', ['-c', block], { encoding: 'utf8', env: { ...env, ...inputs }, input, timeout: 5000 });
    assert.ifError(result.error);
    assert.ok(result.stdout.endsWith('\n'), result.stdout);
    return { status: result.status, lines: result.stdout.slice(0, -1).split('\n'), stderr: result.stderr };
  };
  return { root, primary, run, tree, git, hook, marker, projectSettings, userSettings, settings, script, remove };
}

function applyRepairDelta(f) {
  writeFileSync(join(f.tree, 'repair.txt'), 'repaired\n');
  f.git('-C', f.tree, 'add', 'repair.txt');
  const delta = join(f.root, 'repair.patch');
  writeFileSync(delta, f.git('-C', f.tree, 'diff', '--cached', '--binary') + '\n');
  f.git('-C', f.run, 'apply', '--index', delta);
}

test('resolve the hook from the primary and pass the live detached repair base after apply', t => {
  const f = fixture(t);
  applyRepairDelta(f);
  appendFileSync(f.hook, 'git -C "${RM_TREE%/*}" show :repair.txt > "$HOME/applied"\n');
  const head = f.git('rev-parse', 'HEAD');
  // The fixture's 5 s process limit detects a hook that waits out its deadline after exiting.
  f.settings(f.projectSettings, { worktreeTeardownHook: './release', worktreeTeardownHookTimeoutMs: 30000 });
  const result = f.remove();
  assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}`]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(readFileSync(f.marker)), { version: 1, repoRoot: f.primary, worktreePath: f.tree, agentCwd: f.tree, branch: '', index: 0, runId: 'gauntlet', baseCommit: head });
  assert.equal(readFileSync(join(f.root, 'cwd'), 'utf8').trimEnd(), f.tree);
  assert.ok(readFileSync(join(f.root, 'inventory'), 'utf8').split('\n').includes(`worktree ${f.tree}`));
  assert.equal(readFileSync(join(f.root, 'applied'), 'utf8'), 'repaired\n');
});

test('pass the checked-out branch to the hook when a tag has the same name', t => {
  const f = fixture(t);
  f.git('-C', f.tree, 'checkout', '-qb', 'release');
  f.git('tag', 'release');
  const result = f.remove();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(readFileSync(f.marker)).branch, 'release');
});

const leaveDanglingLink = 'ln -s "$HOME/missing" "$RM_TREE"';
const unresolvedTarget = 'cannot check worktree: cannot resolve target path';
for (const [outcome, teardown, keptReason, warning] of [
  ['hook leaves the tree', ':'],
  ['hook exits nonzero', 'printf "release failed"; exit 7', null, 'teardown hook exited 7'],
  ['hook removes the tree', 'git -C "$RM_FROM" worktree remove --force "$RM_TREE"'],
  ['hook removes only the directory', 'rm -rf -- "$RM_TREE"'],
  ['hook leaves an unregistered directory', 'git -C "$RM_FROM" worktree remove --force "$RM_TREE"\nmkdir "$RM_TREE"', 'directory remains'],
  ['hook leaves a dangling symlink', `git -C "$RM_FROM" worktree remove --force "$RM_TREE"\n${leaveDanglingLink}`, unresolvedTarget],
]) {
  test(`read back the repair base when the ${outcome}`, t => {
    const f = fixture(t);
    f.script(`cat > "$HOME/invoked"\n${teardown}`);
    const result = f.remove();
    const expected = keptReason ? `kept ${f.tree} - ${keptReason}` : `removed ${f.tree}`;
    assert.deepEqual(result.lines, [
      ...(warning ? [`worktree-removal: warning ${f.tree} - ${warning}`] : []),
      `worktree-removal: ${expected}`,
    ]);
    if (warning) assert.match(result.stderr, /release failed/);
    assert.equal(result.status, keptReason ? 1 : 0, result.stderr);
    assert.equal(JSON.parse(readFileSync(f.marker)).worktreePath, f.tree);
    assert.equal(existsSync(f.tree), keptReason === 'directory remains');
    if (keptReason === unresolvedTarget) assert.ok(lstatSync(f.tree).isSymbolicLink());
    const inventory = f.git('worktree', 'list', '--porcelain').split('\n');
    assert.ok(!inventory.includes(`worktree ${f.tree}`));
    assert.ok(inventory.includes(`worktree ${f.run}`));
  });
}

test('read a warning and final result for a worktree path containing a newline', t => {
  const f = fixture(t);
  const tree = join(f.run, 'fix\none\\n\rbranch');
  const printed = join(f.run, String.raw`fix\none\\n\rbranch`);
  f.git('worktree', 'move', f.tree, tree);
  f.git('worktree', 'lock', tree);
  const kept = f.remove({ RM_TREE: tree });
  assert.deepEqual(kept.lines, [`worktree-removal: kept ${printed} - worktree is locked`]);
  f.git('worktree', 'unlock', tree);
  f.script('exit 7');
  const { lines, status, stderr } = f.remove({ RM_TREE: tree });
  assert.equal(status, 0, stderr);
  assert.deepEqual(lines, [
    `worktree-removal: warning ${printed} - teardown hook exited 7`,
    `worktree-removal: removed ${printed}`,
  ]);
});

for (const suffix of ['', '\n\n']) {
  test(`distinguish registered worktrees when removing the name ending in ${JSON.stringify(suffix)}`, t => {
    const f = fixture(t);
    const withNewlines = `${f.tree}\n\n`;
    f.git('worktree', 'add', '-q', '--detach', withNewlines);
    const tree = f.tree + suffix;
    const sibling = suffix ? f.tree : withNewlines;
    writeFileSync(join(sibling, 'keep.txt'), 'keep\n');

    const result = f.remove({ RM_TREE: tree });
    assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}${suffix ? '\\n\\n' : ''}`]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(existsSync(tree), false);
    assert.equal(readFileSync(join(sibling, 'keep.txt'), 'utf8'), 'keep\n');
    const inventory = f.git('worktree', 'list', '--porcelain', '-z').split('\0');
    assert.ok(inventory.includes(`worktree ${sibling}`));
    assert.ok(!inventory.includes(`worktree ${tree}`));
  });
}

test('keep the applied repair delta and remove the base without a configured hook', t => {
  const f = fixture(t);
  rmSync(f.projectSettings);
  applyRepairDelta(f);

  const result = f.remove();
  assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}`]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(f.marker), false);
  assert.equal(existsSync(f.tree), false);
  assert.ok(!f.git('worktree', 'list', '--porcelain').split('\n').includes(`worktree ${f.tree}`));
  assert.equal(f.git('-C', f.run, 'show', ':repair.txt'), 'repaired');
});

for (const state of ['registered', 'stale', 'already removed']) {
  test(`remove by physical path through an alias: ${state}`, t => {
    const f = fixture(t);
    const alias = join(f.root, 'alias');
    symlinkSync(f.run, alias);
    const spelled = join(alias, 'repair base') + (state === 'stale' ? '//./' : '');
    if (state === 'stale') rmSync(f.tree, { recursive: true });
    if (state === 'already removed') f.git('worktree', 'remove', f.tree);
    const result = f.remove({ RM_TREE: spelled });
    assert.deepEqual(result.lines, [`worktree-removal: removed ${spelled}`]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(existsSync(f.marker), state === 'registered');
    assert.ok(!f.git('worktree', 'list', '--porcelain').split('\n').includes(`worktree ${f.tree}`));
    assert.equal(existsSync(f.tree), false);
  });
}

for (const fds of ['3', '3 and 4']) {
  test(`keep Git traces on the caller's descriptor when reading the target Git directory with ${fds} open`, t => {
    const f = fixture(t);
    const bashEnv = join(f.root, 'bash-env');
    writeFileSync(bashEnv, `exec 3>>"$HOME/trace"${fds === '3' ? '' : ' 4>/dev/null'}
descriptors() { local fd; for fd in {3..20}; do [[ -e /dev/fd/$fd ]] && printf ' %s' "$fd"; done; }
inherited=$(descriptors)
git() {
  if [[ $2 = "$RM_TREE" && \${!#} = --git-dir ]]; then
    [[ $(descriptors) = "$inherited" ]] || { echo "open descriptors changed to$(descriptors)" >&2; return 1; }
    GIT_TRACE=3 command git "$@"
  else command git "$@"; fi
}
`);
    const result = f.remove({ BASH_ENV: bashEnv });
    assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}`]);
    assert.equal(result.status, 0, result.stderr);
    assert.match(readFileSync(join(f.root, 'trace'), 'utf8'), /rev-parse .*--git-dir/);
  });
}

for (const fails of [false, true]) {
  test(`separate backlink diagnostics from path bytes on ${fails ? 'failure' : 'success'}`, t => {
    const f = fixture(t);
    const bashEnv = join(f.root, 'bash-env');
    // Only the first failing read explains itself; a repeated read would succeed silently.
    writeFileSync(bashEnv, `cat() {
  command cat "$@" || return
  if [[ $1 = */gitdir && ! -e $HOME/explained ]]; then
    ${fails ? ': >"$HOME/explained"' : ':'}
    printf 'backlink diagnostic\\nsecond line\\n' >&2
    return ${fails ? 1 : 0}
  fi
}
`);
    const result = f.remove({ BASH_ENV: bashEnv });
    assert.deepEqual(result.lines, [fails
      ? `worktree-removal: kept ${f.tree} - cannot check worktree: backlink diagnostic`
      : `worktree-removal: removed ${f.tree}`]);
    assert.equal(result.status, fails ? 1 : 0, result.stderr);
  });
}

test('do not report removal when the inventory fails after the hook', t => {
  const f = fixture(t);
  const bin = join(f.root, 'bin');
  mkdirSync(bin);
  writeFileSync(join(bin, 'git'), `#!/bin/sh
if [ "$3 $4" = 'worktree list' ] && [ -f "$HOME/invoked" ]; then
  echo 'inventory unavailable' >&2
  exit 1
fi
PATH="$ORIGINAL_PATH" exec git "$@"
`, { mode: 0o755 });
  f.script('git -C "$RM_FROM" worktree remove --force "$RM_TREE"\ncat > "$HOME/invoked"');
  const result = f.remove({ ORIGINAL_PATH: process.env.PATH, PATH: `${bin}:${process.env.PATH}` });
  assert.deepEqual(result.lines, [`worktree-removal: kept ${f.tree} - cannot inspect worktrees: inventory unavailable`]);
  assert.equal(result.status, 1);
  assert.equal(existsSync(f.tree), false);
});

for (const guard of [
  'tracked change', 'untracked file', 'missing checkout metadata', 'forced with missing checkout metadata',
  'replacement clone', 'forced replacement clone', 'replacement clone with command',
  'moved sibling with command', 'moved sibling with forced hook',
  'symlinked sibling with command', 'symlinked sibling with forced hook',
  'locked', 'locked stale', 'locked stale through dangling alias', 'unchecked', 'different hook', 'empty RM_FROM', 'relative RM_FROM',
  'non-checkout RM_FROM', 'calling checkout', 'calling checkout with unavailable inventory',
  'primary alias', 'plain directory without command', 'plain directory with command',
]) {
  test(`refuse before invoking the hook: ${guard}`, t => {
    const f = fixture(t, guard.endsWith('missing checkout metadata'));
    f.script('cat > "$HOME/invoked"\ngit -C "$RM_FROM" worktree remove --force "$RM_TREE"');
    let inputs = {};
    let reason, file, protectedHead;
    switch (guard) {
      case 'tracked change': case 'untracked file':
        file = join(f.tree, 'keep.txt');
        if (guard === 'tracked change') {
          writeFileSync(file, 'original\n');
          f.git('-C', f.tree, 'add', 'keep.txt'); f.git('-C', f.tree, 'commit', '-qm', 'Track file');
        }
        writeFileSync(file, 'keep\n');
        inputs.RM_FORCE = ''; reason = 'uncommitted or untracked files'; break;
      case 'missing checkout metadata': case 'forced with missing checkout metadata':
        appendFileSync(join(f.primary, '.git/info/exclude'), '\n/.worktrees/\n/.pi/\n/release\n');
        rmSync(join(f.tree, '.git'));
        file = join(f.tree, 'keep.txt');
        writeFileSync(file, 'keep\n');
        assert.equal(f.git('status', '--porcelain', '--untracked-files=all'), '');
        inputs.RM_FORCE = guard === 'missing checkout metadata' ? '' : '1';
        reason = /^cannot check worktree: .+/; break;
      case 'replacement clone': case 'forced replacement clone': case 'replacement clone with command':
        writeFileSync(join(f.primary, 'keep.txt'), 'keep\n');
        f.git('add', 'keep.txt'); f.git('commit', '-qm', 'Track file');
        rmSync(f.tree, { recursive: true });
        f.git('clone', '-q', '--no-local', f.primary, f.tree);
        file = join(f.tree, 'keep.txt');
        inputs.RM_FORCE = guard === 'forced replacement clone' ? '1' : '';
        if (guard.endsWith('with command')) inputs.RM_COMMAND = 'touch "$HOME/invoked"; git worktree remove --force "$RM_TREE"';
        reason = /^cannot check worktree: .+/; break;
      case 'moved sibling with command': case 'moved sibling with forced hook':
      case 'symlinked sibling with command': case 'symlinked sibling with forced hook': {
        const sibling = join(f.root, 'sibling');
        f.git('worktree', 'add', '-q', '--detach', sibling);
        rmSync(f.tree, { recursive: true });
        writeFileSync(join(sibling, 'keep.txt'), 'keep\n');
        if (guard.startsWith('symlinked')) symlinkSync(sibling, f.tree);
        else renameSync(sibling, f.tree);
        file = join(f.tree, 'keep.txt');
        if (guard.endsWith('with command')) {
          inputs = { RM_FORCE: '', RM_COMMAND: 'touch "$HOME/invoked"; git worktree remove --force "$RM_TREE"' };
        }
        reason = /^cannot check worktree: .+/; break;
      }
      case 'locked': case 'locked stale': case 'locked stale through dangling alias':
        f.git('worktree', 'lock', f.tree);
        reason = 'worktree is locked';
        if (guard.startsWith('locked stale')) {
          rmSync(f.tree, { recursive: true });
          inputs.RM_TREE = `${f.tree}/`;
          if (guard.endsWith('dangling alias')) {
            inputs.RM_TREE = join(f.root, 'alias');
            symlinkSync(f.tree, inputs.RM_TREE);
            reason = /^cannot check worktree: .+/;
          }
        }
        break;
      case 'unchecked': case 'different hook':
        f.git('-C', f.tree, 'switch', '-qc', 'protected');
        protectedHead = f.git('rev-parse', 'refs/heads/protected');
        writeFileSync(join(f.primary, 'destroy'), '#!/bin/sh\nset -e\ngit -C "$RM_FROM" worktree remove --force "$RM_TREE"\ngit -C "$RM_FROM" branch -D protected\n', { mode: 0o755 });
        f.script('cat > "$HOME/invoked"\nexec "$RM_FROM/destroy"');
        inputs.RM_HOOK_CHECK = guard === 'unchecked' ? 'required' : join(f.primary, 'other-hook');
        reason = `teardown hook ${f.hook} not checked for ref safety`; break;
      case 'empty RM_FROM': case 'relative RM_FROM':
        inputs.RM_FROM = guard === 'empty RM_FROM' ? '' : '.';
        reason = 'cannot inspect worktrees: RM_FROM is not absolute'; break;
      case 'non-checkout RM_FROM':
        inputs.RM_FROM = f.root;
        reason = /^cannot inspect worktrees: .+/; break;
      case 'calling checkout': inputs.RM_FROM = f.tree; reason = 'target is the calling checkout'; break;
      case 'calling checkout with unavailable inventory': {
        const bin = join(f.root, 'bin');
        mkdirSync(bin);
        writeFileSync(join(bin, 'git'), `#!/bin/sh
case "$3 $4" in
  'worktree list') echo 'inventory unavailable' >&2; exit 1 ;;
  'worktree remove'|'worktree prune') touch "$HOME/invoked"; exit 1 ;;
esac
PATH="$ORIGINAL_PATH" exec git "$@"
`, { mode: 0o755 });
        f.settings(join(f.tree, '.pi', 'settings.json'), { worktreeTeardownHook: f.hook });
        inputs = { RM_FROM: f.tree, RM_COMMAND: 'touch "$HOME/invoked"',
          ORIGINAL_PATH: process.env.PATH, PATH: `${bin}:${process.env.PATH}` };
        reason = 'cannot inspect worktrees: inventory unavailable'; break;
      }
      case 'primary alias': inputs = { RM_FROM: f.run, RM_TREE: join(f.root, 'alias') }; symlinkSync(f.primary, inputs.RM_TREE); reason = 'target is the primary checkout'; break;
      case 'plain directory without command': case 'plain directory with command':
        inputs.RM_TREE = join(f.root, 'plain'); mkdirSync(inputs.RM_TREE);
        if (guard === 'plain directory with command') inputs.RM_COMMAND = 'touch "$HOME/invoked"';
        reason = 'not a registered worktree'; break;
    }
    const result = f.remove(inputs);
    assert.equal(existsSync(f.marker), false, result.lines.join('\n'));
    const prefix = `worktree-removal: kept ${inputs.RM_TREE ?? f.tree} - `;
    if (typeof reason === 'string') assert.deepEqual(result.lines, [prefix + reason]);
    else {
      assert.equal(result.lines.length, 1);
      assert.ok(result.lines[0].startsWith(prefix), result.lines[0]);
      assert.match(result.lines[0].slice(prefix.length), reason);
    }
    assert.equal(result.status, 1);
    assert.equal(existsSync(f.tree), !guard.startsWith('locked stale'));
    const inventory = f.git('worktree', 'list', '--porcelain').split('\n');
    assert.ok(inventory.includes(`worktree ${f.tree}`));
    if (guard.startsWith('symlinked')) assert.ok(inventory.includes(`worktree ${join(f.root, 'sibling')}`));
    if (file) assert.equal(readFileSync(file, 'utf8'), 'keep\n');
    if (protectedHead) assert.equal(f.git('rev-parse', 'refs/heads/protected'), protectedHead);
    if (guard.startsWith('plain directory')) assert.ok(existsSync(inputs.RM_TREE));
  });
}

function parserPath(f, parser) {
  const bin = join(f.root, 'bin');
  mkdirSync(bin);
  for (const name of ['git', 'cat', 'rm', 'mkdir', 'mktemp', 'sleep', 'grep', ...(parser ? [parser] : [])]) {
    const path = process.env.PATH.split(':').map(dir => join(dir, name)).find(existsSync);
    if (!path && name === 'jq') return undefined;
    symlinkSync(path, join(bin, name));
  }
  return bin;
}

for (const parser of ['jq', 'node']) {
  test(`${parser}: warn and run the teardown hook with the default timeout when configured with zero`, t => {
    const f = fixture(t);
    const bin = parserPath(f, parser);
    if (!bin) return t.skip('jq is not installed');
    f.settings(f.projectSettings, { worktreeTeardownHook: './release', worktreeTeardownHookTimeoutMs: 0 });
    const result = f.remove({ PATH: bin });
    assert.deepEqual(result.lines, [
      `worktree-removal: warning ${f.tree} - teardown hook not runnable: invalid timeout 0; using 30000 ms`,
      `worktree-removal: removed ${f.tree}`,
    ]);
    assert.ok(existsSync(f.marker));
    assert.equal(result.status, 0, result.stderr);
  });

  for (const [file, warning, invoked] of [
    ['{', 'not valid JSON', true],
    [{ worktreeTeardownHook: false }, 'is not a string', true],
    [{}, null, true],
    [{ worktreeTeardownHook: '' }, null, false],
  ]) {
    test(`${parser}: resolve project setting ${JSON.stringify(file)} over the user hook`, t => {
      const f = fixture(t);
      f.settings(f.userSettings, { worktreeTeardownHook: '~/user-hook' });
      symlinkSync(f.hook, join(f.root, 'user-hook'));
      f.settings(f.projectSettings, file);
      const bin = parserPath(f, parser);
      if (!bin) return t.skip('jq is not installed');
      const result = f.remove({ PATH: bin });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.lines.at(-1), `worktree-removal: removed ${f.tree}`);
      assert.equal(result.lines.length, warning ? 2 : 1);
      if (warning) assert.ok(result.lines[0].includes(`${f.projectSettings} ${warning}`) || result.lines[0].includes(`${f.projectSettings} is ${warning}`));
      assert.equal(existsSync(f.marker), invoked);
    });
  }
}

for (const [name, hook, warning] of [
  ['bare name', 'release', /teardown hook not runnable: .*release/],
  ['missing file', './missing', /teardown hook not runnable: .*missing/],
  ['directory', './.pi', /teardown hook not runnable: .*\.pi/],
  ['non-executable file', './release', /teardown hook not runnable: .*release/],
  ['unresolvable hook directory', '.pi/release', /^teardown hook not runnable: cannot resolve .*\/\.pi\/release$/],
  ['neither parser', './release', /^cannot read settings: jq or node required$/],
]) {
  test(`warn and remove when the hook cannot run: ${name}`, t => {
    const f = fixture(t);
    f.settings(f.projectSettings, { worktreeTeardownHook: hook });
    if (name === 'non-executable file') chmodSync(f.hook, 0o644);
    const inputs = {};
    if (name === 'neither parser') inputs.PATH = parserPath(f);
    if (name === 'unresolvable hook directory') {
      renameSync(f.hook, join(f.primary, hook));
      inputs.BASH_ENV = join(f.root, 'bash-env');
      writeFileSync(inputs.BASH_ENV, `cd() {
  if [[ $1 = -P && \${!#} -ef $RM_FROM/.pi ]]; then return 1; fi
  builtin cd "$@"
}
`);
    }
    const result = f.remove(inputs);
    const prefix = `worktree-removal: warning ${f.tree} - `;
    assert.equal(result.lines.length, 2);
    assert.ok(result.lines[0].startsWith(prefix), result.lines[0]);
    assert.match(result.lines[0].slice(prefix.length), warning);
    assert.equal(result.lines[1], `worktree-removal: removed ${f.tree}`);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(existsSync(f.marker), false);
    assert.equal(existsSync(f.tree), false);
    assert.ok(!f.git('worktree', 'list', '--porcelain').split('\n').includes(`worktree ${f.tree}`));
  });
}

function gitRemovalCalls(trace) {
  return Array.from(readFileSync(trace, 'utf8').matchAll(/built-in: git worktree (remove|prune)\b/g), ([, call]) => call);
}

for (const [name, action, exit, registered, onDisk, arg, inspectionError] of [
  ['leaves the tree and exits zero', ':', 0, true, true, 'fix-x'],
  ['leaves a stale registration and exits nonzero', 'rm -rf -- "$RM_TREE"', 7, true, false, 'fix-x'],
  ['removes the tree and exits nonzero', 'git worktree remove "$RM_TREE"', 7, false, false, 'fix x;!'],
  ['removes the tree and succeeds', 'git worktree remove "$RM_TREE"', 0, false, false, 'fix-x'],
  ['leaves a dangling symlink', `git worktree remove "$RM_TREE"\n${leaveDanglingLink}`, 0, false, false, 'fix-x', unresolvedTarget],
]) {
  test(`run the explicit removal command: ${name}`, t => {
    const f = fixture(t);
    const trace = join(f.root, 'trace');
    const script = join(f.primary, 'script/worktree');
    mkdirSync(dirname(script));
    writeFileSync(script, `#!/bin/sh
set -e
printf '%s\\n' "$#" "$@" > "$HOME/args"
pwd -P > "$HOME/command-cwd"
if IFS= read -r line; then exit 99; fi
printf 'command stdout'
printf 'command stderr' >&2
${action}
exit ${exit}
`, { mode: 0o755 });
    const command = `script/worktree destroy '${arg}'${exit ? '; exit $?' : ''}`;
    const result = f.remove({ RM_COMMAND: command, GIT_TRACE: trace, RM_FORCE: '' }, 'not command input\n');
    const keptReason = inspectionError || (registered && `removal command left the worktree (exit ${exit})`);
    assert.equal(result.status, keptReason ? 1 : 0, result.lines.join('\n'));
    const last = `worktree-removal: ${keptReason ? `kept ${f.tree} - ${keptReason}` : `removed ${f.tree}`}`;
    if (keptReason && exit) assert.equal(result.lines.at(-1), last);
    else assert.deepEqual(result.lines, [
      ...(exit ? [`worktree-removal: warning ${f.tree} - removal command exited ${exit}`] : []),
      last,
    ]);
    assert.equal(result.stderr, 'command stdoutcommand stderr');
    assert.equal(readFileSync(join(f.root, 'args'), 'utf8'), `2\ndestroy\n${arg}\n`);
    assert.equal(readFileSync(join(f.root, 'command-cwd'), 'utf8').trimEnd(), f.primary);
    assert.equal(existsSync(f.marker), false);
    assert.equal(existsSync(f.tree), onDisk);
    if (inspectionError) assert.ok(lstatSync(f.tree).isSymbolicLink());
    assert.equal(f.git('worktree', 'list', '--porcelain').split('\n').includes(`worktree ${f.tree}`), registered);
    assert.deepEqual(gitRemovalCalls(trace), registered ? [] : ['remove']);
  });
}

test('honor explicit provenance even when the command spells the built-in', t => {
  const f = fixture(t);
  const trace = join(f.root, 'trace');
  const untracked = join(f.tree, 'keep');
  writeFileSync(untracked, 'keep');
  const explicit = f.remove({ RM_COMMAND: 'git worktree remove "$RM_TREE" && git worktree prune', GIT_TRACE: trace });
  assert.equal(explicit.status, 1, explicit.stderr);
  assert.equal(explicit.lines.at(-1), `worktree-removal: kept ${f.tree} - removal command left the worktree (exit 128)`);
  assert.match(explicit.stderr, /untracked/);
  assert.equal(readFileSync(untracked, 'utf8'), 'keep');
  assert.equal(existsSync(f.marker), false);
  assert.deepEqual(gitRemovalCalls(trace), ['remove']);

  const builtin = f.remove();
  assert.equal(builtin.status, 0, builtin.stderr);
  assert.deepEqual(builtin.lines, [`worktree-removal: removed ${f.tree}`]);
  assert.equal(JSON.parse(readFileSync(f.marker)).worktreePath, f.tree);
  assert.equal(existsSync(f.tree), false);
});

const promptLimitMs = 3500;
const longChildMs = 6000;
for (const [outcome, finish, limit, timesOut] of [
  ['times out', 'wait', 1500, true],
  ['exits before the deadline', 'exit 0', 30000, false],
]) {
  test(`kill the hook's process group when the leader ${outcome}`, async t => {
    const f = fixture(t);
    f.settings(f.projectSettings, { worktreeTeardownHook: f.hook, worktreeTeardownHookTimeoutMs: limit });
    const childMs = timesOut ? 2000 : longChildMs;
    f.script(`cat > "$HOME/invoked"\nprintf 'hook stderr' >&2\n(sleep ${childMs / 1000}; touch "$HOME/late"; printf 'child stderr' >&2) &\n${finish}`);
    const start = performance.now();
    const result = f.remove({ RM_HOOK_CHECK: f.hook });
    const elapsed = Math.round(performance.now() - start);
    assert.deepEqual(result.lines, [
      ...(timesOut ? [`worktree-removal: warning ${f.tree} - teardown hook timed out after ${limit} ms`] : []),
      `worktree-removal: removed ${f.tree}`,
    ]);
    assert.equal(result.status, 0);
    assert.match(result.stderr, /hook stderr/);
    if (!timesOut) assert.ok(elapsed < promptLimitMs, `the caller held stderr open for ${elapsed} ms`);
    assert.ok(existsSync(f.marker));
    await new Promise(resolve => setTimeout(resolve, childMs + 100));
    assert.equal(existsSync(join(f.root, 'late')), false);
  });
}

test('clear the hook group after a first kill misses a child that keeps forking', async t => {
  const f = fixture(t);
  const bashEnv = join(f.root, 'bash-env');
  // Model incomplete delivery without depending on the kernel's fork timing.
  writeFileSync(bashEnv, `kill() {
  if [[ $1 = -KILL && $3 = "-$(<"$HOME/hook-pid")" && ! -f $HOME/first-kill ]]; then
    : > "$HOME/first-kill"
    builtin kill -KILL -- "$(<"$HOME/first-target")"
  else
    builtin kill "$@"
  fi
}
`);
  f.script(`printf '%s\\n' "$$" > "$HOME/hook-pid"
sleep ${longChildMs / 1000 + 1} &
printf '%s\\n' "$!" > "$HOME/first-target"
(
  : > "$HOME/forking"
  for i in 1 2 3 4 5 6 7 8 9 10; do sleep ${longChildMs / 1000 / 10}; done
  : > "$HOME/late"
) &
while [ ! -f "$HOME/forking" ]; do sleep 0.01; done`);
  const start = performance.now();
  const result = f.remove({ BASH_ENV: bashEnv });
  const elapsed = Math.round(performance.now() - start);
  assert.ok(existsSync(join(f.root, 'first-kill')));
  assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}`]);
  assert.equal(result.status, 0, result.stderr);
  assert.ok(elapsed < promptLimitMs, `the caller held stderr open for ${elapsed} ms`);
  const pgid = Number(readFileSync(join(f.root, 'hook-pid'), 'utf8'));
  assert.throws(() => process.kill(-pgid, 0), { code: 'ESRCH' });
  await new Promise(resolve => setTimeout(resolve, longChildMs + 100));
  assert.equal(existsSync(join(f.root, 'late')), false);
});
