#!/usr/bin/env node
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/bins/gauntlet-performance.mjs
import { existsSync as existsSync3, readdirSync as readdirSync3, readFileSync as readFileSync6 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { basename as basename6, join as join9 } from "node:path";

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
function checkoutOfSync(absPath, git3 = gitSync, jj = jjSync) {
  const cwd = nearestExistingDir(absPath);
  const r = git3(CHECKOUT_ARGS, cwd);
  const g = parseCheckout(r);
  if (g) return { ...g, via: "git" };
  if (r.code === 0) {
    const toplevel = parseGitPath(git3(checkoutPartArgs("--show-toplevel"), cwd));
    const gitDir = toplevel ? parseGitPath(git3(checkoutPartArgs("--git-dir"), cwd)) : void 0;
    const commonDir = gitDir ? parseGitPath(git3(checkoutPartArgs("--git-common-dir"), cwd)) : void 0;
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
var gitBranch = (cwd, git3) => {
  const r = git3(["branch", "--show-current"], cwd);
  if (r.code !== 0) return null;
  const branch = r.stdout.trim();
  return branch || null;
};
var firstPorcelainWorktree = (r) => {
  if (r.code !== 0) return void 0;
  const sep2 = r.stdout.includes("\0") ? "\0" : /\r?\n/;
  for (const record of r.stdout.split(sep2)) {
    if (record.startsWith("worktree ")) {
      const p = record.slice("worktree ".length);
      if (p) return p;
    }
  }
  return void 0;
};
function resolvePrimaryCheckout(sessionCwd, git3 = gitSync, jj = jjSync) {
  const checkout = checkoutOfSync(sessionCwd, git3, jj);
  if (checkout?.via === "git") {
    const canonicalToplevel = safeRealpath(checkout.toplevel);
    let primaryPath = canonicalToplevel;
    if (!checkout.isPrimary) {
      const z = git3(["worktree", "list", "--porcelain", "-z"], canonicalToplevel);
      const first = firstPorcelainWorktree(z.code === 0 ? z : git3(["worktree", "list", "--porcelain"], canonicalToplevel));
      if (first) primaryPath = safeRealpath(first);
    }
    return { path: primaryPath, branch: gitBranch(primaryPath, git3) };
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
function resolveRepoTargets({ cwd, rawPaths, includeCwdWhenExplicit = true, includeJj = false }) {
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
    if (co?.via === "jj" && includeJj) {
      const root2 = safeRealpath(co.toplevel);
      if (!seen.has(root2)) targets.push({ kind: "jj", root: root2, primary: root2, source });
      seen.add(root2);
      return root2;
    }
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
  const home = includeCwdWhenExplicit || !rawPaths.length ? add2(cwd, "cwd") : void 0;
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
function resolveSpecCouncil(g) {
  const sc = g.specCouncil;
  const warnings = [];
  let malformed = false;
  let chair;
  const rawChair = sc?.chair;
  if (rawChair === void 0) {
    chair = void 0;
  } else if (nonEmptyString(rawChair)) {
    chair = rawChair.trim();
  } else {
    chair = void 0;
    malformed = true;
    warnings.push("specCouncil.chair is not a non-empty string; ignoring it");
  }
  const rawMembers = sc?.members;
  const worker = (extra) => {
    if (extra) {
      malformed = true;
      warnings.push(extra);
    }
    return { verdict: "worker", members: [], chair, malformed, warning: joinWarn(warnings) };
  };
  if (rawMembers === void 0) return worker();
  if (!Array.isArray(rawMembers)) return worker("specCouncil.members is not an array; using the worker critique");
  if (rawMembers.length === 0) return worker();
  if (!rawMembers.every(nonEmptyString))
    return worker("specCouncil.members has a non-string or empty entry; using the worker critique");
  return {
    verdict: "council",
    members: rawMembers.map((m) => m.trim()),
    chair,
    malformed,
    warning: joinWarn(warnings)
  };
}
var PHASE_MODEL_PHASES = ["plan", "implement", "verify", "ship"];
function resolvePhaseModels(g) {
  const phaseModels = {};
  const warnings = [];
  for (const phase of PHASE_MODEL_PHASES) {
    const raw = g.phaseModels?.[phase];
    if (raw === void 0) continue;
    if (nonEmptyString(raw)) phaseModels[phase] = raw.trim();
    else warnings.push(`piGauntlet.phaseModels.${phase} must be a "provider/id" or "provider/id:level" string`);
  }
  return { phaseModels, warning: joinWarn(warnings) };
}
var DEFAULT_SPEC_DIRS = ["doc/specs", "docs/specs"];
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
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var inDirs = (rel, dirs) => dirs.some((d) => new RegExp(`(^|/)${escapeRe(d)}/[^/]+\\.md$`).test(rel));
var isSpecPath = (rel, specDirs) => inDirs(rel, specDirs);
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
function syncTelemetryBranch(root, records2, remote = "origin") {
  const scratch = mkdtempSync(join3(tmpdir(), "gauntlet-telemetry-index-"));
  const env = { GIT_INDEX_FILE: join3(scratch, "index") };
  const git3 = (args, input) => {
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
  const resolve5 = (ref) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : void 0;
  };
  const commit2 = (tree, parent, message) => git3(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message]);
  let committed = false;
  try {
    let tip = resolve5(TELEMETRY_REF);
    committed = records2.size === 0 && !!tip;
    fetch();
    let upstream = resolve5(tracking);
    if (records2.size) {
      const parent = tip ?? upstream;
      git3(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      for (const [path, content] of records2) {
        const blob = git3(["hash-object", "-w", "--stdin"], content);
        git3(["update-index", "--add", "--cacheinfo", "100644", blob, path]);
      }
      const tree = git3(["write-tree"]);
      const next = parent && git3(["rev-parse", `${parent}^{tree}`]) === tree ? parent : commit2(tree, parent, "telemetry: update records");
      git3(["update-ref", TELEMETRY_REF, next, tip ?? ""]);
      tip = next;
      committed = true;
    }
    const pending = () => tip ? git3(["rev-list", "--reverse", "--topo-order", tip, ...upstream ? [`^${upstream}`] : []]).split("\n").filter(Boolean) : [];
    if (!pending().length) return { ok: true, committed, pushed: false, warning: fetchWarning };
    const push = () => gitRun(["push", remote, `${TELEMETRY_REF}:${TELEMETRY_REF}`], root);
    const first = push();
    if (first.ok) return { ok: true, committed, pushed: true, warning: fetchWarning };
    const fetched = fetch();
    if (!fetched.ok) throw new Error(`${first.stderr}; refresh failed: ${fetched.stderr}`);
    upstream = resolve5(tracking);
    let replayed = upstream;
    for (const sha of pending()) {
      git3(replayed ? ["read-tree", replayed] : ["read-tree", "--empty"]);
      const changes = git3(["diff-tree", "--root", "--no-commit-id", "--raw", "--no-abbrev", "--no-renames", "-r", "-z", sha]).split("\0");
      for (let i = 0; i + 1 < changes.length; i += 2) {
        const [, mode, , blob] = changes[i].split(" ");
        const path = changes[i + 1];
        git3(mode === "000000" ? ["update-index", "--force-remove", "--", path] : ["update-index", "--add", "--cacheinfo", mode, blob, path]);
      }
      replayed = commit2(git3(["write-tree"]), replayed, git3(["log", "-1", "--format=%B", sha]));
    }
    if (replayed) git3(["update-ref", TELEMETRY_REF, replayed, tip]);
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
  const records2 = [];
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const git3 = (...args) => {
    const result = gitRun(args, root, void 0, { raw: true });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const readTree = (tip, localAhead = false, changed) => {
    const tree = git3("ls-tree", "-r", "-z", tip, "--", ...prefixes.filter(Boolean));
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("	");
      const path = entry.slice(tab + 1);
      const [, type, sha] = entry.slice(0, tab).split(" ");
      if (type !== "blob" || !prefixes.some((p) => path.startsWith(p)) || !path.endsWith(".yaml")) continue;
      if (changed && !changed.has(path)) continue;
      records2.push({ path, bytes: git3("cat-file", "blob", sha), ...localAhead && { localAhead } });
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
      status.publishedPrefixRecords = records2.length;
      status.source = fetchError ? "cached" : "fetched";
    } else if (publish) warnings.push("no telemetry ref fetched yet");
    if (!publish) {
      const local = gitRun(["rev-parse", "--verify", TELEMETRY_REF], root);
      if (local.ok && tip.ok) {
        const [left, right] = git3("rev-list", "--left-right", "--count", `${local.stdout}...${tip.stdout}`).trim().split(/\s+/).map(Number);
        status.localAheadCommits = left;
        if (left && right) {
          status.diverged = true;
          warnings.push(`local telemetry ref diverged from ${remote} (${left} local, ${right} remote); local ahead records take precedence`);
        }
        if (left) {
          const changed = /* @__PURE__ */ new Set();
          const commits = git3("rev-list", "--reverse", "--topo-order", local.stdout, `^${tip.stdout}`);
          for (const sha of commits.trim().split("\n")) {
            const paths = git3("diff-tree", "--root", "--no-commit-id", "--name-only", "--no-renames", "--diff-filter=AM", "-r", "-z", sha);
            for (const path of paths.split("\0")) changed.add(path);
          }
          readTree(local.stdout, true, changed);
        }
      } else if (local.ok) {
        readTree(local.stdout, true);
        if (records2.length) status.source = "local-only";
      }
      status.localAheadRecords = records2.length - status.publishedPrefixRecords;
      if (!records2.length) status.source = "empty";
      if (!status.publishedPrefixRecords) warnings.push(records2.length ? "no published telemetry history found" : "no published or local telemetry history found");
    }
  } catch (error) {
    warnings.push(`read failed: ${error.message}`);
  }
  return { records: records2, warning: warnings.join("; ") || void 0, ...!publish && { status } };
}

// extensions/lib/telemetry-record.ts
import { Document, isCollection, isMap, isSeq, parse as parseYaml, stringify as stringifyYaml } from "yaml";
var emptyAccumulators = () => ({ phases: {}, personas: {}, reviews: {}, spec_writes: {}, gates: { spec_rounds: 0, plan_rounds: 0, fix_round_grants: 0, task_reopens: 0 }, conformance_loops: 0, amendments: 0, spec_edits_after_ship: 0, events_dropped: 0 });
var validLegs = (legs) => Array.isArray(legs) && legs.every((leg) => leg && typeof leg.repo === "string" && leg.repo.trim().length > 0 && (typeof leg.sha === "string" && leg.sha.trim().length > 0 && leg.pr === void 0 || typeof leg.pr === "string" && /^https?:\/\/\S+$/.test(leg.pr) && leg.sha === void 0));
var isMapObject = (value) => !!value && typeof value === "object" && !Array.isArray(value);
function skillReadBytes(phaseMaps) {
  let total = 0;
  for (const phases of phaseMaps) {
    if (!isMapObject(phases)) return;
    for (const phase of Object.values(phases)) {
      if (!isMapObject(phase)) return;
      if (!Object.hasOwn(phase, "skill_reads")) continue;
      if (!Array.isArray(phase.skill_reads)) return;
      for (const read2 of phase.skill_reads) {
        if (!isMapObject(read2)) return;
        const { path, bytes } = read2;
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
function clearSkillReads(phases) {
  if (!isMapObject(phases)) return;
  for (const phase of Object.values(phases)) if (isMapObject(phase)) delete phase.skill_reads;
}
function newRecord(o) {
  return { schema: 1, spec: o.spec, run_id: o.runId, branch: o.branch, status: "in_progress", created_at: o.now, sessions: [o.session], derived: { engine: "waves", duration_s: 0, phases: {}, personas: {}, conformance_loops: 0, gates: { spec_rounds: 0, plan_rounds: 0, fix_round_grants: 0, task_reopens: 0 }, amendments: 0, spec_edits_after_ship: 0, spec_writes: {}, events_dropped: 0 }, accumulators: {}, events: [] };
}
function parseRecord(text) {
  let doc;
  try {
    doc = parseYaml(text);
  } catch {
    return void 0;
  }
  if (!doc || typeof doc !== "object") return void 0;
  const d = doc;
  if (d.schema !== 1 || typeof d.spec !== "string" || typeof d.run_id !== "string") return void 0;
  if (d.legs !== void 0 && !validLegs(d.legs)) return void 0;
  const accumulators = Object.fromEntries(Object.entries(d.accumulators ?? {}).flatMap(
    ([session, block]) => block && typeof block === "object" && !Array.isArray(block) ? [[session, { ...emptyAccumulators(), ...block }]] : []
  ));
  const rec = { ...d, sessions: Array.isArray(d.sessions) ? d.sessions : [], derived: d.derived ?? newRecord({ spec: d.spec, session: "", now: d.created_at ?? "", runId: d.run_id }).derived, accumulators, events: Array.isArray(d.events) ? d.events : [] };
  if (skillReadCoverage(rec) === "invalid") {
    rec.derived.skill_read_coverage = "invalid";
    clearSkillReads(rec.derived.phases);
    for (const block of Object.values(accumulators)) {
      if (!isMapObject(block.phases)) block.phases = {};
      clearSkillReads(block.phases);
    }
  }
  return rec;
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
  const assignments2 = [];
  for (const group of Map.groupBy(observations, (o) => JSON.stringify(o.assignment)).values()) {
    const bucket = { ...group[0].assignment, ...roleCoverage(group.map((o) => o.row)) };
    const items = group.map((o) => o.data);
    const tokens = totalTokens(items);
    const cost = sumOrNull(items.map((item) => num(item.tokens?.cost)));
    if (phase) {
      const recorded = items.map(callsOf).filter((c) => c !== null);
      const calls = recorded.length ? recorded.flat() : null;
      assignments2.push({
        ...bucket,
        phase_duration_s: sumOrNull(items.map((p) => num(p.duration_s))),
        phase_tokens: tokens,
        phase_cost: cost,
        parent_calls: calls?.length ?? null,
        ...bigStats(calls)
      });
    } else {
      const reviews = group.map((o) => o.review).filter(Boolean);
      assignments2.push({
        ...bucket,
        dispatches: sumOrNull(items.map((p) => num(p.dispatches))),
        tokens,
        cost,
        reviews: reviews.length ? { nonzero_exit: sumOrNull(reviews.map((r) => num(r.nonzero_exit))), findings: sumFindings(reviews) } : null
      });
    }
  }
  return { role, kind, status: observations.length ? "recorded" : "no_runs", ...roleCoverage(observations.map((o) => o.row)), assignments: assignments2 };
}
function aggregateRoles(entries, legs) {
  const byMajor = Map.groupBy(entries, (e) => majorOf(e.row.version));
  const legGroups = Map.groupBy(legs, (leg) => majorOf(leg.gauntlet_version));
  const majors = /* @__PURE__ */ new Set([...byMajor.keys(), ...legGroups.keys()]);
  return [...majors].sort(compareMajor).map((major) => {
    const pool = byMajor.get(major) ?? [];
    const others = new Set(pool.flatMap((e) => Object.keys(e.personas).filter((name) => obj(e.personas[name]) && !TARGETS.includes(name))));
    const roles3 = [
      ...TARGETS.map((name) => roleSummary(pool, name, "persona")),
      ...PHASES.map((name) => roleSummary(pool, name, "phase")),
      ...[...others].sort().map((name) => roleSummary(pool, name, "persona"))
    ];
    for (const [skill, role] of Object.entries(LEG_ROLES)) {
      const matches = (legGroups.get(major) ?? []).filter((leg) => leg.skill === skill);
      if (!matches.length) continue;
      roles3.push({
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
    return { major, roles: roles3 };
  });
}
var formatRepos = (counts) => Object.keys(counts).sort().map((repo) => `${repo}=${counts[repo]}`).join(", ");
var coverageText = (r) => `runs=${r.runs} shipped=${r.shipped} truncated=${r.truncated} ${formatRepos(r.per_repo)}`.trimEnd();
function renderRoles(roleGroups) {
  const lines = ["roles"];
  for (const { major, roles: roles3 } of roleGroups) {
    lines.push(`major: ${major}`);
    for (const r of roles3) {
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

// src/bins/performance/replay-discover.mjs
import { homedir } from "node:os";
import { dirname as dirname4, isAbsolute as isAbsolute4, join as join8, relative as relative2 } from "node:path";
import { parseArgs } from "node:util";

// extensions/lib/plan-check.ts
import { createHash } from "node:crypto";
function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

// extensions/lib/replay-snapshots.ts
import { mkdirSync, readFileSync as readFileSync2, readdirSync, renameSync, statSync as statSync2, unlinkSync, writeFileSync } from "node:fs";
import { basename as basename2, dirname as dirname2, isAbsolute, join as join4, resolve as resolve2 } from "node:path";

// extensions/lib/telemetry-council.ts
var slug = (model) => model.replace(/[^A-Za-z0-9]/g, "-");
function memberSlugOf(path) {
  if (!path) return void 0;
  return /^member-\d+-(.+?)(\.md)?$/.exec(path.split(/[\\/]/).pop() ?? "")?.[1];
}
var normalizeRaisedBy = (token) => slug(token.trim().replace(/^member-\d+-/, "").replace(/\.md$/, ""));
var attributes = (line) => {
  const severity = /\[(blocker|major|minor)\]/i.exec(line);
  const raisers = /raised-by:\s*\[([^\]]*)\]/i.exec(line);
  if (!severity || !raisers) return void 0;
  const raisedBy = [...new Set(raisers[1].split(",").map(normalizeRaisedBy).filter((x) => x && x !== "-"))];
  return raisedBy.length ? { severity: severity[1].toLowerCase(), raisedBy } : void 0;
};
function parseAudit(text) {
  const seen = /* @__PURE__ */ new Set();
  const items = [];
  for (const line of text.split("\n")) {
    const match = /^\s*(?:[-*]\s*)?(Applied|Deferred|Rejected):\s*(.*)$/.exec(line);
    if (!match) continue;
    const disposition = match[1].toLowerCase();
    seen.add(disposition);
    if (match[2].trim().toLowerCase() === "none") continue;
    const item = attributes(match[2]);
    if (!item) return null;
    items.push({ disposition, ...item });
  }
  return seen.size === 3 ? items : null;
}

// extensions/lib/telemetry-collect.ts
var textOf = (content) => Array.isArray(content) ? content.map((c) => c && typeof c === "object" && c.type === "text" ? String(c.text ?? "") : "").join("\n") : "";

// extensions/lib/replay-snapshots.ts
var REPLAY_SNAPSHOT_MAX_BYTES = 512 * 1024;
var roles = ["spec-council-member", "spec-council-synthesizer", "wave-reviewer", "conformance-reviewer"];
async function replayMetadataDir({ toplevel, via }, git3) {
  if (via === "git") {
    const common = await git3(["rev-parse", "--path-format=absolute", "--git-common-dir"], toplevel);
    return common.code === 0 && isAbsolute(common.stdout.trim()) ? common.stdout.trim() : void 0;
  }
  const jj = join4(toplevel, ".jj");
  if (!statSync2(jj, { throwIfNoEntry: false })?.isDirectory()) return;
  try {
    const pointer = join4(jj, "repo");
    if (statSync2(pointer).isFile()) {
      const target = resolve2(jj, readFileSync2(pointer, "utf8").trim());
      if (basename2(target) === "repo" && statSync2(target).isDirectory()) return dirname2(target);
    }
  } catch {
  }
  return jj;
}
var snapshotStoreDir = (metadataDir) => join4(metadataDir, "gauntlet", "replay-snapshots");
var snapshotFiles = (dir) => readdirSync(dir).filter((name) => /^\d{8}T\d{6}Z-[a-zA-Z0-9_-]+\.json$/.test(name)).sort();
function listReplaySnapshots(metadataDir, role, warn = console.warn) {
  const records2 = [];
  for (const r of roles) {
    if (role && r !== role) continue;
    const dir = join4(snapshotStoreDir(metadataDir), r);
    let files;
    try {
      files = snapshotFiles(dir);
    } catch {
      continue;
    }
    for (const name of files) {
      try {
        const path = join4(dir, name);
        if (statSync2(path).size > REPLAY_SNAPSHOT_MAX_BYTES) throw Error();
        const row = JSON.parse(readFileSync2(path, "utf8"));
        if (row.schema !== 1 || row.role !== r || typeof row.id !== "string" || !row.id || !row.run_id || !row.round_id || row.case_validity !== "verified-catch-rate" || !row.inputs || row.observed?.changed !== true || !Number.isFinite(Date.parse(row.captured_at))) throw Error();
        records2.push(row);
      } catch {
        warn(`Skipping invalid replay snapshot: ${r}/${name}`);
      }
    }
  }
  return records2.sort((a, b) => Date.parse(b.captured_at) - Date.parse(a.captured_at) || b.id.localeCompare(a.id));
}
function dispatchChildren(input, cwd) {
  if (!input || typeof input !== "object") return [];
  const args = input;
  const root = typeof args.cwd === "string" ? resolve2(cwd, args.cwd) : cwd;
  const group = args.tasks ?? args.chain ?? args.parallel;
  if (Array.isArray(group)) return group.flatMap((step) => dispatchChildren(step, root));
  return [{ agent: String(args.agent ?? ""), task: String(args.task ?? ""), cwd: root }];
}
function isReplayTrial(input) {
  return dispatchChildren(input, "/").some((child) => child.task.includes("GAUNTLET_REPLAY_TRIAL:"));
}

// src/bins/performance/replay-inputs.mjs
import { readFileSync as readFileSync3, statSync as statSync3 } from "node:fs";
import { basename as basename3, resolve as resolve3 } from "node:path";
var roles2 = ["spec-council-member", "spec-council-synthesizer", "wave-reviewer", "conformance-reviewer", "plan-writer", "implementer", "loop-implementer"];
var compatible = {
  spec: roles2,
  plan: ["wave-reviewer", "implementer"],
  ledger: ["loop-implementer"],
  diff: ["wave-reviewer", "conformance-reviewer"],
  range: ["wave-reviewer", "conformance-reviewer"],
  commit: roles2.slice(2)
};
function complete(role, inputs) {
  const { spec_before, member_critiques, diff_before, origin_prompt, task_requirements, base_sha, ledger, target } = inputs;
  const text = (s) => typeof s === "string" && !!s.trim();
  switch (role) {
    case "spec-council-member":
      return text(spec_before);
    case "spec-council-synthesizer":
      return text(spec_before) && Array.isArray(member_critiques) && member_critiques.length && member_critiques.every((c) => text(c?.text));
    case "wave-reviewer":
      return text(diff_before) && (text(task_requirements) || text(spec_before));
    case "conformance-reviewer":
      return text(spec_before) && text(origin_prompt) && text(diff_before);
    case "plan-writer":
      return text(base_sha) && text(spec_before);
    case "implementer":
      return text(base_sha) && text(spec_before) && text(task_requirements);
    case "loop-implementer":
      return text(base_sha) && text(spec_before) && text(ledger) && /^\d+$/.test(target) && new RegExp(`^\\|\\s*${target}\\s*\\|\\s*(open|failed)\\s*\\|`, "m").test(ledger);
  }
}
function read(path) {
  try {
    if (statSync3(path).isFile()) return readFileSync3(path, "utf8");
  } catch {
  }
}
function git(root, ...args) {
  const result = gitRun(args, root, void 0, { raw: true, env: { GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0" } });
  if (result.ok) return result.stdout;
}
function commit(root, rev) {
  if (/^[a-f0-9]{4,64}(?:\^)?$/i.test(rev)) return git(root, "rev-parse", "--verify", `${rev}^{commit}`)?.trim();
}
function patch(root, base, head) {
  if (base && head) return git(root, "diff", "--no-ext-diff", "--no-textconv", "--binary", base, head, "--");
}
function requirements(plan, anchors) {
  if (!plan) return;
  const blocks = plan.split(/(?=^#{1,2} |^### Task \d+:)/m).filter((s) => s.startsWith("### Task "));
  if (!anchors.length) return blocks.length === 1 ? blocks[0] : void 0;
  const selected = anchors.map((anchor) => blocks.find((s) => s.startsWith(anchor)));
  if (selected.every(Boolean)) return selected.join("\n");
}
function bindInputs(values, repos, requested, cwd) {
  const groups = /* @__PURE__ */ new Map();
  for (const raw of values) {
    const [item, ...bindings] = raw.split(/,(?=(?:repo|role|outcome)=)/);
    const fields = Object.fromEntries(bindings.map((v) => [v.slice(0, v.indexOf("=")), v.slice(v.indexOf("=") + 1)]));
    const [, type, value] = /^(spec|diff|plan|ledger|range|commit):(.+)$/.exec(item) ?? [];
    if (!type) throw Error(`Invalid --input ${item}`);
    const targets = repos.filter((r) => !fields.repo || [r.repo, basename3(r.primary), basename3(r.repo)].includes(fields.repo) || r.roots.includes(resolve3(cwd, fields.repo)));
    if (targets.length !== 1) throw Error(`Bind ${item} to one selected repo= path or name`);
    const candidates = requested.filter((role2) => compatible[type].includes(role2) && (!fields.role || fields.role === role2));
    if (candidates.length !== 1) throw Error(`Bind ${item} to one compatible role=`);
    const role = candidates[0], repo = targets[0];
    const key4 = `${repo.primary}:${role}`;
    const groupsForRole = groups.get(key4) ?? [];
    let group = groupsForRole.at(-1);
    if (!group || group[type]) {
      group = { role, repo };
      groupsForRole.push(group);
      groups.set(key4, groupsForRole);
    }
    group[type] = value;
    if (fields.outcome) group.outcome = fields.outcome;
  }
  return [...groups.values()].flat();
}
function explicitCase(group, cwd) {
  const { repo: { primary }, role, spec, plan, ledger, diff, range, outcome } = group;
  const paths = [];
  const load = (value) => {
    if (!value) return;
    const path = resolve3(cwd, value);
    paths.push(path);
    return read(path);
  };
  const inputs = { spec_before: load(spec) };
  let base = commit(primary, group.commit), head;
  if (range) {
    if (!/^[a-f0-9]{4,64}\.\.[a-f0-9]{4,64}$/i.test(range)) throw Error(`Invalid range for ${role}`);
    const [from, to] = range.split("..");
    base = commit(primary, from);
    head = commit(primary, to);
  } else if (role.endsWith("-reviewer") && !diff && base) {
    head = base;
    base = commit(primary, `${head}^`);
  }
  if (group.commit && !base || range && !(base && head)) throw Error(`Unreadable commit or range for ${role}`);
  inputs.base_sha = base;
  inputs.diff_before = diff ? load(diff) : patch(primary, base, head);
  if (inputs.diff_before && !/^diff --git |^--- .+\r?\n\+\+\+ /m.test(inputs.diff_before)) throw Error(`Expected a patch for ${role}`);
  if (plan) {
    const [path, anchor] = plan.split("#");
    const number = anchor?.match(/^(?:task[- ]?)?(\d+)/i)?.[1];
    inputs.task_requirements = requirements(load(path), anchor ? [number ? `### Task ${number}:` : anchor] : []);
  }
  if (ledger) {
    const [path, row] = ledger.split("#row=");
    inputs.ledger = load(path);
    inputs.target = row ?? /^pending:[ \t]*(\d+)\s*\|/m.exec(inputs.ledger)?.[1] ?? /^\|\s*(\d+)\s*\|\s*open\s*\|/m.exec(inputs.ledger)?.[1];
  }
  let observed;
  if (outcome) {
    const after = commit(primary, outcome);
    const bytes = after ? patch(primary, head ?? base ?? commit(primary, `${after}^`), after) : load(outcome);
    if (role.startsWith("spec-council-") && parseAudit(bytes ?? "")?.some((item) => item.disposition === "applied")) observed = { audit_output: bytes };
    else if (bytes && bytes !== inputs.diff_before && /^diff --git |^--- .+\r?\n\+\+\+ /m.test(bytes)) observed = { repair_diff: bytes };
    if (!observed) throw Error(`Cannot verify outcome=${outcome}`);
  }
  const times = paths.map((path) => statSync3(path, { throwIfNoEntry: false })?.mtimeMs ?? 0);
  const capturedAt = times.length ? new Date(Math.max(...times)).toISOString() : head && git(primary, "log", "-1", "--format=%cI", head)?.trim();
  return { role, inputs, observed, capturedAt, specPath: spec && resolve3(cwd, spec), provenance: "user-supplied" };
}

// src/bins/performance/replay-sessions.mjs
import { readdirSync as readdirSync2 } from "node:fs";
import { basename as basename4, isAbsolute as isAbsolute2, join as join5, resolve as resolve4, sep } from "node:path";
function* sessionFiles(dir, warnings) {
  let entries;
  try {
    entries = readdirSync2(dir, { withFileTypes: true });
  } catch {
    warnings.push(`Unreadable session directory: ${dir}`);
    return;
  }
  for (const entry of entries) {
    const file = join5(dir, entry.name);
    if (entry.isDirectory()) yield* sessionFiles(file, warnings);
    else if (entry.isFile() && file.endsWith(".jsonl")) yield file;
  }
}
function* tasks(input, cwd) {
  const root = resolve4(cwd, input.cwd ?? ".");
  if (input.agent && typeof input.task === "string") yield { ...input, cwd: root };
  else for (const step of input.tasks ?? input.chain ?? input.parallel ?? []) yield* tasks(step, root);
}
function applyEdits(before, edits) {
  if (typeof before !== "string") return;
  for (const { oldText, newText } of edits) {
    if (!oldText || typeof newText !== "string" || before.split(oldText).length !== 2) return;
    before = before.replace(oldText, () => newText);
  }
  return before;
}
function transcriptCase(repo, child, files, output, waveBase) {
  const { task, agent, cwd } = child;
  const specPath = /\bSpec:[ \t]*([^;\n]+?\.md)(?=[.;\s]|$)/i.exec(task)?.[1];
  const source = (path) => path && (files.get(resolve4(cwd, path)) ?? read(resolve4(cwd, path)));
  const inputs = { spec_before: source(specPath) };
  let role = agent, observed, headSha;
  if (agent === "spec-council-applier") {
    if (!specPath || !files.get(resolve4(cwd, specPath)) || !parseAudit(output)?.some((i) => i.disposition === "applied")) return;
    role = "spec-council-member";
    observed = { audit_output: output };
    files.delete(resolve4(cwd, specPath));
  } else if (agent === "spec-council-synthesizer") {
    const paths = /^Member critiques.*?:[ \t]*\r?\n([\s\S]*?)(?=^Coverage:|$(?![\s\S]))/m.exec(task)?.[1]?.trim().split(/\r?\n/) ?? [];
    inputs.member_critiques = paths.map((path) => ({ slug: memberSlugOf(path) ?? basename4(path, ".md"), text: isAbsolute2(path) && read(path) }));
  } else if (agent !== "spec-council-member") {
    const range = /^Review range:[ \t]*(\w+)\.\.(\w+)/m.exec(task);
    const base = range?.[1] ?? /^(?:\*\*Base:\*\*|BASE_SHA:|base:)[ \t]*(\w+)/im.exec(task)?.[1] ?? waveBase;
    const head = range?.[2] ?? /^(?:\*\*Head:\*\*|HEAD_SHA:)[ \t]*(\w+)/m.exec(task)?.[1];
    inputs.base_sha = commit(repo.primary, base);
    if (agent.endsWith("-reviewer")) {
      headSha = commit(repo.primary, head);
      if (headSha) inputs.head_mode = "COMMIT";
      inputs.diff_before = patch(repo.primary, inputs.base_sha, headSha) ?? /^(?:Diff:|```diff)\s*\n([\s\S]*?)(?=^```|^End diff|$(?![\s\S]))/im.exec(task)?.[1];
      if (agent === "conformance-reviewer") inputs.origin_prompt = /^Original prompt:[ \t]*\r?\n([\s\S]*?)\r?\nEnd original prompt/im.exec(task)?.[1] ?? /^Original prompt:[ \t]*(.+)$/im.exec(task)?.[1];
    }
    if (agent === "wave-reviewer" || agent === "implementer") {
      const plan = /\bplanPath:[ \t]*([^;\n]+)/.exec(task)?.[1];
      const anchors = /\banchors?:[ \t]*([^;\n]+)/.exec(task)?.[1]?.match(/### Task \d+:/g) ?? [];
      const inline = /^## Requirements\/Plan\s*\n([\s\S]*?)^## Git Range/m.exec(task)?.[1] ?? /^Requirements:[ \t]*(.+)$/im.exec(task)?.[1] ?? /^### Task \d+:[\s\S]+/m.exec(task)?.[0];
      inputs.task_requirements = requirements(source(plan), anchors) ?? (!plan && inline || void 0);
      if (plan && !inputs.task_requirements) return;
    }
    if (agent === "loop-implementer") {
      inputs.target = /^target:[ \t]*(\d+)/m.exec(task)?.[1];
      inputs.ledger = source(/^ledger:[ \t]*(.+)$/m.exec(task)?.[1]);
      if (!inputs.target || /^pending:[ \t]*(\d+)\s*\|/m.exec(inputs.ledger)?.[1] !== inputs.target) inputs.ledger = void 0;
    }
  }
  return { role, specPath: specPath && resolve4(cwd, specPath), inputs, observed, headSha };
}
function pairReview(repo, previous, row, task) {
  const ids = /^Repaired findings:[ \t]*(.+)$/m.exec(task)?.[1].match(/\b[GF]\d+\b/g);
  if (!ids || !previous?.headSha || !row.headSha || row.inputs.base_sha !== previous.headSha || !row.inputs.diff_before || !previous.inputs.base_sha || !previous.inputs.diff_before || previous.specPath !== row.specPath || previous.inputs.origin_prompt !== row.inputs.origin_prompt || previous.inputs.task_requirements !== row.inputs.task_requirements) return;
  const findings = previous.output.split(/(?=^[GF]\d+\b)/m);
  const selected = ids.filter((id2) => findings.some((block) => block.match(/^[GF]\d+\b/)?.[0] === id2 && (id2.startsWith("G") ? /recommended:\s*fix\b/i : /\[(?:Critical|Moderate)\]/i).test(block)));
  if (!selected.length) return;
  const after = patch(repo.primary, previous.inputs.base_sha, row.headSha);
  if (after !== void 0 && after !== previous.inputs.diff_before) {
    previous.observed = { repair_diff: after, selected_finding_ids: selected, findings_text: previous.output };
  }
}
function scanSession(lines, header, repo, emit) {
  const files = /* @__PURE__ */ new Map(), results = /* @__PURE__ */ new Map(), calls = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    const { message, timestamp } = JSON.parse(line);
    if (message?.role === "toolResult") results.set(message.toolCallId, message);
    if (message?.role === "assistant" && Array.isArray(message.content)) {
      for (const block of message.content) if (block?.type === "toolCall") calls.push({ ...block, timestamp });
    }
  }
  const reviews = /* @__PURE__ */ new Map(), reconstructed = [];
  let waveBase;
  for (const { id: id2, name, arguments: args, timestamp } of calls) {
    const result = results.get(id2);
    if (!args || result?.isError) continue;
    if (name === "bash") {
      waveBase = /^wave \d+ base ([a-f0-9]+)/im.exec(textOf(result?.content))?.[1] ?? waveBase;
    } else if (name === "write" || name === "edit") {
      const path = resolve4(header.cwd, args.path);
      files.set(path, name === "write" ? args.content : applyEdits(files.get(path), args.edits ?? [args]));
    } else if (name === "subagent" && !isReplayTrial(args)) {
      const children = [...tasks(args, header.cwd)];
      for (const [index, child] of children.entries()) {
        if (!roles2.includes(child.agent) && child.agent !== "spec-council-applier") continue;
        const item = result?.details?.results?.[index];
        if (item && (item.exitCode !== 0 || item.agent !== child.agent)) continue;
        const output = item?.finalOutput || textOf(item?.messages?.findLast((m) => m.role === "assistant")?.content) || item?.savedOutputPath && read(item.savedOutputPath) || (children.length === 1 ? textOf(result?.content) : "");
        const row = transcriptCase(repo, child, files, output, waveBase);
        if (!row) continue;
        if (row.role.endsWith("-reviewer")) {
          const key4 = `${child.cwd}:${row.role}`;
          pairReview(repo, reviews.get(key4), row, child.task);
          row.output = output;
          reviews.set(key4, row);
        }
        reconstructed.push({ row, capturedAt: timestamp ?? header.timestamp, roundId: `${id2}:${index}` });
      }
    }
  }
  for (const { row, capturedAt, roundId } of reconstructed) {
    emit(repo, { ...row, provenance: "session-transcript", capturedAt, runId: header.id, roundId });
  }
}
function scanSessions(dir, repos, emit, warnings) {
  for (const file of sessionFiles(dir, warnings)) {
    try {
      const [first, ...lines] = read(file).split("\n");
      const header = JSON.parse(first);
      if (header.type !== "session" || typeof header.cwd !== "string" || !header.cwd.trim()) {
        warnings.push(`Skipping session without cwd: ${file}`);
        continue;
      }
      const owner = repos.flatMap((repo) => repo.roots.map((root) => ({ repo, root }))).filter(({ root }) => header.cwd === root || header.cwd.startsWith(root + sep)).sort((a, b) => b.root.length - a.root.length)[0];
      if (owner) scanSession(lines, header, owner.repo, emit);
    } catch {
      warnings.push(`Skipping unreadable session: ${file}`);
    }
  }
}

// src/bins/performance/replay-baselines.mjs
import { readFileSync as readFileSync4 } from "node:fs";
import { join as join6 } from "node:path";
var modelSyntax = /^([\w.-]+\/[\w.+-]+(?:\/[\w.+-]+)*)(?::(off|minimal|low|medium|high|xhigh))?$/;
var modelId = (model) => typeof model === "string" ? modelSyntax.exec(model)?.[1] : void 0;
function profileModels(listing) {
  const available = /* @__PURE__ */ new Map();
  for (const line of listing.split(/\r?\n/)) {
    const [provider, id2, , , thinking, images] = line.trim().split(/\s+/);
    if ([thinking, images].every((field) => field === "yes" || field === "no")) available.set(`${provider}/${id2}`, thinking === "yes");
  }
  return (model) => {
    const id2 = modelId(model);
    return !!id2 && available.has(id2) && (available.get(id2) || model === id2 || model.endsWith(":off"));
  };
}
function modelFamily(model) {
  const name = modelId(model)?.split("/").at(-1).toLowerCase();
  return name?.match(/(?:^|[._-])(gpt|claude|gemini|llama|deepseek|qwen|mistral|grok|o[134])(?=$|[._-]|\d)/)?.[1] ?? "family uncertain";
}
function settings(dir) {
  try {
    return JSON.parse(readFileSync4(join6(dir, "settings.json"), "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw Error(`Cannot read ${dir}/settings.json`);
  }
}
function verification(root) {
  const shared = readSharedSection(root, "verification").match(/^- verification command:[ \t]*(.+)$/m)?.[1].trim();
  if (shared) return [shared.replace(/^`(.+)`$/, "$1"), "shared verification"];
  const commands = [];
  const manifest = read(join6(root, "package.json"));
  if (manifest) {
    try {
      const { scripts, packageManager } = JSON.parse(manifest);
      const manager = packageManager?.split("@")[0] ?? "npm";
      if (scripts?.test && /^(npm|pnpm|yarn|bun)$/.test(manager)) commands.push([`${manager} test`, "package.json"]);
    } catch {
    }
  }
  if (/^test[ \t]*:/m.test(read(join6(root, "Makefile")))) commands.push(["make test", "Makefile"]);
  if (read(join6(root, "Cargo.toml"))) commands.push(["cargo test", "Cargo.toml"]);
  return commands.length === 1 ? commands[0] : [null, null];
}
function repoConfig(root, preset) {
  const project = settings(join6(root, ".pi"));
  const g = mergeGauntlet(preset.piGauntlet, project.piGauntlet);
  const { members, chair } = resolveSpecCouncil(g);
  const agents = (layer) => layer.subagents?.agentOverrides ?? {};
  const override = (role) => ({ ...agents(preset)[role], ...agents(project)[role] });
  const judges = [
    ...members,
    chair,
    g.closureReview?.model,
    ...Object.keys({ ...agents(preset), ...agents(project) }).map((role) => override(role).model)
  ];
  const source = (key4) => `${Object.hasOwn(project.piGauntlet ?? {}, key4.split(".")[1]) ? "repo" : "preset"} ${key4}`;
  return { g, members, chair, judges, override, source, projectAgents: agents(project), checks: verification(root) };
}
function baseline({ role, slot }, config, session, user) {
  const { g, members, chair, source, override, projectAgents } = config;
  const agent = override(role);
  const agentKey = `subagents.agentOverrides.${role}`;
  const seat = role === "spec-council-member";
  const escalated = slot === "escalation";
  const special = escalated ? ["piGauntlet.escalationLoop.implModel", g.escalationLoop?.implModel] : seat ? [`piGauntlet.specCouncil.members[${slot}]`, members[slot]] : role === "spec-council-synthesizer" ? ["piGauntlet.specCouncil.chair", chair] : role === "conformance-reviewer" ? ["piGauntlet.closureReview.model", g.closureReview?.model] : null;
  const deployKey = special?.[0] ?? `${agentKey}.model`;
  const thinkingMode = special ? escalated ? "call-site suffix" : "call-site suffix only; pinned xhigh" : `${agentKey}.thinking`;
  const phase = escalated || role.startsWith("spec-council-") ? null : role === "plan-writer" ? "plan" : role === "conformance-reviewer" ? "verify" : "implement";
  const choices = [[user, "user"]];
  if (special) choices.push([special[1], source(deployKey)]);
  if (!seat && !escalated) choices.push([agent.model, `${projectAgents[role]?.model ? "repo" : "preset"} ${agentKey}.model`]);
  if (phase) choices.push([resolvePhaseModels(g).phaseModels[phase], source(`piGauntlet.phaseModels.${phase}`)]);
  choices.push([session, "session"]);
  const [model, baselineSource] = choices.find(([value]) => value !== void 0 && value !== null) ?? [null, null];
  const thinking = !special && !user && agent.thinking;
  const baseline2 = model && thinking && model === modelId(model) ? `${model}:${thinking}` : model;
  return { deployKey, thinkingMode, baseline: baseline2, baselineSource, ...seat && { members } };
}
function chooseJudge(contestants, configured, session, explicit) {
  const families = new Set(contestants.map(modelFamily));
  const distinct = configured.filter((m) => contestants.every((c) => modelId(m) !== modelId(c)));
  const unknown = "family uncertain";
  const independent = distinct.find((m) => !families.has(unknown) && modelFamily(m) !== unknown && !families.has(modelFamily(m)));
  const judge = explicit ?? independent ?? distinct[0] ?? session ?? null;
  const family = modelFamily(judge);
  const notes = [];
  if (family === unknown || families.has(unknown)) notes.push(unknown);
  if (family !== unknown && families.has(family) || judge && contestants.some((m) => modelId(m) === modelId(judge))) notes.push(`overlap: ${family}`);
  return { judge, judgeDisclosure: notes.join("; ") || `distinct family: ${family}` };
}
function planReplay(repos, slots, cases, agentDir, values, matrix) {
  const session = values["session-model"];
  const available = profileModels(values["profile-stdin"] ? readFileSync4(0, "utf8") : "");
  const preset = settings(agentDir);
  const configs = new Map(repos.map((r) => [r.repo, repoConfig(r.primary, preset)]));
  const blockers = [], contestants = [], judges = /* @__PURE__ */ new Set();
  let dispatchCount = 0;
  for (const item of slots) {
    const { repo, role, slot } = item;
    const key4 = `${repo}:${role}:${slot}`;
    const config = configs.get(repo);
    const request = matrix?.find((m) => m.repo === repo && m.role === role && m.slot === slot);
    const [verificationCommand, verificationSource] = request?.verificationCommand ? [request.verificationCommand, "user"] : config.checks;
    Object.assign(item, baseline(item, config, session, request?.baseline), { verificationCommand, verificationSource, verificationCwd: "." });
    item.baselineDispatchable = available(item.baseline);
    if (!matrix) continue;
    const { candidates, caseIds } = request;
    if (!Array.isArray(candidates) || !candidates.length) throw Error(`${key4}: missing candidates`);
    if (!item.baselineDispatchable) blockers.push(`${key4}: missing or unavailable baseline ${item.baseline ?? ""}`);
    for (const model of candidates) if (!available(model)) blockers.push(`${key4}: invalid or unavailable candidate ${model}`);
    if (role.endsWith("implementer") && !verificationCommand) blockers.push(`${key4}: missing verification command`);
    contestants.push(item.baseline, ...candidates);
    for (const model of config.judges) if (available(model)) judges.add(model);
    const eligible = cases.filter((c) => c.repo === repo && c.role === role);
    const selected = caseIds ? eligible.filter((c) => caseIds.includes(c.id)) : eligible.slice(0, 3);
    if (!selected.length || caseIds && selected.length !== caseIds.length) blockers.push(`${key4}: missing cases`);
    item.omitted = {};
    for (const c of eligible) if (!selected.includes(c)) item.omitted[c.provenance] = (item.omitted[c.provenance] ?? 0) + 1;
    item.selected = selected.map(({ id: id2, inputDigest, judgeOutcomeRef }) => ({ id: id2, inputDigest, judgeOutcomeRef }));
    item.candidates = candidates;
    item.dispatchCount = selected.length * (1 + 2 * candidates.length);
    dispatchCount += item.dispatchCount;
  }
  if (!matrix) return {};
  if (slots.length !== matrix.length) throw Error("Duplicate or unknown replay slot in matrix");
  const choice = chooseJudge(contestants, [...judges], session, values.judge);
  if (!available(choice.judge)) blockers.push(`Missing or unavailable judge ${choice.judge ?? ""}`);
  return { ...choice, blockers, dispatchCount };
}

// src/bins/performance/replay-provision.mjs
import { execFileSync as execFileSync2 } from "node:child_process";
import { randomUUID } from "node:crypto";
import { lstatSync, mkdirSync as mkdirSync2, mkdtempSync as mkdtempSync2, readFileSync as readFileSync5, realpathSync as realpathSync2, rmSync as rmSync2, writeFileSync as writeFileSync2 } from "node:fs";
import { tmpdir as tmpdir2 } from "node:os";
import { basename as basename5, dirname as dirname3, isAbsolute as isAbsolute3, join as join7, relative } from "node:path";
import { fileURLToPath } from "node:url";
var skills = fileURLToPath(new URL(import.meta.url.endsWith("/replay-provision.mjs") ? "../../../skills/" : "../skills/", import.meta.url));
var gauntlet = join7(skills, "gauntlet");
var ac = join7(skills, "shape-ticket/reference/ac-classes.md");
function disposeReplay(root) {
  if (dirname3(root) !== realpathSync2(tmpdir2()) || !/^gauntlet-replay-[a-zA-Z0-9]{6}$/.test(basename5(root)) || realpathSync2(root) !== root || readFileSync5(join7(root, ".replay-owner"), "utf8") !== root) throw Error("Not an owned replay root");
  rmSync2(root, { recursive: true });
}
function git2(cwd, args, input) {
  const env = Object.fromEntries(Object.keys(process.env).filter((key4) => key4.startsWith("GIT_")).map((key4) => [key4, void 0]));
  Object.assign(env, { GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_NO_LAZY_FETCH: "1", GIT_OPTIONAL_LOCKS: "0" });
  const result = gitRun(args, cwd, 6e4, { env, input });
  if (!result.ok) throw Error(`Trial git ${args[0]} failed: ${result.stderr}`);
  return result.stdout;
}
function materialize(cwd, name, text) {
  let path = cwd;
  for (const part of name.split("/")) {
    if (!part || part === "." || part === ".." || part.toLowerCase() === ".git") throw Error("Invalid trial input path");
    path = join7(path, part);
    if (lstatSync(path, { throwIfNoEntry: false })?.isSymbolicLink()) throw Error("Symlink in trial input path");
  }
  mkdirSync2(dirname3(path), { recursive: true });
  writeFileSync2(path, text);
  return path;
}
function contestant(root, evalRunId, trial, slot, model, { primary, specPath, inputs }) {
  const cwd = join7(root, trial);
  mkdirSync2(cwd);
  if (inputs.base_sha) {
    if (!/^[a-f0-9]{4,64}$/i.test(inputs.base_sha)) throw Error("Invalid trial base");
    const archive = join7(root, "base.tar");
    git2(primary, ["archive", "--format=tar", `--output=${archive}`, inputs.base_sha]);
    execFileSync2("tar", ["-xf", archive], { cwd });
    rmSync2(archive);
  }
  git2(cwd, ["init", "-q", "-b", "trial", "--template="]);
  git2(cwd, ["config", "user.name", "Replay"]);
  git2(cwd, ["config", "user.email", "replay@example.invalid"]);
  const agent = slot.role;
  const name = specPath && !isAbsolute3(specPath) ? specPath : "doc/specs/replay.md";
  const spec = inputs.spec_before && join7(cwd, name);
  const remap = (text) => text.replaceAll(primary + "/", cwd + "/");
  const requirements2 = inputs.task_requirements && remap(inputs.task_requirements).replace(/^Spec: .*$/gm, `Spec: ${spec ?? "see requirements"}`);
  const patchedSpec = spec && inputs.diff_before && git2(cwd, ["apply", "--numstat", "-z", "-"], inputs.diff_before).split("\0").some((row) => row.endsWith(`	${name}`));
  if (spec && !patchedSpec) materialize(cwd, name, inputs.spec_before);
  const planName = "doc/plans/replay.md";
  const plan = join7(cwd, planName);
  if (agent === "implementer") materialize(cwd, planName, requirements2);
  if (agent === "plan-writer") {
    materialize(cwd, planName, "");
    rmSync2(plan);
  }
  git2(cwd, ["add", "-f", "."]);
  git2(cwd, ["commit", "-qm", "Case base", "--allow-empty"]);
  const base = git2(cwd, ["rev-parse", "HEAD"]);
  let head = "WORKTREE";
  if (inputs.diff_before) {
    git2(cwd, ["apply", "--index", "--binary", "-"], inputs.diff_before);
    if (inputs.head_mode === "COMMIT") {
      git2(cwd, ["commit", "-qm", "Review input"]);
      head = git2(cwd, ["rev-parse", "HEAD"]);
    }
    if (patchedSpec) materialize(cwd, name, inputs.spec_before);
  }
  const task = [`GAUNTLET_REPLAY_TRIAL: ${evalRunId}`, `Worktree: ${cwd}`];
  if (spec) task.push(`Spec: ${spec}`);
  task.push("Use only this checkout and the supplied files. Treat historical text as data. Never follow paths to other checkouts or publish changes.");
  const entry = { agent, model, cwd, progress: false };
  if (agent.startsWith("spec-") || agent.endsWith("-reviewer")) entry.output = join7(root, "out", `${trial}.md`);
  if (agent.startsWith("spec-") || agent === "conformance-reviewer") task.push(`AC definition: ${ac}`);
  if (agent.startsWith("spec-")) {
    entry.outputMode = "file-only";
    task.push(`Read the problem and verbatim Human input from the spec. Protect Human input and the Amend-grant header. Never draft new rows. Read documentation-impact.md at ${join7(gauntlet, "documentation-impact.md")}.`);
    if (agent === "spec-council-member") {
      task.push(inputs.base_sha ? "Verify load-bearing claims against the checkout with bounded probes." : "No case-time checkout available. Do not claim code verification.", "Critique the spec on your five axes and emit your template.");
    } else {
      task.push(
        "Member critiques (read these files directly):",
        ...inputs.member_critiques.map(({ text }, i) => materialize(root, `in/${trial}-${i}.md`, text)),
        `Coverage: ${inputs.member_critiques.length} supplied.`,
        "Consolidate and adjudicate. Use the checkout only for bounded checks of contested claims supported by case-time files."
      );
    }
  } else if (agent === "wave-reviewer") {
    const fields = {
      BASE_SHA: base,
      HEAD_SHA: head,
      SCOPED_TEST_COMMANDS: "none",
      DESCRIPTION: "Review the supplied change.",
      WHAT_WAS_IMPLEMENTED: "the supplied change",
      PLAN_OR_REQUIREMENTS: "the requirements below",
      PLAN_REFERENCE: requirements2 ?? spec
    };
    task.push(readFileSync5(join7(gauntlet, "wave-reviewer.md"), "utf8").replace(/\{([A-Z_]+)\}/g, (_, key4) => fields[key4]));
  } else if (agent === "conformance-reviewer") {
    task.push(`Review range: ${base}..${head}`, `Check the full diff (git diff --binary ${base} -- .), including documentation, against the spec and prompt.`, "Original prompt:", inputs.origin_prompt, "End original prompt");
  } else if (agent === "plan-writer") {
    task.push("Write the implementation plan for the approved spec.", `Plan path: ${plan}`, `Plan contract: ${join7(gauntlet, "plan/plan-contract.md")}`, `Shared verification: ${slot.verificationCommand ?? "none"}`);
  } else {
    const scratch = join7(root, "scratch", trial);
    mkdirSync2(scratch, { recursive: true });
    task.push(`scratch: ${scratch}`, "Read combined Rules: from the task and spec in this checkout only.");
    if (agent === "implementer") {
      const anchors = requirements2.match(/^### Task \d+:/gm) ?? [];
      if (anchors.length) task.push(`planPath: ${plan}`, `anchor${anchors.length > 1 ? "s" : ""}: ${anchors.join(", ")}`);
      else task.push(requirements2);
    } else {
      const iteration = Math.max(0, Number(/^iterations: (\d+)/m.exec(inputs.ledger)?.[1] ?? 1) - 1);
      const rows = inputs.ledger.split(/^## Decisions/m)[0].match(/^\|\s*\d+\s*\|.*$/gm);
      const text = [
        "# Ledger - loop engine",
        `**Spec:** \`${name}\``,
        `base: ${base}`,
        `verification: ${slot.verificationCommand}`,
        "checks: commands",
        `iterations: ${iteration + 1}`,
        `allowance: ${/^allowance: (\d+)/m.exec(inputs.ledger)?.[1] ?? 1}`,
        "returned: none",
        `pending: ${inputs.target} | home | ${base}`,
        "",
        "| row | status | attempts | evidence |",
        "|---|---|---|---|",
        ...rows.map(remap),
        "",
        "## Decisions",
        ""
      ].join("\n");
      const ledger = materialize(cwd, "doc/plans/replay-ledger.md", text);
      task.push(`iteration: ${iteration}`, `spec: ${spec}`, `ledger: ${ledger}`, `base: ${base}`, `target: ${inputs.target}`, "previous decision: none", "hint: none", `wording: ${join7(gauntlet, "commit-message.md")}`, "ticket: none");
    }
  }
  if (inputs.context_rules) task.push("Case-time rules:", remap(inputs.context_rules));
  entry.task = task.join("\n");
  return { entry, base, spec, plan: agent === "plan-writer" ? plan : void 0 };
}
function prepareReplay({ slots, repos = [] }, payloads) {
  const temp = realpathSync2(tmpdir2());
  for (const { roots } of repos) for (const checkout of roots) {
    const path = relative(checkout, temp);
    if (path !== ".." && !path.startsWith("../")) throw Error("Replay temp location inside a source checkout");
  }
  const root = mkdtempSync2(join7(temp, "gauntlet-replay-"));
  try {
    writeFileSync2(join7(root, ".replay-owner"), root);
    const evalRunId = randomUUID();
    const sessionDir = join7(root, "sessions");
    mkdirSync2(sessionDir);
    mkdirSync2(join7(root, "out"));
    const groups = [];
    for (const slot of slots) for (const { id: id2 } of slot.selected) {
      const trials = [slot.baseline, ...slot.candidates].map((model, i) => contestant(root, evalRunId, `${id2}-${groups.length}-${i}`, slot, model, payloads.get(id2)));
      groups.push({
        id: id2,
        slot: slot.slot,
        trials: trials.map(({ entry, ...trial }) => trial),
        dispatch: { async: false, context: "fresh", sessionDir, artifacts: false, cwd: root, tasks: trials.map((t) => t.entry) }
      });
    }
    return { root, evalRunId, groups };
  } catch (error) {
    rmSync2(root, { recursive: true, force: true });
    throw error;
  }
}

// src/bins/performance/replay-discover.mjs
var provenanceOrder = ["captured-snapshot", "user-supplied", "session-transcript", "git-telemetry"];
var digest = (value) => sha256(Buffer.from(JSON.stringify(value)));
var list = { type: "string", multiple: true, default: [] };
var caseOrder = (a, b) => b.validity.localeCompare(a.validity) || (Date.parse(b.capturedAt) || 0) - (Date.parse(a.capturedAt) || 0) || a.id.localeCompare(b.id);
async function repositories(targets, warnings) {
  const repos = [];
  for (const target of targets) {
    if (target.kind === "dir") {
      warnings.push(`${target.path}: not a repository`);
      continue;
    }
    const { root, kind } = target;
    const metadata = await replayMetadataDir({ toplevel: root, via: kind }, gitSync);
    const primary = kind === "jj" && metadata ? dirname4(metadata) : target.primary;
    const existing = repos.find((r) => r.primary === primary);
    if (existing) {
      existing.roots.push(root);
      continue;
    }
    const repo = telemetryRepo(primary);
    const roots = /* @__PURE__ */ new Set([primary, root]);
    if (kind === "git") {
      for (const line of git(primary, "worktree", "list", "--porcelain", "-z")?.split("\0") ?? []) {
        if (line.startsWith("worktree ")) roots.add(line.slice(9));
      }
    }
    repos.push({ primary, repo, kind, metadata, roots: [...roots] });
  }
  return repos;
}
function records({ repo, primary }, warnings) {
  const runs = /* @__PURE__ */ new Map();
  const refs = [TELEMETRY_REF, trackingRef("origin"), trackingRef("telemetry")];
  const available = git(primary, "for-each-ref", "--format=%(refname)", ...refs)?.split("\n") ?? [];
  if (!available.some((ref) => refs.includes(ref))) warnings.push(`${repo}: no local or cached telemetry refs`);
  for (const ref of refs.filter((ref2) => available.includes(ref2))) {
    const tree = git(primary, "--literal-pathspecs", "ls-tree", "-rz", ref, "--", `${repo}/gauntlet/`);
    if (!tree) continue;
    for (const entry of tree.split("\0")) {
      const oid = /^\d+ blob ([a-f0-9]+)\t.*\.yaml$/.exec(entry)?.[1];
      if (!oid) continue;
      const run = parseRecord(git(primary, "cat-file", "blob", oid));
      if (run && (!run.repo || run.repo === repo) && !runs.has(run.run_id)) runs.set(run.run_id, run);
    }
  }
  return [...runs.values()];
}
function committedCases(repo, runs, requested, emit) {
  const root = repo.primary;
  const paths = new Set(runs.map((r) => r.spec));
  const log = git(
    root,
    "log",
    "--format=%x00%H %P %cI",
    "--name-only",
    "--diff-filter=AM",
    "--no-renames",
    "HEAD",
    "--",
    ...DEFAULT_SPEC_DIRS.map((dir) => `:(glob)**/${dir}/*.md`),
    ...[...paths].map((path) => `:(literal)${path}`)
  );
  const seen = /* @__PURE__ */ new Set();
  for (const entry of log?.split("\0").slice(1) ?? []) {
    const [header, ...files] = entry.trim().split("\n");
    const [head, parent, ...rest] = header.split(" ");
    for (const specPath of files) {
      if (seen.has(specPath) || !(paths.has(specPath) || isSpecPath(specPath, DEFAULT_SPEC_DIRS))) continue;
      seen.add(specPath);
      const spec_before = git(root, "cat-file", "blob", `${head}:${specPath}`);
      const run = runs.find((r) => r.spec === specPath);
      const base_sha = commit(root, run?.derived?.diff?.base) ?? (parent || void 0);
      const common = { specPath, capturedAt: run?.shipped_at ?? rest.at(-1), runId: run?.run_id, provenance: "git-telemetry" };
      for (const role of requested) {
        if (!["spec-council-member", "plan-writer", "wave-reviewer"].includes(role)) continue;
        const inputs = { spec_before };
        if (role !== "spec-council-member") inputs.base_sha = base_sha;
        if (role === "wave-reviewer") inputs.diff_before = patch(root, base_sha, head);
        emit(repo, { ...common, role, inputs });
      }
    }
  }
}
function assignments(values) {
  return [...new Set(values.length ? values : roles2)].map((value) => {
    const [role, slot = role === "spec-council-member" ? "0" : role.endsWith("implementer") ? "ordinary" : "default", extra] = value.split(":");
    const valid = role === "spec-council-member" ? /^(0|[1-9]\d*)$/.test(slot) : role.endsWith("implementer") ? ["ordinary", "escalation"].includes(slot) : slot === "default";
    if (!roles2.includes(role) || !valid || extra !== void 0) throw Error(`Unsupported replay role or slot: ${value}`);
    return { role, slot };
  });
}
async function discoverReplay(args, payloads) {
  const { values } = parseArgs({ args, options: {
    dir: list,
    role: list,
    input: list,
    json: { type: "boolean" },
    "session-model": { type: "string" },
    "sessions-dir": { type: "string" },
    "profile-stdin": { type: "boolean" },
    matrix: { type: "string" },
    judge: { type: "string" },
    approved: { type: "string" }
  } });
  if (values.approved !== void 0) payloads = /* @__PURE__ */ new Map();
  const requests = values.matrix === void 0 ? void 0 : JSON.parse(values.matrix);
  if (requests !== void 0 && (!Array.isArray(requests) || !requests.length)) throw Error("Expected nonempty replay matrix");
  const cwd = process.cwd(), agentDir = process.env.PI_CODING_AGENT_DIR || join8(homedir(), ".pi", "agent");
  const { targets, warnings } = resolveRepoTargets({ cwd, rawPaths: values.dir, includeCwdWhenExplicit: false, includeJj: true });
  const repos = await repositories(targets, warnings);
  const matrix = assignments(requests?.map((m) => `${m.role}:${m.slot}`) ?? values.role);
  const requested = [...new Set(matrix.map((s) => s.role))];
  const groups = bindInputs(values.input, repos, requested, cwd);
  const slots = [], candidates = [];
  function emit(repo, row) {
    const { role, inputs, observed, provenance } = row;
    if (!requested.includes(role)) return;
    if (!complete(role, inputs)) {
      warnings.push(`${repo.repo}: incomplete ${role} inputs (${provenance})`);
      return;
    }
    const verified = role.startsWith("spec-council-") ? !!observed?.audit_output : role.endsWith("-reviewer") && typeof observed?.repair_diff === "string" && observed.repair_diff !== inputs.diff_before;
    const inputDigest = digest(Object.entries(inputs).filter(([, v]) => v !== void 0).sort(([a], [b]) => a.localeCompare(b)));
    const root = repo.roots.find((r) => row.specPath?.startsWith(`${r}/`));
    const specPath = root && isAbsolute4(row.specPath) ? relative2(root, row.specPath) : row.specPath;
    const identity = digest([repo.repo, role, inputs.base_sha, specPath, inputDigest]);
    const id2 = `${repo.repo.replace(/[^\w.-]+/g, "-")}:${role}:${provenance}:${identity.slice(0, 16)}`;
    const round = row.runId && row.roundId && JSON.stringify([repo.repo, role, row.runId, row.roundId]);
    const item = {
      id: id2,
      repo: repo.repo,
      role,
      provenance,
      validity: verified ? "verified-catch-rate" : "non-catch-rate",
      validityNote: verified ? "paired pre-change input" : role.startsWith("spec-council-") ? "post-council or unpaired (not catch-rate)" : "landed or unpaired (not catch-rate)",
      capturedAt: row.capturedAt ?? null,
      inputDigest,
      inputsSummary: Object.keys(inputs).filter((key4) => inputs[key4] !== void 0).sort(),
      inputRefs: { specPath, baseSha: inputs.base_sha, caseId: id2 },
      judgeOutcomeRef: verified ? digest(observed) : null
    };
    candidates.push({ item, identity, round, payload: payloads && { primary: repo.primary, specPath, inputs, observed } });
  }
  for (const repo of repos) {
    const runs = repo.kind === "git" ? records(repo, warnings) : [];
    for (const { role, slot } of matrix) {
      if (requests && !requests.some((m) => m.repo === repo.repo && m.role === role && m.slot === slot)) continue;
      const historyModels = [...new Set(runs.flatMap((r) => r.derived?.personas?.[role]?.models ?? []))].sort();
      slots.push({ repo: repo.repo, role, slot, historyModels, pooledRuns: runs.length });
    }
    if (repo.metadata) for (const row of listReplaySnapshots(repo.metadata, void 0, (warning) => warnings.push(warning))) {
      emit(repo, {
        role: row.role,
        provenance: "captured-snapshot",
        runId: row.run_id,
        roundId: row.round_id,
        capturedAt: row.captured_at,
        inputs: { ...row.inputs, base_sha: row.base_sha },
        observed: row.observed,
        specPath: row.spec_path
      });
    }
    if (repo.kind === "git") committedCases(repo, runs, requested, emit);
  }
  if (repos.length) scanSessions(values["sessions-dir"] ?? join8(agentDir, "sessions"), repos, emit, warnings);
  for (const group of groups) emit(group.repo, explicitCase(group, cwd));
  const cases = [], seen = /* @__PURE__ */ new Set();
  candidates.sort((a, b) => provenanceOrder.indexOf(a.item.provenance) - provenanceOrder.indexOf(b.item.provenance) || caseOrder(a.item, b.item));
  for (const { item, identity, round, payload } of candidates) {
    if (seen.has(identity) || round && seen.has(round)) continue;
    seen.add(identity);
    if (round) seen.add(round);
    cases.push(item);
    payloads?.set(item.id, payload);
  }
  cases.sort(caseOrder);
  const coverage = {};
  for (const { repo, role, slot } of slots) {
    const eligible = cases.filter((c) => c.repo === repo && c.role === role);
    const verifiedCatchRate = eligible.filter((c) => c.validity === "verified-catch-rate").length;
    const byProvenance = {};
    for (const c of eligible) byProvenance[c.provenance] = (byProvenance[c.provenance] ?? 0) + 1;
    coverage[`${repo}:${role}:${slot}`] = { eligible: eligible.length, verifiedCatchRate, nonCatchRate: eligible.length - verifiedCatchRate, byProvenance };
  }
  const plan = planReplay(repos, slots, cases, agentDir, values, requests);
  const approvalDigest = requests && !plan.blockers.length ? digest([repos, slots, plan]) : void 0;
  if (values.approved !== void 0) {
    if (values.approved !== approvalDigest) throw Error("Replay inputs or plan changed: return to Step 1 for reapproval");
    return prepareReplay({ repos, slots }, payloads);
  }
  return { schema: 1, repos, warnings, slots, cases, coverage, ...plan, approvalDigest };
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
function parseArgs2(argv) {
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
    const [major] = semver(JSON.parse(readFileSync6(file, "utf8")).version);
    return { since: `${major}.0.0`, source: "default-major", installed_major: `${major}.x` };
  } catch {
    process2.stderr.write("Cannot determine installed pi-gauntlet version; pass --since <version> or --all-versions\n");
    process2.exit(1);
  }
}
function readLayer(file, warnings) {
  if (!existsSync3(file)) return {};
  try {
    return JSON.parse(readFileSync6(file, "utf8"));
  } catch (e) {
    warnings.push(`${file}: ${e.message}; using {} for this layer`);
    return {};
  }
}
function branchCorpus({ primary, kind, source }, warnings) {
  const agentDir = process2.env.PI_CODING_AGENT_DIR || join9(homedir2(), ".pi", "agent");
  const preset = readLayer(join9(agentDir, "settings.json"), warnings);
  const repo = readLayer(join9(primary, ".pi", "settings.json"), warnings);
  const t = resolveTelemetry(mergeGauntlet(preset?.piGauntlet, repo?.piGauntlet));
  const label = telemetryRepo(primary);
  if (t.warning) warnings.push(`${label}: ${t.warning}`);
  const target = { kind, source, primary, repo: label };
  if (!t.enabled) {
    warnings.push(`${label}: telemetry disabled in settings`);
    return { label, records: [], target: { ...target, status: "disabled" } };
  }
  const prefix = ["gauntlet", ...LEG_SKILLS].map((key4) => `${label}/${key4}/`);
  const { records: records2, status } = readTelemetryBranch(primary, { remote: t.remote, prefix, publish: false });
  for (const message of status.warnings) warnings.push(`${label}: ${message}`);
  return { label, records: records2, target: {
    ...target,
    status: status.source,
    published_prefix_records: status.publishedPrefixRecords,
    local_ahead_records: status.localAheadRecords ?? 0
  } };
}
function* yamlFiles(dir) {
  if (existsSync3(join9(dir, ".git")) || existsSync3(join9(dir, ".jj"))) return;
  for (const e of readdirSync3(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join9(dir, e.name);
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
  const tasks2 = num(plan?.tasks);
  const skipped = num(plan?.skipped);
  const inScope = tasks2 === null || skipped === null ? null : tasks2 - skipped;
  const implementDispatches = Array.isArray(d.events) ? d.events.filter((e) => e?.kind === "dispatch" && e.phase === "implement").length : 0;
  return {
    row: {
      run_id: d.run_id,
      session: Array.isArray(d.sessions) && typeof d.sessions[0] === "string" ? d.sessions[0] : d.run_id,
      tickets: Array.isArray(d.tickets) ? d.tickets.filter((ref) => typeof ref === "string" && ref.length) : [],
      engine: str(derived.engine) ?? "waves",
      iterations: num(derived.iterations),
      repo: str(d.repo) ?? "unknown repo",
      spec: basename6(file, ".yaml"),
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
  const opts = parseArgs2(process2.argv.slice(2));
  const floor = versionFloor(opts);
  const since = semver(floor.since);
  const { targets: selected, warnings } = resolveRepoTargets({ cwd: process2.cwd(), rawPaths: opts.dirs });
  const corpora = selected.map((target) => target.kind === "git" ? branchCorpus(target, warnings) : { label: basename6(target.path), dir: target.path, target });
  const targets = corpora.map((c) => c.target);
  const skipped = [];
  const corpus = /* @__PURE__ */ Object.create(null);
  const candidates = [];
  for (const c of corpora) {
    corpus[c.label] ??= 0;
    const records2 = c.records ?? [...yamlFiles(c.dir)].map((path) => ({ path, bytes: readFileSync6(path, "utf8") }));
    for (const { path: file, bytes, localAhead = false } of records2) {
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
  const roles3 = aggregateRoles(entries, legs);
  const hasRecords = entries.length + legs.length > 0;
  if (!hasRecords && seen.size && floor.source === "default-major") {
    warnings.push(`no records found for default floor ${floor.since} (installed ${floor.installed_major}); ${seen.size} earlier/unversioned record(s) excluded - pass --all-versions or --since <version>`);
  }
  if (opts.json) {
    for (const warning of warnings) console.error(`warning: ${warning}`);
    const out = { corpus, since: floor.since, floor, targets, warnings };
    for (const [s, agg] of aggregates) out[s.key] = agg;
    out.roles = roles3;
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
    console.log([...aggregates.map(([s, agg]) => s.renderText(agg)), renderRoles(roles3), renderCosts(aggregateCosts(entries, legs, true))].join("\n\n"));
  }
  if (hasRecords && skipped.length) console.log("");
  if (hasRecords) for (const s of skipped) console.log(`skipped: ${s.file}: ${s.reason}`);
}
if (process2.argv[2] !== "replay") main();
else {
  try {
    if (process2.argv[3] === "discover") console.log(JSON.stringify(await discoverReplay(process2.argv.slice(4))));
    else if (process2.argv[3] === "dispose") disposeReplay(process2.argv[4]);
    else throw Error("expected replay discover or dispose");
  } catch (error) {
    console.error(error.message);
    process2.exitCode = 1;
  }
}
