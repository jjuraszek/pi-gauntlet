#!/usr/bin/env node

// src/bins/gauntlet-spec-index.mjs
import { readFileSync as readFileSync2, appendFileSync, existsSync as existsSync3, statSync as statSync2, lstatSync, readdirSync, mkdirSync, rmSync as rmSync2, realpathSync, openSync, readSync, closeSync } from "node:fs";
import { join as join4, dirname as dirname2, basename as basename2, isAbsolute, matchesGlob, relative, resolve, sep } from "node:path";
import { homedir } from "node:os";
import { execFileSync as execFileSync2 } from "node:child_process";
import process2 from "node:process";

// extensions/lib/gauntlet-settings.ts
function mergeGauntlet(preset, repo) {
  return { ...preset ?? {}, ...repo ?? {} };
}
var nonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;
var joinWarn = (ws) => ws.length ? ws.join("; ") : void 0;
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
import { existsSync as existsSync2, statSync } from "node:fs";
import { dirname, join as join2 } from "node:path";
var CHECKOUT_ARGS = ["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir", "--git-common-dir"];
function parseCheckout(r) {
  if (r.code !== 0) return void 0;
  const lines = r.stdout.trim().split("\n").map((l) => l.trim());
  if (lines.length < 3 || !lines[0]) return void 0;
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
  const toplevel = r.stdout.trim();
  if (!toplevel) return void 0;
  return { toplevel, isPrimary: isDir(join2(toplevel, ".jj", "repo")) };
}
function checkoutOfSync(absPath, git2 = gitSync, jj = jjSync) {
  const cwd = nearestExistingDir(absPath);
  const g = parseCheckout(git2(CHECKOUT_ARGS, cwd));
  if (g) return { ...g, via: "git" };
  const j = parseJjRoot(jj(JJ_ROOT_ARGS, cwd));
  return j ? { ...j, via: "jj" } : void 0;
}
var commandSync = (bin) => (args, cwd) => {
  try {
    const stdout = execFileSync(bin, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5e3 });
    return { code: 0, stdout };
  } catch (e) {
    const status = e.status;
    return { code: typeof status === "number" ? status : 1, stdout: "" };
  }
};
var gitSync = commandSync("git");
var jjSync = commandSync("jj");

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
  const resolve2 = (ref) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : void 0;
  };
  const commit = (tree, parent, message) => git2(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message]);
  let committed = false;
  try {
    let tip = resolve2(TELEMETRY_REF);
    committed = records.size === 0 && !!tip;
    fetch();
    let upstream = resolve2(tracking);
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
    upstream = resolve2(tracking);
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
function readTelemetryBranch(root, { remote = "origin", prefix = "" } = {}) {
  const records = [];
  let warning;
  try {
    const synced = syncTelemetryBranch(root, /* @__PURE__ */ new Map(), remote);
    warning = synced.warning;
    if (synced.pushed) {
      const fetched = fetchBranch(root, remote);
      warning = fetched.ok ? void 0 : `fetch failed: ${fetched.stderr}`;
    }
    const tip = gitRun(["rev-parse", "--verify", trackingRef(remote)], root);
    if (!tip.ok) return { records, warning: [warning, "no telemetry ref fetched yet"].filter(Boolean).join("; ") };
    const prefixes = Array.isArray(prefix) ? prefix : [prefix];
    const tree = gitRun(["ls-tree", "-r", "-z", tip.stdout, "--", ...prefixes.filter(Boolean)], root);
    if (!tree.ok) throw new Error(tree.stderr);
    for (const entry of tree.stdout.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("	");
      const path = entry.slice(tab + 1);
      const [, type, sha] = entry.slice(0, tab).split(" ");
      if (type !== "blob" || !prefixes.some((p) => path.startsWith(p)) || !path.endsWith(".yaml")) continue;
      const blob = gitRun(["cat-file", "blob", sha], root, void 0, { raw: true });
      if (!blob.ok) throw new Error(blob.stderr);
      records.push({ path, bytes: blob.stdout });
    }
    return { records, warning };
  } catch (error) {
    return { records, warning: [warning, `read failed: ${error.message}`].filter(Boolean).join("; ") };
  }
}

// src/bins/gauntlet-spec-index.mjs
var SCHEMA_VERSION = 3;
var CACHE_SIDECARS = ["-journal", "-wal", "-shm"];
var EVIDENCE_DF_FRACTION = 0.5;
var MIN_EVIDENCE_TOKENS = 2;
var SCORE_RATIO = 0.5;
var MIN_CORPUS = 10;
var FULLY_BANNER = /^> \*\*Superseded by:\*\* \[.*\]\(.*\) - fully$/;
var MIN_NODE = [24, 15, 0];
var DRAFT_MARKER = "# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing";
var EXCLUDE_LINE = "/.pi/gauntlet/index.sqlite*";
var SKIP_DIRS = /* @__PURE__ */ new Set([".worktrees", "node_modules", "build"]);
var FENCE = /^\s*(`{3,}|~{3,})/;
var DOC_INCLUDES = ["**/doc/**/*.md", "**/docs/**/*.md", "README.md", "AGENTS.md"];
var DOC_EXCLUDE_GLOBS = ["**/node_modules/**", ".pi/gauntlet/**", ".worktrees/**"];
var SCHEMA = `
  CREATE TABLE IF NOT EXISTS meta  (key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE IF NOT EXISTS files (corpus TEXT NOT NULL, path TEXT NOT NULL, mtime_ms INTEGER, size INTEGER, PRIMARY KEY (corpus, path));
  CREATE VIRTUAL TABLE IF NOT EXISTS specs USING fts5(
    path UNINDEXED, service UNINDEXED, title, goal, headings, body, state UNINDEXED,
    tokenize = 'porter unicode61');
  CREATE VIRTUAL TABLE IF NOT EXISTS docs USING fts5(
    path UNINDEXED, title, headings, body,
    tokenize = 'porter unicode61');
`;
var usage = () => {
  process2.stderr.write('usage: gauntlet-spec-index (--query "<text>" [--corpus specs|docs] | --prepare [--spec-dir <dir> ... --rev <commit> --cache <absolute path>] | [--prepared [--cache <absolute path>]] [--phrase "<text>"]... [--named <path>]... [--full-mark <regex>]) [--limit N] [--exclude <repo-relative path>]...\n');
  process2.exit(1);
};
var die = (msg) => {
  process2.stderr.write(`${msg}
`);
  process2.exit(2);
};
function parseArgs(argv) {
  if (argv.length === 1 && argv[0] === "--prepare") return { prepare: true, corpus: "specs" };
  let query2, prepared, prepare, rev, cache;
  const dirs = /* @__PURE__ */ new Set();
  let corpus = "specs";
  let limit, fullMark;
  const exclude = [], phrases = [], named = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--query" && argv[i + 1] !== void 0) query2 = argv[++i];
    else if (argv[i] === "--prepare") prepare = true;
    else if (argv[i] === "--prepared") prepared = true;
    else if (argv[i] === "--rev" && argv[i + 1]) rev = argv[++i];
    else if (argv[i] === "--cache" && isAbsolute(argv[i + 1] ?? "")) cache = argv[++i];
    else if (argv[i] === "--spec-dir" && argv[i + 1] !== void 0) {
      const dir = argv[++i].trim().replace(/^\.\//, "").replace(/\/+$/, "");
      if (!dir || dir === "." || isAbsolute(dir) || dir.split("/").includes("..")) usage();
      dirs.add(dir);
    } else if (argv[i] === "--phrase" && argv[i + 1] !== void 0) {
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
    if (!rev || !dirs.size || !cache || prepared || query2 !== void 0 || corpus !== "specs" || limit || fullMark || exclude.length || phrases.length || named.length) usage();
    return { prepare, corpus, dirs, rev, cache };
  }
  if (rev || dirs.size || cache && !prepared) usage();
  if (phrases.length || named.length) {
    if (query2 !== void 0 || corpus !== "specs") usage();
  } else if (query2 === void 0 || fullMark || prepared) usage();
  return { query: query2, corpus, limit, exclude, phrases, named, fullMark, prepared, cache };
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
  return mergeGauntlet(readLayer(join4(agentDir, "settings.json"))?.piGauntlet, readLayer(join4(root, ".pi", "settings.json"))?.piGauntlet);
}
function specDirsFor(root) {
  const specDirs = resolveFlowGuards(settingsFor(root)).specDirs;
  return { specDirs, planDirs: planDirsFor(specDirs) };
}
function discover(root) {
  const realRoot = realpathSync(root);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const collect = (relDir, service) => {
    const abs = join4(root, relDir);
    let real;
    try {
      real = realpathSync(abs);
      const rel = relative(realRoot, real);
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
      if (st.isFile()) out.push({ path: rel, service, mtime_ms: Math.trunc(st.mtimeMs), size: st.size });
    }
  };
  const { specDirs } = specDirsFor(root);
  const svc = services(root).sort((a, b) => a.localeCompare(b));
  for (const d of specDirs) {
    collect(d, "root");
    for (const s of svc) collect(`${s}/${d}`, s);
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
  const folders = new Map([...dirs].map((dir) => [dir, "root"]));
  for (const entry of tree()) {
    if (!entry.startsWith("040000 tree ")) continue;
    const service = entry.slice(entry.indexOf("	") + 1);
    if (service.startsWith(".") || SKIP_DIRS.has(service)) continue;
    for (const dir of dirs) folders.set(`${service}/${dir}`, service);
  }
  const found = [];
  for (const entry of tree(...Array.from(folders.keys(), (dir) => `${dir}/`))) {
    const match = /^100(?:644|755) blob ([a-f0-9]+)\t(.+\.md)$/s.exec(entry);
    if (!match) continue;
    const [, oid, path] = match;
    found.push({ path, oid, service: folders.get(dirname2(path)), mtime_ms: null, size: null });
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
  mkdirSync(dirname2(abs), { recursive: true });
  appendFileSync(abs, `${cur.length && !cur.endsWith("\n") ? "\n" : ""}${EXCLUDE_LINE}
`);
}
async function openDb(root, prepared, cache) {
  const { DatabaseSync } = await import("node:sqlite");
  const dbPath = cache ?? join4(root, ".pi/gauntlet/index.sqlite");
  const openReadOnly = () => {
    const db2 = new DatabaseSync(dbPath, { readOnly: true });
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
  const schemaVersion = (db2) => Number(db2.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value);
  if (cache) {
    const entry = (path) => lstatSync(path, { throwIfNoEntry: false });
    try {
      if (CACHE_SIDECARS.some((suffix) => entry(dbPath + suffix))) throw new Error("SQLite sidecar exists");
      const existing = entry(dbPath);
      if (!existing && !prepared) {
        mkdirSync(dirname2(dbPath), { recursive: true });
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
  mkdirSync(dirname2(dbPath), { recursive: true });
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
    if (open) {
      mask[i] = true;
      if (m && m[1][0] === open.ch && m[1].length >= open.len) open = null;
    } else if (m) {
      mask[i] = true;
      open = { ch: m[1][0], len: m[1].length };
    }
  }
  return mask;
}
function fullyMarked(lines, h1, pattern) {
  if (h1 < 0) return false;
  for (let i = h1 + 1; i < lines.length; i++) {
    if (/^## /.test(lines[i]) || FENCE.test(lines[i])) break;
    if (pattern.test(lines[i])) return true;
  }
  return false;
}
function extract(text, path, pattern = FULLY_BANNER) {
  const lines = text.split(/\r?\n/);
  const fenced = fenceMask(lines);
  const h1 = lines.findIndex((l, i) => !fenced[i] && l.startsWith("# "));
  const title = (h1 >= 0 ? lines[h1].slice(2).trim() : "") || basename2(path, ".md");
  const goal = lines.find((l) => l.startsWith("**Goal:**"))?.slice("**Goal:**".length).trim() ?? "";
  const headings = lines.filter((l, i) => !fenced[i] && /^##{1,2} /.test(l)).map((l) => l.replace(/^#+ /, "")).join("\n");
  const state = fullyMarked(lines, h1, pattern) ? "superseded" : "live";
  return { title, goal, headings, state };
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
var tokens = (query2) => query2.split(/[^\p{L}\p{N}\p{Co}]+/u).filter((t) => t.length >= 2);
var quote = (t) => `"${t.replaceAll('"', '""')}"`;
var toMatch = (toks) => toks.map(quote).join(" OR ");
function representatives(db, toks) {
  const mem = new db.constructor(":memory:");
  try {
    mem.exec("CREATE VIRTUAL TABLE q USING fts5(t, tokenize = 'porter unicode61'); CREATE VIRTUAL TABLE qi USING fts5vocab(q, 'instance')");
    const ins = mem.prepare("INSERT INTO q (rowid, t) VALUES (?, ?)");
    toks.forEach((t, i) => ins.run(i + 1, t));
    const rep = /* @__PURE__ */ new Map();
    for (const r of mem.prepare("SELECT term, doc FROM qi ORDER BY doc, offset").all()) if (!rep.has(r.term)) rep.set(r.term, toks[r.doc - 1]);
    return rep;
  } finally {
    mem.close();
  }
}
function confidenceFilter(rows, evidence) {
  return rows.filter((r) => {
    const hits = evidence.filter((e) => e.all.has(r.rowid)).length;
    const strong = evidence.filter((e) => e.strong.has(r.rowid)).length;
    return hits >= MIN_EVIDENCE_TOKENS && strong >= MIN_EVIDENCE_TOKENS;
  });
}
function query(db, corpus, toks, { limit, exclude }) {
  const { table } = corpus;
  const n = db.prepare(`SELECT count(*) AS n FROM ${table}`).get().n;
  const rowids = (match) => new Set(db.prepare(`SELECT rowid FROM ${table} WHERE ${table} MATCH ?`).all(match).map((r) => r.rowid));
  const reps = representatives(db, toks);
  const terms = [...new Set(reps.values())];
  const evidence = [];
  for (const tok of terms) {
    const all = rowids(quote(tok));
    if (all.size === 0 || all.size >= n * EVIDENCE_DF_FRACTION) continue;
    evidence.push({ all, strong: rowids(corpus.strong.map((f) => `${f}:${quote(tok)}`).join(" OR ")) });
  }
  if (evidence.length < MIN_EVIDENCE_TOKENS) return { rows: [], n };
  const rows = db.prepare(
    `SELECT rowid, ${corpus.select}, bm25(${table}, ${corpus.weights.map((w) => w.toFixed(1)).join(", ")}) AS score
     FROM ${table} WHERE ${table} MATCH ?`
  ).all(toMatch(terms)).filter((r) => !exclude.includes(r.path));
  const kept = confidenceFilter(rows, evidence);
  const live = (r) => !corpus.hasState || r.state === "live";
  kept.sort((a, b) => Number(!live(a)) - Number(!live(b)) || a.score - b.score);
  const best = kept.find(live);
  const cut = best ? kept.filter((r) => Math.abs(r.score) >= SCORE_RATIO * Math.abs(best.score)) : kept;
  return { rows: cut.slice(0, limit), n };
}
function phraseSearch(db, root, { phrases, named, exclude, limit, fullMark }) {
  const keyFor = (path) => relative(root, resolve(root, path));
  const excluded = new Set(exclude.map(keyFor));
  const states = /* @__PURE__ */ new Map();
  let eligible = 0;
  let insert;
  if (phrases.length) {
    db.exec("CREATE VIRTUAL TABLE temp.phrase_specs USING fts5(path UNINDEXED, title UNINDEXED, body, tokenize = 'porter unicode61')");
    insert = db.prepare("INSERT INTO phrase_specs (path, title, body) VALUES (?, ?, ?)");
  }
  const fields = insert ? "path, state, title, body" : fullMark ? "path, state, body" : "path, state";
  for (const row of db.prepare(`SELECT ${fields} FROM specs`).iterate()) {
    const key = keyFor(row.path);
    if (isAbsolute(row.path) || key.startsWith(`..${sep}`)) continue;
    const state = fullMark && row.state === "live" ? extract(row.body, row.path, fullMark).state : row.state;
    states.set(key, state);
    if (state === "live" && !excluded.has(key)) {
      eligible++;
      insert?.run(row.path, row.title, row.body);
    }
  }
  const print = (...fields2) => process2.stdout.write(fields2.join("	") + "\n");
  print("corpus", eligible);
  for (const path of named) print("named", filesCell(path), states.get(keyFor(path)) ?? "not indexed");
  if (!phrases.length) return;
  const matches = /* @__PURE__ */ new Map();
  const match = (phrase) => `body:${quote(phrase)}`;
  const hits = db.prepare("SELECT path, highlight(phrase_specs, 2, char(1), char(2)) AS marked FROM phrase_specs WHERE phrase_specs MATCH ?");
  for (const phrase of phrases) {
    let count = 0;
    for (const row of hits.iterate(match(phrase))) {
      count++;
      if (!matches.has(row.path)) {
        const line = row.marked.split("\n").find((l) => l.includes(""));
        matches.set(row.path, { phrases: [], snippet: cell(line.replace(/[\u0001\u0002]/g, "")) });
      }
      matches.get(row.path).phrases.push(phrase);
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
async function telemetry(root, specPath, records) {
  const blank = { status: null, shipped_at: null, files: "" };
  const p = specPath.replace(/\.md$/, ".yaml");
  const bytes = records.get(p);
  if (bytes === void 0) return blank;
  const { parse: parseYaml } = await import("yaml");
  let rec;
  try {
    rec = parseYaml(bytes);
  } catch {
    process2.stderr.write(`gauntlet-spec-index: warning: unreadable telemetry ${p}
`);
    return blank;
  }
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return blank;
  const mf = rec.derived?.modified_files;
  const files = Array.isArray(mf) ? mf.filter((f) => typeof f === "string" && existsSync3(join4(root, f))).join(";") : "missing";
  return { status: rec.status ?? null, shipped_at: rec.shipped_at ?? null, files };
}
var cell = (v) => v === null || v === void 0 ? "" : String(v).replace(/\s+/g, " ").trim();
var filesCell = (v) => v.replace(/[\t\r\n]+/g, " ");
function docSnippet(r) {
  if (!r.hsnip.includes("")) return r.bsnip;
  const fragment = r.hsnip.split("\n").find((line) => line.includes("")).replace(/[\u0001\u0002]/g, "");
  return r.headings.split("\n").find((line) => line.includes(fragment));
}
var CORPORA = {
  specs: {
    table: "specs",
    columns: ["path", "service", "title", "goal", "headings", "body", "state"],
    strong: ["title", "goal"],
    weights: [0, 0, 10, 5, 2, 1, 0],
    hasState: true,
    header: ["score", "path", "service", "title", "status", "shipped_at", "state", "files", "snippet"],
    select: "path, service, title, state, snippet(specs, 5, '', '', '...', 12) AS snippet",
    discover,
    row: (text, f) => {
      const x = extract(text, f.path);
      return [f.path, f.service, x.title, x.goal, x.headings, text, x.state];
    },
    format: async (root, r, records) => {
      const t = await telemetry(root, r.path, records);
      return [...[r.score.toFixed(3), r.path, r.service, r.title, t.status, t.shipped_at, r.state].map(cell), filesCell(t.files), cell(r.snippet)];
    }
  },
  docs: {
    table: "docs",
    columns: ["path", "title", "headings", "body"],
    strong: ["title", "headings"],
    weights: [0, 10, 3, 1],
    hasState: false,
    header: ["score", "path", "title", "snippet"],
    select: "path, title, headings, snippet(docs, 2, '', '', '', 12) AS hsnip, snippet(docs, 3, '', '', '...', 12) AS bsnip",
    discover: (root) => discoverDocs(root, includes(root)),
    row: (text, f) => {
      const x = extract(text, f.path);
      return [f.path, x.title, x.headings, text];
    },
    format: (root, r) => [r.score.toFixed(3), r.path, r.title, docSnippet(r)].map(cell)
  }
};
async function main() {
  if (!nodeOk()) die(`gauntlet-spec-index needs Node >=24.15.0 (found ${process2.versions.node})`);
  const args = parseArgs(process2.argv.slice(2));
  const { query: text, corpus: name, limit = 10, exclude } = args;
  const toks = text === void 0 ? void 0 : tokens(text);
  if (toks?.length === 0) usage();
  const root = repoRoot();
  const corpus = CORPORA[name];
  const db = await openDb(root, args.prepared, args.cache);
  if (!args.prepared) refresh(db, root, corpus, args);
  if (!toks) {
    if (!args.prepare) phraseSearch(db, root, args);
    db.close();
    return;
  }
  const { rows, n } = query(db, corpus, toks, { limit, exclude });
  const records = name === "specs" ? telemetryCorpus(root) : /* @__PURE__ */ new Map();
  const out = [corpus.header.join("	")];
  for (const r of rows) out.push((await corpus.format(root, r, records)).join("	"));
  process2.stdout.write(out.join("\n") + "\n");
  if (rows.length === 0 && n < MIN_CORPUS) {
    process2.stderr.write(`gauntlet-spec-index: ${name} corpus has ${n} documents - too small for the confidence rule; no rows returned
`);
  }
  db.close();
}
main().catch((e) => {
  if (e?.code === "ERR_SQLITE_ERROR") die(`gauntlet-spec-index: ${e.message}`);
  throw e;
});
