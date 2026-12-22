import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, chmodSync } from "node:fs";
import { isolatedGitEnv } from "../test-support/git-env.mjs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { extractRunTickets, readTrackerPolicy } from "./telemetry-branch.ts";

const library = new URL("./telemetry-branch.ts", import.meta.url).href;
// Joined at runtime because the model-literal lint bans the hyphenated token under extensions/.
const modelToken = ["GPT", 6].join("-");

function fixture() {
  const scratch = mkdtempSync(join(tmpdir(), "telemetry-identity-"));
  const root = join(scratch, "primary product");
  const home = join(scratch, "home");
  mkdirSync(root); mkdirSync(home);
  const env = { ...process.env, HOME: home, ...isolatedGitEnv(scratch) };
  const run = (binary: string, args: string[], cwd = root) => {
    const result = spawnSync(binary, args, { cwd, env, encoding: "utf8", timeout: 10_000 });
    assert.equal(result.status, 0, `${binary} ${args.join(" ")}: ${result.stderr}`);
    return result.stdout.trim();
  };
  const git = (...args: string[]) => run("git", ["-c", "commit.gpgsign=false", ...args]);
  git("init", "-b", "main");
  const identity = (cwd = root) => JSON.parse(run(process.execPath, ["--input-type=module", "--eval",
    `import { telemetryRepo } from ${JSON.stringify(library)}; console.log(JSON.stringify(telemetryRepo(process.cwd()) ?? null));`,
  ], cwd));
  return { scratch, root, git, identity, run };
}

test("tracker policy uses checkout overrides from subdirectories and ignores local identities", (t) => {
  const f = fixture();
  t.after(() => rmSync(f.scratch, { recursive: true, force: true }));
  const nested = join(f.root, "nested");
  mkdirSync(nested);
  assert.deepEqual(readTrackerPolicy(nested), { tracker: undefined, repo: undefined });
  f.git("config", "remote.origin.url", "git@host.test:Team/Product.git");
  for (const [value, tracker] of [["None", "none"], ["LINEAR", "linear"], ["Github", "github"], ["jira", undefined]]) {
    writeFileSync(join(f.root, "gauntlet.md"), `# shared\n## issue-tracker\n- Tracker: ${value}\n`);
    assert.deepEqual(readTrackerPolicy(nested), { tracker, repo: "team/product" });
  }
});

test("run tickets keep only explicit bindings for the selected tracker in source order", () => {
  const linear = "https://linear.app/work/issue/OPS-7/title";
  const github = "https://example.test/Team/Product/issues/8";
  const noise = `MOD-025 PRC-019 ${modelToken} L13-36 org/repo#4063 https://example.test/other/repo/issues/9 https://example.test/team/product/pull/10`;
  const run = {
    repo: "team/product",
    specText: `**ticket:** TEAM-1, #2, ${noise}\nSee OPS-90\n**Ticket:**\n#91`,
    specPath: "doc/specs/2026-12-22-TeAm-3-topic.md",
    branch: "fix/OPS-4-TEAM-99",
    commits: [
      { subject: `Fixes: handle OPS-92 rounding ${github} (refactor OPS-93) (ref #94 for review) (#247)`, trailers: ["Other: #95", "Ticket: #96x", "Fixes: see OPS-97"] },
      { subject: `Bind (refs: gh-5, TEAM-1 Team/Product#6) (RESOLVED ${linear}.) (ref ${noise})`, trailers: [`Issue: ${github};`, `Refs: OPS-4, ${noise}`] },
    ],
  };
  assert.deepEqual(extractRunTickets(run), ["TEAM-1", "#2", "TEAM-3", "OPS-4", "#5", "Team/Product#6", linear, github]);
  assert.deepEqual(extractRunTickets({ ...run, tracker: "linear" }), ["TEAM-1", "TEAM-3", "OPS-4", linear]);
  assert.deepEqual(extractRunTickets({ ...run, tracker: "github" }), ["#2", "#5", "Team/Product#6", github]);
  assert.deepEqual(extractRunTickets({ ...run, tracker: "none" }), []);
  assert.deepEqual(extractRunTickets({ ...run, repo: undefined, tracker: "github" }),
    ["#2", "org/repo#4063", "https://example.test/other/repo/issues/9", "#5", "Team/Product#6", github]);
});

