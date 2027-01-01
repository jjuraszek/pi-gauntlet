#!/usr/bin/env node

// src/bins/gauntlet-telemetry-seal.mjs
import { existsSync as existsSync3, mkdtempSync as mkdtempSync2, readdirSync, readFileSync as readFileSync2, realpathSync as realpathSync2, rmSync as rmSync2, unlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir as tmpdir2 } from "node:os";
import { spawnSync as spawnSync2 } from "node:child_process";
import { isAbsolute as isAbsolute2, join as join5, relative as relative2, resolve as resolve3 } from "node:path";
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
var DEFAULT_TELEMETRY_DIR = ".pi/gauntlet/telemetry";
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

// extensions/lib/telemetry-paths.ts
import { basename, dirname, isAbsolute, join, matchesGlob, relative, resolve, sep } from "node:path";

// extensions/lib/phase-tracker-helpers.ts
var STMT_START = "(?:^|[\\n;&|(])\\s*";

// extensions/lib/telemetry-paths.ts
var toPosix = (p) => p.split("\\").join("/");
var escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var inDirs = (rel, dirs) => dirs.some((d) => new RegExp(`(^|/)${escapeRe(d)}/[^/]+\\.md$`).test(rel));
var isSpecPath = (rel, specDirs) => inDirs(rel, specDirs);
var recordPathFor = (dir, specRel) => `${dir}/${specRel.replace(/\.md$/, ".yaml")}`;
function repoRelativeToolPath(toplevel, cwd, p) {
  const abs = isAbsolute(p) ? p : resolve(cwd, p);
  const rel = toPosix(relative(toplevel, abs));
  if (rel === "" || rel.startsWith("../") || rel === ".." || isAbsolute(rel)) return void 0;
  return rel;
}
var GIT_FLAGS = "git\\s+(?:-\\S+(?:\\s+\\S+)?\\s+)*";
var SHIP_RE = new RegExp(STMT_START + "(" + GIT_FLAGS + "(?:merge\\s+--squash|push)(?=\\s|$)|gh\\s+pr\\s+create)");
var SQUASH_RE = new RegExp("^" + GIT_FLAGS + "merge\\s+--squash");
function classifyBucket(rel, buckets) {
  for (const [name, globs] of buckets) if (globs.some((g) => matchesGlob(rel, g))) return name;
  return "code";
}
function numstatPath(raw) {
  const braced = raw.replace(/\{([^{}]*) => ([^{}]*)\}/g, (_m, _a, b) => b).replace(/\/\//g, "/");
  const arrow = braced.indexOf(" => ");
  return arrow >= 0 ? braced.slice(arrow + 4) : braced;
}
function patchBlockPath(headers) {
  const plus = headers.find((l) => l.startsWith("+++ b/"));
  if (plus) return plus.slice(6);
  const renameTo = headers.find((l) => l.startsWith("rename to "));
  if (renameTo) return renameTo.slice(10);
  const minus = headers.find((l) => l.startsWith("--- a/"));
  if (minus && headers.includes("+++ /dev/null")) return minus.slice(6);
  if (!headers[0].startsWith("diff --git a/")) return void 0;
  const rest = headers[0].slice("diff --git a/".length);
  const mid = (rest.length - 3) / 2;
  if (Number.isInteger(mid) && mid > 0 && rest.slice(mid, mid + 3) === " b/" && rest.slice(0, mid) === rest.slice(mid + 3)) return rest.slice(0, mid);
  return void 0;
}
function parsePatchBlock(block) {
  const hunk = block.findIndex((l) => l.startsWith("@@"));
  const headers = hunk < 0 ? block : block.slice(0, hunk);
  const path = patchBlockPath(headers);
  if (path === void 0) return void 0;
  let added = 0;
  let removed = 0;
  for (const line of hunk < 0 ? [] : block.slice(hunk)) {
    if (line.startsWith("+")) added++;
    else if (line.startsWith("-")) removed++;
  }
  return { added, removed, path };
}
function parsePatchNumstat(patch) {
  if (!patch.trim()) return [];
  const lines = patch.split("\n");
  if (!lines.find((l) => l.trim()).startsWith("diff --git ")) return null;
  const blocks = [];
  for (const line of lines) {
    if (line.startsWith("diff --git ")) blocks.push([line]);
    else if (blocks.length) blocks[blocks.length - 1].push(line);
  }
  const rows = [];
  for (const block of blocks) {
    const row = parsePatchBlock(block);
    if (!row) return null;
    rows.push(row);
  }
  return rows;
}
var namesSuccessor = (line, successor) => /^> \*\*Superseded by:\*\*\s*\[([^\]]+)\]/.exec(line)?.[1]?.trim() === successor;
function isSupersededByBanner(text, successor, source = "file") {
  const lines = text.split("\n");
  if (source === "edit") return lines.some((line) => namesSuccessor(line, successor));
  let fence;
  const title = lines.findIndex((line) => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = void 0;
      return false;
    }
    if (marker) fence = marker;
    return /^# \S/.test(line);
  });
  for (let i = title + 1; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    if (!line.startsWith(">")) break;
    if (namesSuccessor(line, successor)) return true;
  }
  return false;
}

// extensions/lib/vcs.ts
import { spawnSync } from "node:child_process";

// extensions/lib/checkout.ts
import { execFileSync } from "node:child_process";
import { existsSync as existsSync2, realpathSync, statSync } from "node:fs";
import { dirname as dirname2, join as join3, resolve as resolve2 } from "node:path";

