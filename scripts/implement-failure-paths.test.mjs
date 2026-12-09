import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync, spawnSync } from 'node:child_process';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8');
const skill = read('skills/gauntlet/implement/waves/waves.md');
const scratch = mkdtempSync(join(tmpdir(), 'implement-failure-paths-'));
const runtimePath = join(scratch, 'runtime.mjs');
// Node does not strip TypeScript in node_modules; bundle the real peer once for this file.
buildSync({
  stdin: {
    contents: 'export * from "./node_modules/pi-cohort/src/runs/shared/structured-output.ts"; export * from "./node_modules/pi-cohort/src/runs/shared/completion-guard.ts";',
    resolveDir: root,
  },
  outfile: runtimePath, bundle: true, format: 'esm', platform: 'node', logLevel: 'silent',
});
const { blockedLine, expectsImplementationMutation } = await import(pathToFileURL(runtimePath));

test('implementer disables only the mutation guard and reports blocked without the text sentinel', () => {
  const persona = read('agents/implementer.md');
  assert.match(persona, /^completionGuard: false$/m);
  assert.match(read('agents/plan-writer.md'), /^completionGuard: true$/m);
  assert.equal(expectsImplementationMutation('implementer', 'Implement only this anchored task.'), true);
  for (const [output, expected] of [
    ['\nBLOCKED: missing input', 'BLOCKED: missing input'],
    ['Status: BLOCKED\nReasoning: BLOCKED: missing input', undefined],
    ['Status: NEEDS_CONTEXT\nReasoning: missing input', undefined],
  ]) assert.equal(blockedLine(output), expected);
  assert.match(persona, /never open[^\n]*`BLOCKED:`/i);
  assert.match(persona, /Copy the dispatched `anchor` or `anchors`[^\n]*every status/);
  assert.match(read('skills/forge-skill/SKILL.md'), /caller owns an equivalent edit-less-completion check/);
});

test('gate and procedure references point to the current owners', () => {
  const docs = read('doc/gate-contract.md');
  for (const gate of ['implement/human-stop', 'implement/discard-authorization']) {
    assert.ok(docs.includes(`| ${gate} | question | skills/gauntlet/implement/loop/human-stop.md | # Human stop |`));
  }
  assert.ok(docs.includes('| ship/pr-subject-row-1 | gate | skills/gauntlet/ship/pr-branch-push.md | # PR-subject row 1: Push to the PR branch |'));
  for (const [file, target] of [
    ['README.md', 'skills/gauntlet/ship/pr-branch-push.md'],
    ['doc/implement-engines.md', '../skills/gauntlet/implement/loop/human-stop.md'],
    ['doc/implement-engines.md', '../skills/gauntlet/implement/waves/waves.md#recovery'],
    ['skills/gauntlet/amendment-surface.md', 'implement/waves/waves.md#the-wave-loop'],
    ['skills/gauntlet/implement/waves/stop-note.md', './waves.md#the-wave-loop'],
  ]) assert.ok(read(file).includes(`](${target})`), file + ': ' + target);
  for (const deleted of [
    'skills/gauntlet/plan/open-questions',
    'skills/gauntlet/implement/waves/implement-amendments',
    'skills/gauntlet/implement/waves/chain-recovery',
    'skills/gauntlet/implement/waves/dispatch-contract',
    'skills/gauntlet/implement/waves/escalation',
    'skills/gauntlet/implement/waves/parallel-agents',
  ].map(p => p + '.md')) assert.equal(existsSync(join(root, deleted)), false, `expected deleted: ${deleted}`);
  const retired = ['driver-holds', 'empty-child-stagnation', 'prerequisites', 'open-questions', 'implement-amendments', 'chain-recovery', 'dispatch-contract', 'escalation', 'parallel-agents'].map(n => n + '.md').concat([
    ['waves.md', 'escalation-and-funding'], ['loop.md', 'human-stop'], ['ship.md', 'pr-subject-row-1-push-to-the-pr-branch'],
  ].map(parts => parts.join('#')));
  const hits = spawnSync('git', ['grep', '-IlF', ...retired.flatMap(token => ['-e', token]), '--', '.', ':!CHANGELOG.md', ':!doc/specs', ':!doc/plans', ':!scripts/gauntlet-tree-lint.mjs', ':(exclude,glob)eval/*/results/**', ':(exclude,glob)eval/*/tool-traces/results/**', ':(exclude,glob)eval/*/report.md'], { cwd: root, encoding: 'utf8' });
  assert.equal(hits.status, 1, hits.stdout + hits.stderr);
});

test('initial missing and empty patches fail admission while nonempty apply failures still stop', () => {
  const integration = skill.match(/3\. \*\*Read and integrate\.\*\*[^\n]*/)[0];
  assert.match(integration, /`test -s <patch>`/);
  const check = integration.match(/`(test -s <patch>)`/)[1];
  const patch = join(scratch, 'task.patch');
  for (const [name, content, accepted] of [['missing', undefined, false], ['empty', '', false], ['nonempty', 'diff', true]]) {
    if (content !== undefined) writeFileSync(patch, content);
    const result = spawnSync('bash', ['-c', check.replace('<patch>', '"$1"'), 'patch-admission', patch]);
    assert.equal(result.status === 0, accepted, name);
  }
  assert.match(skill, /\| Missing or zero-byte initial patch[^\n]*\| \+1[^\n]*your work produced no patch/);
  assert.match(integration, /nonempty initial patch[^\n]*fails[^\n]*staged[^\n]*stops/);
  assert.match(integration, /In-place waves: nothing to apply/);
});

test('home-relative HEAD reads retain plan and spec originals across dirty retries', () => {
  const repo = join(scratch, "home's checkout");
  mkdirSync(repo);
  const git = (...args) => execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim();
  git('init', '-q');
  for (const [key, value] of [['user.name', 'Test'], ['user.email', 'test@example.org'], ['commit.gpgsign', 'false'], ['core.hooksPath', '/dev/null']]) git('config', key, value);
  const plan = 'doc/plans/task.md';
  const spec = 'doc/specs/task.md';
  for (const [path, original] of [[plan, '### Task 1: original'], [spec, '## Original obligation']]) {
    mkdirSync(join(repo, path, '..'), { recursive: true });
    writeFileSync(join(repo, path), original);
  }
  git('add', '.');
  git('commit', '-qm', 'originals');
  for (const [path, original] of [[plan, '### Task 1: original'], [spec, '## Original obligation']]) {
    writeFileSync(join(repo, path), 'partially amended');
    assert.equal(git('show', `HEAD:${path}`), original);
    const invalid = spawnSync('git', ['-C', repo, 'show', `HEAD:${join(repo, path)}`], { encoding: 'utf8' });
    assert.notEqual(invalid.status, 0);
  }
  const untracked = 'doc/plans/untracked.md';
  writeFileSync(join(repo, untracked), 'not committed');
  const missing = spawnSync('git', ['-C', repo, 'show', `HEAD:${untracked}`], { encoding: 'utf8' });
  assert.notEqual(missing.status, 0);
});
