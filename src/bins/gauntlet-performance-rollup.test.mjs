import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { parse, stringify } from "yaml";
import { trackerRefs } from "../../extensions/lib/telemetry-branch.ts";
import { settlementItems } from "../../extensions/lib/telemetry-leg.ts";
import { aggregateCosts, renderCosts } from "./performance/costs.mjs";

const cli = new URL("./gauntlet-performance.mjs", import.meta.url).pathname;
const invoke = (file, args, env = process.env) => {
  const result = spawnSync(process.execPath, [file, ...(args[0] === "--dir" ? ["--all-versions"] : []), ...args], { cwd: args[1], encoding: "utf8", env, timeout: 30000 });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
};
const repo = "team/product";
const ticket = key => ({ kind: "ticket", key, outcome: "written" });
const pr = (key, ref) => ({ kind: "pr", key, ticket: ref, outcome: "approved" });
const leg = (skill, session, cost, items, ts = "2026-11-06T12:00:00Z") => ({ repo, skill, session, cost, items, ts, gauntlet_version: "8.2.1" });
const run = (run_id, cost, tickets) => ({ schema: 1, repo, spec: `${run_id}.md`, run_id, sessions: [run_id], tickets, derived: { phases: { implement: { tokens: { cost } } } } });
const corpus = records => {
  const dir = mkdtempSync(join(tmpdir(), "rollup-"));
  records.forEach((record, i) => writeFileSync(join(dir, `${i}.yaml`), stringify(record)));
  return dir;
};
const find = (rows, key, owner = repo) => rows.find(row => row.repo === owner && row.key === key);

test("major pools combine repos for the five-run council gate and retain each repo's costs", () => {
  const dir = corpus([
    ["9.0.0", repo, 1], ["9.1.0", repo, 3], ["9.1.1", "other/app", 0],
    ["9.1.1", "other/app"], ["9.2.0", "other/app"], ["8.0.0", repo], ["10.0.0", repo, 0], [undefined, repo],
  ].map(([version, owner, cost], i) => ({
    ...run(`run-${i}`, cost, []), repo: owner, status: "shipped", versions: { "pi-gauntlet": version },
    derived: {
      phases: { ship: { tokens: { cost } } },
      council: { members: { reviewer: { dispatches: 1 } }, chair: { model: "chair" } },
    },
  })));
  const digest = JSON.parse(invoke(cli, ["--dir", dir, "--json"]));
  assert.deepEqual(digest.by_version.map(g => [g.major, g.n, g.cost_total]), [
    ["8.x", 1, null], ["9.x", 5, 4], ["10.x", 1, 0], ["unknown", 1, null],
  ]);
  assert.deepEqual(digest.by_version[1].repos, ["other/app", repo]);
  assert.deepEqual(digest.by_repo.map(g => [g.major, g.repo, g.n, g.cost_total, g.cost.p50]), [
    ["8.x", repo, 1, null, null], ["9.x", "other/app", 3, 0, 0], ["9.x", repo, 2, 4, 2],
    ["10.x", repo, 1, 0, 0], ["unknown", repo, 1, null, null],
  ]);
  assert.deepEqual(digest.council.map(g => [g.major, g.runs, g.assessed]), [
    ["10.x", 1, false], ["9.x", 5, true], ["8.x", 1, false], ["unknown", 1, false],
  ]);
  const pooled = digest.council[1];
  assert.deepEqual(pooled.repos, { "other/app": 3, [repo]: 2 });
  assert.equal(pooled.chairs[0].runs, 5);
  assert.equal(pooled.flags[0].rule, "low_unique_applied");
  const text = invoke(cli, ["--dir", dir]);
  assert.match(text, /major: 9\.x   repos: other\/app=3, team\/product=2\nroster \(5 runs\)/);
  assert.match(text, /by repo\n[^\n]+\n8\.x[^\n]+\n9\.x\s+other\/app\s+3[^\n]+\n9\.x\s+team\/product\s+2/);
});