// extensions/lib/overrides.ts
import { existsSync, readFileSync } from "node:fs";
import { join as join2 } from "node:path";
var locations = [".pi/gauntlet.md", "gauntlet.md", "doc/gauntlet.md"];
var disk = { exists: existsSync, readFile: (path) => readFileSync(path, "utf8") };
function readSharedSection(root, section, fs = disk) {
  const path = locations.map((file) => join2(root, file)).find((file) => fs.exists(file));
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
    const parent = dirname2(p);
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
  return { toplevel, isPrimary: isDir(join3(toplevel, ".jj", "repo")) };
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
var probeGit = commandSync("git", true);

// extensions/lib/telemetry-ship.ts
function modifiedFilesFrom(nameOnly, spec, dir, planDirs) {
  const dirPrefix = dir.replace(/\/+$/, "") + "/";
  const planRes = planDirs.map((d) => new RegExp(`(^|/)${d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/`));
  return nameOnly.split("\n").filter((f) => f && f !== spec && !planRes.some((re) => re.test(f)) && !f.startsWith(dirPrefix)).sort();
}

// extensions/lib/telemetry-diff.ts
function aggregateNumstat(numstat, files, buckets) {
  const out = {};
  for (const line of numstat.split("\n")) {
    if (!line.trim()) continue;
    const [ins, del, ...rest] = line.split("	");
    const path = numstatPath(rest.join("	"));
    if (!files.has(path)) continue;
    const bucket = classifyBucket(path, buckets);
    const stat = out[bucket] ??= { files: 0, insertions: 0, deletions: 0 };
    stat.files += 1;
    stat.insertions += ins === "-" ? 0 : Number(ins) || 0;
    stat.deletions += del === "-" ? 0 : Number(del) || 0;
  }
  return out;
}
var JJ_MAINLINE = "coalesce(trunk() ~ root(), present(main), present(master))";
var JJ_FORK_POINT = `fork_point(${JJ_MAINLINE} | @) ~ root() & ::${JJ_MAINLINE}`;
var firstLine = (s) => s.trim().split("\n")[0];
async function computeJjDiff(o) {
  const failed = (sub, r) => ({ warning: `diff omitted: jj ${sub} failed: ${firstLine(r.stderr) || "unknown error"}` });
  const baseR = await o.jj(["--color=never", "log", "-r", JJ_FORK_POINT, "--no-graph", "-T", 'commit_id ++ "\\n"'], o.cwd);
  if (baseR.code !== 0) return failed("log", baseR);
  const base = firstLine(baseR.stdout).trim();
  if (!base) return { warning: "diff omitted: jj mainline unresolved (trunk() is root(); no main/master bookmark)" };
  const patch = await o.jj(["--color=never", "--config", "diff.git.show-path-prefix=true", "diff", "--from", base, "--to", "@", "--git"], o.cwd);
  if (patch.code !== 0) return failed("diff", patch);
  const rows = parsePatchNumstat(patch.stdout);
  if (!rows) return { warning: "diff omitted: jj diff unparseable" };
  const dir = o.dir.replace(/\/+$/, "");
  const count = await o.jj(["--color=never", "log", "-r", `(${base}::@ ~ ${base}) & files(~glob:"${dir}/**")`, "--count"], o.cwd);
  if (count.code !== 0) return failed("log", count);
  const n = count.stdout.trim();
  if (!/^\d+$/.test(n)) return { warning: `diff omitted: jj log --count unparseable: ${n}` };
  const files = modifiedFilesFrom(rows.map((r) => r.path).join("\n"), o.spec, o.dir, o.planDirs);
  const numstat = rows.map((r) => `${r.added}	${r.removed}	${r.path}`).join("\n");
  return { modified_files: files, diff: { base, commits: Number(n), buckets: aggregateNumstat(numstat, new Set(files), o.buckets) } };
}
async function computeGitDiff(o) {
  const mb = await o.git(["merge-base", "HEAD", o.base], o.cwd);
  if (mb.code !== 0 || !mb.stdout.trim()) return { warning: `diff omitted: merge-base failed: ${firstLine(mb.stderr)}` };
  const base = mb.stdout.trim();
  const names = await o.git(["diff", "--name-only", `${base}...HEAD`], o.cwd);
  const files = modifiedFilesFrom(names.stdout, o.spec, o.dir, o.planDirs);
  const numstat = await o.git(["diff", "--numstat", `${base}...HEAD`], o.cwd);
  const count = await o.git(["rev-list", "--count", `${base}..HEAD`], o.cwd);
  return { modified_files: files, diff: { base, commits: Number(count.stdout.trim()) || 0, buckets: aggregateNumstat(numstat.stdout, new Set(files), o.buckets) } };
}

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
function vcsFor(absPath) {
  const co = checkoutOfSync(absPath);
  return co && { kind: co.via, root: co.toplevel, run: runBinary(co.via) };
}
async function computeShipDiff(vcs, o) {
  return vcs.kind === "jj" ? computeJjDiff({ jj: vcs.run, cwd: vcs.root, spec: o.spec, dir: o.dir, planDirs: o.planDirs, buckets: o.buckets }) : computeGitDiff({ git: vcs.run, cwd: vcs.root, spec: o.spec, dir: o.dir, planDirs: o.planDirs, buckets: o.buckets, base: o.base });
}
function validateBase(vcs, base) {
  const r = vcs.kind === "jj" ? vcs.run(["--color=never", "log", "-r", base, "--limit", "1", "--no-graph", "-T", 'commit_id ++ "\\n"'], vcs.root) : vcs.run(["rev-parse", "--verify", "-q", `${base}^{commit}`], vcs.root);
  return r.ok && r.stdout !== "";
}
function changedNames(vcs, base) {
  if (vcs.kind === "git") return vcs.run(["diff", "--no-renames", "--name-only", `${base}...HEAD`], vcs.root);
  const forkR = vcs.run(["--color=never", "log", "-r", JJ_FORK_POINT, "--no-graph", "-T", 'commit_id ++ "\\n"'], vcs.root);
  if (!forkR.ok) return forkR;
  const fork = forkR.stdout.split("\n")[0];
  if (!fork) return { ok: false, code: 1, stdout: "", stderr: "jj mainline unresolved (trunk() is root(); no main/master bookmark)" };
  return vcs.run(["--color=never", "diff", "--name-only", "--from", fork, "--to", "@"], vcs.root);
}

// extensions/lib/telemetry-branch.ts
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename as basename2, join as join4 } from "node:path";
var TELEMETRY_REF = "refs/telemetry/records";
function trackerRefs(text) {
  const tokens = text.match(/https?:\/\/[^\s<>\])]+|[\w.-]+\/[\w.-]+#\d+|#\d+|\b[A-Z][A-Z0-9]*-\d+\b|\bgh-\d+\b/g) ?? [];
  return [...new Set(tokens.map((ref) => ref.replace(/[.,;]+$/, "")).filter((ref) => !ref.startsWith("http") || /\/(?:issues\/\d+|pull\/\d+|issue\/[A-Z][A-Z0-9]*-\d+)(?:\/[^\s]*)?$/.test(ref)).map((ref) => ref.startsWith("gh-") ? `#${ref.slice(3)}` : ref))];
}
function parseTrackerValue(section) {
  const value = /^-[\t ]*tracker:[\t ]*(\S+)[\t ]*$/im.exec(section)?.[1].toLowerCase();
  return value === "linear" || value === "github" || value === "none" ? value : void 0;
}
function readTrackerPolicy(root, fs) {
  const top = checkoutOfSync(root)?.toplevel ?? root;
  const tracker = parseTrackerValue(readSharedSection(top, "issue-tracker", fs));
  const repo = telemetryRepo(root).toLowerCase();
  return { tracker, repo: repo.startsWith("local/") ? void 0 : repo };
}
var normalizeGh = (ref) => ref.replace(/^gh-(\d+)$/i, "#$1");
var linearKey = (ref) => ref.startsWith("http") ? /\/issue\/([A-Z][A-Z0-9]*-\d+)(?:\/|$)/.exec(ref)?.[1] : /^[A-Z][A-Z0-9]*-\d+$/.test(ref) ? ref : void 0;
function bindingRefs(value) {
  const refs = (value.match(/[^,\s]+/g) ?? []).map((token) => normalizeGh(token.replace(/[.;]+$/, "")));
  return refs.every((ref) => trackerRefs(ref).includes(ref)) ? refs : [];
}
function extractRunTickets({ specText, specPath, branch, commits, tracker, repo }) {
  if (tracker === "none") return [];
  const refs = [...specText.matchAll(/^\*\*Ticket:\*\*[\t ]*(.+)$/gim)].flatMap((match) => trackerRefs(match[1]));
  const branchRef = /^(?:[^/]+\/)?([gG][hH]-\d+|[A-Z][A-Z0-9]*-\d+)(?:[-/]|$)/.exec(branch)?.[1];
  const slug = /^\d{4}-\d{2}-\d{2}-([A-Za-z][A-Za-z0-9]*-\d+)(?:[-.]|$)/.exec(basename2(specPath))?.[1];
  if (slug && !/^pr-/i.test(slug)) {
    const upper = slug.toUpperCase();
    const prefix = upper.split("-")[0] + "-";
    if (prefix === "GH-" || slug === upper || [...refs, branchRef ?? ""].some((ref) => linearKey(ref)?.startsWith(prefix))) {
      refs.push(upper);
    }
  }
  if (branchRef) refs.push(branchRef);
  for (const { subject, trailers } of commits) {
    for (const match of subject.matchAll(/\(\s*(?:ref|refs|ticket|fix|fixes|fixed|close|closes|closed|resolve|resolves|resolved)(?:\s*:\s*|\s+)([^)]+)\)/gi)) {
      refs.push(...bindingRefs(match[1]));
    }
    for (const line of trailers) {
      const match = /^(?:ref|refs|ticket|issue|closes|fixes|resolves)\s*:\s*(.+)$/i.exec(line);
      if (match) refs.push(...bindingRefs(match[1]));
    }
  }
  return [...new Set(refs.map(normalizeGh))].filter((ref) => {
    if (/\/pull\/\d+/.test(ref)) return false;
    const key = linearKey(ref);
    if (key) return tracker !== "github" && !/^(?:L\d+|MOD|PRC|GPT)-\d+$/i.test(key);
    if (tracker === "linear") return false;
    if (/^#\d+$/.test(ref)) return true;
    const target = /^https?:\/\/[^/]+\/(.+?)\/issues\/\d+/.exec(ref)?.[1] ?? /^(.+)#\d+$/.exec(ref)?.[1];
    return !!target && (!repo || target.toLowerCase() === repo.toLowerCase());
  });
}
function telemetryDir(root) {
  const result = gitRun(["rev-parse", "--path-format=absolute", "--git-common-dir"], root);
  return result.ok ? join4(result.stdout, "gauntlet", "telemetry") : void 0;
}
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
  return `local/${basename2(primary ?? top)}`;
}
var trackingRef = (remote) => `refs/telemetry/fetched/${remote === "origin" ? "origin" : "telemetry"}`;
var fetchBranch = (root, remote) => gitRun(["fetch", "--no-tags", remote, `+${TELEMETRY_REF}:${trackingRef(remote)}`], root);
function compareRecords(root, sources, destination) {
  const snapshots = [...sources, destination].map((source) => {
    const blobs = /* @__PURE__ */ new Map();
    if (source.oid) {
      const tree = gitRun(["ls-tree", "-r", "-z", source.oid], root, void 0, { raw: true });
      if (!tree.ok) throw new Error(tree.stderr);
      for (const entry of tree.stdout.split("\0").filter(Boolean)) {
        const tab = entry.indexOf("	");
        const [, type, oid] = entry.slice(0, tab).split(" ");
        if (type === "blob") blobs.set(entry.slice(tab + 1), oid);
      }
    }
    return { source, blobs };
  });
  const conflicts = [];
  const missing = /* @__PURE__ */ new Map();
  const dest = snapshots.at(-1);
  for (let i = 0; i < sources.length; i++) {
    const { source, blobs } = snapshots[i];
    for (const [path, oid] of blobs) {
      if (!dest.blobs.has(path) && !missing.has(path)) missing.set(path, source);
      for (const other of snapshots.slice(i + 1)) {
        if (other.blobs.has(path) && other.blobs.get(path) !== oid) {
          conflicts.push({ path, a: source.label, b: other.source.label });
        }
      }
    }
  }
  return { conflicts, missing: [...missing].map(([path, source]) => ({ path, source })) };
}
function syncTelemetryBranch(root, records, remote = "origin") {
  const scratch = mkdtempSync(join4(tmpdir(), "gauntlet-telemetry-index-"));
  const env = { GIT_INDEX_FILE: join4(scratch, "index") };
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
  const resolve4 = (ref) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : void 0;
  };
  const commit = (tree, parent, message) => git(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message]);
  let committed = false;
  try {
    let tip = resolve4(TELEMETRY_REF);
    committed = records.size === 0 && !!tip;
    fetch();
    let upstream = resolve4(tracking);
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
    upstream = resolve4(tracking);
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

// extensions/lib/telemetry-record.ts
import { Document, isCollection, isMap, isSeq, parse as parseYaml, stringify as stringifyYaml } from "yaml";
var PHASES = ["brainstorm", "plan", "implement", "verify", "ship"];
var emptyAccumulators = () => ({ phases: {}, personas: {}, reviews: {}, spec_writes: {}, gates: { spec_rounds: 0, plan_rounds: 0, fix_round_grants: 0, task_reopens: 0 }, conformance_loops: 0, amendments: 0, spec_edits_after_ship: 0, events_dropped: 0 });
var addTokens = (a, b) => ({ input: (a?.input ?? 0) + b.input, output: (a?.output ?? 0) + b.output, cache_read: (a?.cache_read ?? 0) + b.cache_read, cache_write: (a?.cache_write ?? 0) + b.cache_write, cost: (a?.cost ?? 0) + b.cost });
var optSum = (a, b) => a === void 0 && b === void 0 ? void 0 : (a ?? 0) + (b ?? 0);
var optMax = (a, b) => a === void 0 ? b : b === void 0 ? a : Math.max(a, b);
var compact = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== void 0));
function foldAccumulators(a, b) {
  const out = emptyAccumulators();
  for (const k of /* @__PURE__ */ new Set([...Object.keys(a.phases), ...Object.keys(b.phases)])) {
    const x = a.phases[k] ?? {}, y = b.phases[k] ?? {};
    out.phases[k] = compact({
      tokens: x.tokens && y.tokens ? addTokens(x.tokens, y.tokens) : x.tokens ?? y.tokens,
      compactions: optSum(x.compactions, y.compactions),
      user_messages: optSum(x.user_messages, y.user_messages),
      peak_context: optMax(x.peak_context, y.peak_context),
      parent_calls: x.parent_calls || y.parent_calls ? [...x.parent_calls ?? [], ...y.parent_calls ?? []] : void 0,
      skill_reads: x.skill_reads || y.skill_reads ? [...x.skill_reads ?? [], ...y.skill_reads ?? []] : void 0
    });
  }
  for (const k of /* @__PURE__ */ new Set([...Object.keys(a.personas), ...Object.keys(b.personas)])) {
    const x = a.personas[k], y = b.personas[k];
    out.personas[k] = compact({ dispatches: (x?.dispatches ?? 0) + (y?.dispatches ?? 0), models: [.../* @__PURE__ */ new Set([...x?.models ?? [], ...y?.models ?? []])], tokens: x?.tokens && y?.tokens ? addTokens(x.tokens, y.tokens) : x?.tokens ?? y?.tokens });
  }
  for (const k of /* @__PURE__ */ new Set([...Object.keys(a.reviews), ...Object.keys(b.reviews)])) {
    const x = a.reviews[k], y = b.reviews[k];
    const findings = x?.findings || y?.findings ? { blocker: (x?.findings?.blocker ?? 0) + (y?.findings?.blocker ?? 0), major: (x?.findings?.major ?? 0) + (y?.findings?.major ?? 0), minor: (x?.findings?.minor ?? 0) + (y?.findings?.minor ?? 0) } : void 0;
    out.reviews[k] = compact({ dispatches: (x?.dispatches ?? 0) + (y?.dispatches ?? 0), nonzero_exit: (x?.nonzero_exit ?? 0) + (y?.nonzero_exit ?? 0), findings });
  }
  for (const k of /* @__PURE__ */ new Set([...Object.keys(a.spec_writes), ...Object.keys(b.spec_writes)])) {
    const x = a.spec_writes[k], y = b.spec_writes[k];
    out.spec_writes[k] = { count: (x?.count ?? 0) + (y?.count ?? 0), last_sha256: y?.last_sha256 ?? x?.last_sha256 ?? "" };
  }
  for (const g of Object.keys(out.gates)) out.gates[g] = a.gates[g] + b.gates[g];
  if (a.stored_reopens || b.stored_reopens) {
    out.stored_reopens = { ...b.stored_reopens, ...a.stored_reopens };
    for (const [id, count] of Object.entries(b.stored_reopens ?? {})) {
      if (a.stored_reopens?.[id]) out.gates.task_reopens -= count;
    }
  }
  out.conformance_loops = a.conformance_loops + b.conformance_loops;
  out.conformance_open_gaps = b.conformance_open_gaps ?? a.conformance_open_gaps;
  out.amendments = a.amendments + b.amendments;
  out.spec_edits_after_ship = a.spec_edits_after_ship + b.spec_edits_after_ship;
  out.events_dropped = a.events_dropped + b.events_dropped;
  return out;
}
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
function clearSkillReads(phases) {
  if (!isMapObject(phases)) return;
  for (const phase of Object.values(phases)) if (isMapObject(phase)) delete phase.skill_reads;
}
function newRecord(o) {
  return { schema: 1, spec: o.spec, run_id: o.runId, branch: o.branch, status: "in_progress", created_at: o.now, sessions: [o.session], derived: { engine: "waves", duration_s: 0, phases: {}, personas: {}, conformance_loops: 0, gates: { spec_rounds: 0, plan_rounds: 0, fix_round_grants: 0, task_reopens: 0 }, amendments: 0, spec_edits_after_ship: 0, spec_writes: {}, events_dropped: 0 }, accumulators: {}, events: [] };
}
var totalAccumulators = (rec) => Object.values(rec.accumulators).reduce((acc, block) => foldAccumulators(acc, block), emptyAccumulators());
var seconds = (a, b) => Math.max(0, Math.round((Date.parse(b) - Date.parse(a)) / 1e3));
function liveShipEvent(events) {
  let live;
  for (const e of events) {
    if (e.kind === "ship") live = e;
    else if (e.kind === "ship_failed") live = void 0;
  }
  return live;
}
function derive(rec, now) {
  const acc = totalAccumulators(rec), phases = {};
  for (const e of rec.events) {
    if (e.kind !== "phase") continue;
    if (e.action === "reset") {
      for (const p of PHASES) if (phases[p]) phases[p] = compact({ ...phases[p], started_at: void 0, completed_at: void 0, duration_s: void 0, model: void 0, thinking: void 0 });
      continue;
    }
    if (!e.name) continue;
    const cur = phases[e.name] ?? {};
    if (e.action === "start") phases[e.name] = compact({ ...cur, started_at: e.ts, completed_at: void 0, duration_s: void 0, model: e.model, thinking: e.thinking });
    else if (cur.started_at) phases[e.name] = { ...cur, completed_at: e.ts, duration_s: seconds(cur.started_at, e.ts) };
  }
  for (const k of Object.keys(acc.phases)) phases[k] = compact({ ...phases[k] ?? {}, ...acc.phases[k] });
  if (rec.derived.skill_read_coverage === "invalid") clearSkillReads(phases);
  const live = liveShipEvent(rec.events);
  return compact({ engine: rec.events.findLast((e) => e.kind === "engine")?.engine ?? "waves", iterations: acc.personas["loop-implementer"]?.dispatches, duration_s: seconds(rec.created_at, rec.shipped_at ?? rec.abandoned_at ?? now), phases, skill_read_coverage: rec.derived.skill_read_coverage, personas: acc.personas, reviews: Object.keys(acc.reviews).length ? acc.reviews : void 0, conformance_loops: acc.conformance_loops, conformance_open_gaps: acc.conformance_open_gaps, gates: compact({ ...acc.gates, ship_option: live?.option }), plan: rec.derived.plan, tests: rec.derived.tests, verification_runs: rec.derived.verification_runs, amendments: acc.amendments, spec_edits_after_ship: acc.spec_edits_after_ship, diff: rec.derived.diff, modified_files: rec.derived.modified_files, council: rec.derived.council, spec_writes: acc.spec_writes, events_dropped: acc.events_dropped });
}
var stripUndefined = (v) => {
  if (Array.isArray(v)) return v.map(stripUndefined);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== void 0).map(([k, x]) => [k, stripUndefined(x)]));
  return v;
};
var flowLeafChildren = (map, blockLists = /* @__PURE__ */ new Set()) => {
  for (const pair of map.items) {
    const key = String(pair.key);
    const child = pair.value;
    if (!isCollection(child) || blockLists.has(key)) continue;
    if (isMap(child) && child.items.length > 0 && child.items.every((item) => isMap(item.value))) {
      for (const item of child.items) if (isCollection(item.value)) item.value.flow = true;
    } else {
      child.flow = true;
    }
  }
};
var flowModelLists = (node) => {
  if (isMap(node)) {
    for (const pair of node.items) {
      if (String(pair.key) === "models" && isSeq(pair.value)) pair.value.flow = true;
      flowModelLists(pair.value);
    }
  } else if (isSeq(node)) {
    for (const item of node.items) flowModelLists(item);
  }
};
function serializeRecord(rec) {
  const { derived, accumulators, events, ...head } = rec;
  const body = stripUndefined({ ...head, derived, accumulators });
  const doc = new Document(body);
  const derivedNode = doc.get("derived", true);
  if (isMap(derivedNode)) {
    flowLeafChildren(derivedNode, /* @__PURE__ */ new Set(["modified_files", "council"]));
    const council = derivedNode.get("council", true);
    if (isMap(council)) flowLeafChildren(council);
  }
  const accumulatorNode = doc.get("accumulators", true);
  if (isMap(accumulatorNode)) {
    for (const session of accumulatorNode.items) if (isMap(session.value)) flowLeafChildren(session.value);
  }
  flowModelLists(doc.contents);
  const bodyText = doc.toString({ lineWidth: 0 });
  const eventLines = events.map((e) => "  - " + stringifyYaml(stripUndefined(e), { collectionStyle: "flow", lineWidth: 0 }).trim());
  return bodyText + "events:\n" + (eventLines.length ? eventLines.join("\n") + "\n" : "");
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

// src/bins/gauntlet-telemetry-seal.mjs
var OPTIONS = /* @__PURE__ */ new Set(["pr", "squash"]);
var fail = (code, message) => {
  process2.stderr.write(message + "\n");
  process2.exit(code);
};
var usage = () => fail(1, "usage: gauntlet-telemetry-seal --worktree <abs path> --option <pr|squash> --base <ref> [--spec <spec path inside the checkout>]\n       gauntlet-telemetry-seal [--worktree <abs path>] --migrate [<telemetry dir>]\n       gauntlet-telemetry-seal [--worktree <abs path>] <--migrate-records|--migrate-branch|--retire-branch>");
function parseArgs(argv) {
  const opts = { worktree: void 0, option: void 0, base: void 0, spec: void 0, legs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = argv[i + 1];
    const takes = (key) => {
      if (value === void 0 || value.startsWith("--")) usage();
      opts[key] = argv[++i];
    };
    if (a === "--migrate") opts.migrate = value !== void 0 && !value.startsWith("--") ? argv[++i] : ".pi/gauntlet/telemetry";
    else if (a === "--migrate-records") opts.migrateRecords = true;
    else if (a === "--migrate-branch") opts.migrateBranch = true;
    else if (a === "--retire-branch") opts.retireBranch = true;
    else if (a === "--worktree") takes("worktree");
    else if (a === "--option") takes("option");
    else if (a === "--base") takes("base");
    else if (a === "--spec") takes("spec");
    else if (a === "--leg") {
      if (!value || value.startsWith("--")) fail(1, "invalid --leg " + value);
      i++;
      const split = value.indexOf("=");
      const repo = value.slice(0, split), result = value.slice(split + 1);
      const leg = /^https?:\/\//.test(result) ? { repo, pr: result } : { repo, sha: result };
      if (split < 1 || !validLegs([leg])) fail(1, "invalid --leg " + value);
      opts.legs.push(leg);
    } else usage();
  }
  const modes = [opts.migrate !== void 0, opts.migrateRecords, opts.migrateBranch, opts.retireBranch].filter(Boolean).length;
  if (modes > 1) usage();
  if (modes) {
    opts.worktree ??= process2.cwd();
    if (opts.option || opts.base || opts.spec || opts.legs.length) usage();
  } else if (!opts.base || !OPTIONS.has(opts.option)) usage();
  if (!opts.worktree || !isAbsolute2(opts.worktree)) usage();
  return opts;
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
function settings(root) {
  const agentDir = process2.env.PI_CODING_AGENT_DIR || join5(homedir(), ".pi", "agent");
  const preset = readLayer(join5(agentDir, "settings.json"));
  const repo = readLayer(join5(root, ".pi", "settings.json"));
  const merged = mergeGauntlet(extractGauntletSection(preset).block, extractGauntletSection(repo).block);
  const { specDirs } = resolveFlowGuards(merged);
  return { telemetry: resolveTelemetry(merged), planDirs: planDirsFor(specDirs), specDirs };
}
function walkRecords(absDir) {
  if (!existsSync3(absDir)) return [];
  const out = [];
  for (const e of readdirSync(absDir, { withFileTypes: true })) {
    const p = join5(absDir, e.name);
    if (e.isDirectory()) out.push(...walkRecords(p));
    else if (e.isFile() && e.name.endsWith(".yaml")) out.push(p);
  }
  return out;
}
function migrate(root, dir, repo, remote) {
  const writes = /* @__PURE__ */ new Map();
  for (const path of walkRecords(dir).sort()) {
    const record = parseRecord(readFileSync2(path, "utf8"));
    if (!record) {
      process2.stderr.write(`warning: skipped unparseable schema-1 record ${path}
`);
      continue;
    }
    record.repo ??= repo;
    writes.set(`${repo}/gauntlet/${toPosix(relative2(dir, path))}`, serializeRecord(record));
  }
  const result = syncTelemetryBranch(root, writes, remote);
  if (!result.ok) return console.log(`telemetry: not pushed (${result.reason})`);
  console.log(`migrated ${writes.size} records from ${dir}`);
}
var LEGACY_REF = "refs/heads/gauntlet/telemetry";
function migrateRef(root, remote = "origin", { retireBranch: retire, migrateRecords }) {
  const required = (args, options) => {
    const result = gitRun(args, root, void 0, options);
    if (!result.ok) throw new Error(result.stderr || `git ${args[0]} failed`);
    return result.stdout;
  };
  const discover = (ref, tracking) => {
    const found = gitRun(["ls-remote", "--exit-code", remote, ref], root);
    if (found.code === 2) return void 0;
    if (!found.ok) throw new Error(found.stderr || "git ls-remote failed");
    required(["fetch", "--no-tags", remote, tracking ? `+${ref}:${tracking}` : ref]);
    return required(["rev-parse", "--verify", tracking ?? "FETCH_HEAD"]);
  };
  const push = (args, config = []) => {
    const result = spawnSync2("git", [...config, "push", ...args], { cwd: root, encoding: "utf8", timeout: 3e4 });
    if (result.status !== 0) {
      const stderr = result.stderr?.trim() || result.error?.message || "git push failed";
      const retry = retire ? "gauntlet/telemetry moved since verification - re-run --migrate-branch then --retire-branch" : `destination changed since comparison - re-run ${migrateRecords ? "--migrate-records" : "--migrate-branch"}`;
      throw new Error(`${stderr}
${retry}`);
    }
  };
  const publish = (parent, message, editIndex) => {
    const scratch = mkdtempSync2(join5(tmpdir2(), "gauntlet-ref-migration-"));
    try {
      const env = { GIT_INDEX_FILE: join5(scratch, "index") };
      const index = (args) => required(args, { env });
      index(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      editIndex(index);
      const tree = index(["write-tree"]);
      const author = { ...env, GIT_AUTHOR_NAME: "gauntlet", GIT_AUTHOR_EMAIL: "gauntlet@local", GIT_COMMITTER_NAME: "gauntlet", GIT_COMMITTER_EMAIL: "gauntlet@local" };
      const commit = required(["-c", "commit.gpgsign=false", "commit-tree", tree, ...parent ? ["-p", parent] : [], "-m", message], { env: author });
      push([`--force-with-lease=${TELEMETRY_REF}:${parent ?? ""}`, remote, `${commit}:${TELEMETRY_REF}`]);
    } finally {
      rmSync2(scratch, { recursive: true, force: true });
    }
  };
  if (migrateRecords) {
    const tip = discover(TELEMETRY_REF, trackingRef(remote));
    const local2 = gitRun(["rev-parse", "--verify", "--quiet", TELEMETRY_REF], root);
    if (!local2.ok && local2.code !== 1) throw new Error(local2.stderr || "git rev-parse failed");
    if (local2.ok && (!tip || required(["rev-list", "-1", `${tip}..${local2.stdout}`]))) {
      throw new Error(`Unpublished local telemetry: push ${TELEMETRY_REF} to the configured telemetry remote, then re-run --migrate-records`);
    }
    const repo = telemetryRepo(root);
    const from = `${repo}/brainstorming/`, to = `${repo}/gauntlet/`;
    const tree = tip ? required(["ls-tree", "-r", "-z", tip, "--", from, to], { raw: true }) : "";
    const blobs = /* @__PURE__ */ new Map();
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("	");
      const [mode, type, oid] = entry.slice(0, tab).split(" ");
      if (type === "blob") blobs.set(entry.slice(tab + 1), { mode, oid });
    }
    const moves = [...blobs].filter(([path]) => path.startsWith(from) && path.endsWith(".yaml"));
    if (!moves.length) return console.log("nothing to migrate");
    publish(tip, "Move run records to the gauntlet key", (index) => {
      for (const [oldPath, { mode, oid }] of moves) {
        const path = to + oldPath.slice(from.length);
        const existing = blobs.get(path);
        if (existing && existing.oid !== oid) throw new Error(`conflict: ${path} differs from ${oldPath}`);
        if (!existing) index(["update-index", "--add", "--cacheinfo", mode, oid, path]);
        index(["update-index", "--force-remove", "--", oldPath]);
      }
    });
    return console.log(`migrated ${moves.length} records`);
  }
  const oldRemote = discover(LEGACY_REF);
  if (retire && !oldRemote) return console.log("nothing to retire");
  const sources = oldRemote ? [{ label: `${remote}/${LEGACY_REF}`, oid: oldRemote }] : [];
  const local = gitRun(["show-ref", "--verify", "--quiet", LEGACY_REF], root);
  if (local.ok) sources.push({ label: LEGACY_REF, oid: required(["rev-parse", "--verify", LEGACY_REF]) });
  else if (local.code !== 1) throw new Error(local.stderr || "git show-ref failed");
  if (!sources.length) return console.log("nothing to migrate");
  let destOid = discover(TELEMETRY_REF, trackingRef(remote));
  let compared = compareRecords(root, sources, { label: `${remote}/${TELEMETRY_REF}`, oid: destOid ?? null });
  if (compared.conflicts.length) throw new Error(compared.conflicts.map(({ path, a, b }) => `conflict: ${path} differs between ${a} and ${b}`).join("\n"));
  if (retire && compared.missing.length) throw new Error(compared.missing.map(({ path }) => `not carried: ${path}`).join("\n"));
  if (retire) {
    const remotes = required(["remote"]).split("\n");
    const pushRemote = remotes.includes(remote) ? required(["remote", "get-url", "--push", remote]) : remote;
    let alias = `gauntlet-retire-${process2.pid}`;
    while (remotes.includes(alias)) alias += "-";
    push([`--force-with-lease=${LEGACY_REF}:${oldRemote}`, alias, `:${LEGACY_REF}`], ["-c", `remote.${alias}.url=${pushRemote}`]);
    console.log(`retired: gauntlet/telemetry on ${remote}`);
    console.log(`if git show-ref --verify --quiet ${LEGACY_REF}; then git branch -D gauntlet/telemetry; fi`);
    return console.log(`git update-ref -d refs/remotes/${trackingRef(remote).split("/").at(-1)}/gauntlet/telemetry`);
  }
  if (!destOid && oldRemote) {
    push([`--force-with-lease=${TELEMETRY_REF}:`, remote, `${oldRemote}:${TELEMETRY_REF}`]);
    destOid = oldRemote;
    compared = compareRecords(root, sources, { label: `${remote}/${TELEMETRY_REF}`, oid: destOid });
  }
  if (!compared.missing.length) return console.log("carried: 0 records");
  publish(destOid, "Carry legacy gauntlet telemetry", (index) => {
    for (const { path, source } of compared.missing) {
      const entry = required(["ls-tree", "-z", source.oid, "--", path], { raw: true });
      const [mode, , blob] = entry.slice(0, entry.indexOf("	")).split(" ");
      index(["update-index", "--add", "--cacheinfo", mode, blob, path]);
    }
  });
  console.log(`carried: ${compared.missing.length} records from ${[...new Set(compared.missing.map(({ source }) => source.label))].join(", ")}`);
}
var isoNow = () => (/* @__PURE__ */ new Date()).toISOString().replace(/\.\d{3}Z$/, "Z");
function runCommits(root, spec, base) {
  const resolves = (ref) => gitRun(["rev-parse", "--verify", "--quiet", ref], root).ok;
  const excludedBases = [base];
  if (resolves(`${base}@{upstream}`)) excludedBases.push(`${base}@{upstream}`);
  const origin = `refs/remotes/origin/${base}`;
  if (/^[\w.-]+$/.test(base) && resolves(origin)) excludedBases.push(origin);
  const range = ["HEAD", "--not", ...excludedBases];
  const intro = gitRun(["log", "--first-parent", "--reverse", "--diff-filter=A", "--format=%H", ...range, "--", spec], root);
  const specIntro = intro.ok && intro.stdout.split("\n")[0];
  if (!specIntro) return [];
  if (resolves(`${specIntro}^`)) range.push(`${specIntro}^`);
  const log = gitRun(["log", "--first-parent", "--no-merges", "--format=%s%x00%(trailers)%x00", ...range], root, void 0, { raw: true });
  if (!log.ok) return [];
  return Array.from(log.stdout.matchAll(/([^\0]*)\0([^\0]*)\0/g), ([, subject, trailers]) => ({ subject: subject.trim(), trailers: trailers.split(/\r?\n/) }));
}
function runTickets(vcs, record, base) {
  const read = (args, options) => {
    const result = gitRun(args, vcs.root, void 0, options);
    return result.ok ? result.stdout : "";
  };
  const specPath = record.spec ?? "";
  const specText = specPath && read(["cat-file", "blob", `HEAD:${specPath}`], { raw: true });
  const branch = record.branch ?? read(["branch", "--show-current"]);
  const commits = specPath ? runCommits(vcs.root, specPath, base) : [];
  return extractRunTickets({ specText, specPath, branch, commits, ...readTrackerPolicy(vcs.root) });
}
var normalized = (legs) => [...new Set(legs.map((leg) => JSON.stringify([leg.repo.toLowerCase(), leg.sha ?? leg.pr])))].sort();
var sameLegs = (record, legs) => JSON.stringify(normalized(record.legs ?? [])) === JSON.stringify(normalized(legs));
function branchBlob(root, path, remote) {
  const local = gitRun(["rev-parse", "--verify", TELEMETRY_REF], root);
  const tracking = trackingRef(remote ?? "origin");
  const fetched = local.ok && gitRun(["merge-base", "--is-ancestor", TELEMETRY_REF, tracking], root).ok;
  const ref = !local.ok || fetched ? tracking : TELEMETRY_REF;
  const blob = gitRun(["show", `${ref}:${path}`], root, void 0, { raw: true });
  return blob.ok ? blob.stdout : void 0;
}
async function seal(vcs, rec, o) {
  const abs = rec;
  const path = `${o.repo}/gauntlet/${toPosix(relative2(o.store, rec))}`;
  if (!existsSync3(abs)) {
    const sync2 = syncTelemetryBranch(vcs.root, /* @__PURE__ */ new Map(), o.remote);
    const stored2 = parseRecord(branchBlob(vcs.root, path, o.remote) ?? "");
    if (stored2?.status !== "shipped") return console.log("no telemetry run");
    if (!sameLegs(stored2, o.legs)) fail(1, `seal legs differ: stored ${JSON.stringify(stored2.legs ?? [])}; supplied ${JSON.stringify(o.legs)}`);
    return console.log(sync2.ok ? `already sealed ${rec}` : `telemetry: not pushed (${sync2.reason}); record kept at ${path}`);
  }
  const prior = readFileSync2(abs, "utf8");
  const parsed = parseRecord(prior);
  if (!parsed) return console.log(`telemetry: skipped (unparseable record ${rec})`);
  if (parsed.status !== "in_progress" && !sameLegs(parsed, o.legs)) {
    fail(1, `seal legs differ: stored ${JSON.stringify(parsed.legs ?? [])}; supplied ${JSON.stringify(o.legs)}`);
  }
  if (parsed.status === "in_progress") {
    const now = isoNow();
    parsed.repo = o.repo;
    parsed.tickets = runTickets(vcs, parsed, o.base);
    if (o.legs.length) parsed.legs = o.legs;
    parsed.status = "shipped";
    parsed.shipped_at = now;
    parsed.events.push({ ts: now, session: parsed.sessions.at(-1) ?? "seal", phase: "ship", kind: "ship", option: o.option });
    const out = await computeShipDiff(vcs, { spec: parsed.spec, dir: o.dir, buckets: o.buckets, base: o.base, planDirs: o.planDirs });
    if (out.warning) parsed.events.push({ ts: now, session: parsed.sessions.at(-1) ?? "seal", phase: "ship", kind: "warning", message: out.warning });
    parsed.derived.diff = out.diff;
    parsed.derived.modified_files = out.modified_files;
    const marked = [];
    for (const path2 of out.modified_files ?? []) {
      if (!isSpecPath(path2, o.specDirs) || repoRelativeToolPath(vcs.root, vcs.root, path2) !== path2) continue;
      const file = gitRun(["cat-file", "blob", `HEAD:${path2}`], vcs.root, void 0, { raw: true });
      if (file.ok && isSupersededByBanner(file.stdout, parsed.spec)) marked.push(path2);
    }
    if (marked.length) parsed.supersedes = [.../* @__PURE__ */ new Set([...Array.isArray(parsed.supersedes) ? parsed.supersedes : [], ...marked])];
    parsed.derived = derive(parsed, now);
    writeFileSync(abs, serializeRecord(parsed));
  }
  const bytes = readFileSync2(abs, "utf8");
  const storedBytes = branchBlob(vcs.root, path, o.remote);
  const stored = parseRecord(storedBytes ?? "");
  const already = stored?.status === "shipped" && sameLegs(stored, o.legs) && storedBytes === bytes;
  const sync = syncTelemetryBranch(vcs.root, /* @__PURE__ */ new Map([[path, bytes]]), o.remote);
  if (sync.committed) unlinkSync(abs);
  if (!sync.ok) return console.log(`telemetry: not pushed (${sync.reason}); record kept at ${sync.committed ? path : rec}`);
  console.log(`${already ? "already sealed" : "sealed"} ${rec}`);
}
async function main() {
  const opts = parseArgs(process2.argv.slice(2));
  const vcs = existsSync3(opts.worktree) ? vcsFor(opts.worktree) : void 0;
  if (!vcs) fail(1, "not a git or jj checkout");
  const root = vcs.root;
  let rel;
  if (opts.spec) {
    const specAbs = isAbsolute2(opts.spec) && existsSync3(opts.spec) ? realpathSync2(opts.spec) : opts.spec;
    rel = repoRelativeToolPath(root, root, specAbs);
    if (!rel) usage();
  }
  const { telemetry, planDirs, specDirs } = settings(root);
  if (telemetry.warning) process2.stderr.write(`warning: ${telemetry.warning}
`);
  if (!telemetry.enabled) return console.log("telemetry disabled");
  if (vcs.kind === "jj") return console.log("telemetry: not pushed (jj workspace: no git remote)");
  if (opts.migrateBranch || opts.retireBranch || opts.migrateRecords) {
    try {
      return migrateRef(root, telemetry.remote, opts);
    } catch (error) {
      fail(1, error.message);
    }
  }
  const dir = DEFAULT_TELEMETRY_DIR;
  if (opts.migrate === void 0 && !validateBase(vcs, opts.base)) fail(1, `no base ref ${opts.base}`);
  const store = telemetryDir(root);
  const repo = telemetryRepo(root);
  if (!store) {
    process2.stderr.write("warning: telemetry needs a git store\n");
    return;
  }
  if (opts.migrate !== void 0) return migrate(root, resolve3(opts.worktree, opts.migrate), repo, telemetry.remote);
  const o = { legs: opts.legs, option: opts.option, base: opts.base, dir, buckets: telemetry.buckets, planDirs, specDirs, repo, remote: telemetry.remote, store };
  if (opts.spec) return seal(vcs, recordPathFor(store, rel), o);
  const diff = changedNames(vcs, opts.base);
  if (!diff.ok) fail(1, `${vcs.kind} diff failed: ${diff.stderr}`);
  const changed = new Set(diff.stdout.split("\n").filter(Boolean));
  const records = [...changed].filter((path) => isSpecPath(path, specDirs)).map((path) => recordPathFor(store, path)).sort();
  if (records.length === 0) return console.log("no telemetry run");
  for (const rec of records) await seal(vcs, rec, o);
}
await main().catch((error) => {
  process2.stderr.write(`warning: telemetry: not pushed (${error.message})
`);
});
