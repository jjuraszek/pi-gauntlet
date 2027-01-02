import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const branch = new URL("../../extensions/lib/telemetry-branch.ts", import.meta.url).href;
const extension = new URL("../../extensions/telemetry.ts", import.meta.url).href;
const settings = new URL("../../extensions/lib/gauntlet-settings.ts", import.meta.url).href;
const ref = "refs/telemetry/records";
const prefix = "team/product/gauntlet/";
const installedVersion = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).version;
const record = (name) => `schema: 1\nrepo: team/product\nversions: {pi-gauntlet: ${installedVersion}}\nspec: doc/specs/${name}.md\nrun_id: ${name}\nstatus: shipped\ncreated_at: 2026-01-01\nshipped_at: 2026-01-02\nderived:\n  modified_files: [code.txt]\n`;

function fixture(central = false) {
  const scratch = mkdtempSync(join(tmpdir(), "telemetry-readers-"));
  let root = join(scratch, "product");
  const remote = join(scratch, "remote.git");
  const agent = join(scratch, "agent");
  mkdirSync(root); mkdirSync(agent);
  const env = { ...process.env, PI_SUBAGENT_DEPTH: "0", PI_CODING_AGENT_DIR: agent,
    GIT_CONFIG_GLOBAL: join(scratch, "gitconfig"), GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "test", GIT_AUTHOR_EMAIL: "test@example.test", GIT_COMMITTER_NAME: "test", GIT_COMMITTER_EMAIL: "test@example.test" };
  writeFileSync(env.GIT_CONFIG_GLOBAL, "");
  const run = (binary, args, extra = {}) => {
    const r = spawnSync(binary, args, { cwd: root, env: { ...env, ...extra }, encoding: "utf8", timeout: 45_000 });
    assert.equal(r.status, 0, `${binary} ${args.join(" ")}: ${r.stderr}`);
    return r;
  };
  const git = (...args) => run("git", args).stdout.trim();
  git("init", "-b", "main"); git("init", "--bare", remote);
  git("remote", "add", "origin", "https://example.test/team/product.git");
  git("config", `url.${remote}.insteadOf`, "https://example.test/team/product.git");
  const write = (path, text) => { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); };
  write("code.txt", "code\n");
  for (const name of ["a", "b"]) write(`doc/specs/${name}.md`, "# Zephyr widget\n\n**Goal:** zephyr widget\n");
  git("add", "."); git("-c", "commit.gpgsign=false", "commit", "-m", "initial");
  const configure = (enabled = true) => write(".pi/settings.json", JSON.stringify({ gauntlet: { telemetry: { enabled, ...(central ? { remote } : {}) } } }));
  configure();
  const target = central ? remote : "origin";
  const evaluate = (code, extra) => run(process.execPath, ["--no-warnings", "--experimental-loader", new URL("../../extensions/test-support/pi-stubs.mjs", import.meta.url).pathname, "--input-type=module", "--eval", code], extra);
  const sync = (names) => JSON.parse(evaluate(`import { syncTelemetryBranch } from ${JSON.stringify(branch)}; console.log(JSON.stringify(syncTelemetryBranch(process.cwd(), new Map(${JSON.stringify(names.map((name) => [`${prefix}doc/specs/${name}.yaml`, record(name)]))}), ${JSON.stringify(target)})));`).stdout);
  const read = (extra) => JSON.parse(evaluate(`import { readTelemetryBranch } from ${JSON.stringify(branch)}; console.log(JSON.stringify(readTelemetryBranch(process.cwd(), { remote: ${JSON.stringify(target)}, prefix: ${JSON.stringify(prefix)} })));`, extra).stdout);
  const consumer = (name, extra) => {
    if (name === "guard") return evaluate(`
      import register, { realDeps } from ${JSON.stringify(extension)};
      import { extractGauntletSection, resolveTelemetry, planDirsFor } from ${JSON.stringify(settings)};
      const handlers = new Map(), notices = [];
      const telemetry = resolveTelemetry(extractGauntletSection(JSON.parse((await import('node:fs')).readFileSync('.pi/settings.json', 'utf8'))).block);
      register({ on: (name, fn) => handlers.set(name, [...(handlers.get(name) ?? []), fn]), sendMessage: m => notices.push(m.content) }, { ...realDeps, settings: () => ({ telemetry, specDirs: ['doc/specs'], planDirs: planDirsFor(['doc/specs']), errors: [], versions: {} }) });
      const ctx = { cwd: process.cwd(), sessionManager: { getSessionId: () => 'reader', getBranch: () => [] }, ui: { notify: text => notices.push(text) } };
      const emit = async (name, event) => {
        let result;
        for (const handler of handlers.get(name) ?? []) {
          const next = await handler(event, ctx);
          if (name === 'tool_call' && next) {
            result = next;
            if (result.block) return result;
          }
        }
        return result;
      };
      await emit('session_start', {});
      const phases = Object.fromEntries(['brainstorm', 'plan', 'implement', 'verify', 'ship'].map(p => [p, { status: p === 'brainstorm' ? 'in_progress' : 'pending' }]));
      await emit('tool_result', { toolName: 'phase_tracker', isError: false, details: { action: 'start', phases } });
      const results = [];
      for (const spec of ['a', 'b', 'a']) results.push(await emit('tool_call', { toolName: 'write', input: { path: 'doc/specs/' + spec + '.md' } }));
      console.log(JSON.stringify({ results, notices }));
    `, extra);
    const cli = new URL(`./gauntlet-${name}.mjs`, import.meta.url).pathname;
    return run(process.execPath, [cli, ...(name === "performance" ? ["--json"] : ["--read", "--phrase", "zephyr widget"])], extra);
  };
  const freshClone = () => {
    git("push", "origin", "main");
    const clone = join(scratch, "reader");
    git("clone", "--branch", "main", remote, clone);
    root = clone;
    git("remote", "set-url", "origin", "https://example.test/team/product.git");
    git("config", `url.${remote}.insteadOf`, "https://example.test/team/product.git");
    configure();
  };
  return { scratch, root, remote, target, env, run, git, write, configure, sync, read, consumer, freshClone };
}

