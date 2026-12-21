#!/usr/bin/env node
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { lintReferences } from "./gauntlet-tree-lint.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const claude = process.env.CLAUDE_BIN || join(root, "node_modules/.bin/claude");
const scratch = mkdtempSync(join(tmpdir(), "gauntlet-claude-smoke-"));
console.log(`Claude plugin smoke artifacts: ${scratch}`);
const expectedSkills = ["shape-ticket", "gatekeep-pr", "check-delivery", "chase-bug", "linear", "forge-skill", "housekeeping"]
  .map((name) => `gauntlet:${name}`).sort();
const housekeepingFrontmatter = readFileSync(join(root, "skills/housekeeping/SKILL.md"), "utf8").split("---")[1];
assert.match(housekeepingFrontmatter, /^disable-model-invocation: true$/m, "housekeeping must remain human-only");
const candidateMarketplace = JSON.parse(readFileSync(join(root, ".claude-plugin/marketplace.json"), "utf8"));
const manifestPath = join(root, ".claude-plugin/plugin.json");
const candidateManifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : null;
const personas = execFileSync("git", ["ls-files", "agents"], { cwd: root, encoding: "utf8" })
  .trim().split("\n").map((p) => `gauntlet:${p.slice(7, -3)}`).sort();
const files = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean);

