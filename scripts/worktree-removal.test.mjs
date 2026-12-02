import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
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

function fixture(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'removal-')));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const primary = join(root, "primary's checkout");
  const run = join(root, 'run');
  const tree = join(run, 'repair base');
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
  const remove = (inputs = {}) => {
    const result = spawnSync('/bin/bash', ['-c', block], { encoding: 'utf8', env: { ...env, ...inputs }, timeout: 5000 });
    assert.ifError(result.error);
    return { status: result.status, lines: result.stdout.trimEnd().split('\n'), stderr: result.stderr };
  };
  return { root, primary, run, tree, git, hook, marker, projectSettings, userSettings, settings, script, remove };
}

test('resolve the hook from the primary and pass the live detached repair base', t => {
  const f = fixture(t);
  const head = f.git('rev-parse', 'HEAD');
  const result = f.remove();
  assert.deepEqual(result.lines, [`worktree-removal: removed ${f.tree}`]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(readFileSync(f.marker)), { version: 1, repoRoot: f.primary, worktreePath: f.tree, agentCwd: f.tree, branch: '', index: 0, runId: 'gauntlet', baseCommit: head });
  assert.equal(readFileSync(join(f.root, 'cwd'), 'utf8').trimEnd(), f.tree);
  assert.ok(readFileSync(join(f.root, 'inventory'), 'utf8').split('\n').includes(`worktree ${f.tree}`));
});

for (const [outcome, teardown, directoryRemains, warning] of [
  ['hook leaves the tree', ':', false],
  ['hook exits nonzero', 'printf "release failed"; exit 7', false, 'teardown hook exited 7'],
  ['hook removes the tree', 'git -C "$RM_FROM" worktree remove --force "$RM_TREE"', false],
  ['hook removes only the directory', 'rm -rf -- "$RM_TREE"', false],
  ['hook leaves an unregistered directory', 'git -C "$RM_FROM" worktree remove --force "$RM_TREE"\nmkdir "$RM_TREE"', true],
]) {
  test(`read back the repair base when the ${outcome}`, t => {
    const f = fixture(t);
    f.script(`cat > "$HOME/invoked"\n${teardown}`);
    const result = f.remove();
    const expected = directoryRemains ? `kept ${f.tree} - directory remains` : `removed ${f.tree}`;
    assert.deepEqual(result.lines, [
      ...(warning ? [`worktree-removal: warning ${f.tree} - ${warning}`] : []),
      `worktree-removal: ${expected}`,
    ]);
    if (warning) assert.match(result.stderr, /release failed/);
    assert.equal(result.status, directoryRemains ? 1 : 0, result.stderr);
    assert.equal(JSON.parse(readFileSync(f.marker)).worktreePath, f.tree);
    assert.equal(existsSync(f.tree), directoryRemains);
    const inventory = f.git('worktree', 'list', '--porcelain').split('\n');
    assert.ok(!inventory.includes(`worktree ${f.tree}`));
    assert.ok(inventory.includes(`worktree ${f.run}`));
  });
}

test('keep the applied repair delta and remove the base without a configured hook', t => {
  const f = fixture(t);
  rmSync(f.projectSettings);
  writeFileSync(join(f.tree, 'repair.txt'), 'repaired\n');
  f.git('-C', f.tree, 'add', 'repair.txt');
  const delta = join(f.root, 'repair.patch');
  writeFileSync(delta, f.git('-C', f.tree, 'diff', '--cached', '--binary') + '\n');
  f.git('-C', f.run, 'apply', '--index', delta);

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
    const spelled = join(alias, 'repair base');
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

for (const guard of ['dirty', 'locked', 'locked stale', 'unchecked', 'different hook', 'calling checkout', 'primary alias', 'plain directory']) {
  test(`refuse before invoking the hook: ${guard}`, t => {
    const f = fixture(t);
    let inputs = {};
    let reason;
    switch (guard) {
      case 'dirty': writeFileSync(join(f.tree, 'untracked'), 'keep'); inputs.RM_FORCE = ''; reason = 'uncommitted or untracked files'; break;
      case 'locked': case 'locked stale':
        f.git('worktree', 'lock', f.tree);
        if (guard === 'locked stale') rmSync(f.tree, { recursive: true });
        reason = 'worktree is locked'; break;
      case 'unchecked': case 'different hook': inputs.RM_HOOK_CHECK = guard === 'unchecked' ? 'required' : '/other'; reason = `teardown hook ${f.hook} not checked for ref safety`; break;
      case 'calling checkout': inputs.RM_FROM = f.tree; reason = 'target is the calling checkout'; break;
      case 'primary alias': inputs = { RM_FROM: f.run, RM_TREE: join(f.root, 'alias') }; symlinkSync(f.primary, inputs.RM_TREE); reason = 'target is the primary checkout'; break;
      case 'plain directory': inputs.RM_TREE = join(f.root, 'plain'); mkdirSync(inputs.RM_TREE); inputs.RM_COMMAND = 'touch "$HOME/invoked"'; reason = 'not a registered worktree'; break;
    }
    const result = f.remove(inputs);
    assert.deepEqual(result.lines, [`worktree-removal: kept ${inputs.RM_TREE ?? f.tree} - ${reason}`]);
    assert.equal(result.status, 1);
    assert.equal(existsSync(f.marker), false);
    assert.equal(existsSync(f.tree), guard !== 'locked stale');
    assert.ok(f.git('worktree', 'list', '--porcelain').split('\n').includes(`worktree ${f.tree}`));
  });
}

for (const parser of ['jq', 'node']) {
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
      const bin = join(f.root, 'bin');
      mkdirSync(bin);
      for (const name of ['git', 'cat', 'rm', 'mkdir', 'mktemp', 'sleep', parser]) {
        const path = process.env.PATH.split(':').map(dir => join(dir, name)).find(existsSync);
        if (!path && name === 'jq') return t.skip('jq is not installed');
        symlinkSync(path, join(bin, name));
      }
      const result = f.remove({ PATH: bin });
      assert.equal(result.status, 0, result.stderr);
      assert.equal(result.lines.at(-1), `worktree-removal: removed ${f.tree}`);
      assert.equal(result.lines.length, warning ? 2 : 1);
      if (warning) assert.ok(result.lines[0].includes(`${f.projectSettings} ${warning}`) || result.lines[0].includes(`${f.projectSettings} is ${warning}`));
      assert.equal(existsSync(f.marker), invoked);
    });
  }
}

test('run the checked hook with a deadline on its whole process group', async t => {
  const f = fixture(t);
  f.settings(f.projectSettings, { worktreeTeardownHook: f.hook, worktreeTeardownHookTimeoutMs: 1500 });
  f.script('cat > "$HOME/invoked"\n(sleep 2; touch "$HOME/late") &\nwait');
  const result = f.remove({ RM_HOOK_CHECK: f.hook });
  assert.deepEqual(result.lines, [`worktree-removal: warning ${f.tree} - teardown hook timed out after 1500 ms`, `worktree-removal: removed ${f.tree}`]);
  assert.equal(result.status, 0);
  assert.ok(existsSync(f.marker));
  await new Promise(resolve => setTimeout(resolve, 2100));
  assert.equal(existsSync(join(f.root, 'late')), false);
});
