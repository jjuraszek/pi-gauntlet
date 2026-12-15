import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { isolatedGitEnv } from "../../extensions/test-support/git-env.mjs";
import { writeReplaySnapshot } from "../../extensions/lib/replay-snapshots.ts";

const cli = new URL("./gauntlet-performance.mjs", import.meta.url).pathname;
const spec = "service/doc/specs/change.md";
const member = "spec-council-member";
const snapshot = { schema: 1, role: member, repo: "team/app", id: "one", run_id: "run", round_id: "1",
  captured_at: "2025-01-01T00:00:00Z", case_validity: "verified-catch-rate", spec_path: spec,
  inputs: { spec_before: "draft" }, observed: { changed: true, audit_output: "Applied: correct limit", spec_after: "final" } };

function fixture(t) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "replay-discovery-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = join(dir, "app"), agent = join(dir, "agent");
  const env = { ...process.env, ...isolatedGitEnv(dir), PI_CODING_AGENT_DIR: agent, JJ_CONFIG: "" };
  const write = (path, bytes) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes); };
  const git = (...args) => execFileSync("git", args, { cwd: root, env, encoding: "utf8" }).trim();
  mkdirSync(root);
  git("init", "-q");
  git("remote", "add", "origin", "https://example.invalid/team/app.git");
  git("commit", "-qm", "base", "--allow-empty");
  const base = git("rev-parse", "HEAD");
  write(join(root, spec), "final");
  write(join(root, "feature"), "first");
  git("add", "."); git("commit", "-qm", "land");
  const head = git("rev-parse", "HEAD");
  const invoke = (...args) => spawnSync(process.execPath, [cli, "replay", "discover", "--json", ...args], { cwd: root, encoding: "utf8", env });
  const discover = (...args) => {
    const r = invoke(...args);
    assert.equal(r.status, 0, r.stderr);
    return JSON.parse(r.stdout);
  };
  return { dir, root, agent, env, base, head, git, write, invoke, discover };
}

for (const cache of ["origin", "telemetry"]) test(`read-only ${cache} cache, Git-only cases, distinct local snapshots and stable pins`, t => {
  const { dir, root, env, git, write, base, discover } = fixture(t);
  const ref = `refs/telemetry/fetched/${cache}`;
  const path = `team/app/gauntlet/${spec.replace(/md$/, "yaml")}`;
  const record = { schema: 1, run_id: "run", repo: "team/app", spec, derived: { diff: { base }, personas: { "plan-writer": { models: ["past/model"] } } } };
  write(join(root, path), JSON.stringify(record));
  write(join(root, "other/gauntlet/x.yaml"), JSON.stringify({ ...record, run_id: "foreign" }));
  git("add", "team", "other"); git("commit", "-qm", "records");
  git("update-ref", ref, "HEAD"); git("reset", "-q", "--hard", "HEAD^");
  const trace = join(dir, "commands");
  env.GIT_TRACE = trace;
  const index = readFileSync(join(root, ".git/index"));
  const before = git("show-ref");
  const args = ["--role", "plan-writer", "--role", "wave-reviewer", "--role", member];
  const first = discover(...args);
  assert.equal(first.slots.find(s => s.role === "plan-writer").pooledRuns, 1);
  assert.deepEqual(first.slots.find(s => s.role === "plan-writer").historyModels, ["past/model"]);
  assert.deepEqual(first.cases.map(c => c.role).sort(), ["plan-writer", member, "wave-reviewer"]);
  assert.ok(first.cases.every(c => c.validity === "non-catch-rate" && c.provenance === "git-telemetry"));
  assert.equal(git("show-ref"), before);
  assert.deepEqual(readFileSync(join(root, ".git/index")), index);
  assert.doesNotMatch(readFileSync(trace, "utf8"), /git (fetch|update-ref|worktree add)/);
  git("update-ref", "refs/telemetry/records", ref);
  assert.deepEqual(discover(...args).cases, first.cases);
  assert.ok(writeReplaySnapshot(join(root, ".git"), snapshot));
  const next = discover(...args);
  assert.equal(next.slots[0].pooledRuns, 1);
  assert.equal(next.cases[0].provenance, "captured-snapshot");
  assert.equal(next.cases[0].validity, "verified-catch-rate");
  assert.ok(next.cases[0].judgeOutcomeRef);
  assert.doesNotMatch(JSON.stringify(next), /correct limit/);
  assert.deepEqual(discover(...args), next);
  write(join(root, "audit"), "Applied: [major] raised-by: [one] correct limit\nDeferred: none\nRejected: none");
  const paired = discover("--role", member, "--input", `spec:${spec}`, "--input", `spec:${spec},outcome=audit`);
  assert.deepEqual(paired.cases.map(c => c.provenance).sort(), ["captured-snapshot", "user-supplied"]);
  assert.ok(paired.cases.every(c => c.validity === "verified-catch-rate"));
});

