import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { newRecord, parseRecord, serializeRecord } from "./telemetry-record.ts";
import { guardReason, modifiedFilesFrom } from "./telemetry-ship.ts";
import { isolatedGitEnv } from "../test-support/git-env.mjs";

test("guardReason names spec, timestamp and record path", () => {
  assert.equal(
    guardReason("doc/specs/a.md", "2026-09-17T12:00:00Z", ".pi/gauntlet/telemetry/doc/specs/a.yaml"),
    "spec doc/specs/a.md shipped at 2026-09-17T12:00:00Z (record .pi/gauntlet/telemetry/doc/specs/a.yaml). Write a new date-slugged spec that supersedes it instead of reusing this file.",
  );
});

const PLANS = ["doc/plans", "docs/plans"];

test("modifiedFilesFrom drops the spec, every configured plan dir, and the telemetry dir; sorts", () => {
  const names = "extensions/telemetry.ts\nextensions/telemetry.test.ts\ndoc/specs/a.md\ndoc/plans/a.md\ndocs/plans/c.md\nsvc/doc/plans/b.md\n.pi/gauntlet/telemetry/doc/specs/a.yaml\nREADME.md\n\n";
  assert.deepEqual(modifiedFilesFrom(names, "doc/specs/a.md", ".pi/gauntlet/telemetry", PLANS), ["README.md", "extensions/telemetry.test.ts", "extensions/telemetry.ts"]);
  assert.deepEqual(modifiedFilesFrom("design/plans/x.md\nsrc/a.ts\n", "design/specs/a.md", "t/", ["design/plans"]), ["src/a.ts"]);
  assert.deepEqual(modifiedFilesFrom("doc/plans/x.md\n", "design/specs/a.md", "t/", ["design/plans"]), ["doc/plans/x.md"]);
  assert.deepEqual(modifiedFilesFrom("", "doc/specs/a.md", "t/", PLANS), []);
  const namesWithWhitespace = " lead.ts\ntrail.ts \nREADME.md\n";
  assert.deepEqual(modifiedFilesFrom(namesWithWhitespace, "doc/specs/a.md", "t/", PLANS), [" lead.ts", "README.md", "trail.ts "]);
});

test("git seal adds matching committed banners without edit events and retains existing links", async (t) => {
  const spec = "doc/specs/a.md", matching = "doc/specs/earlier.md", nonmatching = "doc/specs/other.md";
  const existing = "doc/specs/known.md";
  const earlier = '# Earlier spec\n\n> **Superseded by:** [doc/specs/different.md](./different.md) - "Exports" section only\n';
  const mark = `> **Superseded by:** [${spec}](./a.md) - fully\n`;
  const seal = fileURLToPath(new URL("../../bin/gauntlet-telemetry-seal.mjs", import.meta.url));
  for (const [selection, args] of [["explicit", ["--option", "pr", "--spec", spec]], ["discovered", ["--option", "squash"]]] as const) {
    await t.test(selection, (row) => {
      const root = mkdtempSync(join(tmpdir(), "telemetry-ship-"));
      row.after(() => rmSync(root, { recursive: true, force: true }));
      const env = { ...process.env, ...isolatedGitEnv(root), PI_CODING_AGENT_DIR: join(root, ".git") };
      const git = (...args: string[]) => execFileSync("git", args, { cwd: root, env, encoding: "utf8" });
      git("init", "-qb", "main");
      git("remote", "add", "origin", "https://example.test/team/product.git");
      git("config", `url.${root}.insteadOf`, "https://example.test/team/product.git");
      mkdirSync(join(root, "doc/specs"), { recursive: true });
      for (const path of [matching, nonmatching]) writeFileSync(join(root, path), earlier);
      git("add", "--", matching, nonmatching);
      git("commit", "-qm", "Base");
      git("checkout", "-qb", "feature");
      writeFileSync(join(root, spec), "# Spec\n");
      writeFileSync(join(root, matching), `${earlier}\n**Goal:** Replace the old behavior.\n\n${mark}`);
      writeFileSync(join(root, nonmatching), `${earlier}\n## Example\n\n${mark}`);
      git("add", "--", spec, matching, nonmatching);
      git("commit", "-qm", "Record spec marks");
      writeFileSync(join(root, matching), earlier);
      writeFileSync(join(root, nonmatching), earlier + mark);

      const recordDir = join(root, ".git/gauntlet/telemetry/doc/specs");
      mkdirSync(recordDir, { recursive: true });
      const seed = newRecord({ spec, session: "s", now: "2026-09-17T10:00:00Z", runId: "r" });
      writeFileSync(join(recordDir, "a.yaml"), serializeRecord({ ...seed, supersedes: [existing] }));

      execFileSync(process.execPath, [seal, "--worktree", root, "--base", "main", ...args], { env });
      const rec = parseRecord(git("show", "refs/telemetry/records:team/product/gauntlet/doc/specs/a.yaml"))!;
      assert.deepEqual(rec.derived.modified_files, [matching, nonmatching]);
      assert.deepEqual(rec.supersedes, [existing, matching]);
    });
  }
});
