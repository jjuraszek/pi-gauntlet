import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, chmodSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { isolatedGitEnv } from "../extensions/test-support/git-env.mjs";

const cli = fileURLToPath(new URL("./gauntlet-spec-marks.mjs", import.meta.url));
const successor = "doc/specs/transport.md";
const target = "doc/specs/scheduled-delivery.md";
const existing = '> **Superseded by:** [doc/specs/routes.md](./routes.md) - "Routing" section only';
const before = `# Scheduled delivery\n\n${existing}\n\n## Exports\n\nExports are sent through the mail queue.\n\n## Receipts\n\nSave a receipt after delivery.\n`;

function fixture(t, targetText = before) {
  const scratch = mkdtempSync(join(tmpdir(), "spec-marks-"));
  t.after(() => rmSync(scratch, { recursive: true, force: true }));
  const root = join(scratch, "checkout");
  mkdirSync(join(root, "doc/specs"), { recursive: true });
  const options = { cwd: root, encoding: "utf8", env: { ...process.env, ...isolatedGitEnv(scratch) } };
  const git = (...args) => {
    const r = spawnSync("git", args, options);
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trimEnd();
  };
  git("init", "-qb", "transport");
  writeFileSync(join(root, successor), "# Change transport\n\nRemove the mail queue.\n");
  writeFileSync(join(root, target), targetText);
  mkdirSync(join(root, 'service/doc/specs'), { recursive: true });
  writeFileSync(join(root, 'service/doc/specs/legacy.md'), '# Earlier design\n## Delivery\n');
  writeFileSync(join(root, 'doc/specs/untitled.md'), '```md\n# example\n```\n');
  mkdirSync(join(root, 'doc/plans'));
  writeFileSync(join(root, 'doc/plans/notes.md'), before);
  writeFileSync(join(root, 'doc/specs/invalid.md'), Buffer.concat([Buffer.from('# Title\n\nBody: '), Buffer.from([0xff])]));
  writeFileSync(join(scratch, 'sibling.md'), before);
  symlinkSync(join(scratch, 'sibling.md'), join(root, 'doc/specs/link.md'));
  git("add", "doc", "service");
  git("commit", "-qm", "Initial design");
  const head = git("rev-parse", "HEAD");
  const message = join(scratch, "message");
  writeFileSync(message, "Mark the earlier specs this change makes stale\n");
  const cliArgs = (action, ...args) => [cli, action, '--worktree', root,
    '--successor', successor, '--spec-dir', 'doc/specs', ...args];
  const run = (action, ...args) => spawnSync(process.execPath, cliArgs(action, ...args), options);
  const recovery = ['--recovery-file', join(root, '.git', 'mark-recovery')];
  const branchHead = ['--branch', 'transport', '--head', head];
  const write = (marks, { checkpoint = false, crashAfterCommit = false, preload, markPrefix } = {}) => {
    const file = join(scratch, "marks");
    writeFileSync(file, marks);
    const args = [...branchHead, '--marks', file, '--message-file', message, ...(checkpoint ? recovery : [])];
    if (markPrefix !== undefined) args.push('--mark-prefix', markPrefix);
    if (preload) return spawnSync(process.execPath, ['--import', preload, ...cliArgs('write', ...args)], options);
    if (!crashAfterCommit) return run('write', ...args);
    git('config', 'core.hooksPath', scratch);
    writeFileSync(join(scratch, 'post-commit'), '#!/bin/sh\nkill -KILL "$MARK_WRITER_PID"\n', { mode: 0o755 });
    return spawnSync('sh', ['-c', 'export MARK_WRITER_PID=$$; exec "$@"', 'sh', process.execPath,
      ...cliArgs('write', ...args)], options);
  };
  const check = (commit, base = head, ...args) => run('check', '--base', base, '--commit', commit, ...args);
  const recover = () => run('recover', ...branchHead, ...recovery);
  return { git, write, check, recover, head, root, scratch };
}