test("old nested worktree sessions reconstruct complete children only, including an applied draft", t => {
  const { dir, root, agent, git, write, base, head, discover } = fixture(t);
  const linked = join(dir, "linked");
  git("worktree", "add", "-q", "--detach", linked);
  const cwd = join(linked, "service");
  const file = join(linked, spec);
  const header = { type: "session", cwd, timestamp: "2019-01-01T00:00:00Z", id: "session" };
  const rows = [header];
  function call(name, args, results) {
    const id = String(rows.length);
    rows.push({ type: "message", message: { role: "assistant", content: [{ type: "toolCall", name, id, arguments: args }] } },
      { type: "message", message: { role: "toolResult", toolName: name, toolCallId: id, details: { results } } });
  }
  call("write", { path: file, content: "before" });
  call("edit", { path: file, edits: [{ oldText: "before", newText: "draft" }] });
  call("subagent", { agent: "spec-council-applier", task: `Spec: ${file}.` }, [{ agent: "spec-council-applier", exitCode: 0,
    finalOutput: "Applied: [major] raised-by: [one] correct limit\nDeferred: none\nRejected: none" }]);
  const task = `Spec: ${file}\nReview range: ${base}..${head}`;
  call("subagent", { chain: [{ parallel: [
    { agent: "conformance-reviewer", task },
    { agent: "conformance-reviewer", task: `${task}\nOriginal prompt:\nadd feature\nEnd original prompt` },
    { agent: "spec-council-synthesizer", task: `Spec: ${file}.\nMember critiques:\n${dir}/gone.md` },
    { agent: "wave-reviewer", task: `Requirements: change feature\n**Base:** ${base}\n**Head:** ${head}` },
  ] }] });
  write(join(root, "feature"), "fixed");
  git("commit", "-qam", "repair");
  const repair = git("rev-parse", "HEAD");
  const reviewer = "conformance-reviewer";
  const prompt = "Original prompt:\ncorrect feature\nEnd original prompt";
  call("subagent", { agent: reviewer, task: `${task}\n${prompt}` }, [{ agent: reviewer, exitCode: 0,
    finalOutput: "verdict: GAPS\nG1: off by one\nrecommended: fix" }]);
  call("subagent", { agent: reviewer, task: `Spec: ${file}\nReview range: ${head}..${repair}\nRepaired findings: G1\n${prompt}` });
  call("subagent", { agent: "loop-implementer", task: `spec: ${file}\nledger: ledger\ntarget: 1\nbase: ${base}` });
  write(join(cwd, "ledger"), `pending: 2 | home | ${base}\n| 1 | open | 0 | |`);
  const sessions = join(agent, "sessions/key");
  write(join(sessions, "old.jsonl"), rows.map(r => JSON.stringify(r)).join("\n"));
  write(join(sessions, "legacy.jsonl"), JSON.stringify({ ...header, cwd: "" }));
  const out = discover("--dir", cwd, "--dir", join(root, "service"));
  assert.equal(out.repos.length, 1);
  const cases = out.cases.filter(c => c.provenance === "session-transcript");
  assert.deepEqual(cases.map(c => c.role).sort(), [reviewer, reviewer, reviewer, member, "wave-reviewer"]);
  assert.deepEqual(cases.filter(c => c.validity === "verified-catch-rate").map(c => c.role).sort(), [reviewer, member]);
  assert.match(out.warnings.join(" "), /cwd/);
});