test("role history pools only proven assignments and keeps reviews with the whole dispatch bundle", () => {
  const agent = "conformance-reviewer";
  const model = "p/a:max";
  const dispatch = { kind: "dispatch", agent, model };
  const dir = corpus([
    [1, [], 0], [2, [dispatch, dispatch], 0], [2, [dispatch, { ...dispatch, model: undefined }], 0],
    [2, [dispatch, dispatch], 1], [2, [dispatch], 0], [2, [dispatch, { ...dispatch, model: "p/a:low" }], 0],
  ].map(([dispatches, events, events_dropped], i) => ({
    ...run(`r${i}`, 0, []), repo: i ? repo : "other/app", status: "shipped", events,
    versions: { "pi-gauntlet": `9.${i}.0` },
    derived: {
      events_dropped, phases: i ? {} : { ship: { model: "p/main" } },
      personas: {
        [agent]: { dispatches, models: [model], tokens: { input: 10, cache_read: 4, cost: 0.25 } },
        "spec-council-member": { dispatches: 2, models: ["p/z", model] },
        "loop-implementer": { dispatches: 2, models: ["p/z", "p/b"] },
        worker: { dispatches: 1 }, scout: { dispatches: 1, models: ["p/b"] },
      },
      reviews: { [agent]: { nonzero_exit: 1, findings: { blocker: 1, major: 0, minor: 2 } } },
    },
  })));
  const { roles: [{ roles }], runs } = JSON.parse(invoke(cli, ["--dir", dir, "--json"]));
  assert.deepEqual(roles.map(r => r.role), ["spec-council-member", "spec-council-synthesizer", agent,
    "wave-reviewer", "plan-writer", "loop-implementer", "implementer", "phase:brainstorm", "phase:plan",
    "phase:implement", "phase:verify", "phase:ship", "scout", "worker"]);
  assert.equal(roles[3].status, "no_runs");
  assert.equal(roles[3].runs, 0);
  assert.equal(roles[12].assignments[0].thinking, "unrecorded");
  assert.equal(roles[13].assignments[0].assignment, "unrecorded");
  for (const i of [0, 5]) {
    assert.equal(roles[i].assignments.length, 1);
    assert.equal(roles[i].assignments[0].assignment, "mixed");
    assert.equal(roles[i].assignments[0].dispatches, 12);
    assert.equal(roles[i].assignments[0].cost, null);
  }
  assert.deepEqual(roles[0].assignments[0].models, [model, "p/z"]);
  const { assignments, ...summary } = roles[2];
  assert.deepEqual(summary, { role: agent, kind: "persona", status: "recorded", runs: 6, shipped: 1, truncated: 5,
    per_repo: { [repo]: 5, "other/app": 1 } });
  assert.equal(assignments.length, 3);
  assert.deepEqual(assignments.find(a => a.assignment === "attributed"), {
    assignment: "attributed", model: "p/a", thinking: "max", runs: 2, shipped: 1, truncated: 1,
    per_repo: { [repo]: 1, "other/app": 1 }, dispatches: 3, tokens: 28, cost: 0.5,
    reviews: { nonzero_exit: 2, findings: { blocker: 2, major: 0, minor: 4 } },
  });
  const incomplete = assignments.find(a => a.assignment === "unrecorded");
  assert.deepEqual([incomplete.runs, incomplete.dispatches, incomplete.reviews.nonzero_exit], [3, 6, 3]);
  const mixed = assignments.find(a => a.assignment === "mixed");
  assert.deepEqual([mixed.models, mixed.reviews.findings.minor], [["p/a:low", model], 2]);
  for (const field of ["personas", "reviews", "events", "events_dropped"]) assert.ok(!(field in runs[0]));
  const text = invoke(cli, ["--dir", dir]);
  assert.match(text, /conformance-reviewer.*other\/app=1.*team\/product=5/);
  assert.match(text, /attributed.*p\/a:max.*dispatches=3.*nonzero_exit=2/);
  assert.match(text, /wave-reviewer.*no_runs/);
});

test("leg-only major pools distinguish pooled skill spend from persona assignments", () => {
  const dir = corpus([
    run("legacy", 0, []),
    { ...leg("gatekeep-pr", "a", 2, []), models: ["p/b"], tokens: { input: 30 } },
    { ...leg("gatekeep-pr", "b", 1, []), models: ["p/a", "p/b"], tokens: { output: 20 } },
    leg("check-delivery", "c", 0, []),
    { ...leg("shape-ticket", "d", 3, []), gauntlet_version: "10.0.0" },
  ]);
  const { roles } = JSON.parse(invoke(cli, ["--dir", dir, "--json"]));
  assert.deepEqual(roles.map(g => g.major), ["8.x", "10.x", "unknown"]);
  assert.deepEqual(roles.map(g => g.roles.filter(r => r.status === "unmeasured_leg").map(r => r.role)),
    [["pr-gatekeeper", "delivery-checker"], ["leg:shape-ticket"], []]);
  assert.deepEqual(roles[0].roles.at(-2), { role: "pr-gatekeeper", kind: "leg", skill: "gatekeep-pr",
    status: "unmeasured_leg", legs: 2, per_repo: { [repo]: 2 }, models: ["p/a", "p/b"], tokens: 50, cost: 3 });
  assert.match(invoke(cli, ["--dir", dir]), /pr-gatekeeper.*unmeasured_leg.*legs=2.*tokens=50.*cost=3.00/);
});