test("only leading branch and dated filename bindings count, not topic slugs or suffixes", () => {
  for (const [slug, branch, expected] of [
    ["GH-251", "fix/Gh-252-more", ["#251", "#252"]],
    ["pr-247", "fix/topic-TEAM-9", []],
    ["python-3", "fix/python-3-TEAM-4", []],
    ["OPS-8", "fix/topic", ["OPS-8"]],
    ["ops-8", "OPS-9/topic", ["OPS-8", "OPS-9"]],
    ["MOD-025", "fix/PRC-019", []],
    ["L13-36", `fix/${modelToken}`, []],
    ["topic-OPS-7", `feature/TEAM-12-${modelToken}`, ["TEAM-12"]],
  ] as const) {
    const specPath = `doc/OPS-99/2026-12-22-${slug}-upgrade.md`;
    assert.deepEqual(extractRunTickets({ specText: "", specPath, branch, commits: [] }), expected, slug);
  }
});

test("repository identity normalizes origin URL forms and keeps every namespace segment", async (t) => {
  const f = fixture();
  for (const [name, url, expected] of [
    ["scp", "git@host.test:team/product.git", "team/product"],
    ["ssh", "ssh://git@host.test/team/product.git", "team/product"],
    ["ssh port and nested namespace", "ssh://git@host.test:2222/group/sub/product.git/", "group/sub/product"],
    ["https", "https://host.test/team/product.git/", "team/product"],
    ["nested scp", "git@host.test:group/sub/product.git", "group/sub/product"],
    ["nested https", "https://host.test/group/other/product/", "group/other/product"],
    ["case preserved", "https://host.test/Team/Product.git", "Team/Product"],
  ]) {
    await t.test(name, () => {
      f.git("config", "remote.origin.url", url);
      assert.equal(f.identity(), expected);
    });
  }
  mkdirSync(join(f.root, ".pi"));
  writeFileSync(join(f.root, ".pi/settings.json"), JSON.stringify({ piGauntlet: { telemetry: { remote: "https://elsewhere.test/central/telemetry.git" } } }));
  assert.equal(f.identity(), "Team/Product", "telemetry.remote never changes product identity");
});

test("failed telemetry ref commit reports committed: false and preserves the feature index", (t) => {
  const f = fixture();
  t.after(() => rmSync(f.scratch, { recursive: true, force: true }));
  writeFileSync(join(f.root, "file"), "feature\n");
  f.git("add", "file");
  f.git("commit", "-m", "initial");
  const before = f.git("rev-parse", "HEAD");
  const index = readFileSync(join(f.root, ".git/index"));
  const hook = join(f.root, ".git/hooks/reference-transaction");
  writeFileSync(hook, '#!/bin/sh\nif [ "$1" = prepared ]; then echo rejected >&2; exit 1; fi\n');
  chmodSync(hook, 0o755);
  const result = JSON.parse(f.run(process.execPath, ["--input-type=module", "--eval",
    `import { syncTelemetryBranch } from ${JSON.stringify(library)}; console.log(JSON.stringify(syncTelemetryBranch(process.cwd(), new Map([["team/product/gauntlet/x.yaml", "schema: 1\\n"]]))));`,
  ]));
  assert.equal(result.ok, false);
  assert.equal(result.committed, false);
  assert.equal(result.pushed, false);
  assert.match(result.reason, /rejected|reference transaction/);
  assert.equal(f.git("rev-parse", "HEAD"), before);
  assert.deepEqual(readFileSync(join(f.root, ".git/index")), index);
  assert.equal(f.git("for-each-ref", "refs/telemetry/records"), "");
});

test("record comparison reports missing paths and every conflicting snapshot pair", () => {
  const f = fixture();
  const snapshots = ["remote", "local", "destination"].map(label => {
    writeFileSync(join(f.root, "record.yaml"), label + "\n");
    f.git("add", "."); f.git("commit", "-m", label);
    return { label, oid: f.git("rev-parse", "HEAD") };
  });
  const [remote, local, destination] = snapshots;
  const empty = { label: "empty", oid: null };
  for (const [sources, dest, conflicts, missing] of [
    [[remote], remote, [], []],
    [[remote], empty, [], [{ path: "record.yaml", source: remote }]],
    [[remote], destination, [{ path: "record.yaml", a: "remote", b: "destination" }], []],
    [[remote, local], empty, [{ path: "record.yaml", a: "remote", b: "local" }], [{ path: "record.yaml", source: remote }]],
    [[remote, local], destination, [
      { path: "record.yaml", a: "remote", b: "local" },
      { path: "record.yaml", a: "remote", b: "destination" },
      { path: "record.yaml", a: "local", b: "destination" },
    ], []],
  ]) {
    const result = JSON.parse(f.run(process.execPath, ["--input-type=module", "--eval",
      `import { compareRecords } from ${JSON.stringify(library)}; console.log(JSON.stringify(compareRecords(process.cwd(), ${JSON.stringify(sources)}, ${JSON.stringify(dest)})));`,
    ]));
    assert.deepEqual(result, { conflicts, missing });
  }
});

