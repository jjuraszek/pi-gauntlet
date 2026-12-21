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
    return spawnSync(process.execPath, [join(skill, "scripts/arch-audit.mjs"), ...args], { env, encoding: "utf8", cwd: repo });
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
  assert.match(router, /scripts\/arch-audit\.mjs/);
  assert.match(read("reference/select.md"), /reuse .*<run>/i);
  const lane = read("reference/architecture.md");
  assert.doesNotMatch(lane, /gauntlet: (done|stuck)/);
  assert.match(lane, /GIT_OPTIONAL_LOCKS=0/);
  for (const command of ['discover', 'validate', 'summarize', 'verify-clean']) {
    assert.ok(lane.includes(`node "<abs housekeeping/scripts/arch-audit.mjs>" ${command} `), command);
  }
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

test("the architecture duty reads the shipped walker's root and nested rules and traces all five classes", t => {
  const { put, discover } = fixture(t);
  const rules = ["AGENTS.md", "ARCHITECTURE.md", "src/AGENTS.md", "src/core/AGENTS.md", "src/core/ARCHITECTURE.md"];
  for (const path of [...rules, "REVIEW.md"]) put(path, "Use the public interface.\n");
  const scope = discover();
  assert.deepEqual(scope.rules, rules);
  assert.equal(scope.review, "REVIEW.md");
  const lane = read("reference/architecture.md");
  assert.match(lane, /read.*`rules`.*`review`/i);
  assert.deepEqual([...lane.matchAll(/^\| `(arch-[a-z]+)`/gm)].map(m => m[1]), [
    "arch-layer", "arch-dependency", "arch-contract", "arch-ownership", "arch-execution",
  ]);
  assert.match(lane, /imports.*callers.*callees.*module interfaces/i);
  assert.match(lane, /batches of at most 8.*sequentially on Claude Code/i);
  assert.match(lane, /retry.*once/i);
  assert.match(lane, /every shard fails.*verify-clean.*end per Report/i);
});

test("two real quotes pass validation but the main session must reject a false binding before counting", t => {
  const { run, repo, put, audit, scope, discover, verify } = fixture(t);
  put("unrelated", "define service()\n");
  discover();
  const candidates = ["outside", "unrelated"].map(callee_file => ({
    class_id: "arch-dependency", boundary: "core to internal service", currently: "direct call",
    target: "use the public interface", explanation: "The call bypasses the interface.", rule_source: { kind: "inferred" },
    caller_file: "src/core/start", caller_line: 2, caller_quote: "service()",
    callee_file, callee_line: 1, callee_quote: "define service()",
  }));
  const input = join(run, "arch-candidates-1.json");
  const anchors = join(run, "arch-anchor-checked.json");
  writeFileSync(input, JSON.stringify({ candidates, not_reviewed: [] }));
  const result = audit("validate", "--scope", scope, "--candidates", input, "--out", anchors);
  assert.equal(result.status, 0, result.stderr);
  const checked = JSON.parse(readFileSync(anchors, "utf8"));
  assert.deepEqual(checked.candidates, candidates);
  assert.deepEqual(checked.dropped, []);
  const verified = join(run, "arch-verified.json");
  const out = join(run, "arch-findings.json");
  const reason = "src/core/start:1 binds service to outside, not unrelated";
  const [binding] = readFileSync(join(repo, "src/core/start"), "utf8").split("\n");
  assert.equal(binding, "use service from outside");
  const survivors = checked.candidates.filter(candidate => {
    const definition = readFileSync(join(repo, candidate.callee_file), "utf8").split("\n")[0];
    assert.equal(definition, "define service()");
    if (binding === `use service from ${candidate.callee_file}`) return true;
    checked.dropped.push({ candidate, reason });
    return false;
  });
  writeFileSync(verified, JSON.stringify({ ...checked, candidates: survivors }));
  const summary = audit("summarize", "--scope", scope, "--verified", verified, "--out", out);
  assert.equal(summary.status, 0, summary.stderr);
  const findings = JSON.parse(readFileSync(out, "utf8"));
  assert.equal(findings.classes.length, 1);
  const [group] = findings.classes;
  assert.equal(group.class_id, "arch-dependency");
  assert.equal(group.count, 1);
  for (const entries of [group.hotspots, group.list]) {
    assert.equal(entries.length, 1);
    assert.match(entries[0], /^1\. src\/core\/start:2 -> outside:1 \|/);
    assert.doesNotMatch(entries[0], /unrelated/);
  }
  assert.deepEqual(findings.dropped, [{ candidate: candidates[1], reason }]);
  const lane = read("reference/architecture.md");
  const verification = lane.slice(lane.indexOf("arch-anchor-checked.json"), lane.indexOf("## Architectural card template"));
  assert.match(verification, /main session.*read.*both endpoints.*on disk/i);
  assert.match(verification, /verify.*binding.*class_id.*rule/i);
  assert.match(verification, /drop.*false edge.*both quot.*dropped.*reason/i);
  assert.match(verification, /arch-verified\.json.*only.*verified/i);
  assert.equal(verify().status, 0);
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