for (const central of [false, true]) {
  for (const consumer of ["performance", "spec-index", "guard"]) {
    test(`${consumer} refreshes ${central ? "configured remote" : "origin"}, serves cached records offline and warns once`, () => {
      const f = fixture(central);
      assert.equal(f.sync(["a", "b"]).ok, true);
      f.freshClone();
      const fetchSpec = "+refs/heads/*:refs/remotes/origin/*";
      assert.equal(f.git("config", "--get-all", "remote.origin.fetch"), fetchSpec);
      assert.equal(f.git("for-each-ref", "refs/telemetry/"), "", "a default clone must not fetch telemetry");
      const branches = f.git("branch", "--list", "--all");
      const check = (result) => {
        if (consumer === "performance") assert.deepEqual(JSON.parse(result.stdout).runs.map(r => r.run_id).sort(), ["a", "b"]);
        else if (consumer === "spec-index") {
          const rows = result.stdout.split("\n").filter(line => line.startsWith("files\t")).map(line => line.split("\t"));
          assert.deepEqual(rows.map(row => row[1]).sort(), ["doc/specs/a.md", "doc/specs/b.md"]);
          for (const row of rows) assert.equal(row[2], "code.txt");
        } else assert.deepEqual(JSON.parse(result.stdout).results.map(r => r?.block), [true, true, true]);
      };
      const trace = join(f.scratch, "online.trace");
      const online = f.consumer(consumer, { GIT_TRACE: trace });
      check(online);
      assert.equal((readFileSync(trace, "utf8").match(/built-in: git fetch /g) ?? []).length, 1);
      assert.equal(f.git("rev-parse", `refs/telemetry/fetched/${central ? "telemetry" : "origin"}`), f.git("--git-dir", f.remote, "rev-parse", ref));
      assert.equal(f.git("branch", "--list", "--all"), branches, "refresh must not create local or remote-tracking branches");
      assert.equal(f.git("config", "--get-all", "remote.origin.fetch"), fetchSpec);
      f.git("config", `url.${join(f.scratch, "missing.git")}.insteadOf`, central ? f.remote : "https://example.test/team/product.git");
      if (!central) f.git("config", "--unset-all", `url.${f.remote}.insteadOf`);
      const offline = f.consumer(consumer);
      check(offline);
      const warning = consumer === "guard" ? JSON.parse(offline.stdout).notices.join("\n") : offline.stderr;
      assert.match(warning, /(?:fetch|refresh).*failed/i);
      assert.equal((warning.match(/(?:warning:|telemetry guard unavailable:)/g) ?? []).length, 1);
      f.git("update-ref", "-d", `refs/telemetry/fetched/${central ? "telemetry" : "origin"}`);
      const empty = f.consumer(consumer);
      if (consumer === "performance") assert.equal(JSON.parse(empty.stdout).runs.length, 0);
      else if (consumer === "guard") assert.deepEqual(JSON.parse(empty.stdout).results, [null, null, null]);
      else assert.doesNotMatch(empty.stdout, /^files\t/m);
      assert.match(consumer === "guard" ? JSON.parse(empty.stdout).notices.join("\n") : empty.stderr, consumer === "performance" ? /no published or local telemetry history found/ : /no telemetry ref fetched yet/);
    });
  }
}

