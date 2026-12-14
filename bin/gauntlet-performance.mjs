#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/bins/gauntlet-performance.mjs
import { existsSync as existsSync3, readdirSync, readFileSync as readFileSync2 } from "node:fs";
import { homedir } from "node:os";
import { basename as basename2, join as join4 } from "node:path";

// extensions/lib/checkout.ts
import { execFileSync } from "node:child_process";
import { existsSync as existsSync2, realpathSync, statSync } from "node:fs";
import { dirname, join as join2, resolve } from "node:path";

// extensions/lib/overrides.ts
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
var locations = [".pi/gauntlet.md", "gauntlet.md", "doc/gauntlet.md"];
var disk = { exists: existsSync, readFile: (path) => readFileSync(path, "utf8") };
function readSharedSection(root, section, fs = disk) {
  const path = locations.map((file) => join(root, file)).find((file) => fs.exists(file));
  if (!path) return "";
  const lines = [];
  let shared = false, selected = false, fence = "";
  for (const line of (fs.readFile(path) ?? "").split(/\r?\n/)) {
    if (fence) {
      if (line.match(/^ {0,3}(`+|~+)[\t ]*$/)?.[1].startsWith(fence)) fence = "";
    } else {
      fence = line.match(/^ {0,3}(`{3,}|~{3,})/)?.[1] ?? "";
      const heading = /^(#{1,2})[\t ]+(.*)$/.exec(line);
      if (heading) {
        const [, level, name] = heading;
        if (selected || shared && level === "#") break;
        if (level === "#") shared = name.trim() === "shared";
        else selected = shared && name.trim() === section;
        continue;
      }
    }
    if (selected) lines.push(line);
  }
  return lines.join("\n");
}

// extensions/lib/checkout.ts
var CHECKOUT_ARGS = ["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir", "--git-common-dir"];
var stripTrailingNewline = (s) => s.replace(/\r?\n$/, "");
var parseGitPath = (r) => {
  if (r.code !== 0) return void 0;
  const value = stripTrailingNewline(r.stdout);
  return value || void 0;
};
var checkoutPartArgs = (flag) => ["rev-parse", "--path-format=absolute", flag];
function parseCheckout(r) {
  if (r.code !== 0) return void 0;
  const lines = stripTrailingNewline(r.stdout).split(/\r?\n/);
  if (lines.length !== 3 || !lines[0]) return void 0;
  return { toplevel: lines[0], isPrimary: lines[1] === lines[2] };
}
var isDir = (p) => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};
function nearestExistingDir(absPath) {
  let p = absPath;
  while (!(existsSync2(p) && isDir(p))) {
    const parent = dirname(p);
    if (parent === p) return p;
    p = parent;
  }
  return p;
}
var JJ_ROOT_ARGS = ["root"];
function parseJjRoot(r) {
  if (r.code !== 0) return void 0;
  const toplevel = stripTrailingNewline(r.stdout);
  if (!toplevel) return void 0;
  return { toplevel, isPrimary: isDir(join2(toplevel, ".jj", "repo")) };
}
function checkoutOfSync(absPath, git = gitSync, jj = jjSync) {
  const cwd = nearestExistingDir(absPath);
  const r = git(CHECKOUT_ARGS, cwd);
  const g = parseCheckout(r);
  if (g) return { ...g, via: "git" };
  if (r.code === 0) {
    const toplevel = parseGitPath(git(checkoutPartArgs("--show-toplevel"), cwd));
    const gitDir = toplevel ? parseGitPath(git(checkoutPartArgs("--git-dir"), cwd)) : void 0;
    const commonDir = gitDir ? parseGitPath(git(checkoutPartArgs("--git-common-dir"), cwd)) : void 0;
    if (toplevel && gitDir && commonDir) return { toplevel, isPrimary: gitDir === commonDir, via: "git" };
  }
  const j = parseJjRoot(jj(JJ_ROOT_ARGS, cwd));
  return j ? { ...j, via: "jj" } : void 0;
}
var commandSync = (bin, diagnostic = false) => (args, cwd) => {
  try {
    const stdout = execFileSync(bin, args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", diagnostic ? "pipe" : "ignore"],
      timeout: 5e3,
      env: diagnostic ? { ...process.env, LC_ALL: "C" } : void 0
    });
    return { code: 0, stdout };
  } catch (e) {
    const { status, stderr } = e;
    return { code: typeof status === "number" ? status : 1, stdout: "", ...diagnostic && { stderr } };
  }
};
var gitSync = commandSync("git");
var jjSync = commandSync("jj");
var safeRealpath = (p) => {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
};
var gitBranch = (cwd, git) => {
  const r = git(["branch", "--show-current"], cwd);
  if (r.code !== 0) return null;
  const branch = r.stdout.trim();
  return branch || null;
};
var firstPorcelainWorktree = (r) => {
  if (r.code !== 0) return void 0;
  const sep = r.stdout.includes("\0") ? "\0" : /\r?\n/;
  for (const record of r.stdout.split(sep)) {
    if (record.startsWith("worktree ")) {
      const p = record.slice("worktree ".length);
      if (p) return p;
    }
  }
  return void 0;
};
function resolvePrimaryCheckout(sessionCwd, git = gitSync, jj = jjSync) {
  const checkout = checkoutOfSync(sessionCwd, git, jj);
  if (checkout?.via === "git") {
    const canonicalToplevel = safeRealpath(checkout.toplevel);
    let primaryPath = canonicalToplevel;
    if (!checkout.isPrimary) {
      const z = git(["worktree", "list", "--porcelain", "-z"], canonicalToplevel);
      const first = firstPorcelainWorktree(z.code === 0 ? z : git(["worktree", "list", "--porcelain"], canonicalToplevel));
      if (first) primaryPath = safeRealpath(first);
    }
    return { path: primaryPath, branch: gitBranch(primaryPath, git) };
  }
  if (checkout?.via === "jj" && checkout.isPrimary) {
    return { path: safeRealpath(checkout.toplevel), branch: null };
  }
  return { path: safeRealpath(sessionCwd), branch: null };
}
function parseCloneUrl(value) {
  if (/\s|\\/.test(value)) return null;
  let host, path;
  if (/^(ssh|https?|git):\/\//.test(value)) {
    if (/^\w+:\/\/\//.test(value)) return null;
    try {
      const url = new URL(value);
      host = url.hostname;
      path = url.pathname.slice(1);
      if (url.search || url.hash) return null;
    } catch {
      return null;
    }
  } else {
    if (value.includes("://") || /^[a-z]:\//i.test(value)) return null;
    const scp = /^(?:[^@/:\s]+@)?([^/:\s]+):([^\s]+)$/.exec(value);
    if (!scp) return null;
    [, host, path] = scp;
  }
  path = path.replace(/\/+$/, "").replace(/\.git$/, "");
  const name = path.split("/").at(-1);
  if (!host || !name || host === "." || host === ".." || name === "." || name === "..") return null;
  return { name, identity: `${host}/${path}`.toLowerCase() };
}
function resolveDeclaredSiblings(primary) {
  const section = readSharedSection(primary, "siblings");
  return [...section.matchAll(/^- sibling:([^\n]*)$/gm)].map(([line, raw]) => {
    const url = raw.trim();
    const parsed = parseCloneUrl(url);
    if (!parsed) return { line, url, status: "invalid-config" };
    const path = join2(dirname(primary), parsed.name);
    const sibling = { line, url, path, ...parsed };
    if (!existsSync2(path)) return { ...sibling, status: "not-found" };
    if (safeRealpath(path) === safeRealpath(primary)) return { ...sibling, status: "equals-home" };
    const top = parseGitPath(gitSync(["rev-parse", "--show-toplevel"], path));
    if (top !== safeRealpath(path)) return { ...sibling, status: "not-a-checkout" };
    const origin = gitSync(["config", "--get", "remote.origin.url"], path);
    if (origin.code !== 0) return { ...sibling, status: "no-origin" };
    const actual = parseCloneUrl(origin.stdout.trim());
    return { ...sibling, status: !actual ? "unparseable-origin" : actual.identity === parsed.identity ? "found" : "wrong-repo" };
  });
}
var probeGit = commandSync("git", true);
function resolveRepoTargets({ cwd, rawPaths }) {
  const targets = [];
  const warnings = [];
  const seen = /* @__PURE__ */ new Set();
  const add2 = (path, source) => {
    if (!existsSync2(path)) return void warnings.push(`${path}: not found`);
    if (!isDir(path)) return void warnings.push(`${path}: not a directory`);
    let outside = false;
    const co = checkoutOfSync(path, (args, dir) => {
      const result = probeGit(args, dir);
      outside = result.code === 128 && /^fatal: not a git repository \(or any (?:of the )?parent/.test(result.stderr ?? "");
      return result;
    });
    if (co?.via !== "git") {
      if (!outside || co || source === "sibling") return void warnings.push(`${path}: cannot confirm Git checkout`);
      if (source === "cwd") {
        if (!rawPaths.length) warnings.push(`no repository found at ${cwd}`);
        return;
      }
      const canonical = safeRealpath(path);
      if (!seen.has(canonical)) targets.push({ kind: "dir", path: canonical, source });
      seen.add(canonical);
      return;
    }
    const root = co.toplevel;
    let primary = root;
    try {
      primary = resolvePrimaryCheckout(root).path || root;
    } catch {
    }
    primary = safeRealpath(primary);
    if (!seen.has(primary)) targets.push({ kind: "git", root, primary, source });
    seen.add(primary);
    return primary;
  };
  const home = add2(cwd, "cwd");
  if (home && !rawPaths.length) {
    for (const sibling of resolveDeclaredSiblings(home)) {
      if (sibling.status === "found") add2(sibling.path, "sibling");
      else warnings.push(`${sibling.line}: ${sibling.status}`);
    }
  }
  for (const raw of rawPaths) {
    const paths = existsSync2(resolve(cwd, raw)) ? [raw] : raw.split(",").map((p) => p.trim()).filter(Boolean);
    for (const path of paths) add2(resolve(cwd, path), "explicit");
  }
  return { targets, warnings };
}

// src/bins/gauntlet-performance.mjs
import process2 from "node:process";
import { parse as parseYaml2 } from "yaml";

// extensions/lib/gauntlet-settings.ts
function mergeGauntlet(preset, repo) {
  return { ...preset ?? {}, ...repo ?? {} };
}
var nonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
var joinWarn = (ws) => ws.length ? ws.join("; ") : void 0;
var DEFAULT_TELEMETRY_BUCKETS = [
  ["test", ["**/test/**", "**/tests/**", "**/__tests__/**", "**/*.test.*", "**/*.spec.*", "**/*_test.*"]],
  ["docs", ["**/*.md"]],
  ["config", ["**/*.json", "**/*.yaml", "**/*.yml", "**/*.toml", "**/*.lock", "**/*-lock.*"]]
];
function resolveTelemetry(g) {
  const t = g.telemetry;
  const warnings = [];
  const enabled = t?.enabled !== false;
  if (t && Object.hasOwn(t, "dir")) {
    warnings.push("piGauntlet.telemetry.dir is retired; records live on the refs/telemetry/records ref - set piGauntlet.telemetry.remote to redirect them");
  }
  let buckets = DEFAULT_TELEMETRY_BUCKETS;
  if (t?.buckets !== void 0) {
    const b = t.buckets;
    const valid = b !== null && typeof b === "object" && !Array.isArray(b) && Object.keys(b).length > 0 && Object.values(b).every((v) => Array.isArray(v) && v.length > 0 && v.every(nonEmptyString));
    if (valid) buckets = Object.entries(b).map(([name, globs]) => [name, [...globs]]);
    else warnings.push("telemetry.buckets is not an object of non-empty glob arrays; using the defaults");
  }
  const remote = nonEmptyString(t?.remote) ? t.remote.trim() : void 0;
  if (t?.remote !== void 0 && !remote) warnings.push("telemetry.remote must be a non-empty URL; using origin");
  return { enabled, ...remote ? { remote } : {}, buckets, warning: joinWarn(warnings) };
}

// extensions/lib/telemetry-branch.ts
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join as join3 } from "node:path";

// extensions/lib/vcs.ts
import { spawnSync } from "node:child_process";

// extensions/lib/phase-tracker-helpers.ts
var STMT_START = "(?:^|[\\n;&|(])\\s*";

// extensions/lib/telemetry-paths.ts
var GIT_FLAGS = "git\\s+(?:-\\S+(?:\\s+\\S+)?\\s+)*";
var SHIP_RE = new RegExp(STMT_START + "(" + GIT_FLAGS + "(?:merge\\s+--squash|push)(?=\\s|$)|gh\\s+pr\\s+create)");
var SQUASH_RE = new RegExp("^" + GIT_FLAGS + "merge\\s+--squash");

// extensions/lib/telemetry-diff.ts
var JJ_MAINLINE = "coalesce(trunk() ~ root(), present(main), present(master))";
var JJ_FORK_POINT = `fork_point(${JJ_MAINLINE} | @) ~ root() & ::${JJ_MAINLINE}`;

// extensions/lib/vcs.ts
var NO_PROMPT_ENV = { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_EDITOR: "true" };
var runBinary = (bin) => (args, cwd, timeoutMs = 1e4, options = {}) => {
  const r = spawnSync(bin, args, { cwd, encoding: "utf8", input: options.input, env: { ...NO_PROMPT_ENV, ...options.env }, timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 });
  const err = r.error;
  const timedOut = err?.code === "ETIMEDOUT";
  const stderr = timedOut ? "timed out" : (r.stderr ?? "").trim().split("\n")[0] || err?.message || `${bin} exited ${r.status}`;
  return { ok: !timedOut && r.status === 0, code: timedOut ? 1 : r.status ?? 1, stdout: options.raw ? r.stdout ?? "" : (r.stdout ?? "").trim(), stderr };
};
var gitRun = runBinary("git");

// extensions/lib/telemetry-branch.ts
var TELEMETRY_REF = "refs/telemetry/records";
function telemetryRepo(root) {
  const result = gitRun(["config", "--get", "remote.origin.url"], root);
  const match = result.stdout.match(/^(?:https?:\/\/[^/]+\/|ssh:\/\/(?:[^@/]+@)?[^/]+\/|(?:[^@\s]+@)?[^:\s/]+:)(.+)$/);
  const path = match?.[1].replace(/^\/+|\/+$/g, "").replace(/\.git$/, "");
  if (result.ok && path) return path;
  const top = checkoutOfSync(root)?.toplevel ?? root;
  const section = readSharedSection(top, "issue-tracker");
  const repo = /^-[\t ]*repo:[\t ]*(\S[^\r\n]*)$/m.exec(section)?.[1].trim();
  if (repo) return repo;
  const worktrees = gitRun(["worktree", "list", "--porcelain", "-z"], root);
  const primary = worktrees.ok ? /^worktree ([^\0]+)/.exec(worktrees.stdout)?.[1] : void 0;
  return `local/${basename(primary ?? top)}`;
}
var trackingRef = (remote) => `refs/telemetry/fetched/${remote === "origin" ? "origin" : "telemetry"}`;
var fetchBranch = (root, remote) => gitRun(["fetch", "--no-tags", remote, `+${TELEMETRY_REF}:${trackingRef(remote)}`], root);
function syncTelemetryBranch(root, records, remote = "origin") {
  const scratch = mkdtempSync(join3(tmpdir(), "gauntlet-telemetry-index-"));
  const env = { GIT_INDEX_FILE: join3(scratch, "index") };
  const git = (args, input) => {
    const result = gitRun(args, root, void 0, { env, input });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const tracking = trackingRef(remote);
  let fetchWarning;
  const fetch = () => {
    const result = fetchBranch(root, remote);
    fetchWarning = result.ok ? void 0 : `fetch failed: ${result.stderr}`;
    return result;
  };
  const resolve2 = (ref) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : void 0;
  };
  const commit = (tree, parent, message) => git(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message]);
  let committed = false;
  try {
    let tip = resolve2(TELEMETRY_REF);
    committed = records.size === 0 && !!tip;
    fetch();
    let upstream = resolve2(tracking);
    if (records.size) {
      const parent = tip ?? upstream;
      git(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      for (const [path, content] of records) {
        const blob = git(["hash-object", "-w", "--stdin"], content);
        git(["update-index", "--add", "--cacheinfo", "100644", blob, path]);
      }
      const tree = git(["write-tree"]);
      const next = parent && git(["rev-parse", `${parent}^{tree}`]) === tree ? parent : commit(tree, parent, "telemetry: update records");
      git(["update-ref", TELEMETRY_REF, next, tip ?? ""]);
      tip = next;
      committed = true;
    }
    const pending = () => tip ? git(["rev-list", "--reverse", "--topo-order", tip, ...upstream ? [`^${upstream}`] : []]).split("\n").filter(Boolean) : [];
    if (!pending().length) return { ok: true, committed, pushed: false, warning: fetchWarning };
    const push = () => gitRun(["push", remote, `${TELEMETRY_REF}:${TELEMETRY_REF}`], root);
    const first = push();
    if (first.ok) return { ok: true, committed, pushed: true, warning: fetchWarning };
    const fetched = fetch();
    if (!fetched.ok) throw new Error(`${first.stderr}; refresh failed: ${fetched.stderr}`);
    upstream = resolve2(tracking);
    let replayed = upstream;
    for (const sha of pending()) {
      git(replayed ? ["read-tree", replayed] : ["read-tree", "--empty"]);
      const changes = git(["diff-tree", "--root", "--no-commit-id", "--raw", "--no-abbrev", "--no-renames", "-r", "-z", sha]).split("\0");
      for (let i = 0; i + 1 < changes.length; i += 2) {
        const [, mode, , blob] = changes[i].split(" ");
        const path = changes[i + 1];
        git(mode === "000000" ? ["update-index", "--force-remove", "--", path] : ["update-index", "--add", "--cacheinfo", mode, blob, path]);
      }
      replayed = commit(git(["write-tree"]), replayed, git(["log", "-1", "--format=%B", sha]));
    }
    if (replayed) git(["update-ref", TELEMETRY_REF, replayed, tip]);
    const second = push();
    if (!second.ok) throw new Error(second.stderr);
    return { ok: true, committed, pushed: true };
  } catch (error) {
    const reason = error.message;
    return { ok: false, committed, pushed: false, reason, warning: [fetchWarning, `telemetry: not pushed (${reason})`].filter(Boolean).join("; ") };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
function readTelemetryBranch(root, { remote = "origin", prefix = "", publish = true } = {}) {
  const records = [];
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const git = (...args) => {
    const result = gitRun(args, root, void 0, { raw: true });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const readTree = (tip, localAhead = false, changed) => {
    const tree = git("ls-tree", "-r", "-z", tip, "--", ...prefixes.filter(Boolean));
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("	");
      const path = entry.slice(tab + 1);
      const [, type, sha] = entry.slice(0, tab).split(" ");
      if (type !== "blob" || !prefixes.some((p) => path.startsWith(p)) || !path.endsWith(".yaml")) continue;
      if (changed && !changed.has(path)) continue;
      records.push({ path, bytes: git("cat-file", "blob", sha), ...localAhead && { localAhead } });
    }
  };
  const tracking = trackingRef(remote);
  const warnings = [];
  const status = { source: "empty", warnings, publishedPrefixRecords: 0 };
  try {
    let fetchError;
    if (publish) {
      const synced = syncTelemetryBranch(root, /* @__PURE__ */ new Map(), remote);
      if (synced.pushed) {
        const fetched = fetchBranch(root, remote);
        if (!fetched.ok) warnings.push(`fetch failed: ${fetched.stderr}`);
      } else if (synced.warning) warnings.push(synced.warning);
    } else {
      const fetched = fetchBranch(root, remote);
      if (!fetched.ok) fetchError = fetched.stderr;
    }
    const tip = gitRun(["rev-parse", "--verify", tracking], root);
    if (fetchError) warnings.push(`offline refresh failed (${fetchError})${tip.ok ? "; using cached tracking ref" : ""}`);
    if (tip.ok) {
      readTree(tip.stdout);
      status.publishedPrefixRecords = records.length;
      status.source = fetchError ? "cached" : "fetched";
    } else if (publish) warnings.push("no telemetry ref fetched yet");
    if (!publish) {
      const local = gitRun(["rev-parse", "--verify", TELEMETRY_REF], root);
      if (local.ok && tip.ok) {
        const [left, right] = git("rev-list", "--left-right", "--count", `${local.stdout}...${tip.stdout}`).trim().split(/\s+/).map(Number);
        status.localAheadCommits = left;
        if (left && right) {
          status.diverged = true;
          warnings.push(`local telemetry ref diverged from ${remote} (${left} local, ${right} remote); local ahead records take precedence`);
        }
        if (left) {
          const changed = /* @__PURE__ */ new Set();
          const commits = git("rev-list", "--reverse", "--topo-order", local.stdout, `^${tip.stdout}`);
          for (const sha of commits.trim().split("\n")) {
            const paths = git("diff-tree", "--root", "--no-commit-id", "--name-only", "--no-renames", "--diff-filter=AM", "-r", "-z", sha);
            for (const path of paths.split("\0")) changed.add(path);
          }
          readTree(local.stdout, true, changed);
        }
      } else if (local.ok) {
        readTree(local.stdout, true);
        if (records.length) status.source = "local-only";
      }
      status.localAheadRecords = records.length - status.publishedPrefixRecords;
      if (!records.length) status.source = "empty";
      if (!status.publishedPrefixRecords) warnings.push(records.length ? "no published telemetry history found" : "no published or local telemetry history found");
    }
  } catch (error) {
    warnings.push(`read failed: ${error.message}`);
  }
  return { records, warning: warnings.join("; ") || void 0, ...!publish && { status } };
}

// extensions/lib/telemetry-record.ts
import { Document, isCollection, isMap, isSeq, parse as parseYaml, stringify as stringifyYaml } from "yaml";
var isMapObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
function skillReadBytes(phaseMaps) {
  let total = 0;
  for (const phases of phaseMaps) {
    if (!isMapObject(phases)) return;
    for (const phase of Object.values(phases)) {
      if (!isMapObject(phase)) return;
      if (!Object.hasOwn(phase, "skill_reads")) continue;
      if (!Array.isArray(phase.skill_reads)) return;
      for (const read of phase.skill_reads) {
        if (!isMapObject(read)) return;
        const { path, bytes } = read;
        if (typeof path !== "string" || !/^(?:pi-gauntlet|source:(?:lex-)?[a-f0-9]{64}):skills\//.test(path) || path.split("/").some((part) => !part || part === "." || part === "..") || /[\x00-\x1f\x7f]/.test(path) || typeof bytes !== "number" || !Number.isSafeInteger(bytes) || bytes < 0) return;
        total += bytes;
        if (!Number.isSafeInteger(total)) return;
      }
    }
  }
  return total;
}
function skillReadCoverage(rec) {
  const coverage = rec.derived?.skill_read_coverage;
  if (coverage !== void 0 && coverage !== "complete" && coverage !== "partial") return "invalid";
  const phases = rec.derived?.phases;
  if ((coverage !== void 0 || phases !== void 0) && skillReadBytes([phases]) === void 0) return "invalid";
  const sessionPhases = Object.values(rec.accumulators ?? {}).map((block) => block?.phases).filter((phases2) => phases2 !== void 0);
  return skillReadBytes(sessionPhases) === void 0 ? "invalid" : coverage;
}

// src/bins/performance/shared.mjs
var PHASES = ["brainstorm", "plan", "implement", "verify", "ship"];
var TOKEN_KEYS = ["input", "output", "cache_read", "cache_write"];
var BIG_CACHE_WRITE = 5e4;
var semver = (s) => {
  const m = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(typeof s === "string" ? s.trim() : "");
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : void 0;
};
var majorOf = (version) => {
  const parsed = semver(version);
  return parsed ? `${parsed[0]}.x` : "unknown";
};
var compareMajor = (a, b, descending = false) => {
  if (a === b) return 0;
  if (a === "unknown") return 1;
  if (b === "unknown") return -1;
  return (parseInt(a, 10) - parseInt(b, 10)) * (descending ? -1 : 1);
};
var cmpSemver = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
var num = (v) => typeof v === "number" && Number.isFinite(v) ? v : null;
var str = (v) => typeof v === "string" ? v : null;
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : null;
var sumOrNull = (vals) => {
  const xs = vals.filter((v) => v !== null);
  return xs.length ? xs.reduce((a, b) => a + b, 0) : null;
};
var p50 = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
var stat = (rows, pick) => {
  const xs = rows.map(pick).filter((v) => v !== null && v !== void 0);
  return xs.length ? { p50: p50(xs), max: Math.max(...xs) } : { p50: null, max: null };
};
var dash = (v) => v === null || v === void 0 ? "-" : String(v);
var fmtMin = (s) => s === null ? "-" : `${Math.round(s / 60)}m`;
var fmtCount = (n) => n === null ? "-" : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);
var fmtCost = (c) => c === null ? "-" : c.toFixed(2);
var pair = (s, f) => `${f(s.p50)}/${f(s.max)}`;
var findingsCell = (f) => f === null ? "-" : `${dash(f.blocker)}/${dash(f.major)}/${dash(f.minor)}`;
var table = (header, rows) => {
  const w = header.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
  return [header, ...rows].map((r) => r.map((c, i) => c.padEnd(w[i])).join("  ").trimEnd()).join("\n");
};

// src/bins/performance/runs.mjs
var runs_exports = {};
__export(runs_exports, {
  aggregate: () => aggregate,
  aggregateRoles: () => aggregateRoles,
  bigStats: () => bigStats,
  callsOf: () => callsOf,
  key: () => key,
  renderRoles: () => renderRoles,
  renderText: () => renderText,
  sumFindings: () => sumFindings
});
function callsOf(phase) {
  const raw = phase?.parent_calls;
  if (!Array.isArray(raw)) return null;
  return raw.filter((c) => Array.isArray(c) && c.length === 3 && c.every((v) => num(v) !== null));
}
function bigStats(calls) {
  if (calls === null) return { big_calls: null, big_write_share: null };
  const total = calls.reduce((a, c) => a + c[1], 0);
  const bigs = calls.filter((c) => c[1] > BIG_CACHE_WRITE);
  const big = bigs.reduce((a, c) => a + c[1], 0);
  return { big_calls: bigs.length, big_write_share: total === 0 ? null : big / total };
}
function sumFindings(reviews) {
  return Object.fromEntries(["blocker", "major", "minor"].map((severity) => {
    const counters = reviews.map((review) => {
      if (!obj(review)) return null;
      if (!Object.hasOwn(review, "findings")) return 0;
      const findings = obj(review.findings);
      if (!findings) return null;
      return Object.hasOwn(findings, severity) ? num(findings[severity]) : 0;
    });
    return [severity, counters.includes(null) ? null : counters.reduce((a, b) => a + b, 0)];
  }));
}
var key = "runs";
var HEADER = ["run_id", "repo", "spec", "version", "status", "engine", "iterations", "wall", "b/p/i/v/s min", "tokens", "cost", "models", "disp", "disp/task", "coord", "grants", "reopens", "loops", "findings", "council", "big"];
var runRow = (r) => [
  r.run_id.slice(0, 8),
  r.repo,
  r.spec,
  r.version,
  `${dash(r.status)}${r.truncated ? "*" : ""}`,
  r.engine,
  r.iterations === null ? "" : String(r.iterations),
  fmtMin(r.wall_s),
  PHASES.map((p) => r.phase_min[p] === null ? "-" : String(Math.round(r.phase_min[p]))).join("/"),
  fmtCount(r.tokens),
  fmtCost(r.cost),
  r.models.join(",") || "-",
  dash(r.dispatches),
  r.dispatches_per_task === null ? "n/a" : r.dispatches_per_task.toFixed(2),
  r.coordinated ? "yes" : "no",
  dash(r.grants),
  dash(r.reopens),
  dash(r.loops),
  findingsCell(r.findings),
  dash(r.council),
  r.big_calls === null ? dash(null) : `${r.big_calls}/${r.big_write_share === null ? "-" : `${Math.round(r.big_write_share * 100)}%`}`
];
function summarizeReads(coverage, phases) {
  if (coverage !== "complete" && coverage !== "partial") return;
  const files = /* @__PURE__ */ new Map();
  let total = 0;
  for (const phase of Object.values(phases)) {
    for (const { path, bytes } of phase.skill_reads ?? []) {
      const file = files.get(path) ?? { path, bytes: 0, reads: 0 };
      file.bytes += bytes;
      file.reads++;
      files.set(path, file);
      total += bytes;
    }
  }
  const ranked = [...files.values()].sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1));
  return { coverage, total_bytes: total, files: ranked.map((file) => ({ ...file, share: total ? file.bytes / total : null })) };
}
var aggregate = (entries) => entries.map((e) => {
  const skill_reads = summarizeReads(e.skillReadCoverage, e.readPhases);
  return skill_reads ? { ...e.row, skill_reads } : e.row;
});
var renderText = (rows) => {
  const blocks = [`runs (${rows.length})
${table(HEADER, rows.map(runRow))}`];
  for (const { run_id, skill_reads } of rows) {
    if (!skill_reads) continue;
    const { coverage, total_bytes, files } = skill_reads;
    const header = `skill reads: run=${run_id} coverage=${coverage} total_bytes=${total_bytes}`;
    const ranked = files.map((f) => [f.path, String(f.bytes), String(f.reads), f.share === null ? "-" : `${(f.share * 100).toFixed(1)}%`]);
    blocks.push(ranked.length ? `${header}
${table(["path", "bytes", "reads", "share"], ranked)}` : header);
  }
  return blocks.join("\n\n");
};
var TARGETS = [
  "spec-council-member",
  "spec-council-synthesizer",
  "conformance-reviewer",
  "wave-reviewer",
  "plan-writer",
  "loop-implementer",
  "implementer"
];
var LEG_ROLES = { "gatekeep-pr": "pr-gatekeeper", "check-delivery": "delivery-checker", "shape-ticket": "leg:shape-ticket" };
var recordedModels = (item) => Array.isArray(item.models) ? item.models.filter((m) => str(m)) : [];
function personaAssignment({ events, events_dropped }, role, persona) {
  const models = recordedModels(persona);
  if (!models.length) return { assignment: "unrecorded" };
  const dispatches = events.filter((e) => e.kind === "dispatch" && e.agent === role);
  const observed = /* @__PURE__ */ new Set([...models, ...dispatches.map((e) => str(e.model)).filter(Boolean)]);
  if (observed.size > 1) return { assignment: "mixed", models: [...observed].sort() };
  const count = num(persona.dispatches);
  const covered = count > 1 && events_dropped === 0 && dispatches.length === count && dispatches.every((e) => e.model === models[0]);
  if (count !== 1 && !covered) return { assignment: "unrecorded" };
  const suffix = /:(off|minimal|low|medium|high|xhigh|max)$/.exec(models[0]);
  return { assignment: "attributed", model: suffix ? models[0].slice(0, suffix.index) : models[0], thinking: suffix?.[1] ?? "unrecorded" };
}
function phaseAssignment({ events, events_dropped }, phase, data) {
  const model = str(data.model);
  if (!model) return { assignment: "unrecorded" };
  const thinking = str(data.thinking) || "unrecorded";
  const drivers = /* @__PURE__ */ new Set([`${model}:${thinking}`]);
  let starts = 0, current = model, level = thinking;
  for (const e of events) {
    if (e.kind === "phase" && e.name === phase) {
      starts++;
      current = str(e.model) || "unrecorded";
      level = str(e.thinking) || "unrecorded";
    } else if (e.kind === "config_change" && e.phase === phase) {
      if (str(e.model) && e.model !== current) {
        current = e.model;
        level = "unrecorded";
      }
      level = str(e.thinking) || level;
    } else continue;
    drivers.add(`${current}:${level}`);
  }
  if (starts > 1 || drivers.size > 1) return { assignment: "mixed", models: [...drivers].sort() };
  if (events_dropped !== 0) return { assignment: "unrecorded" };
  return { assignment: "attributed", model, thinking };
}
var repoCounts = (rows) => Object.fromEntries([...Map.groupBy(rows, (r) => r.repo)].map(([repo, group]) => [repo, group.length]));
var totalTokens = (items) => sumOrNull(items.flatMap((item) => TOKEN_KEYS.map((k) => num(item.tokens?.[k]))));
function roleCoverage(rows) {
  return {
    runs: rows.length,
    shipped: rows.filter((r) => r.status === "shipped" && !r.truncated).length,
    truncated: rows.filter((r) => r.truncated).length,
    per_repo: repoCounts(rows)
  };
}
function roleSummary(entries, name, kind) {
  const phase = kind === "phase";
  const role = phase ? `phase:${name}` : name;
  const observations = [];
  for (const entry of entries) {
    const data = obj(phase ? entry.readPhases[name] : entry.personas[name]);
    if (!data) continue;
    const assignment = phase ? phaseAssignment(entry, name, data) : personaAssignment(entry, name, data);
    observations.push({ assignment, data, row: entry.row, review: obj(entry.reviews?.[name]) });
  }
  const assignments = [];
  for (const group of Map.groupBy(observations, (o) => JSON.stringify(o.assignment)).values()) {
    const bucket = { ...group[0].assignment, ...roleCoverage(group.map((o) => o.row)) };
    const items = group.map((o) => o.data);
    const tokens = totalTokens(items);
    const cost = sumOrNull(items.map((item) => num(item.tokens?.cost)));
    if (phase) {
      const recorded = items.map(callsOf).filter((c) => c !== null);
      const calls = recorded.length ? recorded.flat() : null;
      assignments.push({
        ...bucket,
        phase_duration_s: sumOrNull(items.map((p) => num(p.duration_s))),
        phase_tokens: tokens,
        phase_cost: cost,
        parent_calls: calls?.length ?? null,
        ...bigStats(calls)
      });
    } else {
      const reviews = group.map((o) => o.review).filter(Boolean);
      assignments.push({
        ...bucket,
        dispatches: sumOrNull(items.map((p) => num(p.dispatches))),
        tokens,
        cost,
        reviews: reviews.length ? { nonzero_exit: sumOrNull(reviews.map((r) => num(r.nonzero_exit))), findings: sumFindings(reviews) } : null
      });
    }
  }
  return { role, kind, status: observations.length ? "recorded" : "no_runs", ...roleCoverage(observations.map((o) => o.row)), assignments };
}
function aggregateRoles(entries, legs) {
  const byMajor = Map.groupBy(entries, (e) => majorOf(e.row.version));
  const legGroups = Map.groupBy(legs, (leg) => majorOf(leg.gauntlet_version));
  const majors = /* @__PURE__ */ new Set([...byMajor.keys(), ...legGroups.keys()]);
  return [...majors].sort(compareMajor).map((major) => {
    const pool = byMajor.get(major) ?? [];
    const others = new Set(pool.flatMap((e) => Object.keys(e.personas).filter((name) => obj(e.personas[name]) && !TARGETS.includes(name))));
    const roles = [
      ...TARGETS.map((name) => roleSummary(pool, name, "persona")),
      ...PHASES.map((name) => roleSummary(pool, name, "phase")),
      ...[...others].sort().map((name) => roleSummary(pool, name, "persona"))
    ];
    for (const [skill, role] of Object.entries(LEG_ROLES)) {
      const matches = (legGroups.get(major) ?? []).filter((leg) => leg.skill === skill);
      if (!matches.length) continue;
      roles.push({
        role,
        kind: "leg",
        skill,
        status: "unmeasured_leg",
        legs: matches.length,
        per_repo: repoCounts(matches),
        models: [...new Set(matches.flatMap(recordedModels))].sort(),
        tokens: totalTokens(matches),
        cost: sumOrNull(matches.map((l) => num(l.cost)))
      });
    }
    return { major, roles };
  });
}
var formatRepos = (counts) => Object.keys(counts).sort().map((repo) => `${repo}=${counts[repo]}`).join(", ");
var coverageText = (r) => `runs=${r.runs} shipped=${r.shipped} truncated=${r.truncated} ${formatRepos(r.per_repo)}`.trimEnd();
function renderRoles(roleGroups) {
  const lines = ["roles"];
  for (const { major, roles } of roleGroups) {
    lines.push(`major: ${major}`);
    for (const r of roles) {
      if (r.kind === "leg") {
        lines.push(`${r.role} ${r.status} skill=${r.skill} legs=${r.legs} ${formatRepos(r.per_repo)} pooled models=${r.models.join(",") || "-"} tokens=${dash(r.tokens)} cost=${fmtCost(r.cost)}`);
        continue;
      }
      const source = r.kind !== "phase" ? "" : r.role === "phase:brainstorm" ? " session-startup" : ` piGauntlet.phaseModels.${r.role.slice(6)}`;
      lines.push(`${r.role}${source} ${r.status} ${coverageText(r)}`);
      for (const a of r.assignments) {
        const label = a.model ? `${a.model}:${a.thinking}` : a.models?.join(",") ?? "";
        const prefix = `  ${a.assignment} ${label} ${coverageText(a)}`;
        if (r.kind === "phase") {
          lines.push(`${prefix} parent_calls=${dash(a.parent_calls)} big_calls=${dash(a.big_calls)} big_write_share=${dash(a.big_write_share)} phase-total (incl. subagents) duration_s=${dash(a.phase_duration_s)} tokens=${dash(a.phase_tokens)} cost=${fmtCost(a.phase_cost)}`);
        } else {
          const review = a.reviews ? ` nonzero_exit=${dash(a.reviews.nonzero_exit)} findings(b/M/m)=${findingsCell(a.reviews.findings)}` : "";
          lines.push(`${prefix} dispatches=${dash(a.dispatches)} tokens=${dash(a.tokens)} cost=${fmtCost(a.cost)}${review}`);
        }
      }
    }
  }
  return lines.join("\n");
}

// src/bins/performance/versions.mjs
var versions_exports = {};
__export(versions_exports, {
  aggregate: () => aggregate2,
  aggregateByRepo: () => aggregateByRepo,
  key: () => key2,
  renderByRepo: () => renderByRepo,
  renderText: () => renderText2
});
var key2 = "by_version";
var HEADER2 = ["n", "shipped", "truncated", "wall p50/max", "tokens p50/max", "cost p50/max", "cost total", "disp p50", "grants p50/max", "reopens p50/max", "loops p50/max", "findings p50 b/M/m", "models"];
var aggregate2 = (entries) => rollup(entries, false);
var aggregateByRepo = (entries) => rollup(entries, true);
function rollup(entries, byRepo) {
  const groups = /* @__PURE__ */ new Map();
  for (const { row } of entries) {
    const major = majorOf(row.version);
    const key4 = byRepo ? JSON.stringify([major, row.repo]) : major;
    if (!groups.has(key4)) groups.set(key4, { major, rows: [] });
    groups.get(key4).rows.push(row);
  }
  return [...groups.values()].map(({ major, rows: all }) => {
    const shipped = all.filter((r) => r.status === "shipped" && !r.truncated);
    const models = {};
    for (const r of shipped) for (const m of r.models) models[m] = (models[m] ?? 0) + 1;
    return {
      major,
      ...byRepo ? { repo: all[0].repo } : { repos: [...new Set(all.map((r) => r.repo))].sort() },
      n: all.length,
      shipped: shipped.length,
      truncated: all.filter((r) => r.truncated).length,
      wall_s: stat(shipped, (r) => r.wall_s),
      tokens: stat(shipped, (r) => r.tokens),
      cost: stat(shipped, (r) => r.cost),
      cost_total: sumOrNull(shipped.map((r) => num(r.cost))),
      dispatches: { p50: stat(shipped, (r) => r.dispatches).p50 },
      grants: stat(shipped, (r) => r.grants),
      reopens: stat(shipped, (r) => r.reopens),
      loops: stat(shipped, (r) => r.loops),
      findings: {
        blocker: { p50: stat(shipped, (r) => r.findings?.blocker ?? null).p50 },
        major: { p50: stat(shipped, (r) => r.findings?.major ?? null).p50 },
        minor: { p50: stat(shipped, (r) => r.findings?.minor ?? null).p50 }
      },
      models
    };
  }).sort((a, b) => compareMajor(a.major, b.major) || (byRepo ? a.repo.localeCompare(b.repo) : 0));
}
var versionRow = (g) => [
  g.major,
  g.repo ?? g.repos.join(", "),
  String(g.n),
  String(g.shipped),
  String(g.truncated),
  pair(g.wall_s, fmtMin),
  pair(g.tokens, fmtCount),
  pair(g.cost, fmtCost),
  fmtCost(g.cost_total),
  dash(g.dispatches.p50),
  pair(g.grants, dash),
  pair(g.reopens, dash),
  pair(g.loops, dash),
  `${dash(g.findings.blocker.p50)}/${dash(g.findings.major.p50)}/${dash(g.findings.minor.p50)}`,
  Object.entries(g.models).map(([m, n]) => `${m}:${n}`).join(",") || "-"
];
var renderText2 = (agg) => ["by version", table(["major", "repos", ...HEADER2], agg.map(versionRow))].join("\n");
var renderByRepo = (agg) => ["by repo", table(["major", "repo", ...HEADER2], agg.map(versionRow))].join("\n");

// src/bins/performance/council.mjs
var council_exports = {};
__export(council_exports, {
  aggregate: () => aggregate3,
  key: () => key3,
  renderText: () => renderText3
});
var key3 = "council";
var SEVERITIES = ["blocker", "major", "minor"];
var COUNTERS = ["total", "unique", "applied", "unique_applied", "deferred", "rejected"];
var MIN_RUNS = 5;
var HEADER3 = ["member", "total", "unique", "applied", "uniq_appl", "deferred", "rejected", "uniq_appl_nonminor/run"];
var zero = () => ({ blocker: 0, major: 0, minor: 0 });
var addInto = (acc, src) => {
  for (const s of SEVERITIES) acc[s] += num(obj(src)?.[s]) ?? 0;
};
var sum = (c) => c.blocker + c.major + c.minor;
var cell = (c) => `${c.blocker}/${c.major}/${c.minor}`;
var pct = (x) => `${Math.round(x * 100)}%`;
function flagsFor(members, runs) {
  const share = (m) => sum(m.total) === 0 ? null : sum(m.rejected) / sum(m.total);
  const quiet = Object.entries(members).filter(([, m]) => share(m) !== null && share(m) < 0.25);
  const out = [];
  for (const [name, m] of Object.entries(members)) {
    if (m.unique_applied_nonminor_per_run < 0.2) {
      out.push({ member: name, rule: "low_unique_applied", detail: `${m.unique_applied_nonminor_per_run.toFixed(2)} unique-and-applied blocker/major per run in ${runs} runs (total ${cell(m.total)})` });
    }
    const s = share(m);
    const other = quiet[0];
    if (s !== null && s > 0.5 && other) {
      out.push({ member: name, rule: "high_rejection", detail: `rejected ${pct(s)} vs ${other[0]} ${pct(share(other[1]))} (total ${cell(m.total)})` });
    }
  }
  return out;
}
function aggregate3(entries) {
  const groups = /* @__PURE__ */ new Map();
  for (const [i, e] of entries.entries()) {
    const members = obj(obj(e.council)?.members);
    if (!members) continue;
    const roster = Object.keys(members).sort();
    const major = majorOf(e.row.version);
    const k = JSON.stringify([major, roster]);
    if (!groups.has(k)) groups.set(k, { major, roster, entries: [] });
    groups.get(k).entries.push(e);
    groups.get(k).last = i;
  }
  return [...groups.values()].sort((a, b) => compareMajor(a.major, b.major, true) || b.last - a.last).map((g) => {
    const runs = g.entries.length;
    const assessed = runs >= MIN_RUNS;
    const repos = /* @__PURE__ */ Object.create(null);
    const members = {};
    for (const m of g.roster) members[m] = { dispatches: 0, ...Object.fromEntries(COUNTERS.map((c) => [c, zero()])) };
    const chairs = /* @__PURE__ */ new Map();
    for (const e of g.entries) {
      repos[e.row.repo] = (repos[e.row.repo] ?? 0) + 1;
      for (const m of g.roster) {
        const src = obj(e.council.members[m]);
        members[m].dispatches += num(src?.dispatches) ?? 0;
        for (const c2 of COUNTERS) addInto(members[m][c2], src?.[c2]);
      }
      const ch = obj(e.council.chair);
      const model = str(ch?.model) ?? "unknown";
      const c = chairs.get(model) ?? { model, runs: 0, clusters: 0, reported: 0, retried_runs: 0 };
      c.runs += 1;
      c.clusters += num(ch?.clusters) ?? 0;
      c.reported += num(ch?.members_reported) ?? 0;
      if ((num(ch?.dispatches) ?? 1) > 1) c.retried_runs += 1;
      chairs.set(model, c);
    }
    for (const m of g.roster) members[m].unique_applied_nonminor_per_run = (members[m].unique_applied.blocker + members[m].unique_applied.major) / runs;
    const chairList = [...chairs.values()].sort((a, b) => b.runs - a.runs || a.model.localeCompare(b.model)).map((c) => ({ model: c.model, runs: c.runs, avg_clusters: c.clusters / c.runs, avg_members_reported: c.reported / c.runs, retried_runs: c.retried_runs }));
    return { major: g.major, repos, roster: g.roster, runs, assessed, members, chairs: chairList, flags: assessed ? flagsFor(members, runs) : [] };
  });
}
function renderText3(agg) {
  if (!agg.length) return "council\nno council data in selected records";
  const out = ["council", "severity is the chair's consolidated severity (highest any co-raiser assigned), not the member's own"];
  for (const g of agg) {
    const repos = Object.keys(g.repos).sort().map((repo) => `${repo}=${g.repos[repo]}`).join(", ");
    out.push(`major: ${g.major}   repos: ${repos}`, `roster (${g.runs} runs): ${g.roster.join(", ")}`);
    const rows = g.roster.map((m) => {
      const x = g.members[m];
      return [m, cell(x.total), cell(x.unique), cell(x.applied), cell(x.unique_applied), cell(x.deferred), cell(x.rejected), x.unique_applied_nonminor_per_run.toFixed(2)];
    });
    for (const line of table(HEADER3, rows).split("\n")) out.push(`  ${line}`);
    for (const c of g.chairs) out.push(`  chair: ${c.model} - ${c.runs} runs, avg ${c.avg_clusters.toFixed(1)} clusters from ${c.avg_members_reported.toFixed(1)} members reported, retried in ${c.retried_runs}`);
    if (!g.assessed) out.push(`  not enough runs to assess (${g.runs} of ${MIN_RUNS})`);
    for (const f of g.flags) out.push(`  flag: ${f.member} - ${f.detail}`);
  }
  return out.join("\n");
}

// src/bins/performance/leg-rounds.mjs
var LEG_SKILLS = ["shape-ticket", "gatekeep-pr", "check-delivery"];
function loadLeg(doc) {
  if (![doc.session, doc.ts].every((v) => typeof v === "string" && v.length) || !Array.isArray(doc.items) || !doc.items.every((item) => obj(item) && ["ticket", "pr"].includes(item.kind) && str(item.outcome) !== null && (item.key === void 0 || str(item.key) !== null))) {
    return { skip: "not a leg record" };
  }
  return { leg: { ...doc, repo: str(doc.repo) ?? "unknown repo" } };
}
var legId = (leg) => JSON.stringify([leg.repo, leg.skill, leg.session, leg.ts]);
function itemKey(key4, repo) {
  if (!key4) return null;
  const ref = key4.replace(/@[a-f\d]+$/i, "");
  if (/^#\d+$/.test(ref)) return `${repo}${ref}`;
  const github = /^https?:\/\/[^/]+\/([^/]+\/[^/]+)\/(?:issues|pull)\/(\d+)\/?$/.exec(ref);
  if (github) return `${github[1]}#${github[2]}`;
  const linear = /^https?:\/\/[^/]+\/[^/]+\/issue\/([A-Z][A-Z0-9]*-\d+)(?:\/.*)?$/.exec(ref);
  return linear ? linear[1] : ref;
}
function groupRounds(legs, skill) {
  const groups = /* @__PURE__ */ new Map();
  for (const leg of legs.filter((leg2) => leg2.skill === skill).sort((a, b) => a.ts.localeCompare(b.ts) || a.session.localeCompare(b.session))) {
    const keys = new Set(leg.items.map((item) => itemKey(item.key, leg.repo)).filter(Boolean));
    for (const key4 of keys) {
      const id2 = JSON.stringify([leg.repo, key4]);
      if (!groups.has(id2)) groups.set(id2, { repo: leg.repo, key: key4, rounds: [] });
      groups.get(id2).rounds.push(leg);
    }
  }
  return [...groups.values()].sort((a, b) => a.repo.localeCompare(b.repo) || a.key.localeCompare(b.key));
}

// src/bins/performance/costs.mjs
var allocationNote = "costs: batch and multi-ticket records are split equally across their items; the rounding remainder lands on the last row";
var columns = ["shape", "run", "gatekeep", "delivery"];
var skillColumn = { "shape-ticket": "shape", "gatekeep-pr": "gatekeep", "check-delivery": "delivery" };
var id = (repo, key4) => JSON.stringify([repo, key4]);
var ordered = (map) => [...map.values()].sort((a, b) => a.repo.localeCompare(b.repo) || a.key.localeCompare(b.key));
var add = (row, column, cost) => {
  if (cost !== null) row[column] = (row[column] ?? 0) + cost;
};
var allocations = /* @__PURE__ */ new WeakMap();
var split = (cost, count) => Array(count).fill(cost === null ? null : cost / count);
function aggregateCosts(entries, legs) {
  const tickets = /* @__PURE__ */ new Map(), prs = /* @__PURE__ */ new Map(), unattributed = /* @__PURE__ */ new Map();
  const splits = [], links = [], cells = /* @__PURE__ */ new Map();
  const cell2 = (row, column) => {
    if (!cells.has(row)) cells.set(row, /* @__PURE__ */ new Map());
    const columns2 = cells.get(row);
    if (!columns2.has(column)) columns2.set(column, { row, column });
    return columns2.get(column);
  };
  const ensure = (map, repo, key4) => {
    const identity = id(repo, key4);
    if (!map.has(identity)) map.set(identity, { repo, key: key4, shape: null, run: null, gatekeep: null, delivery: null, rounds: [] });
    return map.get(identity);
  };
  for (const { row } of entries) {
    const keys = [...new Set(row.tickets.map((ref) => itemKey(ref, row.repo)))].sort();
    const shares = split(row.cost, keys.length || 1);
    if (!keys.length) add(ensure(unattributed, row.repo, row.session), "run", shares[0]);
    const recipients = keys.map((key4) => ensure(tickets, row.repo, key4));
    recipients.forEach((recipient, i) => add(recipient, "run", shares[i]));
    splits.push(recipients.map((row2) => cell2(row2, "run")));
  }
  const ticketPrs = /* @__PURE__ */ new Map();
  for (const leg of [...legs].sort((a, b) => a.ts.localeCompare(b.ts) || a.session.localeCompare(b.session))) {
    const items = [...leg.items].sort((a, b) => (itemKey(a.key, leg.repo) ?? "\uFFFF").localeCompare(itemKey(b.key, leg.repo) ?? "\uFFFF"));
    const shares = split(num(leg.cost), items.length || 1);
    const recipients = [];
    if (!items.length) add(ensure(unattributed, leg.repo, leg.session), skillColumn[leg.skill], shares[0]);
    const roundShares = /* @__PURE__ */ new Map();
    items.forEach((item, i) => {
      const key4 = itemKey(item.key, leg.repo);
      const ticket = item.kind === "ticket" ? key4 : itemKey(item.ticket, leg.repo);
      const row = ticket ? ensure(tickets, leg.repo, ticket) : ensure(unattributed, leg.repo, item.kind === "pr" && key4 ? key4 : leg.session);
      add(row, skillColumn[leg.skill], shares[i]);
      recipients.push(cell2(row, skillColumn[leg.skill]));
      if (item.kind !== "pr" || !key4 || leg.skill !== "gatekeep-pr") return;
      const pr = ensure(prs, leg.repo, key4);
      if (!roundShares.has(pr)) roundShares.set(pr, null);
      roundShares.set(pr, sumOrNull([roundShares.get(pr), shares[i]]));
      if (ticket) {
        const identity = id(leg.repo, ticket);
        if (!ticketPrs.has(identity)) ticketPrs.set(identity, /* @__PURE__ */ new Set());
        ticketPrs.get(identity).add(pr);
      }
    });
    splits.push(recipients);
    const roundCells = [];
    for (const [pr, cost] of roundShares) {
      pr.rounds.push(leg);
      (pr.round_costs ??= []).push(cost);
      roundCells.push(cell2(pr.round_costs, pr.round_costs.length - 1));
    }
    splits.push(roundCells);
  }
  for (const [identity, linked] of ticketPrs) {
    const cost = tickets.get(identity).run;
    const rows = [...linked].sort((a, b) => a.key.localeCompare(b.key));
    const shares = split(cost, rows.length);
    rows.forEach((row, i) => add(row, "run", shares[i]));
    links.push({ source: cell2(tickets.get(identity), "run"), targets: rows.map((row) => cell2(row, "run")) });
  }
  for (const group of groupRounds(legs, "shape-ticket")) {
    const row = tickets.get(id(group.repo, group.key));
    if (row) row.rounds = group.rounds;
  }
  for (const row of [...tickets.values(), ...unattributed.values()]) row.total = sumOrNull(columns.map((column) => row[column]));
  const prRows = ordered(prs);
  for (const row of prRows) {
    for (const column of ["shape", "gatekeep", "delivery"]) delete row[column];
    row.total = sumOrNull([row.run, ...row.round_costs]);
  }
  const result = { tickets: ordered(tickets), prs: prRows, unattributed: ordered(unattributed) };
  allocations.set(result, { splits, links });
  return result;
}
function displayCosts(costs) {
  const copies = /* @__PURE__ */ new Map();
  const result = Object.fromEntries(Object.entries(costs).map(([table2, rows]) => [table2, rows.map((row) => {
    const copy = { ...row };
    for (const column of columns) if (typeof copy[column] === "number") copy[column] = Math.round(copy[column] * 100) / 100;
    copies.set(row, copy);
    if (row.round_costs) {
      copy.round_costs = row.round_costs.map((cost) => cost === null ? null : Math.round(cost * 100) / 100);
      copies.set(row.round_costs, copy.round_costs);
    }
    return copy;
  })]));
  const { splits, links } = allocations.get(costs);
  const order = new Map([...copies.keys()].map((row, i) => [row, i]));
  const round = (groups, linked = false) => {
    const components = [];
    for (const group of groups) {
      const cells = new Set(linked ? group.targets : group);
      const sources = new Set(linked ? [group.source] : []);
      for (let i = components.length - 1; i >= 0; i--) {
        if (![...components[i].cells].some((cell2) => cells.has(cell2))) continue;
        for (const cell2 of components[i].cells) cells.add(cell2);
        for (const source of components[i].sources) sources.add(source);
        components.splice(i, 1);
      }
      if (cells.size) components.push({ cells, sources });
    }
    for (const { cells, sources } of components) {
      const active = [...cells].filter(({ row, column }) => row[column] !== null).sort((a, b) => order.get(a.row) - order.get(b.row));
      const total = sumOrNull([...linked ? sources : active].map(({ row, column }) => (linked ? copies.get(row) : row)[column]));
      const shares = active.map(({ row, column }, index) => {
        const value = row[column] * 100;
        const cents = Math.trunc(value);
        return { row, column, index, cents, fraction: value - cents };
      });
      const residual = Math.round(total * 100) - shares.reduce((sum2, share) => sum2 + share.cents, 0);
      const direction = Math.sign(residual);
      const ranked = shares.filter((share) => share.fraction * direction > 0).sort((a, b) => direction * (b.fraction - a.fraction) || (Math.abs(a.fraction) < 0.5 ? b.index - a.index : a.index - b.index));
      const distributed = Math.min(Math.abs(residual), ranked.length);
      for (let i = 0; i < distributed; i++) ranked[i].cents += direction;
      if (distributed < Math.abs(residual)) shares.at(-1).cents += residual - distributed * direction;
      for (const { row, column, cents } of shares) copies.get(row)[column] = cents / 100;
    }
  };
  round(splits);
  round(links, true);
  for (const rows of Object.values(costs)) for (const row of rows) {
    const copy = copies.get(row);
    const displayed = copy.round_costs ? [copy.run, ...copy.round_costs] : columns.map((column) => copy[column]);
    copy.total = sumOrNull(displayed);
  }
  return result;
}
function renderCosts(aggregate4) {
  const { tickets, prs, unattributed } = displayCosts(aggregate4);
  const roundCount = Math.max(0, ...prs.map((row) => row.round_costs.length));
  const costs = (rows) => rows.map((row) => [row.repo, row.key, ...columns.map((column) => fmtCost(row[column])), fmtCost(row.total)]);
  return [
    `tickets
${table(["repo", "ticket", "rounds", ...columns, "total"], costs(tickets).map((cells, i) => [...cells.slice(0, 2), String(tickets[i].rounds.length), ...cells.slice(2)]))}`,
    `prs
${table(["repo", "PR", "rounds", "run", ...Array.from({ length: roundCount }, (_, i) => `round ${i + 1}`), "total"], prs.map((row) => [row.repo, row.key, String(row.rounds.length), fmtCost(row.run), ...Array.from({ length: roundCount }, (_, i) => fmtCost(row.round_costs[i] ?? null)), fmtCost(row.total)]))}`,
    `unattributed
${table(["repo", "PR/session", ...columns, "total"], costs(unattributed))}`,
    allocationNote
  ].join("\n\n");
}

// src/bins/gauntlet-performance.mjs
var SECTIONS = [
  runs_exports,
  versions_exports,
  { key: "by_repo", aggregate: aggregateByRepo, renderText: renderByRepo },
  council_exports
];
var usage = () => {
  process2.stderr.write("usage: gauntlet-performance [--dir <path[,path...]>]... [--since <version> | --all-versions] [--json]\n");
  process2.exit(1);
};
function parseArgs(argv) {
  const opts = { dirs: [], since: void 0, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir" && argv[i + 1] !== void 0 && !argv[i + 1].startsWith("--")) opts.dirs.push(argv[++i]);
    else if (a === "--since" && argv[i + 1] !== void 0 && !argv[i + 1].startsWith("--")) opts.since = argv[++i];
    else if (a === "--all-versions") opts.all = true;
    else if (a === "--json") opts.json = true;
    else usage();
  }
  if (opts.since !== void 0 && (opts.all || !semver(opts.since))) usage();
  return opts;
}
function versionFloor(opts) {
  if (opts.since) return { since: opts.since, source: "since" };
  if (opts.all) return { since: null, source: "all" };
  const file = new URL(import.meta.url.endsWith("/src/bins/gauntlet-performance.mjs") ? "../../package.json" : "../package.json", import.meta.url);
  try {
    const [major] = semver(JSON.parse(readFileSync2(file, "utf8")).version);
    return { since: `${major}.0.0`, source: "default-major", installed_major: `${major}.x` };
  } catch {
    process2.stderr.write("Cannot determine installed pi-gauntlet version; pass --since <version> or --all-versions\n");
    process2.exit(1);
  }
}
function readLayer(file, warnings) {
  if (!existsSync3(file)) return {};
  try {
    return JSON.parse(readFileSync2(file, "utf8"));
  } catch (e) {
    warnings.push(`${file}: ${e.message}; using {} for this layer`);
    return {};
  }
}
function branchCorpus({ primary, kind, source }, warnings) {
  const agentDir = process2.env.PI_CODING_AGENT_DIR || join4(homedir(), ".pi", "agent");
  const preset = readLayer(join4(agentDir, "settings.json"), warnings);
  const repo = readLayer(join4(primary, ".pi", "settings.json"), warnings);
  const t = resolveTelemetry(mergeGauntlet(preset?.piGauntlet, repo?.piGauntlet));
  const label = telemetryRepo(primary);
  if (t.warning) warnings.push(`${label}: ${t.warning}`);
  const target = { kind, source, primary, repo: label };
  if (!t.enabled) {
    warnings.push(`${label}: telemetry disabled in settings`);
    return { label, records: [], target: { ...target, status: "disabled" } };
  }
  const prefix = ["gauntlet", ...LEG_SKILLS].map((key4) => `${label}/${key4}/`);
  const { records, status } = readTelemetryBranch(primary, { remote: t.remote, prefix, publish: false });
  for (const message of status.warnings) warnings.push(`${label}: ${message}`);
  return { label, records, target: {
    ...target,
    status: status.source,
    published_prefix_records: status.publishedPrefixRecords,
    local_ahead_records: status.localAheadRecords ?? 0
  } };
}
function* yamlFiles(dir) {
  if (existsSync3(join4(dir, ".git")) || existsSync3(join4(dir, ".jj"))) return;
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join4(dir, e.name);
    if (e.isDirectory()) yield* yamlFiles(p);
    else if (e.isFile() && e.name.endsWith(".yaml")) yield p;
  }
}
function loadRecord(file, bytes, key4) {
  let doc;
  try {
    doc = parseYaml2(bytes);
  } catch {
    return { skip: "unparseable" };
  }
  const d = obj(doc);
  if (!d) return { skip: "unparseable" };
  const leg = LEG_SKILLS.includes(d.skill);
  if (key4 !== void 0 && key4 !== (leg ? d.skill : "gauntlet")) return { skip: "wrong record key" };
  if (leg) return loadLeg(d);
  if (d.schema !== 1) return { skip: `schema ${d.schema === void 0 ? "missing" : String(d.schema)}` };
  if (typeof d.spec !== "string" || typeof d.run_id !== "string") return { skip: "not a record" };
  const derived = obj(d.derived) ?? {};
  const phases = obj(derived.phases) ?? {};
  const ph = (p) => obj(phases[p]);
  const tok = (p) => obj(ph(p)?.tokens);
  const calls = [...PHASES, "unphased"].map((p) => [p, callsOf(ph(p))]).filter(([, c]) => c !== null);
  const perPhase = Object.fromEntries(calls.map(([p, c]) => [p, bigStats(c)]));
  const runBig = bigStats(calls.length ? calls.flatMap(([, c]) => c) : null);
  const personas = obj(derived.personas) ?? {};
  const reviews = obj(derived.reviews);
  const gates = obj(derived.gates) ?? {};
  const version = str(obj(d.versions)?.["pi-gauntlet"]);
  const findings = reviews === null ? null : sumFindings(Object.values(reviews));
  const truncated = ph("ship") === null;
  const plan = obj(derived.plan);
  const tasks = num(plan?.tasks);
  const skipped = num(plan?.skipped);
  const inScope = tasks === null || skipped === null ? null : tasks - skipped;
  const implementDispatches = Array.isArray(d.events) ? d.events.filter((e) => e?.kind === "dispatch" && e.phase === "implement").length : 0;
  return {
    row: {
      run_id: d.run_id,
      session: Array.isArray(d.sessions) && typeof d.sessions[0] === "string" ? d.sessions[0] : d.run_id,
      tickets: Array.isArray(d.tickets) ? d.tickets.filter((ref) => typeof ref === "string" && ref.length) : [],
      engine: str(derived.engine) ?? "waves",
      iterations: num(derived.iterations),
      repo: str(d.repo) ?? "unknown repo",
      spec: basename2(file, ".yaml"),
      version: semver(version) ? version.trim() : "unknown",
      status: str(d.status),
      created_at: str(d.created_at),
      truncated,
      wall_s: truncated ? null : num(derived.duration_s),
      phase_min: Object.fromEntries(PHASES.map((p) => {
        const s = num(ph(p)?.duration_s);
        return [p, s === null ? null : s / 60];
      })),
      tokens: sumOrNull(PHASES.flatMap((p) => TOKEN_KEYS.map((k) => num(tok(p)?.[k])))),
      cost: sumOrNull(PHASES.map((p) => num(tok(p)?.cost))),
      models: [...new Set(PHASES.map((p) => str(ph(p)?.model)).filter((m) => m !== null))].sort(),
      dispatches: sumOrNull(Object.values(personas).map((p) => num(obj(p)?.dispatches))),
      dispatches_per_task: inScope === null || inScope === 0 || (num(derived.events_dropped) ?? 0) > 0 ? null : implementDispatches / inScope,
      coordinated: Array.isArray(d.legs) && d.legs.length > 0,
      grants: num(gates.fix_round_grants),
      reopens: num(gates.task_reopens),
      spec_rounds: num(gates.spec_rounds),
      plan_rounds: num(gates.plan_rounds),
      loops: num(derived.conformance_loops),
      open_gaps: num(derived.conformance_open_gaps),
      findings,
      council: num(obj(personas["spec-council-member"])?.dispatches),
      ship_option: str(gates.ship_option),
      tests: str(obj(derived.tests)?.result),
      big_calls: runBig.big_calls,
      big_write_share: runBig.big_write_share,
      phases: Object.keys(perPhase).length ? perPhase : void 0
    },
    skillReadCoverage: skillReadCoverage(d),
    readPhases: phases,
    personas,
    reviews,
    events: Array.isArray(d.events) ? d.events.filter((e) => e?.kind === "dispatch" || e?.kind === "config_change" || e?.kind === "phase" && e.action === "start") : [],
    events_dropped: num(derived.events_dropped) ?? 0,
    council: derived.council ?? null
  };
}
function main() {
  const opts = parseArgs(process2.argv.slice(2));
  const floor = versionFloor(opts);
  const since = semver(floor.since);
  const { targets: selected, warnings } = resolveRepoTargets({ cwd: process2.cwd(), rawPaths: opts.dirs });
  const corpora = selected.map((target) => target.kind === "git" ? branchCorpus(target, warnings) : { label: basename2(target.path), dir: target.path, target });
  const targets = corpora.map((c) => c.target);
  const skipped = [];
  const corpus = /* @__PURE__ */ Object.create(null);
  const candidates = [];
  for (const c of corpora) {
    corpus[c.label] ??= 0;
    const records = c.records ?? [...yamlFiles(c.dir)].map((path) => ({ path, bytes: readFileSync2(path, "utf8") }));
    for (const { path: file, bytes, localAhead = false } of records) {
      const key4 = c.records ? file.slice(c.label.length + 1).split("/", 1)[0] : void 0;
      const res = loadRecord(file, bytes, key4);
      if (res.skip) skipped.push({ file, reason: res.skip });
      else candidates.push({ file, localAhead, label: c.label, res });
    }
  }
  candidates.sort((a, b) => b.localAhead - a.localAhead || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  const seen = /* @__PURE__ */ new Set();
  const entries = [];
  const legs = [];
  for (const { file, label, res } of candidates) {
    const id2 = res.leg ? legId(res.leg) : JSON.stringify([res.row.repo, res.row.run_id]);
    if (seen.has(id2)) {
      skipped.push({ file, reason: res.leg ? "duplicate leg" : "duplicate run_id" });
      continue;
    }
    seen.add(id2);
    const v = semver(res.leg ? res.leg.gauntlet_version : res.row.version);
    if (since && (!v || cmpSemver(v, since) < 0)) continue;
    corpus[label]++;
    if (res.leg) legs.push(res.leg);
    else entries.push(res);
  }
  entries.sort((a, b) => (a.row.created_at ?? "").localeCompare(b.row.created_at ?? "") || a.row.run_id.localeCompare(b.row.run_id));
  const aggregates = SECTIONS.map((s) => [s, s.aggregate(entries)]);
  const roles = aggregateRoles(entries, legs);
  const hasRecords = entries.length + legs.length > 0;
  if (!hasRecords && seen.size && floor.source === "default-major") {
    warnings.push(`no records found for default floor ${floor.since} (installed ${floor.installed_major}); ${seen.size} earlier/unversioned record(s) excluded - pass --all-versions or --since <version>`);
  }
  if (opts.json) {
    for (const warning of warnings) console.error(`warning: ${warning}`);
    const out = { corpus, since: floor.since, floor, targets, warnings };
    for (const [s, agg] of aggregates) out[s.key] = agg;
    out.roles = roles;
    Object.assign(out, aggregateCosts(entries, legs));
    out.skipped = skipped;
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  const hint = floor.source === "default-major" ? ` (default: installed ${floor.installed_major}; pass --all-versions or --since <ver> to widen)` : "";
  console.log(`corpus: ${Object.entries(corpus).map(([k, v]) => `${k}=${v}`).join(", ")}   since: ${floor.since ?? "all"}${hint}`);
  for (const t of targets) {
    const summary = t.kind === "dir" ? t.path : `${t.repo} (${t.primary}): ${t.status}` + (t.status === "disabled" ? "" : `, ${t.published_prefix_records} published, ${t.local_ahead_records} local ahead`);
    console.log(`target: ${summary} [${t.source}]`);
  }
  for (const warning of warnings) console.log(`warning: ${warning}`);
  if (!hasRecords) {
    console.log(`no records found in ${corpora.map((c) => c.dir ?? c.label).join(", ") || process2.cwd()}`);
  } else {
    console.log([...aggregates.map(([s, agg]) => s.renderText(agg)), renderRoles(roles), renderCosts(aggregateCosts(entries, legs, true))].join("\n\n"));
  }
  if (hasRecords && skipped.length) console.log("");
  if (hasRecords) for (const s of skipped) console.log(`skipped: ${s.file}: ${s.reason}`);
}
main();