test("write commits the judged section below the existing mark and returns no spec text", (t) => {
  const { git, write, check, head } = fixture(t);
  const mark = `> **Superseded by:** [${successor}](./transport.md) - "Exports" section only`;
  const result = write(`${target}\t${mark}\n`);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `commit\t${git("rev-parse", "HEAD")}\nmarked\t${target}\n`);
  assert.equal(git("branch", "--show-current"), "transport");
  assert.equal(git("rev-parse", "HEAD^"), head);
  assert.equal(git("diff", "--name-only", head, "HEAD"), target);
  assert.equal(git("show", `HEAD:${target}`), before.replace(existing, `${existing}\n${mark}`).trimEnd());
  assert.equal(git("status", "--porcelain"), "");
  assert.equal(check(git("rev-parse", "HEAD")).status, 0);
});

test('write and check accept custom syntax with the default mark prefix', (t) => {
  const title = '# Earlier design';
  const { git, write, check, head } = fixture(t, `${title}\n`);
  const markPrefix = '> **Superseded by:**';
  const mark = `${markPrefix} [${successor}](./transport.md) (fully)`;
  const result = write(`${target}\t${mark}\n`, { markPrefix });
  assert.equal(result.status, 0, result.stderr);
  const commit = git('rev-parse', 'HEAD');
  assert.equal(git('show', `${commit}:${target}`), `${title}\n\n${mark}`);
  const checked = check(commit, head, '--mark-prefix', markPrefix);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(checked.stdout, `marked\t${target}\n`);
  assert.equal(check(commit).status, 1);
});

const mark = `> **Superseded by:** [${successor}](./transport.md) - fully`;
const nested = 'service/doc/specs/legacy.md';
const nestedMark = mark.replace('./transport.md)', '../../../doc/specs/transport.md)');

test('write preserves a fenced example and inserts below the real header mark', (t) => {
  const example = `\`\`\`md\n${existing}\n## Example\n\`\`\`\n\n`;
  const realMark = '> **Superseded by:** [doc/specs/queue.md](./queue.md) - "Delivery" section only';
  const header = `# Earlier design\n\n**Goal:** Deliver mail.\n\n${example}${realMark}\n`;
  const section = '\n## Delivery\n';
  const { root, git, write, check } = fixture(t, header + section);
  const result = write(`${target}\t${mark}\n`);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(readFileSync(join(root, target), 'utf8'), `${header}${mark}\n${section}`);
  const checked = check(git('rev-parse', 'HEAD'));
  assert.equal(checked.status, 0, checked.stderr);
});

test('check and recovery accept a committed mark batch with a spec over 1 MiB', (t) => {
  const defaultMaxBuffer = 1024 * 1024;
  const laterMark = '> **Superseded by:** [doc/specs/queue.md](./queue.md) - fully';
  const header = `# Earlier design\r\n\r\n${existing}\r\n\r\n**Goal:** Deliver mail.\r\n\r\n${laterMark}\r\n`;
  const body = '\r\n## Delivery\r\n' + 'x'.repeat(defaultMaxBuffer - header.length);
  const { root, git, head, write, check, recover, scratch } = fixture(t, header + body);
  writeFileSync(join(root, 'doc/specs/draft.md'), before);
  const skipped = ['../sibling.md', 'doc/plans/notes.md', 'doc/specs/draft.md', 'doc/specs/link.md', successor, 'doc/specs/untitled.md'];
  const contents = () => skipped.map(path => readFileSync(join(root, path), 'utf8'));
  const prior = contents();
  const identity = `doc/../${nested}`;
  const batch = [[target, mark], ...skipped.map(path => [path, mark]), [identity, nestedMark]];
  const result = write(batch.map(row => row.join('\t')).join('\n'), { checkpoint: true, crashAfterCommit: true });
  assert.equal(result.signal, 'SIGKILL', result.stderr);
  assert.equal(result.stdout, '');
  const commit = git('rev-parse', 'HEAD');
  assert.deepEqual(contents(), prior);
  assert.equal(git('diff', '--name-only', head, commit), `${target}\n${nested}`);
  assert.ok(readFileSync(join(root, target)).equals(Buffer.from(`${header}${mark}\r\n${body}`)),
    'insert below the last header mark without changing the existing bytes');
  assert.equal(git('show', `${commit}:${nested}`), `# Earlier design\n\n${nestedMark}\n## Delivery`);
  const checked = check(commit);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(checked.stdout, `marked\t${target}\nmarked\t${nested}\n`);

  // Resume without the writer's stdout or the transient marks input.
  rmSync(join(scratch, 'marks'));
  writeFileSync(join(root, 'doc/specs/untitled.md'), '# Title added after the crash\n');
  const recovered = recover();
  assert.equal(recovered.status, 0, recovered.stderr);
  assert.equal(recovered.stdout, [`commit\t${commit}`, `marked\t${target}`, `marked\t${identity}`,
    ...skipped.map(path => `skipped\t${path}\t${path.endsWith('untitled.md') ? 'no title line' : 'not writable'}`), ''].join('\n'));
});