test("performance includes pending telemetry without publishing it to a reachable origin", () => {
  const f = fixture();
  assert.equal(f.sync(["a"]).pushed, true);
  const published = f.git("--git-dir", f.remote, "rev-parse", ref);
  f.git("remote", "set-url", "--push", "origin", join(f.scratch, "offline.git"));
  assert.equal(f.sync(["b"]).pushed, false);
  f.git("config", "--unset-all", "remote.origin.pushurl");
  const pending = f.git("rev-parse", ref);
  assert.notEqual(pending, published);
  const trace = join(f.scratch, "performance.trace");
  const settingsDir = join(f.root, ".pi");
  const before = statSync(settingsDir, { bigint: true }).mtimeNs;
  const tree = f.git("status", "--porcelain");
  const digest = JSON.parse(f.consumer("performance", { GIT_TRACE: trace }).stdout);
  assert.equal(statSync(settingsDir, { bigint: true }).mtimeNs, before, "not even a transient settings lock");
  assert.equal(f.git("status", "--porcelain"), tree);
  assert.doesNotMatch(readFileSync(trace, "utf8"), /built-in: git push /);
  assert.equal(f.git("--git-dir", f.remote, "rev-parse", ref), published);
  assert.equal(f.git("rev-parse", ref), pending);
  assert.deepEqual(digest.runs.map(r => r.run_id).sort(), ["a", "b"]);
  assert.equal(digest.targets[0].published_prefix_records, 1);
  assert.equal(digest.targets[0].local_ahead_records, 1);
});

for (const rejected of [false, true]) {
  test(`refresh ${rejected ? "retains" : "pushes and refetches"} every pending record and reads only the fetched ref`, () => {
    const f = fixture();
    f.git("remote", "set-url", "--push", "origin", join(f.scratch, "offline.git"));
    assert.equal(f.sync(["a"]).ok, false);
    assert.equal(f.sync(["b"]).ok, false);
    const offline = f.read();
    assert.deepEqual(offline.records, []);
    assert.match(offline.warning, /no telemetry ref fetched yet/);
    f.git("config", "--unset-all", "remote.origin.pushurl");
    if (rejected) writeFileSync(join(f.remote, "hooks/pre-receive"), "#!/bin/sh\necho denied >&2\nexit 1\n", { mode: 0o755 });
    const result = f.read();
    assert.equal(result.records.length, rejected ? 0 : 2);
    if (rejected) assert.match(result.warning, /telemetry: not pushed/);
    else {
      assert.equal(result.warning, undefined);
      assert.deepEqual(result.records.map(r => r.bytes), [record("a"), record("b")]);
    }
    assert.equal(f.git("ls-tree", "-r", "--name-only", ref).split("\n").length, 2);
  });
}