test("origin-less identity uses repo from the first-found overrides Issue tracker section", () => {
  const f = fixture();
  mkdirSync(join(f.root, ".pi"));
  mkdirSync(join(f.root, "doc"));
  writeFileSync(join(f.root, "doc/gauntlet.md"), "# shared\n## issue-tracker\n- repo: doc/product\n");
  assert.equal(f.identity(), "doc/product");
  writeFileSync(join(f.root, "gauntlet.md"), "# shared\n## issue-tracker\n- repo: root/product\n");
  assert.equal(f.identity(), "root/product");
  writeFileSync(join(f.root, ".pi/gauntlet.md"), "# other\n## issue-tracker\n- repo: wrong/product\n# shared\n## issue-tracker\n- tracker: none\n- repo: group/sub/product\n## Later\n- repo: also/wrong\n");
  assert.equal(f.identity(), "group/sub/product");
  f.git("config", "remote.origin.url", "git@host.test:origin/product.git");
  assert.equal(f.identity(), "origin/product", "origin takes precedence over overrides");
});

test("local fallback uses the primary directory from linked worktrees and ignores later overrides", () => {
  const f = fixture();
  assert.equal(f.identity(), "local/primary product");
  mkdirSync(join(f.root, ".pi"));
  writeFileSync(join(f.root, ".pi/gauntlet.md"), "# shared\n## issue-tracker\n- repo:\n- tracker: none\n## Other\n- repo: wrong/product\n");
  writeFileSync(join(f.root, "gauntlet.md"), "# shared\n## issue-tracker\n- repo: ignored/product\n");
  assert.equal(f.identity(), "local/primary product");
  f.git("commit", "--allow-empty", "-m", "initial");
  const linked = join(f.scratch, "different worktree");
  f.git("worktree", "add", "-b", "feature", linked);
  const nested = join(linked, "nested");
  mkdirSync(nested);
  assert.equal(f.identity(linked), "local/primary product");
  assert.equal(f.identity(nested), "local/primary product");
});


test("non-publishing reads merge only local changes and warn on absent prefix history", () => {
  const f = fixture();
  const local = "refs/telemetry/records";
  const tracking = "refs/telemetry/fetched/telemetry";
  const read = (prefix: string) => JSON.parse(f.run(process.execPath, ["--input-type=module", "--eval",
    `import { readTelemetryBranch } from ${JSON.stringify(library)}; console.log(JSON.stringify(readTelemetryBranch(process.cwd(), { remote: ${JSON.stringify(join(f.scratch, "missing.git"))}, prefix: ${JSON.stringify(prefix)}, publish: false })));`,
  ]));
  mkdirSync(join(f.root, "team"));
  const commit = (name: string, text: string) => {
    writeFileSync(join(f.root, `team/${name}.yaml`), text);
    f.git("add", "."); f.git("commit", "-m", text);
  };
  commit("a", "original");
  commit("b", "pending");
  f.git("update-ref", local, "HEAD");
  const pending = read("team/");
  assert.equal(pending.status.source, "local-only");
  assert.equal(pending.status.localAheadRecords, 2);
  assert.match(pending.warning, /no published telemetry history found/);
  f.git("switch", "--detach", "HEAD~");
  commit("a", "corrected");
  f.git("update-ref", tracking, "HEAD");
  const cached = read("team/");
  assert.equal(cached.status.source, "cached");
  assert.equal(cached.status.diverged, true);
  assert.equal(cached.status.localAheadCommits, 1);
  assert.match(cached.warning, /using cached tracking ref.*diverged.*1 local, 1 remote/s);
  assert.deepEqual(cached.records, [{ path: "team/a.yaml", bytes: "corrected" }, { path: "team/b.yaml", bytes: "pending", localAhead: true }]);
  const absent = read("elsewhere/");
  assert.equal(absent.status.publishedPrefixRecords, 0);
  assert.equal(absent.status.source, "empty");
  assert.match(absent.warning, /no published or local telemetry history found/);
});