for (const state of ['unstaged writer edit', 'staged writer edit', 'later working-tree edit', 'later staged edit']) {
  test(`pre-commit recovery distinguishes writer changes from local edits: ${state}`, (t) => {
    const { root, git, head, write, recover } = fixture(t);
    const plan = 'doc/plans/notes.md';
    const result = write(`${target}\t${mark}\n${plan}\t${mark}`, { checkpoint: true });
    assert.equal(result.status, 0, result.stderr);
    // Recreate the index and worktree at the pre-commit interruption boundary.
    git('reset', '--soft', head);
    if (state === 'unstaged writer edit') git('restore', '--staged', '--', target);
    if (state.startsWith('later')) appendFileSync(join(root, target), 'other edit\n');
    if (state === 'later staged edit') {
      git('add', '--', target);
      writeFileSync(join(root, target), before.replace(existing, `${existing}\n${mark}`));
    }
    appendFileSync(join(root, plan), 'plan edit\n');
    const snapshot = () => [git('ls-files', '--stage', '--', target), readFileSync(join(root, target), 'utf8')];
    const prior = snapshot();
    const recovered = recover();
    assert.equal(git('rev-parse', 'HEAD'), head);
    assert.equal(readFileSync(join(root, plan), 'utf8'), `${before}plan edit\n`);
    if (state.startsWith('later')) {
      assert.equal(recovered.status, 1);
      assert.equal(recovered.stderr, `ambiguous local changes: ${target}\n`);
      assert.deepEqual(snapshot(), prior);
    } else {
      assert.equal(recovered.status, 0, recovered.stderr);
      assert.equal(recovered.stdout, `restored\t${target}\n`);
      assert.equal(git('status', '--porcelain', '--', target), '');
      assert.equal(readFileSync(join(root, target), 'utf8'), before);
    }
  });
}

test('write restores the batch on a write error in the second directory', { skip: process.getuid?.() === 0 }, (t) => {
  const { root, git, head, write } = fixture(t);
  const dir = join(root, 'service/doc/specs');
  chmodSync(dir, 0o555);
  try {
    const result = write(`${target}\t${mark}\n${nested}\t${nestedMark}`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /restored/);
    assert.equal(git('rev-parse', 'HEAD'), head);
    assert.equal(git('status', '--porcelain'), '');
  } finally { chmodSync(dir, 0o755); }
});

