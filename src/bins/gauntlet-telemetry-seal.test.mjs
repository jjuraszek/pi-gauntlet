import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { isolatedGitEnv } from "../../extensions/test-support/git-env.mjs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseRecord } from "../../extensions/lib/telemetry-record.ts";

const cli = new URL("./gauntlet-telemetry-seal.mjs", import.meta.url);
const invoke = (args) => spawnSync(process.execPath, [cli.pathname, ...args], { encoding: "utf8" });
test("malformed leg arguments name the value", () => {
  for (const value of ["missing", "=abc", "repo=", "repo= "]) {
    const result = invoke(["--leg", value]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /invalid --leg/);
    assert.ok(result.stderr.includes(value));
  }
});
test("branch flags reject other modes and seal options", () => {
  for (const mode of ["--migrate-branch", "--retire-branch"]) {
    for (const other of [[mode === "--migrate-branch" ? "--retire-branch" : "--migrate-branch"], ["--migrate"], ["--option", "pr"], ["--base", "HEAD"], ["--spec", "doc/specs/x.md"], ["--leg", "org/repo=abcdef0"]]) {
      const result = invoke([mode, ...other]);
      assert.equal(result.status, 1, result.stdout + result.stderr);
      assert.match(result.stderr, /usage:/);
    }
  }
});

function sealFixture(t) {
  const root = mkdtempSync(join(tmpdir(), "seal-legs-"));
  const companion = mkdtempSync(join(tmpdir(), "seal-companion-"));
  t.after(() => { rmSync(root, { recursive: true, force: true }); rmSync(companion, { recursive: true, force: true }); });
  const env = { ...process.env, ...isolatedGitEnv(companion), PI_CODING_AGENT_DIR: companion };
  const git = (...args) => {
    const r = spawnSync("git", ["-C", root, "-c", "user.name=test", "-c", "user.email=test@example.test", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8", env });
    assert.equal(r.status, 0, r.stderr);
    return r.stdout.trim();
  };
  git("init", "-b", "main");
  writeFileSync(join(root, "file"), "x");
  git("add", "file"); git("commit", "-m", "init");
  git("remote", "add", "origin", "https://example.test/team/product.git");
  git("config", `url.${root}.insteadOf`, "https://example.test/team/product.git");
  const dir = join(root, ".git/gauntlet/telemetry"); mkdirSync(dir, { recursive: true });
  const file = join(dir, "x.yaml");
  writeFileSync(file, "schema: 1\nspec: x.md\nrun_id: r\nstatus: in_progress\ncreated_at: 2026-01-01\n");
  const base = ["--worktree", root, "--option", "pr", "--base", "main", "--spec", "x.md"];
  const run = (legs = []) => spawnSync(process.execPath, [cli.pathname, ...base, ...legs.flatMap((leg) => ["--leg", leg])], { encoding: "utf8", env });
  const record = () => parseRecord(git("cat-file", "blob", "refs/telemetry/records:team/product/gauntlet/x.yaml"));
  return { root, companion, git, file, run, record };
}

test("seal uses the live branch alone when the spec blob and its introduction are missing", (t) => {
  const { git, run, record } = sealFixture(t);
  git("switch", "-c", "fix/gh-7");
  git("commit", "--allow-empty", "-m", "Unverified (ref #99)");
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(record().tickets, ["#7"]);
});

for (const [reason, configure] of [
  ["origin/main already contains the spec", git => git("update-ref", "refs/remotes/origin/main", "HEAD")],
  ["the configured upstream already contains the spec", git => {
    git("branch", "upstream");
    git("branch", "--set-upstream-to=upstream", "main");
  }],
  ["git log fails", git => git("config", "log.showSignature", "invalid")],
]) {
  test(`seal uses only spec and branch bindings when ${reason}`, (t) => {
    const { root, git, run, record } = sealFixture(t);
    git("switch", "-c", "fix/OPS-2");
    writeFileSync(join(root, "gauntlet.md"), "# shared\n## issue-tracker\n- tracker: linear\n");
    writeFileSync(join(root, "x.md"), "**Ticket:** TEAM-1, #7\n");
    git("add", "x.md", "gauntlet.md");
    git("commit", "-m", "Earlier work (ref OPS-98)");
    configure(git);
    git("commit", "--allow-empty", "-m", "Unverified (ref OPS-99)");
    const result = run();
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(record().tickets, ["TEAM-1", "OPS-2"]);
  });
}

test("seal excludes stale first-parent history, backmerged work and the merge itself", (t) => {
  const { root, git, run, record } = sealFixture(t);
  git("switch", "-c", "upstream");
  git("commit", "--allow-empty", "-m", "Unrelated squash (ref #90)");
  git("switch", "-c", "fix/gh-2");
  writeFileSync(join(root, "x.md"), "**Ticket:** #1\n");
  git("add", "x.md");
  git("commit", "-m", "Introduce spec (ref #3)");
  git("switch", "upstream");
  git("commit", "--allow-empty", "-m", "Other work (ref #91)");
  git("switch", "fix/gh-2");
  git("merge", "--no-ff", "upstream", "-m", "Backmerge (ref #92)");
  git("commit", "--allow-empty", "-m", "Finish", "-m", "Ticket: #4");
  const result = run();
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(record().tickets, ["#1", "#2", "#4", "#3"]);
});

test("source seal stores repeated legs, splits first equals, and checks retry sets without companion writes", (t) => {
  const { companion, file, run, record } = sealFixture(t);
  const a = `${companion}=abc`, b = "second=https://example.test/pull/1?q=yes";
  let result = run([a, b]); assert.equal(result.status, 0, result.stderr);
  assert.equal(existsSync(file), false);
  assert.deepEqual(record().legs, [{ repo: companion, sha: "abc" }, { repo: "second", pr: "https://example.test/pull/1?q=yes" }]);
  result = run([b, a]); assert.equal(result.status, 0, result.stderr);
  result = run([b.replace("second=", "SECOND="), a]); assert.equal(result.status, 0, result.stderr);
  assert.equal(record().legs[1].repo, "second");
  result = run([b.replace("q=yes", "q=YES"), a]); assert.equal(result.status, 1);
  result = run([b, `${companion}=ABC`]); assert.equal(result.status, 1);
  for (const legs of [[], [a], [a, "second=def"]]) {
    result = run(legs); assert.equal(result.status, 1); assert.match(result.stderr, /legs differ/);
  }
  assert.equal(existsSync(join(companion, ".pi/gauntlet/telemetry")), false);
});