test("typed bindings, anchored work, drift and paired outcomes across repositories", t => {
  const { root, dir, base, head, write, invoke, discover } = fixture(t);
  const other = join(dir, "other");
  execFileSync("git", ["init", "-q", other]);
  const dirs = ["--dir", `${root},${other}`];
  assert.match(invoke(...dirs, "--role", member, "--input", `spec:${spec}`).stderr, /repo=/);
  assert.match(invoke("--role", member, "--role", "plan-writer", "--input", `spec:${spec}`).stderr, /role=/);
  write(join(root, "plan"), "### Task 2: work\nchange feature\n");
  write(join(root, "ledger"), `pending: 2 | home | ${base}\n| 2 | open | 0 | |\n`);
  for (const [role, input] of [["implementer", "plan:plan#task-2"], ["loop-implementer", "ledger:ledger#row=2"]]) {
    const args = [...dirs, "--role", role, ...[`spec:${spec}`, `commit:${base}`, input].flatMap(x => ["--input", `${x},repo=app,role=${role}`])];
    const out = discover(...args);
    assert.equal(out.cases.length, 1);
    assert.equal(out.cases[0].role, role);
    assert.equal(out.cases[0].repo, "team/app");
    assert.equal(out.cases[0].validity, "non-catch-rate");
    write(join(root, spec), `changed for ${role}`);
    assert.notEqual(discover(...args).cases[0].inputDigest, out.cases[0].inputDigest);
  }
  write(join(root, "repair.patch"), "diff --git a/feature b/feature\n--- a/feature\n+++ b/feature\n@@ -1 +1 @@\n-first\n+fixed\n");
  assert.notEqual(invoke("--role", member, "--input", `spec:${spec},outcome=plan`).status, 0);
  assert.notEqual(invoke("--role", "wave-reviewer", "--input", `range:${base}..${head}..${base}`).status, 0);
  const out = discover("--role", "wave-reviewer", "--input", `spec:${spec}`, "--input", `range:${base}..${head},outcome=repair.patch`);
  assert.equal(out.cases[0].provenance, "user-supplied");
  assert.equal(out.cases[0].validity, "verified-catch-rate");
  assert.equal(Object.values(out.coverage)[0].verifiedCatchRate, 1);
});

test("plain jj metadata provides snapshots without Git history", { skip: spawnSync("jj", ["--version"]).status !== 0 }, t => {
  const { dir, env, discover } = fixture(t);
  const jj = join(dir, "plain");
  execFileSync("jj", ["git", "init", "--no-colocate", jj], { env });
  assert.ok(writeReplaySnapshot(join(jj, ".jj"), snapshot));
  const out = discover("--dir", jj, "--role", member);
  assert.deepEqual(out.cases.map(c => c.provenance), ["captured-snapshot"]);
});

