import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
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
  git("add", "doc/specs");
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
  return { git, write, head };
}

test("write commits the judged section below the existing mark and returns no spec text", (t) => {
  const { git, write, head } = fixture(t);
  const mark = `> **Superseded by:** [${successor}](./transport.md) - "Exports" section only`;
  const result = write(`${target}\t${mark}\n`);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `commit\t${git("rev-parse", "HEAD")}\nmarked\t${target}\n`);
  assert.equal(git("branch", "--show-current"), "transport");
  assert.equal(git("rev-parse", "HEAD^"), head);
  assert.equal(git("diff", "--name-only", head, "HEAD"), target);
  assert.equal(git("show", `HEAD:${target}`), before.replace(existing, `${existing}\n${mark}`).trimEnd());
  assert.equal(git("status", "--porcelain"), "");
});
