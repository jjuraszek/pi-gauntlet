#!/usr/bin/env node

// src/bins/gauntlet-spec-index.mjs
import { readFileSync as readFileSync2, appendFileSync, existsSync as existsSync3, statSync as statSync2, lstatSync, readdirSync, mkdirSync, rmSync as rmSync2, realpathSync as realpathSync2, openSync, readSync, closeSync } from "node:fs";
import { join as join4, dirname as dirname3, basename as basename2, isAbsolute, matchesGlob, relative as relative2, resolve as resolve2, sep } from "node:path";
import { homedir } from "node:os";
import { execFileSync as execFileSync2 } from "node:child_process";
import process2 from "node:process";

// extensions/lib/gauntlet-settings.ts
var SETTINGS_KEY = "gauntlet";
var LEGACY_SETTINGS_KEY = "piGauntlet";
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function extractGauntletSection(raw) {
  if (!isRecord(raw)) return { block: void 0, usedLegacy: false };
  const key = [SETTINGS_KEY, LEGACY_SETTINGS_KEY].find((name) => Object.hasOwn(raw, name));
  const block = key && raw[key];
  return { block: isRecord(block) ? block : void 0, usedLegacy: key === LEGACY_SETTINGS_KEY };
}
function mergeGauntlet(preset, repo) {
  return { ...preset ?? {}, ...repo ?? {} };
}
var nonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
var joinWarn = (ws) => ws.length ? ws.join("; ") : void 0;
function resolveSpecIndex(g) {
  const value = g.specIndex?.readLimit;
  return { readLimit: typeof value === "number" && Number.isInteger(value) ? Math.max(1, value) : 1e5 };
}
var DEFAULT_SPEC_DIRS = ["doc/specs", "docs/specs"];
var normalizeDir = (d) => d.trim().replace(/^\.\//, "").replace(/\/+$/, "");
function resolveFlowGuards(g) {
  const fg = g.flowGuards;
  const enforce = fg?.enforce !== false;
  const rawDirs = fg?.specDirs;
  const specDirs = Array.isArray(rawDirs) && rawDirs.length > 0 && rawDirs.every(nonEmptyString) ? rawDirs.map(normalizeDir) : [...DEFAULT_SPEC_DIRS];
  return { enforce, specDirs };
}
function planDirsFor(specDirs) {
  const out = /* @__PURE__ */ new Set();
  for (const dir of specDirs) {
    const parts = dir.split("/").filter((c) => c.length > 0);
    if (parts.length === 0) continue;
    out.add([...parts.slice(0, -1), "plans"].join("/"));
  }
  return [...out];
}
var DEFAULT_TELEMETRY_BUCKETS = [
  ["test", ["**/test/**", "**/tests/**", "**/__tests__/**", "**/*.test.*", "**/*.spec.*", "**/*_test.*"]],
  ["docs", ["**/*.md"]],
  ["config", ["**/*.json", "**/*.yaml", "**/*.yml", "**/*.toml", "**/*.lock", "**/*-lock.*"]]
];
function resolveTelemetry(g) {
  const t = g.telemetry;
  const warnings = [];
  const enabled = t?.enabled !== false;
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

// extensions/lib/telemetry-branch.ts
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join as join3 } from "node:path";

// extensions/lib/checkout.ts
import { execFileSync } from "node:child_process";
import { existsSync as existsSync2, realpathSync, statSync } from "node:fs";
import { dirname, join as join2, resolve } from "node:path";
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
function checkoutOfSync(absPath, git2 = gitSync, jj = jjSync) {
  const cwd = nearestExistingDir(absPath);
  const r = git2(CHECKOUT_ARGS, cwd);
  const g = parseCheckout(r);
  if (g) return { ...g, via: "git" };
  if (r.code === 0) {
    const toplevel = parseGitPath(git2(checkoutPartArgs("--show-toplevel"), cwd));
    const gitDir = toplevel ? parseGitPath(git2(checkoutPartArgs("--git-dir"), cwd)) : void 0;
    const commonDir = gitDir ? parseGitPath(git2(checkoutPartArgs("--git-common-dir"), cwd)) : void 0;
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
var probeGit = commandSync("git", true);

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
  const match2 = result.stdout.match(/^(?:https?:\/\/[^/]+\/|ssh:\/\/(?:[^@/]+@)?[^/]+\/|(?:[^@\s]+@)?[^:\s/]+:)(.+)$/);
  const path = match2?.[1].replace(/^\/+|\/+$/g, "").replace(/\.git$/, "");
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
  const git2 = (args, input) => {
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
  const resolve3 = (ref) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : void 0;
  };
  const commit = (tree, parent, message) => git2(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message]);
  let committed = false;
  try {
    let tip = resolve3(TELEMETRY_REF);
    committed = records.size === 0 && !!tip;
    fetch();
    let upstream = resolve3(tracking);
    if (records.size) {
      const parent = tip ?? upstream;
      git2(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      for (const [path, content] of records) {
        const blob = git2(["hash-object", "-w", "--stdin"], content);
        git2(["update-index", "--add", "--cacheinfo", "100644", blob, path]);
      }
      const tree = git2(["write-tree"]);
      const next = parent && git2(["rev-parse", `${parent}^{tree}`]) === tree ? parent : commit(tree, parent, "telemetry: update records");
      git2(["update-ref", TELEMETRY_REF, next, tip ?? ""]);
      tip = next;
      committed = true;
    }
    const pending = () => tip ? git2(["rev-list", "--reverse", "--topo-order", tip, ...upstream ? [`^${upstream}`] : []]).split("\n").filter(Boolean) : [];
    if (!pending().length) return { ok: true, committed, pushed: false, warning: fetchWarning };
    const push = () => gitRun(["push", remote, `${TELEMETRY_REF}:${TELEMETRY_REF}`], root);
    const first = push();
    if (first.ok) return { ok: true, committed, pushed: true, warning: fetchWarning };
    const fetched = fetch();
    if (!fetched.ok) throw new Error(`${first.stderr}; refresh failed: ${fetched.stderr}`);
    upstream = resolve3(tracking);
    let replayed = upstream;
    for (const sha of pending()) {
      git2(replayed ? ["read-tree", replayed] : ["read-tree", "--empty"]);
      const changes = git2(["diff-tree", "--root", "--no-commit-id", "--raw", "--no-abbrev", "--no-renames", "-r", "-z", sha]).split("\0");
      for (let i = 0; i + 1 < changes.length; i += 2) {
        const [, mode, , blob] = changes[i].split(" ");
        const path = changes[i + 1];
        git2(mode === "000000" ? ["update-index", "--force-remove", "--", path] : ["update-index", "--add", "--cacheinfo", mode, blob, path]);
      }
      replayed = commit(git2(["write-tree"]), replayed, git2(["log", "-1", "--format=%B", sha]));
    }
    if (replayed) git2(["update-ref", TELEMETRY_REF, replayed, tip]);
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
  const git2 = (...args) => {
    const result = gitRun(args, root, void 0, { raw: true });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const readTree = (tip, localAhead = false, changed) => {
    const tree = git2("ls-tree", "-r", "-z", tip, "--", ...prefixes.filter(Boolean));
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("	");
      const path = entry.slice(tab + 1);
      const [, type, sha] = entry.slice(0, tab).split(" ");
      if (type !== "blob" || !prefixes.some((p) => path.startsWith(p)) || !path.endsWith(".yaml")) continue;
      if (changed && !changed.has(path)) continue;
      records.push({ path, bytes: git2("cat-file", "blob", sha), ...localAhead && { localAhead } });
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
        const [left, right] = git2("rev-list", "--left-right", "--count", `${local.stdout}...${tip.stdout}`).trim().split(/\s+/).map(Number);
        status.localAheadCommits = left;
        if (left && right) {
          status.diverged = true;
          warnings.push(`local telemetry ref diverged from ${remote} (${left} local, ${right} remote); local ahead records take precedence`);
        }
        if (left) {
          const changed = /* @__PURE__ */ new Set();
          const commits = git2("rev-list", "--reverse", "--topo-order", local.stdout, `^${tip.stdout}`);
          for (const sha of commits.trim().split("\n")) {
            const paths = git2("diff-tree", "--root", "--no-commit-id", "--name-only", "--no-renames", "--diff-filter=AM", "-r", "-z", sha);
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

// src/bins/spec-mark-format.mjs
import { dirname as dirname2, relative } from "node:path";
var DEFAULT_MARK_PREFIX = "> **Superseded by:**";
var DEFAULT_MARK_OPEN = `${DEFAULT_MARK_PREFIX} [`;
function defaultMarkScope(line, path, successor) {
  const href = relative(dirname2(path), successor);
  const start = `${DEFAULT_MARK_OPEN}${successor}](${href.startsWith("../") ? href : `./${href}`}) - `;
  if (!line.startsWith(start) || /[\r\n\0]/.test(line)) return;
  const scope = line.slice(start.length);
  if (scope.trim()) return scope;
}
function parseWriterMark(line, path) {
  if (!line.startsWith(DEFAULT_MARK_OPEN)) return;
  for (let end = line.indexOf("](", DEFAULT_MARK_OPEN.length + 1); end !== -1; end = line.indexOf("](", end + 2)) {
    const successor = line.slice(DEFAULT_MARK_OPEN.length, end);
    const scope = defaultMarkScope(line, path, successor);
    if (scope !== void 0) return { successor, scope };
  }
}

// src/bins/gauntlet-spec-index.mjs
var SCHEMA_VERSION = 8;
var CACHE_SIDECARS = ["-journal", "-wal", "-shm"];
var LEGACY_MARK = /^([^\]]+)\]\((\S+)\) - (.+)$/s;
var FULLY_BANNER = /^> \*\*Superseded by:\*\* \[.*\]\(.*\) - fully$/;
var MIN_NODE = [24, 15, 0];
var DRAFT_MARKER = "# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing";
var EXCLUDE_LINE = "/.pi/gauntlet/index.sqlite*";
var SKIP_DIRS = /* @__PURE__ */ new Set([".worktrees", "node_modules", "build"]);
var FENCE = /^ {0,3}(`{3,}|~{3,})/;
var ATX_HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/;
var DOC_INCLUDES = ["**/doc/**/*.md", "**/docs/**/*.md", "README.md", "AGENTS.md"];
var DOC_EXCLUDE_GLOBS = ["**/node_modules/**", ".pi/gauntlet/**", ".worktrees/**"];
var SCHEMA = `
  CREATE TABLE IF NOT EXISTS meta  (key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE IF NOT EXISTS files (corpus TEXT NOT NULL, path TEXT NOT NULL, mtime_ms INTEGER, size INTEGER, PRIMARY KEY (corpus, path));
  CREATE VIRTUAL TABLE IF NOT EXISTS specs USING fts5(
    path UNINDEXED, title UNINDEXED, body, state UNINDEXED,
    tokenize = 'porter unicode61');
  CREATE VIRTUAL TABLE IF NOT EXISTS docs USING fts5(
    path UNINDEXED, title UNINDEXED, body,
    tokenize = 'porter unicode61');
`;
var usage = () => {
  process2.stderr.write('usage: gauntlet-spec-index (--prepare [--spec-dir <dir> ... --rev <commit> --cache <absolute path>] | [--corpus specs|docs] [--prepared [--cache <absolute path>]] ([--phrase "<text>"]... [--named <path>]... [--full-mark <regex>] [--exclude <repo-relative path>]... [--read [--page N | --unread] | --limit N] | --read --unread --last [--after <epoch seconds>]))\n');
  process2.exit(1);
};
var die = (msg) => {
  process2.stderr.write(`${msg}
`);
  process2.exit(2);
};
var compareCodePoints = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));
function parseArgs(argv) {
  if (argv.length === 1 && argv[0] === "--prepare") return { prepare: true, corpus: "specs" };
  let prepare, prepared, rev, cache, read, page, unread, last, after;
  const dirs = /* @__PURE__ */ new Set();
  let corpus = "specs";
  let limit, fullMark;
  const exclude = [], phrases = [], named = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--prepare") prepare = true;
    else if (argv[i] === "--prepared") prepared = true;
    else if (argv[i] === "--rev" && argv[i + 1]) rev = argv[++i];
    else if (argv[i] === "--cache" && isAbsolute(argv[i + 1] ?? "")) cache = argv[++i];
    else if (argv[i] === "--spec-dir" && argv[i + 1] !== void 0) {
      const dir = argv[++i].trim().replace(/^\.\//, "").replace(/\/+$/, "");
      if (!dir || dir === "." || isAbsolute(dir) || dir.split("/").includes("..")) usage();
      dirs.add(dir);
    } else if (argv[i] === "--read") read = true;
    else if (argv[i] === "--unread") unread = true;
    else if (argv[i] === "--last") last = true;
    else if (argv[i] === "--after" && /^\d+$/.test(argv[i + 1] ?? "") && Number.isSafeInteger(Number(argv[i + 1]))) after = Number(argv[++i]);
    else if (argv[i] === "--page" && /^[1-9]\d*$/.test(argv[i + 1] ?? "")) page = argv[++i];
    else if (argv[i] === "--phrase" && argv[i + 1] !== void 0) {
      const phrase = argv[++i];
      if (!/[\p{L}\p{N}]/u.test(phrase)) {
        process2.stderr.write(`phrase has no letter or digit: ${JSON.stringify(phrase)}
`);
        usage();
      }
      phrases.push(phrase);
    } else if (argv[i] === "--named" && argv[i + 1] !== void 0) named.push(argv[++i]);
    else if (argv[i] === "--full-mark" && argv[i + 1] !== void 0) {
      try {
        fullMark = new RegExp(argv[++i]);
      } catch {
        usage();
      }
    } else if (argv[i] === "--corpus" && Object.hasOwn(CORPORA, argv[i + 1] ?? "")) corpus = argv[++i];
    else if (argv[i] === "--limit" && /^[1-9]\d*$/.test(argv[i + 1] ?? "")) limit = Number(argv[++i]);
    else if (argv[i] === "--exclude" && argv[i + 1] !== void 0) exclude.push(argv[++i]);
    else usage();
  }
  if (prepare) {
    if (!rev || !dirs.size || !cache || prepared || corpus !== "specs" || limit || fullMark || exclude.length || phrases.length || named.length || read || page || unread || last || after !== void 0) usage();
    return { prepare, corpus, dirs, rev, cache };
  }
  if (rev || dirs.size || cache && !prepared) usage();
  if (last) {
    if (!read || !unread || phrases.length || named.length || fullMark || exclude.length) usage();
  } else if (after !== void 0 || !phrases.length && !named.length) usage();
  if (corpus === "docs" && (named.length || fullMark || prepared)) usage();
  if (read && limit !== void 0 || !read && (page || unread) || page && unread) usage();
  const selectors = (xs) => read ? [...new Set(xs)].sort(compareCodePoints) : xs;
  return { corpus, limit, exclude, phrases: selectors(phrases), named: selectors(named), fullMark, prepared, cache, read, page, unread, last, after };
}
function nodeOk() {
  const cur = process2.versions.node.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (cur[i] !== MIN_NODE[i]) return cur[i] > MIN_NODE[i];
  return true;
}
var git = (cwd, args) => execFileSync2("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
function repoRoot() {
  try {
    return git(process2.cwd(), ["rev-parse", "--show-toplevel"]);
  } catch {
    return die("gauntlet-spec-index: not inside a git repository");
  }
}
function readLayer(file) {
  if (!existsSync3(file)) return {};
  try {
    return JSON.parse(readFileSync2(file, "utf8"));
  } catch (e) {
    process2.stderr.write(`warning: ${file}: ${e.message}; using {} for this layer
`);
    return {};
  }
}
function settingsFor(root) {
  const agentDir = process2.env.PI_CODING_AGENT_DIR || join4(homedir(), ".pi", "agent");
  const block = (dir) => extractGauntletSection(readLayer(join4(dir, "settings.json"))).block;
  return mergeGauntlet(block(agentDir), block(join4(root, ".pi")));
}
function specDirsFor(root) {
  const specDirs = resolveFlowGuards(settingsFor(root)).specDirs;
  return { specDirs, planDirs: planDirsFor(specDirs) };
}
function discover(root) {
  const realRoot = realpathSync2(root);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const collect = (relDir) => {
    const abs = join4(root, relDir);
    let real;
    try {
      real = realpathSync2(abs);
      const rel = relative2(realRoot, real);
      if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return;
      if (!statSync2(real).isDirectory()) return;
    } catch {
      return;
    }
    if (seen.has(real)) return;
    seen.add(real);
    for (const name of readdirSync(abs).sort()) {
      if (!name.endsWith(".md")) continue;
      const rel = `${relDir}/${name}`;
      const st = statSync2(join4(root, rel));
      if (st.isFile()) out.push({ path: rel, mtime_ms: Math.trunc(st.mtimeMs), size: st.size });
    }
  };
  const { specDirs } = specDirsFor(root);
  const svc = services(root).sort((a, b) => a.localeCompare(b));
  for (const d of specDirs) {
    collect(d);
    for (const s of svc) collect(`${s}/${d}`);
  }
  return out;
}
function discoverCommit(root, { rev, dirs }) {
  const commit = git(root, ["rev-parse", "--verify", "--end-of-options", `${rev}^{commit}`]);
  const tree = (...paths) => execFileSync2("git", ["--literal-pathspecs", "ls-tree", "-z", commit, "--", ...paths], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Infinity
  }).split("\0");
  const folders = new Set(dirs);
  for (const entry of tree()) {
    if (!entry.startsWith("040000 tree ")) continue;
    const service = entry.slice(entry.indexOf("	") + 1);
    if (service.startsWith(".") || SKIP_DIRS.has(service)) continue;
    for (const dir of dirs) folders.add(`${service}/${dir}`);
  }
  const found = [];
  for (const entry of tree(...Array.from(folders, (dir) => `${dir}/`))) {
    const match2 = /^100(?:644|755) blob ([a-f0-9]+)\t(.+\.md)$/s.exec(entry);
    if (!match2) continue;
    const [, oid, path] = match2;
    found.push({ path, oid, mtime_ms: null, size: null });
  }
  return found;
}
function services(root) {
  return readdirSync(root, { withFileTypes: true }).filter((e) => (e.isDirectory() || e.isSymbolicLink()) && !e.name.startsWith(".") && !SKIP_DIRS.has(e.name)).map((e) => e.name);
}
function includes(root) {
  const globs = [];
  let section;
  try {
    section = readSharedSection(root, "spec-index");
  } catch (e) {
    die(`gauntlet-spec-index: unreadable overrides file: ${e.message}`);
  }
  for (const line of section.split("\n")) {
    const m = /^-\s+docs:\s*(.+?)\s*$/.exec(line);
    if (m) globs.push(m[1].replace(/^[`"']+|[`"']+$/g, ""));
  }
  return globs.length ? globs : DOC_INCLUDES;
}
function firstLine(abs) {
  const fd = openSync(abs, "r");
  try {
    const buf = Buffer.alloc(128);
    const n = readSync(fd, buf, 0, 128, 0);
    return buf.toString("utf8", 0, n).split(/\r?\n/, 1)[0];
  } finally {
    closeSync(fd);
  }
}
function underDirs(rel, dirs) {
  const parts = rel.split("/");
  return dirs.some((d) => {
    const dp = d.split("/");
    for (let i = 0; i + dp.length < parts.length; i++) if (dp.every((c, j) => parts[i + j] === c)) return true;
    return false;
  });
}
function discoverDocs(root, globs) {
  const { specDirs, planDirs } = specDirsFor(root);
  const skip = [...specDirs, ...planDirs];
  const svc = services(root);
  const patterns = globs.flatMap((g) => g.includes("/") ? [g] : [g, ...svc.map((s) => `${s}/${g}`)]);
  const listed = execFileSync2("git", ["-C", root, "ls-files", "-co", "--exclude-standard", "-z", "--", "*.md"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean);
  const out = [];
  for (const rel of listed) {
    if (!patterns.some((p) => matchesGlob(rel, p))) continue;
    if (DOC_EXCLUDE_GLOBS.some((p) => matchesGlob(rel, p)) || underDirs(rel, skip)) continue;
    let st;
    try {
      st = lstatSync(join4(root, rel));
      if (!st.isFile() || firstLine(join4(root, rel)) === DRAFT_MARKER) continue;
    } catch {
      continue;
    }
    out.push({ path: rel, mtime_ms: Math.trunc(st.mtimeMs), size: st.size });
  }
  return out;
}
function ensureExclude(root) {
  const rel = git(root, ["rev-parse", "--git-path", "info/exclude"]);
  const abs = isAbsolute(rel) ? rel : join4(root, rel);
  const cur = existsSync3(abs) ? readFileSync2(abs, "utf8") : "";
  if (cur.split("\n").includes(EXCLUDE_LINE)) return;
  mkdirSync(dirname3(abs), { recursive: true });
  appendFileSync(abs, `${cur.length && !cur.endsWith("\n") ? "\n" : ""}${EXCLUDE_LINE}
`);
}
async function openDb(root, prepared, cache) {
  const { DatabaseSync } = await import("node:sqlite");
  const dbPath = cache ?? join4(root, ".pi/gauntlet/index.sqlite");
  const schemaVersion = (db2) => Number(db2.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value);
  const openReadOnly = () => {
    const db2 = new DatabaseSync(dbPath, { readOnly: true });
    if (!cache && schemaVersion(db2) !== SCHEMA_VERSION) die("gauntlet-spec-index: stale prepared index; run --prepare first");
    db2.exec("PRAGMA temp_store = MEMORY");
    return db2;
  };
  const openWritable = () => {
    const db2 = new DatabaseSync(dbPath);
    db2.exec("PRAGMA busy_timeout = 2000");
    return db2;
  };
  const create = () => {
    const db2 = openWritable();
    try {
      db2.exec(SCHEMA);
    } catch (e) {
      if (/fts5/i.test(e.message)) die("gauntlet-spec-index: this Node's SQLite has no FTS5 module");
      throw e;
    }
    db2.prepare("INSERT OR REPLACE INTO meta VALUES ('schema_version', ?)").run(String(SCHEMA_VERSION));
    return db2;
  };
  if (cache) {
    const entry = (path) => lstatSync(path, { throwIfNoEntry: false });
    try {
      if (CACHE_SIDECARS.some((suffix) => entry(dbPath + suffix))) throw new Error("SQLite sidecar exists");
      const existing = entry(dbPath);
      if (!existing && !prepared) {
        mkdirSync(dirname3(dbPath), { recursive: true });
        closeSync(openSync(dbPath, "wx"));
        return create();
      }
      if (!existing?.isFile()) throw new Error("not a regular index cache file");
      const probe = openReadOnly();
      const expected = SCHEMA.trim().slice(0, -1).split(";").map((sql) => sql.trim().replace(" IF NOT EXISTS", "")).sort();
      try {
        const actual = probe.prepare("SELECT sql FROM sqlite_schema WHERE name IN ('meta', 'files', 'specs', 'docs') ORDER BY sql").all();
        if (actual.length !== expected.length || actual.some(({ sql }, i) => sql !== expected[i]) || schemaVersion(probe) !== SCHEMA_VERSION) {
          throw new Error("unrecognized index cache schema");
        }
      } catch (e) {
        probe.close();
        throw e;
      }
      if (prepared) return probe;
      probe.close();
      return openWritable();
    } catch (e) {
      return die(`gauntlet-spec-index: ${dbPath}: ${e.message}`);
    }
  }
  if (prepared) return openReadOnly();
  mkdirSync(dirname3(dbPath), { recursive: true });
  if (!existsSync3(dbPath)) ensureExclude(root);
  const rebuild = (db2) => {
    try {
      db2?.close();
    } catch {
    }
    for (const suffix of ["", ...CACHE_SIDECARS]) rmSync2(dbPath + suffix, { force: true });
    return create();
  };
  let db;
  try {
    db = openWritable();
    if (schemaVersion(db) !== SCHEMA_VERSION) return rebuild(db);
    return db;
  } catch (e) {
    const missingMeta = e?.code === "ERR_SQLITE_ERROR" && e.errcode === 1 && /no such table:\s*meta/i.test(e.message);
    const corrupt = e?.code === "ERR_SQLITE_ERROR" && (e.errcode === 11 || e.errcode === 26);
    if (missingMeta || corrupt) return rebuild(db);
    try {
      db?.close();
    } catch {
    }
    throw e;
  }
}
function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let open = null;
  for (let i = 0; i < lines.length; i++) {
    const m = FENCE.exec(lines[i]);
    const suffix = m ? lines[i].slice(m[0].length) : "";
    if (open) {
      mask[i] = true;
      if (m && m[1][0] === open.ch && m[1].length >= open.len && !/[^ \t]/.test(suffix)) open = null;
    } else if (m && (m[1][0] === "~" || !suffix.includes("`"))) {
      mask[i] = true;
      open = { ch: m[1][0], len: m[1].length };
    }
  }
  return mask;
}
var headingAt = (lines, fenced, i) => fenced[i] ? null : ATX_HEADING.exec(lines[i]);
function parseDefaultMark(line, path) {
  if (!line.startsWith(DEFAULT_MARK_OPEN)) return;
  const mark = parseWriterMark(line, path);
  if (mark) return mark;
  const match2 = LEGACY_MARK.exec(line.slice(DEFAULT_MARK_OPEN.length));
  if (!match2) return;
  const [, successor, href, scope] = match2;
  let depth = 0;
  for (const char of href) {
    if (char === "(") depth++;
    else if (char === ")" && --depth < 0) return;
  }
  if (depth === 0) return { successor, scope };
}
function* titleBlockLines(lines, fenced, h1) {
  if (h1 < 0) return;
  for (let i = h1 + 1; i < lines.length; i++) {
    if (fenced[i]) continue;
    if (lines[i].startsWith("## ")) break;
    yield lines[i];
  }
}
function fullyMarked(lines, fenced, h1, path, pattern) {
  for (const line of titleBlockLines(lines, fenced, h1)) {
    if (pattern) {
      if (pattern.test(line)) return true;
    } else {
      const mark = parseDefaultMark(line, path);
      if (mark ? mark.scope === "fully" : FULLY_BANNER.test(line)) return true;
    }
  }
  return false;
}
function findTitle(lines, fenced, path) {
  const h1 = lines.findIndex((line, i) => !fenced[i] && /^ {0,3}# /.test(line));
  const title = h1 >= 0 ? lines[h1].trimStart().slice(2).trim() : "";
  return { h1, title: title || basename2(path, ".md") };
}
function extract(text, path, pattern) {
  const lines = text.split(/\r?\n/);
  const fenced = fenceMask(lines);
  const { h1, title } = findTitle(lines, fenced, path);
  const state = fullyMarked(lines, fenced, h1, path, pattern) ? "superseded" : "live";
  return { title, state };
}
function refresh(db, root, corpus, args) {
  const { table } = corpus;
  const found = args.rev ? discoverCommit(root, args) : corpus.discover(root);
  const known = new Map(db.prepare("SELECT path, mtime_ms, size FROM files WHERE corpus = ?").all(table).map((r) => [r.path, r]));
  const present = new Set(found.map((f) => f.path));
  const delRow = db.prepare(`DELETE FROM ${table} WHERE path = ?`);
  const delFile = db.prepare("DELETE FROM files WHERE corpus = ? AND path = ?");
  const insRow = db.prepare(`INSERT INTO ${table} (${corpus.columns.join(", ")}) VALUES (${corpus.columns.map(() => "?").join(", ")})`);
  const putFile = db.prepare("INSERT OR REPLACE INTO files (corpus, path, mtime_ms, size) VALUES (?, ?, ?, ?)");
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const path of known.keys()) if (!present.has(path)) {
      delRow.run(path);
      delFile.run(table, path);
    }
    for (const f of found) {
      const k = known.get(f.path);
      if (!f.oid && k && k.mtime_ms === f.mtime_ms && k.size === f.size) continue;
      const text = f.oid ? execFileSync2("git", ["cat-file", "blob", f.oid], { cwd: root, encoding: "utf8", maxBuffer: Infinity }) : readFileSync2(join4(root, f.path), "utf8");
      delRow.run(f.path);
      if (text.split(/\r?\n/, 1)[0] === DRAFT_MARKER) {
        delFile.run(table, f.path);
        continue;
      }
      insRow.run(...corpus.row(text, f));
      putFile.run(table, f.path, f.mtime_ms, f.size);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}
var quote = (t) => `"${t.replaceAll('"', '""')}"`;
var print = (...fields) => process2.stdout.write(fields.join("	") + "\n");
var match = (phrase) => `body:${quote(phrase)}`;
function identifierCheck(phrase) {
  if (/^#\d+$/.test(phrase) || /[\p{L}\p{N}][^\p{L}\p{N}][\p{L}\p{N}]/u.test(phrase)) {
    const literal = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![\\p{L}\\p{N}])${literal}(?![\\p{L}\\p{N}])`, "iu");
  }
}
async function phraseSearch(db, root, { corpus, phrases, named, exclude, limit, fullMark, read, page, unread }) {
  const keyFor = (path) => relative2(root, resolve2(root, path));
  const excluded = new Set(exclude.map(keyFor));
  const states = /* @__PURE__ */ new Map();
  let eligible = 0;
  let insert;
  if (phrases.length || read) {
    db.exec("CREATE VIRTUAL TABLE temp.phrase_specs USING fts5(path UNINDEXED, title UNINDEXED, body, tokenize = 'porter unicode61')");
    insert = db.prepare("INSERT INTO phrase_specs (path, title, body) VALUES (?, ?, ?)");
  }
  const fields = insert ? "path, state, title, body" : fullMark ? "path, state, body" : "path, state";
  const selection = corpus === "docs" ? "path, 'live' AS state, title, body" : fields;
  for (const row2 of db.prepare(`SELECT ${selection} FROM ${corpus}`).iterate()) {
    const key = keyFor(row2.path);
    if (isAbsolute(row2.path) || key.startsWith(`..${sep}`)) continue;
    const state = fullMark && row2.state === "live" ? extract(row2.body, row2.path, fullMark).state : row2.state;
    states.set(key, state);
    if (state === "live" && !excluded.has(key)) {
      eligible++;
      insert?.run(row2.path, row2.title, row2.body);
    }
  }
  const lines = [];
  const row = read ? (...fields2) => lines.push(fields2.join("	")) : print;
  row("corpus", eligible);
  for (const path of named) row("named", filesCell(path), states.get(keyFor(path)) ?? "not indexed");
  if (read) {
    const { readLimit } = resolveSpecIndex(settingsFor(root));
    const namedPaths = named.map(keyFor).sort(compareCodePoints);
    await readNominations(db, root, corpus, phrases, namedPaths, eligible, readLimit, unread, row);
    if (unread) return print(lines.join("\n"));
    return printPage(lines, page ?? "1");
  }
  if (!phrases.length) return;
  const matches = /* @__PURE__ */ new Map();
  const hits = db.prepare("SELECT path, highlight(phrase_specs, 2, char(1), char(2)) AS marked FROM phrase_specs WHERE phrase_specs MATCH ?");
  for (const phrase of phrases) {
    let count = 0;
    for (const row2 of hits.iterate(match(phrase))) {
      count++;
      if (!matches.has(row2.path)) {
        const line = row2.marked.split("\n").find((l) => l.includes(""));
        matches.set(row2.path, { phrases: [], snippet: cell(line.replace(/[\u0001\u0002]/g, "")) });
      }
      matches.get(row2.path).phrases.push(phrase);
    }
    print("phrase", filesCell(phrase), count);
  }
  print("rank", "path", "title", "phrases", "snippet");
  const ranked = db.prepare("SELECT path, title FROM phrase_specs WHERE phrase_specs MATCH ? ORDER BY bm25(phrase_specs), path");
  let rank = 0;
  for (const { path, title } of ranked.iterate(phrases.map(match).join(" OR "))) {
    if (rank === limit) break;
    const hit = matches.get(path);
    print(++rank, filesCell(path), cell(title), filesCell(hit.phrases.join(";")), hit.snippet);
  }
  if (limit !== void 0) print("more", matches.size - rank);
}
function cutPassages(lines, fenced) {
  const out = [];
  let heading = "(top)", start = -1, pendingHeading = false;
  const flush = (end) => {
    if (start >= 0) {
      while (end > start + 1 && !lines[end - 1].trim()) end--;
      out.push({ heading, start, text: lines.slice(start, end).join("\n"), lineCount: end - start, score: 0 });
    }
    start = -1;
    pendingHeading = false;
  };
  for (let i = 0; i < lines.length; i++) {
    const atx = headingAt(lines, fenced, i);
    if (atx) {
      flush(i);
      heading = (atx[2] ?? "").replace(/(?:^|\s)#+\s*$/, "").trim();
      start = i;
      pendingHeading = true;
    } else if (!fenced[i] && !lines[i].trim()) {
      if (!pendingHeading) flush(i);
    } else {
      if (start < 0) start = i;
      pendingHeading = false;
    }
  }
  flush(lines.length);
  return out;
}
function printPage(lines, requested) {
  const pages = [[]];
  let page = pages[0], bytes = 0;
  for (const line of lines) {
    const size = Buffer.byteLength(line) + 1;
    if (page.length && (bytes + size + 64 > 4e4 || page.length + 2 > 1500)) {
      page = [];
      pages.push(page);
      bytes = 0;
    }
    page.push(line);
    bytes += size;
  }
  if (Number(requested) > pages.length) {
    process2.stderr.write(`page ${requested} out of range: ${pages.length} pages
`);
    process2.exitCode = 1;
    return;
  }
  const output = [...pages[Number(requested) - 1], `page	${requested}	${pages.length}`].join("\n") + "\n";
  return new Promise((resolve3, reject) => process2.stdout.write(output, (error) => error ? reject(error) : resolve3()));
}
function passageLines(text) {
  return text.split("\n").flatMap((line) => {
    if (Buffer.byteLength(line) <= 8e3) return [line];
    const chunks = [], bytes = Buffer.from(line);
    for (let start = 0; start < bytes.length; ) {
      let end = Math.min(start + 8e3, bytes.length);
      while ((bytes[end] & 192) === 128) end--;
      chunks.push(bytes.toString("utf8", start, end));
      start = end;
    }
    return chunks;
  });
}
async function readNominations(db, root, corpus, phrases, named, n, remaining, unread, row) {
  const checks = new Map(phrases.map((p) => [p, identifierCheck(p)]));
  const weights = /* @__PURE__ */ new Map();
  const hits = /* @__PURE__ */ new Set();
  const candidates = db.prepare("SELECT path, body FROM phrase_specs WHERE phrase_specs MATCH ?");
  for (const phrase of phrases) {
    let df = 0;
    for (const { path, body } of candidates.iterate(match(phrase))) {
      if (checks.get(phrase) && !checks.get(phrase).test(body)) continue;
      df++;
      hits.add(path);
    }
    row("phrase", filesCell(phrase), df);
    if (df) weights.set(phrase, Math.log1p(n / df));
  }
  const docs = /* @__PURE__ */ new Map();
  const add = (row2, isNamed) => {
    if (!row2 || docs.has(row2.path)) return;
    const lines = row2.body.split(/\r?\n/);
    const fenced = fenceMask(lines);
    const units2 = cutPassages(lines, fenced);
    const { h1, title } = findTitle(lines, fenced, row2.path);
    if (isNamed && units2.length) {
      const preferred = units2.find((unit) => h1 >= 0 ? unit.start === h1 : headingAt(lines, fenced, unit.start)) ?? units2[0];
      preferred.score = Infinity;
    }
    docs.set(row2.path, { path: row2.path, lines, fenced, h1, title, units: units2 });
  };
  const byPath = db.prepare("SELECT path, body FROM phrase_specs WHERE path = ?");
  for (const path of named) add(byPath.get(path), true);
  if (hits.size) {
    const ranked = db.prepare("SELECT path, body FROM phrase_specs WHERE phrase_specs MATCH ? ORDER BY bm25(phrase_specs), path");
    for (const row2 of ranked.iterate(phrases.map(match).join(" OR "))) {
      if (hits.has(row2.path)) add(row2, false);
    }
  }
  db.exec("CREATE VIRTUAL TABLE temp.units USING fts5(body, tokenize = 'porter unicode61')");
  const insert = db.prepare("INSERT INTO units(rowid,body) VALUES (?,?)");
  const units = [...docs.values()].flatMap((doc) => doc.units);
  units.forEach((unit, i) => insert.run(i + 1, unit.text));
  const matching = db.prepare("SELECT rowid FROM units WHERE units MATCH ?");
  for (const [phrase, weight] of weights) {
    for (const { rowid } of matching.iterate(match(phrase))) {
      const unit = units[rowid - 1];
      if (!checks.get(phrase) || checks.get(phrase).test(unit.text)) unit.score += weight;
    }
  }
  for (const doc of docs.values()) {
    doc.units = doc.units.filter((u) => u.score);
    doc.plan = doc.units.toSorted((a, b) => b.score - a.score);
  }
  for (let pass = 0; ; pass++) {
    let found = false;
    for (const doc of docs.values()) {
      const unit = doc.plan[pass];
      if (!unit) continue;
      found = true;
      unit.cells = ["passage", filesCell(doc.path), filesCell(unit.heading)];
      const header = [...unit.cells, unit.lineCount].join("	");
      const cost = [...header].length + [...unit.text].length + 2;
      if (cost <= remaining) {
        unit.admitted = true;
        remaining -= cost;
      }
    }
    if (!found) break;
  }
  if (unread) {
    for (const doc of docs.values()) {
      const headings = [...new Set(doc.units.filter((u) => !u.admitted).map((u) => filesCell(u.heading)))];
      if (!doc.units.length) headings.push("(match spans passages)");
      if (headings.length) row("not read", filesCell(doc.path), headings.join("; "));
    }
    return;
  }
  let records;
  for (const doc of docs.values()) {
    const admitted = doc.units.filter((u) => u.admitted);
    if (!admitted.length) continue;
    row("doc", filesCell(doc.path), cell(doc.title));
    if (corpus === "specs") {
      records ??= telemetryCorpus(root);
      const files = await modifiedFiles(root, doc.path, records);
      if (files) row("files", filesCell(doc.path), filesCell(files));
      const { lines, fenced, h1 } = doc;
      for (const line of titleBlockLines(lines, fenced, h1)) {
        if (!/^(?:>|\s*$)/.test(line)) break;
        const mark = parseDefaultMark(line, doc.path);
        if (mark && mark.scope !== "fully") row("mark", filesCell(doc.path), filesCell(mark.scope), filesCell(mark.successor));
      }
    }
    for (const unit of admitted) {
      const lines = passageLines(unit.text);
      row(...unit.cells, lines.length);
      for (const line of lines) row(line);
    }
  }
}
function telemetryCorpus(root) {
  const settings = resolveTelemetry(settingsFor(root));
  if (settings.warning) process2.stderr.write(`warning: ${settings.warning}
`);
  if (!settings.enabled) return /* @__PURE__ */ new Map();
  const repo = telemetryRepo(root);
  const prefix = `${repo}/gauntlet/`;
  const result = readTelemetryBranch(root, { remote: settings.remote, prefix });
  if (result.warning) process2.stderr.write(`warning: ${result.warning}
`);
  return new Map(result.records.map(({ path, bytes }) => [path.slice(prefix.length), bytes]));
}
async function modifiedFiles(root, specPath, records) {
  const p = specPath.replace(/\.md$/, ".yaml");
  const bytes = records.get(p);
  if (bytes === void 0) return "";
  const { parse: parseYaml } = await import("yaml");
  let rec;
  try {
    rec = parseYaml(bytes);
  } catch {
    process2.stderr.write(`gauntlet-spec-index: warning: unreadable telemetry ${p}
`);
    return "";
  }
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return "";
  const mf = rec.derived?.modified_files;
  return Array.isArray(mf) ? mf.filter((f) => typeof f === "string" && existsSync3(join4(root, f))).join(";") : "missing";
}
var cell = (v) => v === null || v === void 0 ? "" : String(v).replace(/\s+/g, " ").trim();
var filesCell = (v) => v.replace(/[\t\r\n]+/g, " ");
var CORPORA = {
  specs: {
    table: "specs",
    columns: ["path", "title", "body", "state"],
    discover,
    row: (text, f) => {
      const { title, state } = extract(text, f.path);
      return [f.path, title, text, state];
    }
  },
  docs: {
    table: "docs",
    columns: ["path", "title", "body"],
    discover: (root) => discoverDocs(root, includes(root)),
    row: (text, f) => [f.path, extract(text, f.path).title, text]
  }
};
async function main() {
  if (!nodeOk()) die(`gauntlet-spec-index needs Node >=24.15.0 (found ${process2.versions.node})`);
  const args = parseArgs(process2.argv.slice(2));
  const root = repoRoot();
  const { corpus, prepared, prepare, cache, read, unread, last, after } = args;
  const db = await openDb(root, prepared, cache);
  if (!prepared) refresh(db, root, CORPORA[corpus], args);
  const lastKey = `last_read_${corpus}`;
  if (last) {
    const record = db.prepare("SELECT value FROM meta WHERE key = ?").get(lastKey);
    const lookup = record && JSON.parse(record.value);
    if (!lookup || lookup.time < (after ?? 0)) print("last", "none");
    else {
      const { phrases, named, exclude, fullMark } = lookup;
      await phraseSearch(db, root, { ...args, phrases, named, exclude, fullMark: fullMark && new RegExp(fullMark) });
    }
  } else if (!prepare) {
    await phraseSearch(db, root, args);
    if (read && !unread && !prepared && !cache && !process2.exitCode) {
      const { phrases, named, exclude, fullMark } = args;
      const lookup = { phrases, named, exclude, fullMark: fullMark?.source, time: Math.floor(Date.now() / 1e3) };
      db.prepare("INSERT OR REPLACE INTO meta VALUES (?, ?)").run(lastKey, JSON.stringify(lookup));
    }
  }
  db.close();
}
main().catch((e) => {
  if (e?.code === "ERR_SQLITE_ERROR") die(`gauntlet-spec-index: ${e.message}`);
  throw e;
});
