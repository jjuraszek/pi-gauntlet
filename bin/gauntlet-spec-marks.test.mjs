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

function fixture(t) {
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
  writeFileSync(join(root, target), before);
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
  const write = (marks) => {
    const file = join(scratch, "marks");
    writeFileSync(file, marks);
    return spawnSync(process.execPath, [cli, "write", "--worktree", root, "--branch", "transport", "--head", head,
      "--successor", successor, "--spec-dir", "doc/specs", "--marks", file, "--message-file", message], options);
  };
  const check = (commit, base = head) => spawnSync(process.execPath, [cli, 'check', '--worktree', root,
    '--base', base, '--commit', commit, '--successor', successor, '--spec-dir', 'doc/specs'], options);
  return { git, write, check, head, root, scratch };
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

const mark = `> **Superseded by:** [${successor}](./transport.md) - fully`;
const nested = 'service/doc/specs/legacy.md';
const nestedMark = mark.replace('./transport.md)', '../../../doc/specs/transport.md)');

test('write commits only eligible specs, including a nested spec folder', (t) => {
  const { root, git, head, write, check } = fixture(t);
  writeFileSync(join(root, 'doc/specs/draft.md'), before);
  const skipped = ['../sibling.md', 'doc/plans/notes.md', 'doc/specs/draft.md', 'doc/specs/link.md', successor, 'doc/specs/untitled.md'];
  const contents = () => skipped.map(path => readFileSync(join(root, path), 'utf8'));
  const prior = contents();
  const identity = `doc/../${nested}`;
  const batch = [[target, mark], ...skipped.map(path => [path, mark]), [identity, nestedMark]];
  const result = write(batch.map(row => row.join('\t')).join('\n'));
  assert.equal(result.status, 0, result.stderr);
  const commit = git('rev-parse', 'HEAD');
  assert.equal(result.stdout.trimEnd(), [`commit\t${commit}`, `marked\t${target}`, `marked\t${identity}`,
    ...skipped.map(path => `skipped\t${path}\t${path.endsWith('untitled.md') ? 'no title line' : 'not writable'}`)].join('\n'));
  assert.deepEqual(contents(), prior);
  assert.equal(git('diff', '--name-only', head, commit), `${target}\n${nested}`);
  assert.equal(git('show', `${commit}:${nested}`), `# Earlier design\n\n${nestedMark}\n## Delivery`);
  assert.equal(check(commit).status, 0);
});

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

for (const change of ["own spec", "new file", "non-mark line", "removed line", "rename", "mode", "outside folder", "other successor", "wrong parent", "above old mark", "body insertion"]) {
  test(`check rejects ${change}`, (t) => {
    const { git, root, check } = fixture(t);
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
    if (change === "above old mark") writeFileSync(old, before.replace(existing, `${mark}\n${existing}`));
    if (change === "body insertion") appendFileSync(old, `${mark}\n`);
    const base = git("rev-parse", change === "wrong parent" ? "HEAD^" : "HEAD");
    git("add", "-A"); git("commit", "-qm", "Change design");
    assert.equal(check(git("rev-parse", "HEAD"), base).status, 1);
  });
}