test("explicit paths retain cwd, deduplicate linked worktrees and skip working-tree YAML even under bare roots", () => {
  const f = fixture(true);
  assert.equal(f.sync(["a"]).pushed, true);
  const linked = join(f.scratch, "linked");
  f.git("worktree", "add", "--detach", linked);
  f.write("fixtures/not-telemetry.yaml", record("bad"));
  const other = fixture();
  assert.equal(other.sync(["b"]).pushed, true);
  writeFileSync(join(f.scratch, "bare.yaml"), record("bare"));
  const trace = join(f.scratch, "additive.trace");
  const cli = new URL("./gauntlet-performance.mjs", import.meta.url).pathname;
  const result = f.run(process.execPath, [cli, "--dir", `fixtures,${linked},${other.root}`, "--dir", f.scratch, "--json"], { GIT_TRACE: trace });
  const d = JSON.parse(result.stdout);
  assert.deepEqual(d.runs.map(r => r.run_id), ["a", "b", "bare"]);
  assert.deepEqual(d.targets.map(t => t.source), ["cwd", "explicit", "explicit"]);
  assert.equal((readFileSync(trace, "utf8").match(/built-in: git fetch /g) ?? []).length, 2);
  assert.doesNotMatch(readFileSync(trace, "utf8"), /git push /);
  f.configure(false);
  const disabled = spawnSync(process.execPath, [cli, "--json"], { cwd: linked, encoding: "utf8", env: f.env });
  assert.match(JSON.parse(disabled.stdout).warnings.join(" "), /team\/product: telemetry disabled in settings/);
});

test("local precedence applies to parsed identities, not shared record paths", () => {
  const f = fixture();
  const leg = cost => JSON.stringify({ skill: "shape-ticket", session: "s", ts: "t", repo: "team/product", gauntlet_version: installedVersion, cost, items: [{ kind: "ticket", key: "#1", outcome: "written" }] });
  for (const pending of [false, true]) {
    if (pending) f.git("remote", "set-url", "--push", "origin", join(f.scratch, "offline.git"));
    const rows = [[`${prefix}a.yaml`, record(pending ? "b" : "a")], [`${prefix}same.yaml`, record("same").replace("shipped", pending ? "abandoned" : "shipped")], ["team/product/shape-ticket/leg.yaml", leg(pending ? 2 : 1)]];
    const result = f.run(process.execPath, ["--input-type=module", "--eval", `import { syncTelemetryBranch } from ${JSON.stringify(branch)}; console.log(syncTelemetryBranch(process.cwd(), new Map(${JSON.stringify(rows)})).pushed)`]);
    assert.equal(result.stdout.trim(), String(!pending));
  }
  const d = JSON.parse(f.consumer("performance").stdout);
  assert.deepEqual(d.runs.map(r => r.run_id), ["a", "b", "same"]);
  assert.equal(d.runs[2].status, "abandoned");
  assert.equal(d.tickets[0].rounds[0].cost, 2);
});

test("disabled consumers do no branch IO", () => {
  const f = fixture();
  f.configure(false);
  for (const consumer of ["performance", "spec-index", "guard"]) {
    const log = join(f.scratch, `${consumer}.trace`);
    // Guarantee a trace exists even if the disabled guard never invokes git.
    writeFileSync(log, "");
    f.consumer(consumer, { GIT_TRACE: log });
    assert.doesNotMatch(readFileSync(log, "utf8"), /git (?:fetch|push|ls-tree|cat-file)/);
  }
});

test("unreachable refresh is bounded by the git runner timeout", () => {
  const f = fixture();
  const shim = join(f.scratch, "shim"); mkdirSync(shim);
  writeFileSync(join(shim, "git"), `#!${process.execPath}\nif (process.argv[2] === 'fetch') setTimeout(() => {}, 60000); else { const r = require('node:child_process').spawnSync('git', process.argv.slice(2), { env: { ...process.env, PATH: ${JSON.stringify(f.env.PATH)} }, encoding: 'utf8' }); process.stdout.write(r.stdout); process.stderr.write(r.stderr); process.exit(r.status ?? 1); }\n`, { mode: 0o755 });
  const start = Date.now();
  const result = f.read({ PATH: `${shim}:${f.env.PATH}` });
  assert.ok(Date.now() - start < 15000, "fetch must stop at the 10-second bound");
  assert.deepEqual(result.records, []);
  assert.match(result.warning, /timed out/);
});