test("slot plans use active profile, exact settings and independent families, not history", t => {
  const { root, agent, write, invoke, discover, env } = fixture(t);
  write(join(agent, "settings.json"), JSON.stringify({ piGauntlet: {
    specCouncil: { members: ["route/claude-3", "route/gpt-4"], chair: "route/gemini-2" },
    phaseModels: { plan: "route/gpt-4", implement: "route/claude-3" }, escalationLoop: { implModel: "route/gpt-4:high" },
    verifyBeforeShip: ["do not use"],
  }, subagents: { agentOverrides: { implementer: { model: "route/gpt-4", thinking: "low" } } } }));
  write(join(root, ".pi/settings.json"), JSON.stringify({ subagents: { agentOverrides: { implementer: { model: "route/claude-3" } } } }));
  write(join(root, "package.json"), JSON.stringify({ scripts: { test: "node --test" } }));
  const slots = discover("--role", "implementer", "--role", "implementer:escalation", "--role", "plan-writer",
    "--role", "conformance-reviewer", "--session-model", "other/unknown").slots;
  assert.deepEqual(slots.map(s => s.baseline), ["route/claude-3:low", "route/gpt-4:high", "route/gpt-4", "other/unknown"]);
  assert.equal(slots[0].verificationCommand, "npm test");
  assert.equal(slots[1].deployKey, "piGauntlet.escalationLoop.implModel");
  assert.match(slots[2].baselineSource, /phaseModels.plan/);
  assert.equal(slots[3].baselineDispatchable, false);
  assert.match(invoke("--role", "wave-reviewer:escalation").stderr, /slot/);
  write(join(root, ".pi/gauntlet.md"), "# shared\n## verification\n- verification command: `make check`\n");
  const input = ["route gpt-4", "route claude-3", "route gemini-2", "other vendor/gpt-5-20260601", "other opaque"]
    .map(m => `${m}  100K  10K  yes  no`).join("\n");
  const plan = (matrix, ...args) => {
    const result = spawnSync(process.execPath, [cli, "replay", "discover", "--profile-stdin", "--matrix", JSON.stringify(matrix), ...args],
      { cwd: root, env, encoding: "utf8", input });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const seat = { repo: "team/app", role: member, slot: "1", candidates: ["other/vendor/gpt-5-20260601:high", "route/claude-3"] };
  const out = plan([seat]);
  assert.equal(out.slots[0].verificationCommand, "make check");
  assert.equal(out.slots[0].deployKey, "piGauntlet.specCouncil.members[1]");
  assert.equal(out.slots[0].baselineDispatchable, true);
  assert.equal(out.slots[0].baseline, "route/gpt-4");
  assert.equal(out.judge, "route/gemini-2");
  assert.equal(out.dispatchCount, 5);
  assert.deepEqual(out.blockers, []);
  assert.equal(out.slots[0].selected[0].inputDigest, out.cases[0].inputDigest);
  assert.match(plan([seat], "--judge", "route/gpt-4").judgeDisclosure, /overlap/);
  assert.match(plan([seat], "--judge", "other/opaque").judgeDisclosure, /family uncertain/);
  const missing = { ...seat, role: "conformance-reviewer", slot: "default" };
  assert.match(plan([seat, missing]).blockers.join(" "), /baseline/);
  assert.match(plan([{ ...seat, candidates: ["route/unavailable"] }]).blockers.join(" "), /route\/unavailable/);
  assert.match(plan([{ ...seat, candidates: ["route/gpt-4:invalid"] }]).blockers.join(" "), /invalid/);
  assert.equal(plan([{ ...seat, baseline: "route/claude-3" }]).slots[0].baselineSource, "user");
  for (const n of [1, 2, 3]) {
    assert.ok(writeReplaySnapshot(join(root, ".git"), { ...snapshot, id: `draft-${n}`, round_id: String(n),
      captured_at: `2025-01-0${n}T00:00:00Z`, inputs: { spec_before: `draft ${n}` } }));
  }
  const full = plan([seat]);
  assert.equal(full.dispatchCount, 15);
  assert.deepEqual(full.slots[0].omitted, { "git-telemetry": 1 });
  assert.deepEqual(full.slots[0].selected.map(c => c.id), full.cases.filter(c => c.validity === "verified-catch-rate").map(c => c.id));
  const refined = plan([{ ...seat, caseIds: [out.cases[0].id] }]);
  assert.equal(refined.dispatchCount, 5);
  assert.deepEqual(refined.slots[0].selected, out.slots[0].selected);
});