test("ticket and PR costs join runs, split batches and isolate repos in text and JSON", () => {
  const dir = corpus([
    run("one", 6, ["#1", "#2"]), run("two", 3, ["team/product#1"]),
    leg("shape-ticket", "shape", 2, [ticket("#1"), ticket(undefined)]),
    leg("check-delivery", "delivery", 2, [ticket("https://example.test/team/product/issues/1"), ticket("#2")]),
    leg("gatekeep-pr", "z", 4, [pr("#10@aaaa", "#1"), pr("#11@bbbb", "#1")], "2026-11-07T12:00:00Z"),
    leg("gatekeep-pr", "a", 1, [pr("#10@cccc", "#1")], "2026-11-07T12:00:00Z"),
    leg("gatekeep-pr", "orphan", 3, [pr("#12@dddd")]),
    leg("gatekeep-pr", "no-run", 1, [pr("#13@eeee", "#3")]),
    run("unjoined", 5, []),
    { ...run("one", 99, ["#1"]), repo: "other/product" },
    { ...leg("shape-ticket", "legacy", 7, [ticket("OLD-1")]), repo: undefined },
  ]);
  const digest = JSON.parse(invoke(cli, ["--dir", dir, "--json"]));
  assert.deepEqual(JSON.parse(invoke(new URL("../../bin/gauntlet-performance.mjs", import.meta.url).pathname, ["--dir", dir, "--json"])), digest);
  const one = find(digest.tickets, `${repo}#1`);
  assert.deepEqual([one.shape, one.run, one.gatekeep, one.delivery, one.total], [1, 6, 5, 1, 13]);
  const two = find(digest.tickets, `${repo}#2`);
  assert.deepEqual([two.shape, two.run, two.gatekeep, two.delivery, two.total], [null, 3, null, 1, 4]);
  const ten = find(digest.prs, `${repo}#10`);
  assert.deepEqual([ten.run, ten.round_costs, ten.total], [3, [1, 2], 6]);
  assert.deepEqual(ten.rounds.map(round => round.session), ["a", "z"]);
  assert.equal(find(digest.prs, `${repo}#11`).run, 3);
  assert.equal(find(digest.prs, `${repo}#12`).run, null);
  assert.equal(find(digest.prs, `${repo}#13`).run, null);
  assert.equal(find(digest.tickets, "other/product#1", "other/product").run, 99);
  assert.equal(find(digest.tickets, "OLD-1", "unknown repo").shape, 7);
  assert.deepEqual(digest.unattributed.map(row => [row.key, row.total]).sort(), [[`${repo}#12`, 3], ["shape", 1], ["unjoined", 5]].sort());
  const text = invoke(cli, ["--dir", dir]);
  assert.match(text, /ticket\s+rounds\s+shape\s+run\s+gatekeep\s+delivery\s+total/);
  assert.match(text, /PR\s+rounds\s+run\s+round 1\s+round 2\s+total/);
  assert.match(text, /team\/product#2\s+0\s+-\s+3\.00\s+-\s+1\.00\s+4\.00/);
  assert.match(text, /team\/product#13\s+1\s+-\s+1\.00\s+-\s+1\.00/);
  assert.match(text, /costs: batch and multi-ticket records are split equally across their items; the rounding remainder lands on the last row/);
});

test("three-way shares stay unrounded in JSON and conserve cents across keyed and unattributed rows", () => {
  const dir = corpus([
    leg("shape-ticket", "mixed", 1, [ticket("#1"), ticket("#2"), ticket(undefined)]),
    run("split", 1, ["#1", "#2", "#3"]),
    leg("gatekeep-pr", "batch", 1, [pr("#10@aa", "#3"), pr("#11@bb", "#3"), pr("#12@cc", "#3")]),
    leg("check-delivery", "empty", 2, []),
  ]);
  const digest = JSON.parse(invoke(cli, ["--dir", dir, "--json"]));
  assert.equal(find(digest.tickets, `${repo}#1`).shape, 1 / 3);
  assert.equal(find(digest.unattributed, "mixed").shape, 1 / 3);
  assert.equal(find(digest.unattributed, "empty").delivery, 2);
  assert.equal(find(digest.prs, `${repo}#10`).run, 1 / 9);
  const text = invoke(cli, ["--dir", dir]);
  assert.match(text, /mixed\s+0\.34\s+-\s+-\s+-\s+0\.34/);
  assert.match(text, /team\/product#3\s+0\s+-\s+0\.34\s+1\.00\s+-\s+1\.34/);
  assert.match(text, /team\/product#12\s+1\s+0\.12\s+0\.34\s+0\.46/);
});

for (const [batch, displayed, adjustment = 0] of [
  [0.01, [0.01, 0]],
  [0.02, [0.01, 0.01, 0, 0]],
  [-0.03, [-0.01, -0.01, -0.01]],
  [4, [-1, 2], -3],
  [2, [-1, 1], -2],
]) {
  test(`${batch} batch with ${adjustment} adjustment conserves signed displayed shares without rounding JSON shares`, () => {
    const items = displayed.map((_, i) => ticket(`#${i + 1}`));
    const legs = [leg("shape-ticket", "penny", batch, items)];
    if (adjustment) legs.push(leg("shape-ticket", "refund", adjustment, [items[0]]));
    const costs = aggregateCosts([], legs);
    const total = batch + adjustment;
    const shares = items.map((_, i) => batch / items.length + (i === 0 ? adjustment : 0));
    assert.deepEqual(costs.tickets.map(row => [row.shape, row.total]), shares.map(share => [share, share]));
    const rows = renderCosts(costs).split("\n").filter(line => line.includes(`${repo}#`))
      .map(line => line.trim().split(/\s+/).slice(3));
    for (const column of [0, 4]) {
      assert.ok(rows.every((row, i) => Number(row[column]) * Math.sign(shares[i]) >= 0), "displayed costs must follow each share's sign");
      assert.equal(rows.reduce((sum, row) => sum + Number(row[column]), 0), total);
    }
    assert.deepEqual(rows, displayed.map(cost => [cost.toFixed(2), "-", "-", "-", cost.toFixed(2)]));
    assert.deepEqual(costs.tickets.map(row => row.total), shares, "rendering leaves JSON shares unrounded");
  });
}

test("linked PR run conserves rounded ticket totals when the residual exceeds eligible cells", () => {
  const refs = ["#1", "#2", "#3"];
  const costs = aggregateCosts(
    refs.map(ref => ({ row: { repo, run_id: ref, tickets: [ref], cost: 0.006 } })),
    [leg("gatekeep-pr", "linked", 0, refs.map(ref => pr("#10@aaaa", ref)))],
  );
  const before = JSON.stringify(costs);
  let text;
  assert.doesNotThrow(() => { text = renderCosts(costs); });
  const rows = text.split("\n").map(line => line.trim().split(/\s+/));
  const cells = key => rows.find(row => row[1] === `${repo}${key}`);
  const ticketRuns = refs.map(ref => Number(cells(ref)[4]));
  assert.deepEqual(ticketRuns, [0.01, 0.01, 0.01]);
  assert.equal(cells("#10")[3], "0.03");
  assert.equal(Number(cells("#10")[3]), ticketRuns.reduce((sum, cost) => sum + cost, 0));
  assert.equal(JSON.stringify(costs), before, "rendering leaves JSON shares unrounded");
  assert.ok(Math.abs(JSON.parse(before).prs[0].run - 0.018) < 1e-12);
});

test("fractional records for one ticket aggregate before text rounding", () => {
  const dir = corpus([
    leg("shape-ticket", "first", 0.004, [ticket("#1")]),
    leg("shape-ticket", "second", 0.004, [ticket("#1")]),
    run("first", 0.004, ["#1"]), run("second", 0.004, ["#1"]),
    leg("gatekeep-pr", "first", 0.004, [pr("#10@aa", "#1")]),
    leg("gatekeep-pr", "second", 0.004, [pr("#10@bb", "#1")]),
  ]);
  for (const file of [cli, new URL("../../bin/gauntlet-performance.mjs", import.meta.url).pathname]) {
    const digest = JSON.parse(invoke(file, ["--dir", dir, "--json"]));
    const row = find(digest.tickets, `${repo}#1`);
    assert.equal(row.shape, 0.008);
    assert.equal(row.run, 0.008);
    const text = invoke(file, ["--dir", dir]);
    const cells = text.split("\n").find(line => line.includes(`${repo}#1`)).trim().split(/\s+/);
    const components = [row.shape, row.run, row.gatekeep].map(cost => cost.toFixed(2));
    assert.deepEqual(cells.slice(3), [...components, "-", components.reduce((sum, cost) => sum + Number(cost), 0).toFixed(2)]);
    const pull = find(digest.prs, `${repo}#10`);
    const prCells = text.split("\n").find(line => line.includes(`${repo}#10`)).trim().split(/\s+/);
    const prComponents = [pull.run, ...pull.round_costs].map(cost => cost.toFixed(2));
    assert.deepEqual(prCells.slice(3), [...prComponents, prComponents.reduce((sum, cost) => sum + Number(cost), 0).toFixed(2)]);
  }
});

test("seal and settlement share tracker refs without treating ordinary URLs as tickets", () => {
  for (const [text, expected] of [
    ["gh-12", "#12"], ["E-12345", "E-12345"], ["#12", "#12"],
    ["team/product#12", "team/product#12"],
    ["https://example.test/team/product/issues/12", "https://example.test/team/product/issues/12"],
    ["https://linear.app/team/issue/ENG-12/title", "https://linear.app/team/issue/ENG-12/title"],
  ]) {
    assert.deepEqual(trackerRefs(`Refs (${text}), then ${text}.`), [expected]);
    assert.equal(settlementItems("shape-ticket", `gauntlet: done settled\n${expected}: written`)[0].key, expected);
  }
  assert.deepEqual(trackerRefs("Docs https://example.test/guide and https://example.test/#12"), []);
});

test("rollup splits run cost only across spec, branch, subject and trailer bindings", () => {
  const root = mkdtempSync(join(tmpdir(), "rollup-seal-"));
  const env = { ...process.env, GIT_CONFIG_GLOBAL: join(root, "config"), GIT_CONFIG_NOSYSTEM: "1", GIT_AUTHOR_NAME: "test", GIT_AUTHOR_EMAIL: "test@example.test", GIT_COMMITTER_NAME: "test", GIT_COMMITTER_EMAIL: "test@example.test", PI_CODING_AGENT_DIR: join(root, "agent") };
  writeFileSync(env.GIT_CONFIG_GLOBAL, "");
  mkdirSync(env.PI_CODING_AGENT_DIR);
  const git = (...args) => {
    const result = spawnSync("git", ["-C", root, "-c", "commit.gpgsign=false", ...args], { encoding: "utf8", env });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git("init", "-b", "main");
  git("init", "--bare", join(root, "origin.git"));
  git("remote", "add", "origin", "https://example.test/team/product.git");
  git("config", `url.${join(root, "origin.git")}.insteadOf`, "https://example.test/team/product.git");
  git("commit", "--allow-empty", "-m", "base #999");
  git("switch", "-c", "feature/ENG-2");
  const spec = "doc/specs/2026-11-06-gh-1-example.md";
  mkdirSync(join(root, "doc/specs"), { recursive: true });
  writeFileSync(join(root, spec), "**Ticket:** https://linear.app/team/issue/ENG-6/title\n\nSee #90 for context.\n");
  git("add", spec);
  git("commit", "-m", "Apply MOD-025 and PRC-019 (refs #3, team/product#4) (#247)",
    "-m", "See #91 and L13-36 for GPT-6 details.",
    "-m", "Refs: https://example.test/team/product/issues/5, org/repo#4063");
  writeFileSync(join(root, spec), "**Ticket:** #92\n");
  const pending = join(root, ".git/gauntlet/telemetry", spec.replace(/md$/, "yaml"));
  mkdirSync(join(root, ".git/gauntlet/telemetry/doc/specs"), { recursive: true });
  writeFileSync(pending, stringify({ schema: 1, spec, branch: "feature/ENG-2", run_id: "sealed", status: "in_progress", created_at: "2026-11-06T00:00:00Z", sessions: ["session"], accumulators: { session: { phases: { implement: { tokens: { input: 1, output: 1, cache_read: 0, cache_write: 0, cost: 6 } } } } } }));
  invoke(new URL("./gauntlet-telemetry-seal.mjs", import.meta.url).pathname, ["--worktree", root, "--option", "pr", "--base", "main", "--spec", spec], env);
  const record = parse(git("show", `refs/telemetry/records:team/product/gauntlet/${spec.replace(/md$/, "yaml")}`));
  assert.equal(record.repo, repo);
  assert.deepEqual(record.tickets, ["https://linear.app/team/issue/ENG-6/title", "#1", "ENG-2", "#3", "team/product#4", "https://example.test/team/product/issues/5"]);
  const digest = JSON.parse(invoke(cli, ["--dir", corpus([record]), "--json"]));
  assert.equal(digest.tickets.length, 6);
  assert.ok(digest.tickets.every(row => row.run === 1));
});
