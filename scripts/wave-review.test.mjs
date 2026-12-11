import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

const read = (rel) => readFileSync(new URL(rel, import.meta.url), 'utf8');
const skill = read('../skills/gauntlet/implement/waves/waves.md');
const wave = skill.split('## The Wave Loop')[1].split('## Recovery')[0];
const git = (cwd, ...args) =>
  execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim();

function repo(t) {
  const dir = mkdtempSync(join(tmpdir(), 'wave-review-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  git(dir, 'init', '-b', 'main');
  git(dir, 'config', 'user.email', 'test@example.com');
  git(dir, 'config', 'user.name', 'Test');
  writeFileSync(join(dir, 'base.txt'), 'base\n');
  git(dir, 'add', 'base.txt');
  git(dir, 'commit', '-m', 'base');
  return dir;
}

function review(cwd, base, head) {
  const block = read('../skills/gauntlet/wave-reviewer.md')
    .match(/```bash\n([\s\S]*?)\n```/)[1]
    .replaceAll('{BASE_SHA}', base)
    .replaceAll('{HEAD_SHA}', head);
  return execFileSync('bash', ['-euo', 'pipefail', '-c', block], { cwd, encoding: 'utf8' });
}

test('integrated wave contract makes the main session the active executor', () => {
  assert.ok(skill.split('\n').length < 450, 'waves.md stays under 450 lines');
  assert.ok(Buffer.byteLength(skill, 'utf8') < 35_000, 'waves.md stays under 35 KB');
  for (const token of [
    'plan_check({ planPath })',
    'phase_tracker({ action: "start", phase: "implement" })',
    'leg-homogeneous waves',
    'worktree: true',
    'Singleton wave (N == 1) or manifest `"mode":"in-place"`',
    'not to run `git commit`',
    'no detached-HEAD snapshot commit, no `Rebuild`',
    'at most **one** inline fix',
    'failed[n]',
    'escalationLoop',
    '4 + N',
    '## Recovery',
    '## After All Tasks Complete',
    'HEAD_SHA: WORKTREE',
    'git -C "<owning checkout>" add -- <paths>',
    'never run blanket `git add -A` after `SHIP`',
  ]) {
    assert.ok(skill.includes(token), `waves.md missing: ${token}`);
  }
  for (const retired of [
    'WAVE_VERDICT_SCHEMA',
    'repair-base-shell',
    'fix-delta-tree-shell',
    'agent: "spec-reviewer"',
    'agent: "code-reviewer"',
    'reset --soft',
  ]) {
    assert.ok(!skill.includes(retired), `waves.md must drop retired token: ${retired}`);
  }
  assert.doesNotMatch(skill, /outputSchema:/);
});

test('review points route findings through receiving-review before acting', () => {
  const receiving = read('../skills/gauntlet/receiving-review.md');
  assert.match(receiving, /VERIFY: Check against codebase reality/);
  assert.match(
    wave,
    /On every wave review or re-review, before acting on the verdict, apply verify-before-acting from \[receiving-review\.md\]\(\.\.\/\.\.\/receiving-review\.md\):[^\n]*if all findings on a green `FIX_FIRST` are disproved, record the disputed verdict and stop uncommitted without repair or re-review/,
  );
  assert.match(
    read('../skills/gauntlet/requesting-review.md'),
    /Take the recipient stance from `receiving-review\.md`: verify each finding, answer a wrong finding with evidence\./,
  );
});

test('stop-note.md is lean and keeps only implementation stop contracts', () => {
  const stopNote = read('../skills/gauntlet/implement/waves/stop-note.md');
  assert.ok(stopNote.split('\n').length < 60, 'stop-note.md stays under 60 lines');
  assert.ok(Buffer.byteLength(stopNote, 'utf8') < 2500, 'stop-note.md stays lean');
  assert.doesNotMatch(stopNote, /## Whole-diff review|Stopped on whole-diff review\./);
  const impl = stopNote.split('## Implementation task')[1];
  assert.match(impl, /\[the wave loop\]\(\.\/waves\.md#the-wave-loop\)/);
  assert.match(impl, /Stopped on task <n> \(<title>\)/);
  assert.match(impl, /budget: <spent> of <N> spent/);
});

test('wave commit runs in the owning checkout without touching the primary', (t) => {
  const primary = repo(t);
  const worktree = mkdtempSync(join(tmpdir(), 'wave-commit-wt-'));
  rmSync(worktree, { recursive: true, force: true });
  t.after(() => rmSync(worktree, { recursive: true, force: true }));
  git(primary, 'worktree', 'add', '-b', 'feat', worktree);
  const primaryHead = git(primary, 'rev-parse', 'HEAD');
  const waveBase = git(worktree, 'rev-parse', 'HEAD');

  const commitStep = wave.split('7. **Commit.**')[1].split('\n\n')[0];
  assert.match(commitStep, /git -C "<owning checkout>" commit -F -/);
  assert.doesNotMatch(commitStep, /reset --soft/);
  assert.match(commitStep, /never run blanket `git add -A` after `SHIP`/);

  writeFileSync(join(worktree, 'deliverable.txt'), 'done\n');
  git(worktree, 'add', '--', 'deliverable.txt');
  execFileSync('git', ['-C', worktree, 'commit', '-F', '-'], {
    input: 'Deliver wave task\n',
    encoding: 'utf8',
  });

  assert.equal(git(primary, 'rev-parse', 'HEAD'), primaryHead);
  assert.equal(git(primary, 'status', '--porcelain'), '');
  assert.equal(git(worktree, 'rev-parse', 'HEAD^'), waveBase);
  assert.equal(git(worktree, 'status', '--porcelain'), '');
  assert.equal(git(worktree, 'show', '--stat', '--format=%s', 'HEAD').split('\n')[0], 'Deliver wave task');
});

test('uncommitted wave review includes staged additions and excludes nothing from HEAD_SHA=WORKTREE', (t) => {
  const dir = repo(t);
  const base = git(dir, 'rev-parse', 'HEAD');
  writeFileSync(join(dir, 'base.txt'), 'changed\n');
  writeFileSync(join(dir, 'added.txt'), 'new deliverable\n');
  git(dir, 'add', '--', 'added.txt');
  const out = review(dir, base, 'WORKTREE');
  assert.match(out, /added\.txt/);
  assert.match(out, /\+new deliverable/);
  assert.match(out, /\+changed/);
});

test('committed review stays on the committed range', (t) => {
  const dir = repo(t);
  const base = git(dir, 'rev-parse', 'HEAD');
  writeFileSync(join(dir, 'base.txt'), 'committed\n');
  git(dir, 'commit', '-am', 'commit change');
  const head = git(dir, 'rev-parse', 'HEAD');
  writeFileSync(join(dir, 'base.txt'), 'after\n');
  const out = review(dir, base, head);
  assert.match(out, /\+committed/);
  assert.doesNotMatch(out, /\+after/);
});

test('implementer template carries task scope, non-commit rule, and evidence, not persona conduct', () => {
  const prompt = read('../skills/gauntlet/implement/waves/implementer-prompt.md');
  const markers = [
    'SCOPED_TEST_COMMANDS: [',
    'Read the selected task sections, Spec:, Tests:/via:, and Files: Create:/Test: paths yourself.',
    'In-place dispatches and repairs: do not run `git commit`; leave all changes in the working tree for the parent wave commit.',
    'Report test-contract evidence: one line per SCOPED_TEST_COMMANDS command',
    '**Status:** DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT',
    'Conduct (TDD scenarios, test economy, scope discipline, escalation, report shape) is your persona; this prompt carries only the task and its test scope.',
  ];
  let cursor = -1;
  for (const marker of markers) {
    const next = prompt.indexOf(marker);
    assert.ok(next > cursor, `missing or out-of-order: ${marker}`);
    cursor = next;
  }
  assert.doesNotMatch(prompt, /TEST_CONTRACT:|Red -> Green|Never weaken|outputSchema/);
});

test('shipped peer-floor guard resolves adjacent package paths and stops unsupported dispatch', (t) => {
  const block = skill.match(/<!-- pi-cohort-preflight-shell -->\n```bash\n([\s\S]*?)\n```/)?.[1];
  assert.ok(block, 'waves.md must embed the executable peer-floor preflight');
  const dir = mkdtempSync(join(tmpdir(), 'cohort-preflight-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bin = join(dir, 'bin');
  mkdirSync(bin);
  const makePkg = (label, pkg) => {
    const pkgDir = join(dir, label);
    mkdirSync(pkgDir, { recursive: true });
    if (pkg !== undefined) writeFileSync(join(pkgDir, 'package.json'), typeof pkg === 'string' ? pkg : JSON.stringify(pkg));
    return pkgDir;
  };
  const run = (piList, exitCode = 0) => {
    writeFileSync(join(bin, 'pi'), `#!/usr/bin/env bash\nprintf '%s' "$FAKE_PI_LIST"\nexit ${exitCode}\n`, { mode: 0o755 });
    return spawnSync('bash', ['-c', `${block}\necho "dispatch sentinel"`], {
      encoding: 'utf8',
      env: { ...process.env, PATH: `${bin}:${process.env.PATH}`, FAKE_PI_LIST: piList },
    });
  };
  const gauntlet = makePkg('own', { name: 'pi-gauntlet', peerDependencies: { 'pi-cohort': '>=7.4.3' } });
  const peer = (label, version) => makePkg(label, { name: 'pi-cohort', version });
  const list = (...entries) => `User packages:\n${entries.map(([src, p]) => `  ${src}\n    ${p}`).join('\n')}\n`;

  for (const [label, piList] of [
    ['equal', list(['npm:pi-cohort', peer('eq', '7.4.3')], ['npm:pi-gauntlet', gauntlet])],
    ['numeric-above', list(['npm:pi-cohort', peer('num', '7.10.0')], ['npm:pi-gauntlet', gauntlet])],
    ['pinned-and-local-own', list(['npm:pi-cohort@7.4.3', peer('pin', '7.4.3')], ['/local/pi-gauntlet', gauntlet])],
    ['filtered-cohort', list(['npm:pi-cohort (filtered)', peer('flt', '7.4.3')], ['npm:pi-gauntlet', gauntlet])],
    ['unrelated-first', list(['/local/other', makePkg('other', { name: 'other', version: '1.0.0' })], ['npm:pi-cohort', peer('ok', '8.0.0')], ['npm:pi-gauntlet', gauntlet])],
  ]) {
    const res = run(piList);
    assert.equal(res.status, 0, `${label}: ${res.stderr}`);
    assert.match(res.stdout, /dispatch sentinel/, label);
  }
  for (const [label, piList, exitCode, expected] of [
    ['below', list(['npm:pi-cohort', peer('low', '7.3.1')], ['npm:pi-gauntlet', gauntlet]), 0, 'pi-cohort >= 7.4.3 required, found 7.3.1'],
    ['numeric-below', list(['npm:pi-cohort', peer('low2', '7.9.0')], ['npm:pi-gauntlet', makePkg('own10', { name: 'pi-gauntlet', peerDependencies: { 'pi-cohort': '>=7.10.0' } })]), 0, 'pi-cohort >= 7.10.0 required, found 7.9.0'],
    ['missing-cohort', list(['npm:pi-gauntlet', gauntlet]), 0, 'pi-cohort not installed'],
    ['failed-list', '', 1, 'pi-cohort not installed'],
    ['unreadable-own', list(['npm:pi-cohort', peer('u', '7.4.3')], ['npm:pi-gauntlet', makePkg('bad-own', '{')]), 0, 'cannot read peer floor'],
    ['absent-peer', list(['npm:pi-cohort', peer('a', '7.4.3')], ['npm:pi-gauntlet', makePkg('no-peer', { name: 'pi-gauntlet' })]), 0, 'cannot read peer floor'],
    ['malformed-peer', list(['npm:pi-cohort', peer('m', '7.4.3')], ['npm:pi-gauntlet', makePkg('bad-peer', { name: 'pi-gauntlet', peerDependencies: { 'pi-cohort': '^7.4.3' } })]), 0, 'cannot read peer floor'],
    ['malformed-version', list(['npm:pi-cohort', peer('v', '7.4.3-beta')], ['npm:pi-gauntlet', gauntlet]), 0, 'cannot parse pi-cohort version 7.4.3-beta'],
  ]) {
    const res = run(piList, exitCode);
    assert.notEqual(res.status, 0, label);
    assert.doesNotMatch(res.stdout, /dispatch sentinel/, label);
    assert.ok(res.stderr.includes(expected), `${label}: expected "${expected}" in "${res.stderr}"`);
  }
});

test('CI rejects retired dispatches only on instruction surfaces and validates supersession', () => {
  const block = read('./ci.mjs').match(/\/\/ wave-contract-checks:begin\n([\s\S]*?)\/\/ wave-contract-checks:end/)[1];
  const { retiredDispatch, supersessionTarget } = new Function(`${block}\nreturn { retiredDispatch, supersessionTarget };`)();
  assert.equal(retiredDispatch('skills/gauntlet/SKILL.md', 'agent: "spec-reviewer"'), true);
  assert.equal(retiredDispatch('agents/example.md', 'agent: "code-reviewer"'), true);
  assert.equal(retiredDispatch('extensions/plan-check.ts', 'agent: "spec-reviewer"'), false);
  assert.equal(retiredDispatch('eval/waves/samples/x/prompt.md', 'agent: "code-reviewer"'), false);
  assert.equal(retiredDispatch('skills/gauntlet/SKILL.md', 'agent: "wave-reviewer"'), false);

  const expectedTarget = './2026-10-30-slim-subagent-dispatch.md';
  assert.equal(supersessionTarget('> **Superseded by:** [spec](./2026-10-30-slim-subagent-dispatch.md)\n'), expectedTarget);
  assert.equal(supersessionTarget('no banner\n'), null);
  const predecessor = read('../doc/specs/2026-10-29-orchestrator-delegation-guard.md');
  assert.equal(supersessionTarget(predecessor), expectedTarget);
  assert.ok(read('../doc/specs/2026-10-30-slim-subagent-dispatch.md').length > 0);
});

test('wave-reviewer distinguishes whole-wave WORKTREE re-reviews from Git-backed re-reviews', () => {
  const persona = read('../agents/wave-reviewer.md');
  assert.match(
    persona,
    /When the task supplies a prior review head or `## Fix delta`[\s\S]*only for a regression[\s\S]*`regression:`/,
  );
  assert.match(persona, /`\(outside fix delta\)`/);
  assert.match(persona, /`delta is author work`/);
  assert.match(
    persona,
    /whole-wave `WORKTREE` re-review with no prior immutable review head and no `## Fix delta`[\s\S]*ordinary severity[\s\S]*without requiring a `regression:` line/,
  );
});

test('post-implement verify concepts each have a single home', () => {
  const loop = read('../skills/gauntlet/implement/loop/loop.md');
  const loopAfter = loop.split('\n## After the loop\n')[1].split('\n## Project overrides\n')[0];
  assert.doesNotMatch(loopAfter, /Dispatch foreground whole-diff `wave-reviewer`/);
  assert.match(loopAfter, /\n2\. [^\n]*happy-path[^\n]*conformance-check\.md/i);
  assert.match(loopAfter, /\n3\. Complete verify only/);
  assert.match(loopAfter, /\n4\. Retain the absolute worktree path/);
  assert.doesNotMatch(loop, /after every whole-diff fix round/);
  assert.doesNotMatch(loop, /offer no options or recommendation|without offering replies/);
  assert.match(loop, /human-stop\.md/);

  const wavesAfter = skill.split('\n## After All Tasks Complete\n')[1].split('\n## Red Flags')[0];
  assert.doesNotMatch(wavesAfter, /\*\*Whole-diff code review\.\*\*/);
  const wavesStep2 = wavesAfter.split('\n2. ')[1].split('\n3. ')[0];
  assert.match(wavesStep2, /happy-path-run\.md[\s\S]*conformance-check\.md/i);
  assert.match(wavesAfter, /\n3\. Summarize what was implemented/);
  assert.match(wavesAfter, /\n4\. \*\*Proceed to finishing/);
  assert.match(wavesAfter, /clean R0 acceptance/i);
  assert.doesNotMatch(skill, /conformance before CR acceptance/);

  const requesting = read('../skills/gauntlet/requesting-review.md');
  assert.match(requesting, /integrated wave review/i);
  assert.match(requesting, /## Fix fan-out/);
  assert.match(requesting, /Parallel-safe:/);
  assert.doesNotMatch(requesting, /For every whole-diff re-review|stalled whole-diff review|stop-note\.md#whole-diff-review/);

  const minors = read('../skills/gauntlet/whole-diff-minors.md');
  assert.match(minors, /conformance-check\.md/);
  assert.doesNotMatch(minors, /implement\/waves\/waves\.md#after-all-tasks-complete/);

  const commitMsg = read('../skills/gauntlet/commit-message.md');
  assert.match(commitMsg, /\| Verify repair commit \|/);
  assert.doesNotMatch(commitMsg, /\| Convergence repair commit \|/);
  assert.doesNotMatch(commitMsg, /\| Conformance gap fix commit \|/);

  const restoreLoop = read('../skills/gauntlet-resume/reference/restore-loop.md');
  assert.doesNotMatch(restoreLoop, /retaining whole-diff code review/);
  assert.match(restoreLoop, /conformance-check\.md/);
});

test('reviewer personas calibrate to end-goal delivery and drop stale generic checklist', () => {
  const conformance = read('../agents/conformance-reviewer.md');
  assert.match(
    conformance,
    /user-visible behavior, public contracts[^\n]*`UNAUTHORIZED`/,
  );
  assert.match(
    conformance,
    /Exclude internal helper functions, test utilities, and local implementation mechanics/,
  );
  assert.match(conformance, /`granted` ratifications/);
  assert.doesNotMatch(conformance, /`accept` = keep code and clause, no spec edit\./);
  assert.doesNotMatch(conformance, /defers `accept`\/`rescope` gaps to the user at the finish gate/);
  const reaudit = conformance.split('\n## Re-audit\n')[1].split('\n## Output format\n')[0];
  assert.match(reaudit, /amended spec clauses/);
  assert.match(reaudit, /Do not (?:audit|hunt) unchanged code for/);
  assert.doesNotMatch(reaudit, /Give it a new `Gn` with `recommended: rescope`, never `fix`/);
  assert.match(reaudit, /concrete late missed requirement[\s\S]*recommended: fix/i);

  const wavePersona = read('../agents/wave-reviewer.md');
  assert.doesNotMatch(wavePersona, /as `\[Moderate\]` `delete:`/);
  assert.match(wavePersona, /`\[Minor\]` `delete:`/);
  assert.match(wavePersona, /test-economy finding[^\n]*`\[Minor\]`[^\n]*never `\[Moderate\]`/i);
  assert.match(wavePersona, /`\[Critical\]`, lost coverage/);

  const waveTemplate = read('../skills/gauntlet/wave-reviewer.md');
  assert.doesNotMatch(waveTemplate, /## Review Checklist|Scalability considerations\?|Migration strategy/);
  assert.match(waveTemplate, /## Boundaries/);
  assert.match(waveTemplate, /## Git Range to Review/);
  assert.match(waveTemplate, /`..\/..\/agents\/wave-reviewer\.md`/);
});
