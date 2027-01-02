import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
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

function fixture(t, { rootSpec = false } = {}) {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "replay-discovery-")));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const root = join(dir, "app"), agent = join(dir, "agent");
  const env = { ...process.env, ...isolatedGitEnv(dir), PI_CODING_AGENT_DIR: agent, JJ_CONFIG: "" };
  const write = (path, bytes) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, bytes); };
  const git = (...args) => execFileSync("git", args, { cwd: root, env, encoding: "utf8" }).trim();
  mkdirSync(root);
  git("init", "-q");
  git("remote", "add", "origin", "https://example.invalid/team/app.git");
  if (!rootSpec) git("commit", "-qm", "base", "--allow-empty");
  const base = rootSpec ? undefined : git("rev-parse", "HEAD");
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
  const input = ["route gpt-4", "route claude-3", "route gemini-2", "other vendor/gpt-5-20260601", "other opaque"]
    .map(m => `${m}  100K  10K  yes  no`).join("\n");
  const plan = (matrix, ...args) => {
    const result = spawnSync(process.execPath, [cli, "replay", "discover", "--profile-stdin", "--matrix", JSON.stringify(matrix), ...args],
      { cwd: root, env, encoding: "utf8", input });
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  };
  const assertReapproval = (approved, run, matrix, ...args) => {
    const pair = JSON.stringify({ root: run.root, group: 0, candidate: 1 });
    for (const mode of [[], ["--pair", pair]]) {
      assert.throws(() => plan(matrix, ...args, "--approved", approved.approvalDigest, ...mode),
        /Replay inputs or plan changed: return to Step 1 for reapproval/);
    }
  };
  const writeCouncilSession = (cwd, path = spec) => {
    const rows = [
      { type: "session", cwd },
      { message: { role: "assistant", content: [
        { type: "toolCall", name: "write", id: "draft", arguments: { path, content: "draft" } },
        { type: "toolCall", name: "subagent", id: "review", arguments: { agent: member, task: `Spec: ${path}` } },
      ] } },
    ];
    write(join(agent, "sessions/session.jsonl"), rows.map(r => JSON.stringify(r)).join("\n"));
  };
  return { dir, root, agent, env, base, head, git, write, invoke, discover, plan, assertReapproval, writeCouncilSession };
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
  assert.equal(first.cases.find(c => c.role === member).inputRefs.baseSha, base);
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
  assert.equal(paired.cases.find(c => c.provenance === "user-supplied").outcome_basis, "applied council audit (1 applied)");
  assert.doesNotMatch(JSON.stringify(paired), /correct limit/);
  assert.deepEqual(paired.cases.map(c => [c.provenance, c.validity]).sort(), [
    ["captured-snapshot", "verified-catch-rate"], ["git-telemetry", "non-catch-rate"], ["user-supplied", "verified-catch-rate"],
  ]);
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
  const prompt = "correct feature\nkeep existing behavior";
  call("subagent", { agent: reviewer, task: `${task}\n## Verbatim original prompt:\n${prompt}` }, [{ agent: reviewer, exitCode: 0,
    finalOutput: "verdict: GAPS\nG1: off by one\nrecommended: fix" }]);
  call("subagent", { agent: reviewer, task: `Spec: ${file}\nReview range: ${head}..${repair}\nRe-audit: G1\nOriginal prompt (verbatim):\n\`\`\`text\n${prompt}\n\`\`\`` });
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
  assert.equal(cases.find(c => c.role === member).inputRefs.baseSha, base);
  assert.match(out.warnings.join(" "), /cwd/);
});

test("council transcripts replay only the draft when the root commit added the spec", async t => {
  const { prepareReplay, disposeReplay } = await import("./performance/replay-provision.mjs");
  const { discoverReplay } = await import("./performance/replay-discover.mjs");
  const { root, agent, git, writeCouncilSession } = fixture(t, { rootSpec: true });
  writeCouncilSession(root);
  const payloads = new Map();
  const { cases } = await discoverReplay(["--dir", root, "--sessions-dir", agent, "--role", member], payloads);
  const row = cases.find(c => c.provenance === "session-transcript");
  assert.equal(payloads.get(row.id).inputs.base_sha, undefined);
  const run = prepareReplay({ slots: [{ role: member, baseline: "a/old", candidates: [], selected: [row] }] }, payloads);
  t.after(() => disposeReplay(run.root));
  const { cwd } = run.groups[0].dispatch.tasks[0];
  assert.equal(git("-C", cwd, "ls-tree", "-r", "--name-only", "HEAD"), spec);
  assert.equal(git("-C", cwd, "show", `HEAD:${spec}`), "draft");
  assert.equal(readFileSync(join(cwd, spec), "utf8"), "draft");
});