for (const state of ['first write fails', 'later target changes before its rename']) {
  test(`write preserves a post-preflight edit when ${state}`, (t) => {
    const { root, git, head, write, scratch } = fixture(t);
    const other = 'other edit\n';
    const untouched = join(root, nested);
    const original = readFileSync(untouched, 'utf8');
    const preload = join(scratch, 'concurrent-edit.mjs');
    writeFileSync(preload, `
import fs from 'node:fs';
import { syncBuiltinESMExports } from 'node:module';
const write = fs.writeFileSync;
fs.writeFileSync = (path, ...args) => {
  if (typeof path === 'string' && path.includes(${JSON.stringify(state === 'first write fails' ? '/doc/specs/.mark-' : '/service/doc/specs/.mark-')})) {
    fs.appendFileSync(${JSON.stringify(untouched)}, ${JSON.stringify(other)});
    fs.writeFileSync = write;
    syncBuiltinESMExports();
    ${state === 'first write fails' ? "throw Object.assign(new Error('write failed'), { code: 'EIO' });" : ''}
  }
  return write(path, ...args);
};
syncBuiltinESMExports();
`);
    const result = write(`${target}\t${mark}\n${nested}\t${nestedMark}`, { preload });
    assert.equal(result.status, 1, result.stderr);
    assert.equal(readFileSync(untouched, 'utf8'), original + other);
    assert.match(result.stderr, /restoration not confirmed: service\/doc\/specs\/legacy\.md/);
    assert.equal(git('rev-parse', 'HEAD'), head);
    assert.equal(git('status', '--porcelain'), ` M ${nested}`);
    assert.equal(readFileSync(join(root, target), 'utf8'), before);
  });
}

test('write restores only the owned changes after a failing hook', (t) => {
  const { root, git, head, write, scratch } = fixture(t);
  git('config', 'core.hooksPath', scratch);
  writeFileSync(join(scratch, 'pre-commit'), `#!/bin/sh\nprintf 'other edit\\n' >> '${target}'\nexit 1\n`, { mode: 0o755 });
  const result = write(`${target}\t${mark}\n${nested}\t${nestedMark}`);
  assert.equal(result.status, 1, result.stderr);
  assert.equal(readFileSync(join(root, target), 'utf8'), before.replace(existing, `${existing}\n${mark}`) + 'other edit\n');
  assert.match(result.stderr, /restoration not confirmed: doc\/specs\/scheduled-delivery\.md/);
  assert.equal(git('rev-parse', 'HEAD'), head);
  assert.equal(git('status', '--porcelain'), `MM ${target}`);
});

test('write does not report a mark batch changed by a successful hook', (t) => {
  const { root, git, head, write, scratch } = fixture(t);
  git('config', 'core.hooksPath', scratch);
  const hookEdit = 'doc/plans/notes.md';
  writeFileSync(join(scratch, 'pre-commit'), `#!/bin/sh
set -e
git restore --source=HEAD --staged --worktree -- '${nested}'
printf 'hook edit\\n' >> '${hookEdit}'
`, { mode: 0o755 });
  const result = write(`${target}\t${mark}\n${nested}\t${nestedMark}`, { checkpoint: true });
  assert.equal(git('rev-parse', 'HEAD^'), head);
  assert.equal(git('diff', '--name-only', head, 'HEAD'), target);
  assert.equal(git('show', `HEAD:${target}`), before.replace(existing, `${existing}\n${mark}`).trimEnd());
  assert.equal(readFileSync(join(root, hookEdit), 'utf8'), `${before}hook edit\n`);
  assert.equal(result.status, 1, result.stdout);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, `commit not confirmed: ${target}, ${nested}\n`);
});

test('write preserves the original bytes of the earlier spec', (t) => {
  const { root, git, write } = fixture(t);
  const path = 'doc/specs/invalid.md';
  const original = readFileSync(join(root, path));
  const result = write(`${path}\t${mark}`);
  assert.equal(result.status, 1);
  assert.deepEqual(readFileSync(join(root, path)), original);
  assert.equal(git('status', '--porcelain'), '');
});