function fixture(name) {
  const dir = join(scratch, name);
  const source = join(dir, "marketplace.git");
  const home = join(dir, "home");
  const work = join(dir, "dummy-repo");
  for (const p of [source, home, work]) mkdirSync(p, { recursive: true });
  const env = {
    PATH: process.env.PATH, HOME: home, TMPDIR: tmpdir(),
    CLAUDE_CONFIG_DIR: join(home, ".claude"),
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: "1",
    GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: join(home, ".gitconfig"),
    GIT_TERMINAL_PROMPT: "0",
  };
  function run(command, args, cwd = work) {
    return execFileSync(command, args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 60000 });
  }
  function git(...args) { return run("git", ["-C", source, ...args]); }
  function commit() {
    git("add", ".");
    git("-c", "user.name=smoke", "-c", "user.email=smoke@example.invalid", "-c", "commit.gpgsign=false", "commit", "-qm", "fixture");
  }
  for (const file of files) {
    const dest = join(source, file);
    mkdirSync(dirname(dest), { recursive: true });
    cpSync(join(root, file), dest);
  }
  run("git", ["init", "-q", "-b", "main", source]);
  run("git", ["init", "-q", "-b", "main", work]);
  const json = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  function configure(variant, version) {
    const mp = structuredClone(candidateMarketplace);
    const entry = mp.plugins[0];
    entry.version = version;
    let manifest = structuredClone(candidateManifest);
    if (variant === "baseline") {
      manifest = null;
      entry.strict = false;
      entry.agents = [];
    } else if (variant === "conflict") {
      entry.strict = false;
    } else if (variant === "skills-in-manifest") {
      manifest.skills = entry.skills;
      delete entry.skills;
    }
    json(join(source, ".claude-plugin/marketplace.json"), mp);
    const path = join(source, ".claude-plugin/plugin.json");
    if (manifest) json(path, manifest);
    else rmSync(path, { force: true });
    commit();
  }
  function install() {
    // Exercise Git clone/cache/update, not Claude's live-directory shortcut, without a network server.
    const url = "https://gauntlet-smoke.invalid/marketplace.git";
    run("git", ["config", "--global", `url.${pathToFileURL(source).href}.insteadOf`, url]);
    run(claude, ["plugin", "marketplace", "add", url]);
    run(claude, ["plugin", "install", "gauntlet@pi-gauntlet"]);
  }
  function installed() {
    return JSON.parse(readFileSync(join(env.CLAUDE_CONFIG_DIR, "plugins/installed_plugins.json"), "utf8"))
      .plugins["gauntlet@pi-gauntlet"][0];
  }
  async function inventory(label) {
    // Stop at the real runtime's init event, before any model response. No real credentials or model calls.
    const child = spawn(claude, ["-p", "Reply OK", "--verbose", "--output-format", "stream-json",
      "--no-session-persistence", "--strict-mcp-config", "--mcp-config", '{"mcpServers":{}}'], {
      cwd: work, env: { ...env, ANTHROPIC_API_KEY: "dummy-loader-test", ANTHROPIC_BASE_URL: "http://127.0.0.1:1" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "", stderr = "", pending = "", init;
    const timer = setTimeout(() => child.kill("SIGKILL"), 30000);
    child.stderr.on("data", (data) => { stderr += data; });
    child.stdout.on("data", (data) => {
      stdout += data;
      pending += data;
      let end;
      while ((end = pending.indexOf("\n")) !== -1) {
        const line = pending.slice(0, end);
        pending = pending.slice(end + 1);
        let event;
        try { event = JSON.parse(line); } catch { continue; }
        if (event.type === "system" && event.subtype === "init") {
          init = event;
          child.kill("SIGTERM");
        }
      }
    });
    await new Promise((resolve, reject) => { child.on("error", reject); child.on("close", resolve); }).finally(() => clearTimeout(timer));
    writeFileSync(join(dir, `${label}.jsonl`), stdout);
    writeFileSync(join(dir, `${label}.stderr`), stderr);
    assert.ok(init, `Claude emitted no init event: ${stderr}\n${stdout}`);
    return init;
  }
  return { configure, install, installed, inventory, run, source, work };
}

function assertPortable(init) {
  assert.ok(init.plugins.some((p) => p.source === "gauntlet@pi-gauntlet"), "gauntlet plugin failed to load");
  assert.deepEqual(init.agents.filter((n) => n.startsWith("gauntlet:")).sort(), [], "pi personas leaked into Claude");
  assert.deepEqual(init.skills.filter((n) => n.startsWith("gauntlet:")).sort(), expectedSkills, "Claude skill allowlist changed");
  assert.ok(init.agents.includes("general-purpose"), "native helper unavailable");
  assert.ok(init.tools.includes("Task") || init.tools.includes("Agent"), "native helper dispatch unavailable");
}

console.log(execFileSync(claude, ["--version"], { encoding: "utf8" }).trim());
const fresh = fixture("fresh");
fresh.configure("candidate", "1.0.1");
fresh.install();
assertPortable(await fresh.inventory("candidate"));
assert.equal(fresh.installed().version, "1.0.1", "versionless manifest must use marketplace version");
const cache = fresh.installed().installPath;
for (const skill of ["chase-bug", "shape-ticket", "housekeeping"]) {
  const adapter = realpathSync(join(cache, "skills", skill, "scripts/rules_walk.py"));
  const walker = join(dirname(adapter), "../../../bin/gauntlet-rules-walk.mjs");
  assert.ok(statSync(walker).isFile(), `${skill}: missing cached rules walker at ${walker}`);
}
const portableFiles = candidateMarketplace.plugins[0].skills.map(dir => `${dir.replace(/^\.\//, "")}/**/*.md`);
assert.deepEqual(lintReferences(cache, portableFiles), [], "broken file references in installed skills");
console.log("PASS: fresh Git-marketplace install loads zero pi agents and exactly seven portable skills with working file references");

function readInstalledLink(file, label) {
  const caller = join(cache, "skills", file);
  const text = readFileSync(caller, "utf8");
  const href = text.match(new RegExp(`\\[${label}\\]\\(([^)#]+)\\)`))?.[1];
  assert.ok(href, `${file}: missing ${label} link`);
  const instructions = readFileSync(join(dirname(caller), href), "utf8");
  assert.doesNotMatch(instructions, /\bphase_tracker\s*\(/, `${file}: ${label} requires pi`);
  return instructions;
}

for (const [file, wordSource, cleanup] of [
  ["chase-bug/hotfix.md", "Hotfix landing and hotfix pull request", "Return file deletion recipe"],
  ["gatekeep-pr/reference/fix-wave.md", "Gatekeep fix row or helper", "Return file recipes"],
  ["housekeeping/reference/fix.md", "Housekeeping class commit"],
]) {
  assert.ok(readInstalledLink(file, "commit message").includes(`| ${wordSource} |`), `${file}: missing ${wordSource} recipe`);
  if (cleanup) {
    const shell = readInstalledLink(file, cleanup).match(/<!-- return-delete-shell -->\s*```bash\n([\s\S]*?)\n```/)?.[1];
    assert.ok(shell, `${file}: missing deletion recipe`);
    const returnFile = join(scratch, "worker return.md");
    writeFileSync(returnFile, "result\n");
    fresh.run("bash", ["-eu", "-c", `RETURN_FILE=$1\n${shell}`, "cleanup", returnFile]);
    assert.ok(!existsSync(returnFile), `${file}: return file survived cleanup`);
  }
}
console.log("PASS: all three installed callers read their commit rules, and both cleanup links delete a return file without pi");

fresh.run("git", ["-c", "user.name=smoke", "-c", "user.email=smoke@example.invalid", "commit", "--allow-empty", "-qm", "fixture"]);
const tree = join(scratch, "disposable linked worktree");
for (const file of ["chase-bug/hotfix.md", "gatekeep-pr/reference/cleanup.md", "housekeeping/reference/fix.md"]) {
  const instructions = readInstalledLink(file, "worktree removal");
  assert.doesNotMatch(instructions, /\b(?:subagent|gauntlet_setting|phase_tracker|plan_tracker)\b/, `${file}: worktree removal requires pi`);
  const shell = instructions.match(/<!-- worktree-remove-shell -->\s*```bash\n([\s\S]*?)\n```/)?.[1];
  assert.ok(shell, `${file}: missing worktree removal block`);
  fresh.run("git", ["worktree", "add", "-q", "--detach", tree]);
  const result = fresh.run("env", [`RM_FROM=${fresh.work}`, `RM_TREE=${tree}`, "RM_COMMAND=", "RM_FORCE=1", "RM_HOOK_CHECK=", "bash", "-c", shell]);
  assert.equal(result.trimEnd(), `worktree-removal: removed ${tree}`, file);
  assert.ok(!existsSync(tree), `${file}: linked worktree survived cleanup`);
}
console.log("PASS: all three installed worktree removal links remove a linked worktree with plain bash and no pi tools");

const caller = "skills/chase-bug/hotfix.md";
appendFileSync(join(cache, caller), "\n[Missing diagram](../gauntlet/missing.svg)\n");
assert.deepEqual(lintReferences(cache, portableFiles), [`${caller}: ../gauntlet/missing.svg`], "check links in the installed copy");

const upgrade = fixture("upgrade");
upgrade.configure("baseline", "1.0.0");
upgrade.install();
const before = await upgrade.inventory("before");
assert.deepEqual(before.agents.filter((n) => n.startsWith("gauntlet:")).sort(), personas);
assert.throws(() => assertPortable(before), /pi personas leaked/);
const oldPath = upgrade.installed().installPath;
upgrade.configure("candidate", "1.0.1");
upgrade.run(claude, ["plugin", "marketplace", "update", "pi-gauntlet"]);
upgrade.run(claude, ["plugin", "update", "gauntlet@pi-gauntlet"]);
const updated = upgrade.installed();
assert.equal(updated.version, "1.0.1");
assert.notEqual(updated.installPath, oldPath, "upgrade must replace the cached plugin");
assert.deepEqual(JSON.parse(readFileSync(join(updated.installPath, ".claude-plugin/plugin.json"), "utf8")), candidateManifest);
assertPortable(await upgrade.inventory("after"));
console.log("PASS: cached upgrade replaces marketplace version and removes the reproduced agent leak");

for (const variant of ["conflict", "skills-in-manifest"]) {
  const control = fixture(variant);
  control.configure(variant, "1.0.1");
  control.install();
  const init = await control.inventory(variant);
  assert.throws(() => assertPortable(init), variant === "conflict" ? /plugin failed to load/ : /allowlist changed/);
  console.log(`PASS: inventory assertions reject ${variant}`);
}