test("committed review deltas pair only matching actionable reports at immutable tips", async t => {
  const { discoverReplay } = await import("./performance/replay-discover.mjs");
  const { root, agent, git, write, base, head } = fixture(t);
  write(join(root, "feature"), "fixed");
  git("commit", "-qam", "repair");
  const repair = git("rev-parse", "HEAD");
  write(join(root, "feature"), "later");
  git("commit", "-qam", "unrelated later change");
  const wave = `Verdict: FIX_FIRST
Findings:
  - [Critical] F1: feature lost
  - [Moderate] F2: wrong limit
  - [Minor] F3: redundant check`;
  const gaps = "Conformance verdict: GAPS\nG1: recommended: fix\nG2: recommended: accept";
  const delta = `## Previous review report (re-review trigger)\n${wave}\n## Fix delta\ngit diff ${head}..${repair}`;
  const audit = `Re-audit: G1\nDelta diff range: ${head}..${repair}`;
  for (const [finalOutput, task, ids, cwd] of [
    [wave, delta, ["F1", "F2"]],
    [wave, `## Fix delta\n${head}..${repair}`, ["F1", "F2"]],
    [wave, `Requirements: different\n${delta}`],
    [wave, delta.replace(wave, "Verdict: FIX_FIRST\n  - [Critical] F9: unrelated problem")],
    [wave, delta.replace(repair, "HEAD")],
    [wave, delta, undefined, join(root, "other")],
    [gaps, `${gaps}\n${audit}`, ["G1"]],
    [gaps, audit.replace("G1", "G2")],
    [gaps, `Original prompt: different\n${audit}`],
    [gaps, audit.replace(head, base)],
  ]) {
    const role = finalOutput === wave ? "wave-reviewer" : "conformance-reviewer";
    const review = finalOutput === wave ? `Requirements: retain feature\n**Base:** ${base}\n**Head:** ${head}`
      : `Spec: ${spec}\nOriginal prompt: retain feature\nDiff: ${base}..${head}`;
    const rows = [
      { type: "session", cwd: root },
      { message: { role: "assistant", content: [{ type: "toolCall", name: "subagent", id: "review",
        arguments: { agent: role, task: review } }] } },
      { message: { role: "toolResult", toolCallId: "review", details: { results: [{ agent: role, exitCode: 0, finalOutput }] } } },
      { message: { role: "assistant", content: [{ type: "toolCall", name: "subagent", id: "delta",
        arguments: { agent: role, task, cwd } }] } },
    ];
    write(join(agent, "sessions/wave.jsonl"), rows.map(r => JSON.stringify(r)).join("\n"));
    const payloads = new Map();
    const { cases } = await discoverReplay(["--dir", root, "--sessions-dir", agent, "--role", role], payloads);
    const row = cases.find(c => c.provenance === "session-transcript" && c.inputRefs.baseSha === base);
    assert.equal(row.validity, ids ? "verified-catch-rate" : "non-catch-rate", task);
    const { observed } = payloads.get(row.id);
    assert.deepEqual(observed?.selected_finding_ids, ids);
    if (ids) assert.equal(observed.repair_diff.trim(), git("diff", "--binary", base, repair));
  }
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
  const review = ["--role", "wave-reviewer", "--input", `spec:${spec}`, "--input", `range:${base}..${head},outcome=repair.patch`];
  const out = discover(...review);
  assert.equal(out.cases[0].provenance, "user-supplied");
  assert.equal(out.cases[0].validity, "verified-catch-rate");
  assert.equal(out.cases[0].outcome_basis, "patch overlapping 1 reviewed file");
  assert.equal(Object.values(out.coverage)[0].verifiedCatchRate, 1);
  write(join(root, "repair.patch"), "--- a/unrelated\n+++ b/unrelated\n@@ -1 +1 @@\n-old\n+new\n");
  const rejected = discover(...review);
  assert.equal(rejected.cases[0].validity, "non-catch-rate");
  assert.match(rejected.warnings.join("\n"), /outcome_rejected: .*overlap/);
});

for (const [kind, path] of [["descendant repair", "feature"], ["unrelated commit", "other"], ["sibling commit", "feature"]]) {
  test(`explicit reviewer outcome: ${kind}`, t => {
    const { root, base, head, git, write, discover } = fixture(t);
    if (kind === "sibling commit") git("reset", "-q", "--mixed", base);
    write(join(root, path), "judge-only-answer");
    git("add", path); git("commit", "-qm", "outcome");
    const result = discover("--role", "wave-reviewer", "--input", `spec:${spec}`, "--input", `commit:${head},outcome=${git("rev-parse", "HEAD")}`);
    const row = result.cases.find(c => c.provenance === "user-supplied");
    assert.doesNotMatch(JSON.stringify(result), /judge-only-answer/);
    if (kind === "descendant repair") {
      assert.equal(row.validity, "verified-catch-rate");
      assert.equal(row.outcome_basis, "descendant commit overlapping 1 reviewed file");
    } else {
      assert.equal(row.validity, "non-catch-rate");
      assert.equal(row.judgeOutcomeRef, null);
      assert.match(result.warnings.join("\n"), /outcome_rejected: .*descendant|outcome_rejected: .*overlap/);
    }
  });
}

