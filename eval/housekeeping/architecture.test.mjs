import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const pkg = fileURLToPath(new URL("../../", import.meta.url));
const skill = join(pkg, "skills/housekeeping");
const read = (path) => readFileSync(join(skill, path), "utf8");

function fixture(t) {
  const run = mkdtempSync(join(tmpdir(), "architecture-"));
  t.after(() => rmSync(run, { recursive: true, force: true }));
  const repo = join(run, "repo");
  mkdirSync(join(repo, "src/core"), { recursive: true });
  const env = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  const git = (...args) => execFileSync("git", ["-C", repo, ...args], { encoding: "utf8", env }).trim();
  git("init", "-q", "-b", "feature");
  git("config", "user.name", "Fixture");
  git("config", "user.email", "fixture@example.invalid");
  const put = (path, content) => writeFileSync(join(repo, path), content);
  put("src/core/start", "use service from outside\nservice()\n");
  put("outside", "define service()\n");
  const scope = join(run, "arch-scope.json");
  function audit(...args) {
    return spawnSync("uv", ["run", join(skill, "scripts/arch_audit.py"), ...args], { env, encoding: "utf8", cwd: repo });
  }
  const discover = () => {
    const result = audit("discover", "--repo", repo, "--dir", "src/core", "--rules-walk", join(pkg, "bin/gauntlet-rules-walk.mjs"), "--out", scope);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(readFileSync(scope, "utf8"));
  };
  const verify = () => audit("verify-clean", "--scope", scope);
  return { run, repo, git, put, audit, scope, discover, verify };
}

test("human-only architecture checks the selected directory before default Select and gates each exit", () => {
  const spine = read("SKILL.md");
  const router = spine.split("## 1. Select")[0];
  assert.match(router, /^disable-model-invocation: true$/m);
  assert.match(router, /--architecture <dir> \[budget\]/);
  assert.match(router, /reference\/architecture\.md/);
  assert.match(router, /uv run scripts\/arch_audit\.py/);
  assert.match(read("reference/select.md"), /reuse .*<run>/i);
  const lane = read("reference/architecture.md");
  assert.doesNotMatch(lane, /gauntlet: (done|stuck)/);
  assert.match(lane, /GIT_OPTIONAL_LOCKS=0/);
  assert.match(lane, /verify-clean.*before.*card/i);
  for (const reply of ["go", "stop"]) {
    const row = lane.split("\n").find(line => line.startsWith("| `" + reply + "`"));
    assert.ok(row?.includes("verify-clean") && row.includes("end per Report"));
    if (reply === "go") assert.match(row, /skip Select.*only recorded architectural Ticket/i);
  }
  assert.deepEqual([...lane.matchAll(/^\d+\. \[ \] (\w+)/gm)].map(m => m[1]), ["Ticket", "Ignore"]);
  assert.match(lane, /verify-clean.*immediately before.*Select/i);
});

test("drain each ticket once on go, empty Select, clean Check or Fix; skip writes on safety stops", () => {
  const spine = read("SKILL.md");
  const lane = read("reference/architecture.md");
  const fix = read("reference/fix.md");
  for (const step of ["1. Select", "2. Check"]) {
    const body = spine.split(`## ${step}\n`)[1].split("\n## ")[0];
    assert.match(body, /undrained architectural Ticket.*fix\.md#ticket-gates.*before Report/i);
  }
  assert.match(lane, /`list`.*numbered.*keep.*open/i);
  assert.match(lane, /`1 except <indices>`.*exclude/i);
  assert.match(lane, /failed admission.*unexpected change.*`stop`/);
  assert.match(spine, /combined counters/);
  assert.match(fix, /## Ticket gates\n.*\nAfter all fix jobs.*arch-decisions\.md/);
  for (const route of [lane, fix.split("## Ticket gates")[1]]) {
    assert.match(route, /`\/skill:shape-ticket`.*create mode.*one class at a time/i);
    assert.match(route, /validated hotspots.*exact-text confirmation gate/i);
    assert.match(route, /arch-results\.md.*not-filed.*drained/i);
  }
});

test("no index creation on an unborn repo; stale stat cache, dirty and untracked bytes, same-tip branch switches", t => {
  const { repo, git, put, discover, verify } = fixture(t);
  assert.equal(discover().head_oid, "UNBORN");
  assert.equal(verify().status, 0);
  git("add", ".");
  git("commit", "-m", "Fixture");
  git("branch", "peer");
  const index = join(repo, ".git/index");
  const before = readFileSync(index);
  utimesSync(join(repo, "src/core/start"), 1, 1);
  put("outside", "dirty");
  put("new", "untracked");
  const refs = git("show-ref");
  discover();
  assert.equal(verify().status, 0);
  assert.deepEqual(readFileSync(index), before);
  assert.equal(git("show-ref"), refs);
  git("symbolic-ref", "HEAD", "refs/heads/peer");
  put("outside", "dirty again");
  put("new", "untracked again");
  const result = verify();
  assert.equal(result.status, 1);
  const diff = JSON.parse(result.stderr);
  assert.deepEqual(Object.keys(diff).sort(), ["head_sym", "worktree_entries"]);
  assert.deepEqual(diff.worktree_entries, ["new", "outside"]);
});