for (const state of ["wrong branch", "moved HEAD", "staged change", "modified target", "failing hook"]) {
  test(`write leaves the checkout unchanged: ${state}`, (t) => {
    const { git, root, scratch, write } = fixture(t);
    if (state === "wrong branch") git("switch", "-qc", "elsewhere");
    if (state === "moved HEAD") git("commit", "-qm", "Later", "--allow-empty");
    if (state === "staged change") { appendFileSync(join(root, successor), "new\n"); git("add", successor); }
    if (state === "modified target") appendFileSync(join(root, target), "keep this edit\n");
    if (state === "failing hook") {
      git("config", "core.hooksPath", scratch);
      writeFileSync(join(scratch, "pre-commit"), "#!/bin/sh\necho 'private hook output' >&2\nexit 1\n", { mode: 0o755 });
    }
    const snapshot = () => [git("rev-parse", "HEAD"), git("status", "--porcelain"), readFileSync(join(root, target), "utf8")];
    const prior = snapshot();
    const result = write(`${target}\t${mark}\n`);
    assert.equal(result.status, 1);
    assert.doesNotMatch(result.stderr, /private hook output/);
    if (state === "failing hook") assert.match(result.stderr, /restored/);
    assert.deepEqual(snapshot(), prior);
  });
}

for (const state of ['deleted', 'replaced by a symlink']) {
  test(`write aborts the batch when a tracked target is ${state}`, (t) => {
    const { git, head, root, write } = fixture(t, '# Earlier spec\n');
    const clean = join(root, nested);
    const original = readFileSync(clean);
    rmSync(join(root, target));
    if (state === 'replaced by a symlink') symlinkSync(clean, join(root, target));
    const prior = git('status', '--porcelain');

    const result = write(`${nested}\t${nestedMark}\n${target}\t${mark}\n`);
    assert.equal(result.status, 1, result.stdout);
    assert.equal(result.stderr, `modified target: ${target}\n`);
    assert.equal(git('rev-parse', 'HEAD'), head);
    assert.equal(git('status', '--porcelain'), prior);
    assert.deepEqual(readFileSync(clean), original);
  });
}

for (const change of ["own spec", "new file", "non-mark line", "removed line", "rename", "mode", "outside folder", "other successor", "wrong parent", "above old mark", "body insertion", "mark inside a fence"]) {
  test(`check rejects ${change}`, (t) => {
    const header = '# Earlier design\n\n';
    const goal = '**Goal:** Deliver mail.\n\n';
    const section = '## Delivery\n\n';
    const oldMark = `${existing}\n`;
    const prior = change === 'above old mark' ? header + goal + oldMark + '\n' + section
      : change === 'body insertion' ? header + section + oldMark
      : change === 'mark inside a fence' ? `${header}\`\`\`md\n${oldMark}\`\`\`\n\n${section}` : before;
    const { git, root, check } = fixture(t, prior);
    const old = join(root, target);
    if (change === "own spec") appendFileSync(join(root, successor), "- [ ] Scope grew\n");
    if (change === "new file") writeFileSync(join(root, "doc/specs/new.md"), mark);
    if (change === "non-mark line") writeFileSync(old, before.replace(existing, `${existing}\nNew decision`));
    if (change === "removed line") writeFileSync(old, before.replace(existing, mark));
    if (change === "rename") renameSync(old, join(root, "doc/specs/renamed.md"));
    if (change === "mode") chmodSync(old, 0o755);
    if (change === "outside folder") {
      writeFileSync(join(root, "plan.md"), before); git("add", "plan.md"); git("commit", "-qm", "Plan");
      writeFileSync(join(root, "plan.md"), before.replace(existing, `${existing}\n${mark}`));
    }
    if (change === "wrong parent") git("commit", "-qm", "Prior commit", "--allow-empty");
    if (["other successor", "wrong parent"].includes(change)) writeFileSync(old, before.replace(existing, `${existing}\n${change === "other successor" ? existing : mark}`));
    if (change === "above old mark") writeFileSync(old, prior.replace(goal, `${mark}\n${goal}`));
    if (change === "body insertion") appendFileSync(old, `${mark}\n`);
    if (change === "mark inside a fence") writeFileSync(old, prior.replace(oldMark, `${oldMark}${mark}\n`));
    const base = git("rev-parse", change === "wrong parent" ? "HEAD^" : "HEAD");
    git("add", "-A"); git("commit", "-qm", "Change design");
    assert.equal(check(git("rev-parse", "HEAD"), base).status, 1);
  });
}