test("standalone review patches require overlap and a matching repair parent regardless of HEAD", t => {
  const { root, head, git, write, discover } = fixture(t);
  write(join(root, "feature"), "pre-fix");
  write(join(root, "pre.patch"), git("diff", "--binary") + "\n");
  write(join(root, "other"), "unrelated");
  git("add", "other"); git("commit", "-qm", "unrelated");
  const unrelated = git("rev-parse", "HEAD");
  git("commit", "-qam", "reviewed change");
  write(join(root, "feature"), "repair");
  git("commit", "-qam", "repair");
  const repair = git("rev-parse", "HEAD");
  const review = outcome => discover("--role", "wave-reviewer", "--input", `spec:${spec}`, "--input", `diff:pre.patch,outcome=${outcome}`)
    .cases.find(c => c.provenance === "user-supplied");
  assert.equal(review(unrelated).validity, "non-catch-rate");
  const atRepair = review(repair);
  assert.equal(atRepair.validity, "verified-catch-rate");
  assert.equal(atRepair.inputRefs.baseSha, undefined);
  write(join(root, "feature"), "later change");
  git("commit", "-qam", "same file, mismatched parent");
  const later = git("rev-parse", "HEAD");
  git("reset", "-q", "--hard", head);
  assert.equal(review(later).validity, "non-catch-rate");
  const row = review(repair);
  assert.equal(row.validity, "verified-catch-rate");
  assert.equal(row.inputRefs.baseSha, undefined);
});

test("plain jj snapshots use the backing Git store for council and approved review trials", { skip: spawnSync("jj", ["--version"]).status !== 0 }, t => {
  const { dir, env, discover, write, git, plan } = fixture(t);
  const jj = join(dir, "plain");
  execFileSync("jj", ["git", "init", "--no-colocate", jj], { env });
  const runJj = (...args) => execFileSync("jj", args, { cwd: jj, env, encoding: "utf8" });
  write(join(jj, "feature"), "first\n");
  runJj("new", "--quiet");
  const base_sha = runJj("log", "-r", "@-", "--no-graph", "-T", "commit_id");
  assert.ok(writeReplaySnapshot(join(jj, ".jj"), { ...snapshot, base_sha }));
  const out = discover("--dir", jj, "--role", member);
  assert.deepEqual(out.cases.map(c => c.provenance), ["captured-snapshot"]);
  assert.equal(out.cases[0].inputRefs.baseSha, base_sha);

  write(join(jj, "feature"), "second\n");
  const role = "wave-reviewer";
  const inputs = { task_requirements: "change feature", head_mode: "WORKTREE", diff_before: runJj("diff", "--git", "--from", base_sha, "--to", "@") };
  assert.ok(writeReplaySnapshot(join(jj, ".jj"), { ...snapshot, role, base_sha, inputs, observed: { changed: true, repair_diff: "repair" } }));
  const matrix = [{ repo: out.repos[0].repo, role, slot: "default", baseline: "route/gpt-4", candidates: ["route/claude-3"] }];
  const args = ["--dir", jj, "--judge", "route/gemini-2"];
  const review = plan(matrix, ...args);
  assert.deepEqual(review.blockers, []);
  const run = plan(matrix, ...args, "--approved", review.approvalDigest);
  t.after(() => execFileSync(process.execPath, [cli, "replay", "dispose", run.root], { env }));
  const { tasks } = run.groups[0].dispatch;
  assert.equal(tasks.length, 2);
  for (const { cwd } of tasks) {
    assert.equal(git("-C", cwd, "show", "HEAD:feature"), "first");
    assert.equal(git("-C", cwd, "show", ":feature"), "second");
  }
});

test("slot sources name the repo when either namespace overrides the preset", t => {
  const { root, agent, write, discover } = fixture(t);
  const preset = { phaseModels: { plan: "route/gpt-4" } }, repo = { phaseModels: { plan: "route/claude-3" } };
  for (const [global, project, baseline, source] of [
    [{ gauntlet: preset }, {}, "route/gpt-4", "preset"],
    [{ piGauntlet: preset }, {}, "route/gpt-4", "preset"],
    [{ gauntlet: preset }, { piGauntlet: repo }, "route/claude-3", "repo"],
    [{ piGauntlet: preset }, { gauntlet: repo }, "route/claude-3", "repo"],
    [{ gauntlet: preset }, { gauntlet: {}, piGauntlet: repo }, "route/gpt-4", "preset"],
  ]) {
    write(join(agent, "settings.json"), JSON.stringify(global));
    write(join(root, ".pi/settings.json"), JSON.stringify(project));
    const [slot] = discover("--role", "plan-writer").slots;
    assert.deepEqual([slot.baseline, slot.baselineSource], [baseline, `${source} gauntlet.phaseModels.plan`], JSON.stringify([global, project]));
  }
});

test("slot plans use active profile, exact settings and independent families, not history", t => {
  const { root, agent, write, invoke, discover, env, plan, assertReapproval } = fixture(t);
  write(join(agent, "settings.json"), JSON.stringify({ gauntlet: {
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
  assert.equal(slots[1].deployKey, "gauntlet.escalationLoop.implModel");
  assert.equal(slots[2].baselineSource, "preset gauntlet.phaseModels.plan");
  assert.equal(slots[3].baselineDispatchable, false);
  assert.match(invoke("--role", "wave-reviewer:escalation").stderr, /slot/);
  write(join(root, ".pi/gauntlet.md"), "# shared\n## verification\n- verification command: `make check`\n");
  const seat = { repo: "team/app", role: member, slot: "1", candidates: ["other/vendor/gpt-5-20260601:high", "route/claude-3"] };
  const out = plan([seat]);
  assert.equal(out.slots[0].verificationCommand, "make check");
  assert.equal(out.slots[0].deployKey, "gauntlet.specCouncil.members[1]");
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
  const draft = (n, spec_before = `draft ${n}`) => assert.ok(writeReplaySnapshot(join(root, ".git"), {
    ...snapshot, id: `draft-${n}`, round_id: String(n), captured_at: `2025-01-0${n}T00:00:00Z`, inputs: { spec_before },
  }));
  for (const n of [1, 2, 3]) draft(n);
  const full = plan([seat]);
  assert.equal(full.dispatchCount, 15);
  assert.deepEqual(full.slots[0].omitted, { "git-telemetry": 1 });
  assert.deepEqual(full.slots[0].selected.map(c => c.id), full.cases.filter(c => c.validity === "verified-catch-rate").map(c => c.id));
  const refined = plan([{ ...seat, caseIds: [out.cases[0].id] }]);
  assert.equal(refined.dispatchCount, 5);
  assert.deepEqual(refined.slots[0].selected, out.slots[0].selected);
  assert.match(full.approvalDigest, /^[0-9a-f]{64}$/);
  const prepared = plan([seat], "--approved", full.approvalDigest);
  try {
    assert.equal(prepared.groups.length, 3);
    assert.equal(prepared.groups[0].dispatch.tasks.length, 3);
    assert.doesNotMatch(JSON.stringify(prepared), /correct limit/);
    const pair = candidate => plan([seat], "--approved", full.approvalDigest, "--pair", JSON.stringify({ root: prepared.root, group: 0, candidate }));
    const tasks = prepared.groups[0].dispatch.tasks;
    assert.match(tasks[0].task, /No case-time checkout available/);
    write(tasks[0].output, `report one ${tasks[0].cwd} route/gpt-4 members[1]`);
    write(tasks[2].output, `report two ${tasks[2].output} route/claude-3`);
    assert.throws(() => pair(1), /missing evidence/);
    const { dispatch, baselineLabel } = pair(2);
    assert.equal(dispatch.model, full.judge);
    assert.equal(dispatch.agent, "replay-judge");
    assert.equal(dispatch.sessionDir, join(prepared.root, "sessions"));
    assert.equal(dispatch.context, "fresh");
    assert.deepEqual(dispatch.reads, []);
    assert.equal(dispatch.async, false);
    assert.equal(dispatch.artifacts, false);
    assert.ok(dispatch.task.startsWith(`GAUNTLET_REPLAY_TRIAL: ${prepared.evalRunId}\n`));
    assert.match(dispatch.task, /verified-catch-rate/);
    assert.match(readFileSync(join(dispatch.cwd, "case.json"), "utf8"), /Applied: correct limit/);
    for (const label of ["A", "B"]) {
      const body = readFileSync(join(dispatch.cwd, `${label}.md`), "utf8");
      assert.doesNotMatch(body, /route|gpt-4|claude-3|members\[1\]|gauntlet-replay|team-app/);
      assert.ok(body.includes(label === baselineLabel ? "report one" : "report two"));
    }
    draft(3, "revised draft");
    const revised = plan([seat]);
    assert.deepEqual(revised.blockers, []);
    assert.notEqual(revised.slots[0].selected[0].inputDigest, full.slots[0].selected[0].inputDigest);
    assert.notEqual(revised.approvalDigest, full.approvalDigest);
    assertReapproval(full, prepared, [seat]);
    draft(3);
    draft(4);
    const newer = plan([seat]);
    assert.deepEqual(newer.blockers, []);
    assert.deepEqual(newer.slots[0].selected.slice(1), full.slots[0].selected.slice(0, 2));
    assert.notEqual(newer.approvalDigest, full.approvalDigest);
    assertReapproval(full, prepared, [seat]);
  } finally {
    execFileSync(process.execPath, [cli, "replay", "dispose", prepared.root], { env });
    assert.ok(!existsSync(prepared.root));
  }
  assert.throws(() => plan([seat], "--approved", out.approvalDigest), /reapproval/);
});

test("trial setup and blind judging reject changes to the primary, models, judge or verification command", t => {
  const { dir, root, git, env, plan, assertReapproval } = fixture(t);
  const clone = join(dir, "clone");
  git("clone", "-q", root, clone);
  git("-C", clone, "remote", "set-url", "origin", git("remote", "get-url", "origin"));
  const seat = { repo: "team/app", role: member, slot: "0", baseline: "route/gpt-4", candidates: ["route/claude-3"], verificationCommand: "make test" };
  const judge = "route/gemini-2";
  const before = plan([seat], "--judge", judge);
  assert.deepEqual(before.blockers, []);
  const run = plan([seat], "--judge", judge, "--approved", before.approvalDigest);
  t.after(() => execFileSync(process.execPath, [cli, "replay", "dispose", run.root], { env }));
  for (const [changes, model = judge, primary = root] of [
    [{}, judge, clone],
    [{ baseline: "other/vendor/gpt-5-20260601" }],
    [{ candidates: ["other/vendor/gpt-5-20260601"] }],
    [{}, "route/gemini-2:high"],
    [{ verificationCommand: "make check" }],
  ]) {
    const matrix = [{ ...seat, ...changes }];
    const args = ["--dir", primary, "--judge", model];
    const after = plan(matrix, ...args);
    assert.deepEqual(after.blockers, []);
    assert.equal(after.repos[0].primary, primary);
    assert.deepEqual(after.slots[0].selected, before.slots[0].selected);
    assert.notEqual(after.approvalDigest, before.approvalDigest);
    assertReapproval(before, run, matrix, ...args);
  }
  const invalidSlot = /Duplicate or unknown replay slot in matrix/;
  assert.throws(() => plan([seat, seat], "--judge", judge, "--approved", before.approvalDigest), invalidSlot);
  git("-C", clone, "remote", "set-url", "origin", "https://example.invalid/team/other.git");
  const args = ["--dir", clone, "--judge", judge];
  assert.throws(() => plan([seat], ...args), invalidSlot);
  assertReapproval(before, run, [seat], ...args);
});

test("removing the sibling checkout of a selected session blocks trial setup and blind judging", t => {
  const { dir, git, env, discover, plan, assertReapproval, writeCouncilSession } = fixture(t);
  const linked = join(dir, "linked");
  git("worktree", "add", "-q", "--detach", linked);
  writeCouncilSession(linked);
  const session = discover("--role", member).cases.find(c => c.provenance === "session-transcript");
  const matrix = [{ repo: "team/app", role: member, slot: "0", baseline: "route/gpt-4", candidates: ["route/claude-3"], caseIds: [session.id] }];
  const args = ["--judge", "route/gemini-2"];
  const before = plan(matrix, ...args);
  assert.deepEqual(before.blockers, []);
  assert.equal(before.slots[0].selected[0].id, session.id);
  const temp = env.TMPDIR;
  env.TMPDIR = linked;
  assert.throws(() => plan(matrix, ...args, "--approved", before.approvalDigest), /Replay temp location inside a source checkout/);
  env.TMPDIR = temp;
  const run = plan(matrix, ...args, "--approved", before.approvalDigest);
  t.after(() => execFileSync(process.execPath, [cli, "replay", "dispose", run.root], { env }));
  git("worktree", "remove", linked);
  const after = plan(matrix, ...args);
  assert.ok(!after.cases.some(c => c.id === session.id));
  assert.match(after.blockers.join(" "), /missing cases/);
  assert.equal(after.approvalDigest, undefined);
  assertReapproval(before, run, matrix, ...args);
});

test("an uncommitted draft keeps its case ID after sibling removal", t => {
  const { root, dir, git, discover } = fixture(t);
  const linked = join(dir, "linked");
  git("worktree", "add", "-q", "--detach", linked);
  const spec_path = join(linked, "service/doc/specs/draft.md");
  assert.ok(writeReplaySnapshot(join(root, ".git"), { ...snapshot, spec_path }));
  const draft = () => discover("--role", member).cases.find(c => c.provenance === "captured-snapshot");
  const before = draft();
  assert.equal(before.inputRefs.specPath, "service/doc/specs/draft.md");
  git("worktree", "remove", linked);
  assert.deepEqual(draft(), before);
});

test("retained snapshots and primary sessions keep their spec and council base after sibling removal", t => {
  const { root, dir, head, env, git, write, plan, writeCouncilSession } = fixture(t);
  const custom = "service/proposals/change.md";
  write(join(root, custom), "final");
  git("add", custom); git("commit", "-qm", "proposal");
  const linked = join(dir, "linked");
  git("worktree", "add", "-q", "--detach", linked);
  assert.ok(writeReplaySnapshot(join(root, ".git"), { ...snapshot, spec_path: join(linked, spec) }));
  writeCouncilSession(root, join(linked, custom));
  const seat = { repo: "team/app", role: member, slot: "0", baseline: "route/gpt-4", candidates: ["route/claude-3"] };
  const replay = (caseIds, ...args) => plan([{ ...seat, caseIds }], "--judge", "route/gemini-2", ...args);
  const defaults = replay();
  const retained = defaults.cases.filter(c => c.provenance !== "git-telemetry");
  assert.deepEqual(retained.map(c => c.provenance), ["captured-snapshot", "session-transcript"]);
  assert.equal(retained[1].inputRefs.baseSha, head);
  const ids = retained.map(c => c.id);
  const before = replay(ids);
  assert.deepEqual(before.blockers, []);
  git("worktree", "remove", linked);
  const after = replay();
  assert.deepEqual(after.cases, defaults.cases);
  assert.equal(after.approvalDigest, defaults.approvalDigest);
  const run = replay(ids, "--approved", before.approvalDigest);
  t.after(() => execFileSync(process.execPath, [cli, "replay", "dispose", run.root], { env }));
  assert.equal(run.groups.length, ids.length);
  for (const [group, { dispatch }] of run.groups.entries()) {
    for (const task of dispatch.tasks) {
      assert.equal(readFileSync(join(task.cwd, retained[group].inputRefs.specPath), "utf8"), "draft");
      write(task.output, "report");
    }
    const pair = replay(ids, "--approved", before.approvalDigest, "--pair", JSON.stringify({ root: run.root, group, candidate: 1 }));
    assert.equal(pair.dispatch.agent, "replay-judge");
  }
});

for (const change of ["worktree addition", "worktree removal", "background telemetry"]) {
  test(`trial setup and blind judging keep replay approval across ${change}`, t => {
    const { root, dir, env, git, write, discover, plan, writeCouncilSession } = fixture(t);
    const linked = join(dir, "linked");
    const caseIds = [discover("--role", member).cases[0].id];
    const seat = { repo: "team/app", role: member, slot: "0", baseline: "route/gpt-4", candidates: ["route/claude-3"], caseIds };
    const replay = (...args) => plan([seat], "--judge", "route/gemini-2", ...args);
    if (change === "worktree removal") {
      git("worktree", "add", "-q", "--detach", linked);
      writeCouncilSession(linked);
    }
    const before = replay();
    assert.deepEqual(before.blockers, []);
    if (change === "worktree addition") git("worktree", "add", "-q", "--detach", linked);
    if (change === "worktree removal") git("worktree", "remove", linked);
    if (change === "background telemetry") {
      const record = { schema: 1, run_id: "other", repo: seat.repo, spec: "doc/specs/other.md",
        derived: { personas: { [member]: { models: ["past/model"] } } } };
      write(join(root, "team/app/gauntlet/other.yaml"), JSON.stringify(record));
      git("add", "team"); git("commit", "-qm", "record");
      git("update-ref", "refs/telemetry/records", "HEAD"); git("reset", "-q", "--hard", "HEAD^");
    }
    const after = replay();
    const [oldSlot] = before.slots, [slot] = after.slots;
    assert.deepEqual(slot.selected, oldSlot.selected);
    if (change === "background telemetry") {
      assert.notEqual(slot.pooledRuns, oldSlot.pooledRuns);
      assert.notDeepEqual(slot.historyModels, oldSlot.historyModels);
    } else {
      assert.notDeepEqual(after.repos[0].roots, before.repos[0].roots);
      if (change === "worktree removal") {
        assert.deepEqual(oldSlot.omitted, { "session-transcript": 1 });
        assert.deepEqual(slot.omitted, {});
      }
    }
    assert.equal(after.approvalDigest, before.approvalDigest);
    const run = replay("--approved", before.approvalDigest);
    t.after(() => execFileSync(process.execPath, [cli, "replay", "dispose", run.root], { env }));
    for (const task of run.groups[0].dispatch.tasks) write(task.output, "report");
    if (change === "worktree removal") git("worktree", "add", "-q", "--detach", join(dir, "another"));
    const pair = replay("--approved", before.approvalDigest, "--pair", JSON.stringify({ root: run.root, group: 0, candidate: 1 }));
    assert.equal(pair.dispatch.agent, "replay-judge");
  });
}

test("check-plan separates missing inputs from rejections and accepts only the disposable spec", t => {
  const { root, env, write, git } = fixture(t);
  const plan = join(root, "plan.md");
  const check = () => JSON.parse(execFileSync(process.execPath, [cli, "replay", "check-plan",
    "--spec", join(root, spec), "--root", root, "--plan", plan], { env, encoding: "utf8" }));
  assert.equal(check().status, "unavailable");
  const text = `# Plan
**Spec:** ${spec}
**Verification:** npm test
---
## Wave 1 - Docs
### Task 1: Docs
**Files:**
- Modify: feature
**Tests:**
- none: docs
## Spec coverage
| anchor | requirement | owner |
|---|---|---|
| - | mechanical: docs | Task 1 |
`;
  for (const replacement of ["feature", `${spec} \u00a7 Design`, ""]) {
    write(plan, text.replace(spec, replacement));
    const rejected = check();
    assert.equal(rejected.status, "fail");
    assert.equal(rejected.findings[0].check, "input");
  }
  write(join(root, "../outside.txt"), "not part of the trial");
  for (const path of ["absent", "../outside.txt", "../*.txt"]) {
    write(plan, text.replace("Modify: feature", `Modify: ${path}`));
    assert.equal(check().status, "fail", path);
  }
  write(plan, text);
  assert.deepEqual(check(), { status: "pass", findings: [] });
  assert.equal(git("status", "--porcelain"), "?? plan.md");
});

test("explicit review patches stage only against a supplied base and never expose later HEAD repairs", async t => {
  const { prepareReplay, disposeReplay } = await import("./performance/replay-provision.mjs");
  const { discoverReplay } = await import("./performance/replay-discover.mjs");
  const { root, agent, git, write, base, invoke } = fixture(t);
  const before = "first\na\nb\nc\noriginal\n";
  write(join(root, "feature"), before);
  git("commit", "-qam", "case base");
  const caseBase = git("rev-parse", "HEAD");
  const after = before.replace("first", "second");
  write(join(root, "feature"), after);
  const patch = git("diff", "--binary") + "\n";
  // The repair is outside the patch context, so the patch still applies to HEAD.
  const repaired = before.replace("original", "post-fix-answer");
  write(join(root, "feature"), repaired);
  git("commit", "-qam", "repair");
  const index = readFileSync(join(root, ".git/index"));
  write(join(root, "pre.patch"), patch);
  const role = "wave-reviewer";
  const args = ["--dir", root, "--sessions-dir", agent, "--role", role];
  const review = ["--input", `spec:${join(root, spec)}`, "--input"];
  const diff = `diff:${join(root, "pre.patch")}`;
  const inputs = [...review, diff];
  const paired = [...review, `${diff},outcome=${git("rev-parse", "--short", "HEAD")}`];
  const payloads = new Map();
  const { cases } = await discoverReplay([...args, ...paired, ...inputs, "--input", `commit:${caseBase}`], payloads);
  const selected = cases.filter(c => c.provenance === "user-supplied");
  assert.equal(selected.length, 2);
  const run = prepareReplay({ slots: [{ role, baseline: "a/old", candidates: [], selected }] }, payloads);
  t.after(() => disposeReplay(run.root));
  for (const { id, dispatch } of run.groups) {
    const { cwd, task } = dispatch.tasks[0];
    const { base_sha } = payloads.get(id).inputs;
    if (base_sha === caseBase) {
      assert.equal(git("-C", cwd, "show", "HEAD:feature"), before.trim());
      assert.equal(git("-C", cwd, "show", ":feature"), after.trim());
      assert.match(task, /\*\*Head:\*\* WORKTREE/);
    } else {
      assert.equal(base_sha, undefined);
      const row = selected.find(c => c.id === id);
      assert.equal(row.validity, "verified-catch-rate");
      assert.equal(row.outcome_basis, "repair commit overlapping 1 reviewed file");
      assert.match(payloads.get(id).observed.repair_diff, /post-fix-answer/);
      assert.doesNotMatch(JSON.stringify({ row, task }), /post-fix-answer/);
      assert.equal(existsSync(join(cwd, "feature")), false);
      assert.equal(git("-C", cwd, "ls-tree", "HEAD", "feature"), "");
      assert.equal(readFileSync(join(cwd, "pre-fix.patch"), "utf8"), patch);
      assert.match(task, /No case-time base checkout.*pre-fix\.patch/);
      assert.doesNotMatch(task, /git diff/);
    }
  }
  assert.match(invoke(...args, ...inputs, "--input", `commit:${base}`).stderr, /does not apply/);
  assert.deepEqual(readFileSync(join(root, ".git/index")), index);
  assert.equal(readFileSync(join(root, "feature"), "utf8"), repaired);
});

test("approved parallel replay isolates all seven tasks, stages patches and removes partial trials", async t => {
  const { prepareReplay, disposeReplay, preparePair } = await import("./performance/replay-provision.mjs");
  const { discoverReplay } = await import("./performance/replay-discover.mjs");
  const { root: primary, git, head, write, env, agent } = fixture(t);
  write(join(primary, "feature"), "second");
  const diff_before = git("diff", "--binary") + "\n";
  git("commit", "-qam", "future answer");
  const original = git("worktree", "list", "--porcelain");
  const payloads = new Map();
  const chair = "spec-council-synthesizer";
  const member_critiques = [{ slug: "private-slug", text: "critique" }];
  assert.ok(writeReplaySnapshot(join(primary, ".git"), { ...snapshot, base_sha: head }));
  assert.ok(writeReplaySnapshot(join(primary, ".git"), { ...snapshot, base_sha: head, role: chair, inputs: { ...snapshot.inputs, member_critiques } }));
  const { cases } = await discoverReplay(["--dir", primary, "--sessions-dir", agent, "--role", member, "--role", chair], payloads);
  const slots = [member, chair, "wave-reviewer", "conformance-reviewer", "plan-writer", "implementer", "loop-implementer"].map(role => {
    const inputs = { base_sha: head, spec_before: "draft", task_requirements: `### Task 2: do work\nSpec: ${primary}/${spec}`, target: "2",
      ledger: `base: ${head}\niterations: 4\npending: 3 | home | ${head}\n| 2 | open | 0 | |\n## Decisions\nrow 2 done | secret answer`,
      origin_prompt: "exact\nprompt" };
    if (role.endsWith("-reviewer")) Object.assign(inputs, { diff_before, head_mode: "WORKTREE" });
    let id = role;
    if (role.startsWith("spec-council-")) id = cases.find(c => c.role === role && c.provenance === "captured-snapshot").id;
    else payloads.set(id, { primary, specPath: spec, inputs, observed: { repair_diff: "secret answer" } });
    return { role, slot: "default", baseline: "a/old", candidates: ["b/new:high"], selected: [{ id }] };
  });
  assert.throws(() => disposeReplay(prepareReplay({ slots: [], repos: [{ roots: [realpathSync(tmpdir())] }] }, payloads).root), /temp.*checkout/);
  const run = prepareReplay({ slots }, payloads);
  try {
    const dirs = new Set();
    for (const { dispatch } of run.groups) {
      assert.equal(dispatch.context, "fresh");
      assert.equal(dispatch.artifacts, false);
      assert.equal(dispatch.sessionDir, join(run.root, "sessions"));
      assert.deepEqual(dispatch.tasks.map(t => t.model), ["a/old", "b/new:high"]);
      for (const { cwd, agent, task, output, outputMode } of dispatch.tasks) {
        assert.ok(cwd.startsWith(run.root + "/"));
        dirs.add(cwd);
        const local = (...args) => execFileSync("git", args, { cwd, env, encoding: "utf8" }).trim();
        assert.equal(local("remote"), "");
        assert.equal(local("rev-list", "--count", "--all"), "1");
        assert.equal(readFileSync(join(cwd, spec), "utf8"), "draft");
        assert.equal(local("show", `HEAD:${spec}`), "draft");
        assert.ok(task.startsWith(`GAUNTLET_REPLAY_TRIAL: ${run.evalRunId}\n`));
        assert.ok(!task.includes(primary));
        assert.doesNotMatch(task, /secret answer/);
        if (agent.endsWith("-reviewer")) {
          assert.match(local("diff", "--cached"), /\+second/);
          assert.ok(output.startsWith(run.root + "/out/"));
          if (agent === "wave-reviewer") assert.match(task, /SCOPED_TEST_COMMANDS: none[\s\S]*\*\*Head:\*\* WORKTREE/);
          else assert.match(task, /Original prompt:\nexact\nprompt\nEnd original prompt/);
        } else {
          assert.equal(local("status", "--porcelain"), agent === "loop-implementer" ? "?? doc/" : "");
          if (agent.startsWith("spec-")) {
            assert.equal(readFileSync(join(cwd, "feature"), "utf8"), "first");
            assert.doesNotMatch(task, /No case-time checkout available/);
            assert.equal(outputMode, "file-only");
            assert.match(task, /AC definition: .*ac-classes.md/);
            if (agent.endsWith("synthesizer")) assert.match(task, /Member critiques.*\n.*\/in\//);
          } else if (agent === "plan-writer") assert.match(task, /Plan contract: .*plan-contract.md/);
          else if (agent === "implementer") {
            assert.match(task, /anchor: ### Task 2:/);
            assert.ok(readFileSync(/^planPath: (.+)$/m.exec(task)[1], "utf8").includes(join(cwd, spec)));
          } else {
            const ledger = readFileSync(/^ledger: (.+)$/m.exec(task)[1], "utf8");
            assert.ok(ledger.includes(`pending: 2 | home | ${local("rev-parse", "HEAD")}`));
            assert.doesNotMatch(ledger, /secret answer/);
            assert.ok(ledger.includes(`**Spec:** \`${spec}\``));
          }
        }
        local("commit", "--allow-empty", "-qm", "trial");
      }
    }
    assert.equal(dirs.size, 14);
    for (const [group, { trials }] of run.groups.entries()) {
      for (const [index, trial] of trials.entries()) {
        write(trial.work, `work ${index ? "two" : "one"} ${trial.work}`);
        if (trial.checks) write(trial.checks, `${index ? "pass" : "fail"} ${trial.work}`);
      }
      const verified = slots[group].role === "wave-reviewer";
      if (verified) slots[group].selected[0].judgeOutcomeRef = "paired";
      const { dispatch, baselineLabel } = preparePair({ root: run.root, group, candidate: 1 }, { slots, judge: "x/y" }, payloads);
      assert.ok(dispatch.task.includes(verified ? "verified-catch-rate" : "non-catch-rate"));
      const packet = readFileSync(join(dispatch.cwd, "case.json"), "utf8");
      assert.equal(packet.includes("secret answer"), verified);
      assert.doesNotMatch(packet, /private-slug/);
      const body = readFileSync(join(dispatch.cwd, `${baselineLabel}.md`), "utf8");
      assert.match(body, /work one/);
      assert.doesNotMatch(body, /gauntlet-replay/);
      if (group >= 4) assert.match(body, /fail/);
    }
  } finally { disposeReplay(run.root); }
  assert.ok(!existsSync(run.root));
  assert.throws(() => disposeReplay(primary));
  const before = readdirSync(dirname(run.root));
  payloads.get("wave-reviewer").inputs.diff_before = "broken patch";
  assert.throws(() => prepareReplay({ slots }, payloads), /patch/);
  assert.deepEqual(readdirSync(dirname(run.root)).filter(n => n.startsWith("gauntlet-replay-") && !before.includes(n)), []);
  assert.equal(git("worktree", "list", "--porcelain"), original);
  assert.equal(git("status", "--porcelain"), "");
});
