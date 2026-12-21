#!/usr/bin/env node

// src/bins/gauntlet-rules-walk.mjs
import { readFileSync as readFileSync2, statSync as statSync2 } from "node:fs";
import { posix as posix2 } from "node:path";
import { parseArgs } from "node:util";

// extensions/lib/rules-walk.ts
import { lstatSync, readFileSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";

// extensions/lib/overrides.ts
var locations = [".pi/gauntlet.md", "gauntlet.md", "doc/gauntlet.md"];

// extensions/lib/vcs.ts
import { spawnSync } from "node:child_process";

// extensions/lib/checkout.ts
import { execFileSync } from "node:child_process";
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

// extensions/lib/rules-walk.ts
var outside = (path) => posix.isAbsolute(path) || path === ".." || path.startsWith("../");
function checkoutSource(worktree) {
  const root = realpathSync(worktree);
  const repoRelative = (file) => relative(root, file).split(sep).join("/");
  if (!statSync(root).isDirectory()) throw Error(`Not a worktree directory: ${worktree}`);
  return {
    lookup(path) {
      const candidate = join(root, path);
      try {
        const file = realpathSync(candidate);
        const canonical = repoRelative(file);
        if (outside(canonical)) return "blocked";
        const stat = statSync(file);
        return { path: canonical, kind: stat.isFile() ? "file" : stat.isDirectory() ? "directory" : "other" };
      } catch (error) {
        const code2 = error.code;
        if (code2 === "ELOOP") return "blocked";
        if (code2 === "ENOTDIR") return;
        if (code2 !== "ENOENT") throw error;
        if (!lstatSync(candidate, { throwIfNoEntry: false })?.isSymbolicLink()) return;
        const target = resolve(realpathSync(dirname(candidate)), readlinkSync(candidate));
        if (outside(repoRelative(target))) return "blocked";
      }
    },
    read: (path) => readFileSync(join(root, path), "utf8")
  };
}
function git(worktree, ...args) {
  const result = gitRun(args, worktree, void 0, { raw: true, env: { GIT_NO_LAZY_FETCH: "1" } });
  if (!result.ok) throw Error(`git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout;
}
function revisionSource(worktree, rev) {
  if (!rev || rev.startsWith("-") || rev.includes(":")) throw Error(`Invalid --rev: ${rev}`);
  const read = (path) => git(worktree, "show", `${rev}:${path}`, "--");
  const directories = /* @__PURE__ */ new Map();
  function modes(dir) {
    let entries = directories.get(dir);
    if (!entries) {
      entries = /* @__PURE__ */ new Map();
      const listing = git(worktree, "ls-tree", "-z", dir ? `${rev}:${dir}` : rev);
      for (const line of listing.split("\0")) {
        if (line) entries.set(line.slice(line.indexOf("	") + 1), line.slice(0, 6));
      }
      directories.set(dir, entries);
    }
    return entries;
  }
  return {
    read,
    lookup(path) {
      const pending = path.split("/");
      const resolved = [];
      let hops = 0;
      while (pending.length) {
        const name = pending.shift();
        if (!name || name === ".") continue;
        if (name === "..") {
          if (!resolved.pop()) return "blocked";
          continue;
        }
        const dir = resolved.join("/");
        const mode = modes(dir).get(name);
        if (!mode) return;
        if (mode === "120000") {
          if (++hops > 16) return "blocked";
          const target = read(posix.join(dir, name));
          if (posix.isAbsolute(target)) return "blocked";
          pending.unshift(...target.split("/"));
        } else if (mode === "040000") {
          resolved.push(name);
        } else {
          if (pending.length) return;
          return { path: posix.join(dir, name), kind: mode.startsWith("100") ? "file" : "other" };
        }
      }
      return { path: resolved.join("/"), kind: "directory" };
    }
  };
}
var code = /(?<ticks>(?<!`)`+(?!`))(?<span>[\s\S]*?)(?<!`)\k<ticks>(?!`)/;
var inline = /(?<image>!?)\[[^\]\n]*\]\(\s*(?:<(?<angle>[^<>\n]+)>|(?<dest>(?:[^\s<>()]|\([^()\s]*\))+))(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?\s*\)/;
var plain = /(?<![\w./:#?=-])(?<path>[\p{L}\p{N}_./-]+\.md)(?![\w/-])/;
function* links(text, dir, includePlain) {
  const quote = /^ {0,3}> ?/;
  const item = /^ {0,3}(?:[-+*]|\d{1,9}[.)]) {1,4}(?! )/;
  const containers = [];
  let fence;
  const prose = text.split(/\r\n?|\n/).map((line) => {
    for (const [depth, continuation] of containers.entries()) {
      const prefix = continuation.exec(line);
      if (!prefix) {
        containers.length = depth;
        fence = void 0;
        break;
      }
      line = line.slice(prefix[0].length);
    }
    while (!fence) {
      const prefix = quote.exec(line)?.[0] ?? item.exec(line)?.[0];
      if (!prefix) break;
      containers.push(prefix.includes(">") ? quote : new RegExp(`^ {${prefix.length}}|^[ \\t]*$`));
      line = line.slice(prefix.length);
    }
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      if (marker?.[1].startsWith(fence) && /^[ \t]*$/.test(marker[2])) fence = void 0;
      return "";
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      return "";
    }
    return line;
  }).join("\n").replace(/^ {0,3}\[[^\]\n]+\]:.*$/gm, "");
  const tokens = new RegExp([code, inline, ...includePlain ? [plain] : []].map((re) => re.source).join("|"), "gu");
  for (const match of prose.matchAll(tokens)) {
    const { span, image, angle, dest, path } = match.groups;
    if (span !== void 0 || path) {
      const target = path ?? span.trim();
      if (includePlain && /^[^\s:`<>]+\.md$/.test(target)) yield { dir: "", target };
    } else if (!image) {
      const target = (angle ?? dest).split(/[?#]/, 1)[0];
      if (target && !/^(?:[a-z][\w+.-]*:|\/\/)/i.test(target)) yield { dir, target };
    }
  }
}
var guides = ["AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md"];
function walkRules(options) {
  const { worktree, rev, diffRange, linkFrom = ["AGENTS.md", "CLAUDE.md"] } = options;
  const source = rev === void 0 ? checkoutSource(worktree) : revisionSource(worktree, rev);
  const paths = [...options.paths ?? []];
  if (diffRange !== void 0) {
    if (!diffRange || diffRange.startsWith("-") || rev !== void 0 && !diffRange.includes("..")) {
      throw Error(`Invalid --diff range: ${diffRange}. Use base..head or base...head.`);
    }
    const diff = git(worktree, "diff", "--no-renames", "--name-only", "-z", diffRange, "--");
    for (const path of diff.split("\0")) if (path) paths.push(path);
  }
  const rules = /* @__PURE__ */ new Map();
  const agents = /* @__PURE__ */ new Set();
  const architecture = /* @__PURE__ */ new Set();
  const missing = /* @__PURE__ */ new Set();
  const scanned = /* @__PURE__ */ new Map();
  const exclusions = new Set(options.excludeNames?.map((name) => name.toLowerCase()));
  const excluded = (path) => exclusions.has(path.toLowerCase()) || exclusions.has(posix.basename(path).toLowerCase());
  function optional(path) {
    const entry = source.lookup(path);
    if (!entry || entry === "blocked" || entry.kind !== "file") return;
    return { canonical: entry.path, admitted: excluded(path) || excluded(entry.path) ? null : entry.path };
  }
  const rubric = optional("REVIEW.md");
  const review = rubric?.admitted ?? null;
  const isRubric = (path) => posix.basename(path) === "REVIEW.md" || path === rubric?.canonical;
  function admit(dir, target, guide = false, governingDir = dir || ".") {
    if (!target.endsWith(".md")) return;
    const path = posix.isAbsolute(target) ? target : posix.join(dir, target);
    if (excluded(path) || isRubric(path)) return;
    if (outside(path)) {
      missing.add(target);
      return;
    }
    const entry = source.lookup(path);
    if (!entry || entry === "blocked") {
      if (!guide || entry === "blocked") missing.add(path);
      return;
    }
    if (entry.kind !== "file" || !entry.path.endsWith(".md") || excluded(entry.path) || isRubric(entry.path)) return;
    const rule = rules.get(entry.path);
    if (rule) {
      if (guide) rule.kind = "guide";
      if (!rule.governingDirs.includes(governingDir)) rule.governingDirs.push(governingDir);
    } else {
      rules.set(entry.path, { path: entry.path, kind: guide ? "guide" : "linked", governingDirs: [governingDir] });
    }
    if (guide) {
      if (options.includeEntries) (target === "ARCHITECTURE.md" ? architecture : agents).add(entry.path);
      scan(target, entry.path, governingDir);
    }
  }
  function scan(name, path, governingDir = ".") {
    if (!linkFrom.includes(name)) return;
    let targets = scanned.get(path);
    if (!targets) {
      targets = [...links(source.read(path), posix.dirname(path), !!options.includePlainPaths)];
      scanned.set(path, targets);
    }
    for (const link of targets) admit(link.dir, link.target, false, governingDir);
  }
  const dirs = /* @__PURE__ */ new Set([""]);
  for (const input of paths) {
    const path = posix.normalize(input);
    if (outside(path)) continue;
    let dir = "";
    for (const part of path.split("/")) {
      dir = posix.join(dir, part);
      if (dirs.has(dir)) continue;
      const entry = source.lookup(dir);
      if (!entry || entry === "blocked" || entry.kind !== "directory") break;
      dirs.add(dir);
    }
  }
  for (const dir of dirs) {
    for (const name of guides) admit(dir, name, true);
  }
  for (const rule of options.existingRules ?? []) {
    if (rule.startsWith("missing: ")) {
      const path = rule.slice("missing: ".length);
      if (!excluded(path)) missing.add(path);
    } else if (rule !== "root only - paths unresolved") admit("", rule);
  }
  function admitted(entry) {
    if (!entry || rubric && !review && isRubric(entry.canonical)) return null;
    return entry.admitted;
  }
  const readme = options.includeReadme ? admitted(optional("README.md")) : null;
  if (options.includeReview && review) scan("REVIEW.md", review);
  if (readme && !isRubric(readme)) scan("README.md", readme);
  const overrides = options.includeOverrides ? admitted(locations.values().map(optional).find(Boolean)) : null;
  function orderedEntries() {
    const tiers2 = [
      ["review", [options.includeReview ? review : null]],
      ["agents", agents],
      ["architecture", architecture],
      ["readme", [readme]],
      ["link", rules.keys()],
      ["overrides", [overrides]]
    ];
    const entries = /* @__PURE__ */ new Map();
    for (const [kind, paths2] of tiers2) {
      for (const path of paths2) if (path && !entries.has(path)) entries.set(path, kind);
    }
    return Array.from(entries, ([path, kind]) => ({ path, kind }));
  }
  return {
    mode: rev === void 0 ? "checkout" : "rev",
    rev: rev ?? null,
    pathsUnresolved: !paths.length,
    rules: [...rules.keys()],
    entries: options.includeEntries ? orderedEntries() : [...rules.values()],
    missing: [...missing],
    ...options.includeOverrides && { overrides },
    ...options.includeReview && { review },
    ...options.includeReadme && { readme }
  };
}

// src/bins/gauntlet-rules-walk.mjs
var usage = `usage: gauntlet-rules-walk --worktree <dir> [--rev <sha>] [--format lines|json]
  [--path <p> ...] [--paths-file <path>] [--paths-json <path>] [--diff <range>]
  [--existing-rule <p> ...] [--include-overrides] [--include-review] [--include-readme] [--include-entries]
  [--link-from <csv>] [--include-plain-paths] [--exclude-name <name> ...]

Walk the checkout or pinned Git tree from root to each touched directory.
Use one path per line in --paths-file or a JSON array of strings in --paths-json.
Add --include-entries to --format json for source kinds in tier order.
By default follow one documentation
hop from AGENTS.md and CLAUDE.md and print Rules: lines.`;
var guides2 = ["AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md"];
var profiles = {
  hotfix: {
    flags: ["base-sha"],
    usage: "[--base-sha <sha>] [--path <p> ...]",
    options: { linkFrom: guides2, excludeNames: ["REVIEW.md", "review-baseline.md"], includeOverrides: true }
  },
  "ticket-audit": {
    flags: [],
    usage: "[--path <p> ...]",
    options: { linkFrom: [...guides2, "REVIEW.md"], excludeNames: ["review-baseline.md"], includeReview: true }
  },
  housekeeping: {
    flags: ["rev", "selection-json"],
    usage: "[--rev <sha>] (--selection-json <file> | --path <p> ...)",
    options: {
      linkFrom: ["REVIEW.md", ...guides2, "README.md"],
      excludeNames: ["review-baseline.md"],
      includeReview: true,
      includeReadme: true,
      includePlainPaths: true,
      includeOverrides: true,
      includeEntries: true
    }
  }
};
var tiers = { review: 2, agents: 3, architecture: 4, readme: 4, link: 5, overrides: 6 };
function selectionPaths(file) {
  let selection;
  try {
    selection = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(readFileSync2(file)));
  } catch (error) {
    throw Error(`Check --selection-json: ${error.message}`);
  }
  if (!Array.isArray(selection?.files) || !Array.isArray(selection.specs)) {
    throw Error("--selection-json requires files and specs arrays");
  }
  return [...new Set(selection.files.concat(selection.specs))];
}
function walkProfile(values) {
  const { profile, worktree, rev, "base-sha": base, "selection-json": selection } = values;
  if (!Object.hasOwn(profiles, profile)) throw Error(`Use --profile ${Object.keys(profiles).join("|")}`);
  const { flags, usage: usage2, options } = profiles[profile];
  const allowed = ["profile", "worktree", "path", "help", ...flags];
  for (const flag of Object.keys(values)) {
    if (!allowed.includes(flag)) throw Error(`Cannot use --${flag} with --profile ${profile}`);
  }
  if (values.help) return console.log(`usage: gauntlet-rules-walk --profile ${profile} --worktree <dir> ${usage2}`);
  if (!worktree || !statSync2(worktree, { throwIfNoEntry: false })?.isDirectory()) {
    throw Error("--worktree must name an existing directory");
  }
  if (base !== void 0 && !/^[0-9a-fA-F]+$/.test(base)) throw Error("--base-sha must be a commit SHA");
  if (profile === "housekeeping" && selection !== void 0 === values.path.length > 0) {
    throw Error("Use either --selection-json or one or more --path options");
  }
  const paths = selection === void 0 ? values.path : selectionPaths(selection);
  for (const path of paths) {
    const normalized = typeof path === "string" && path && posix2.normalize(path);
    if (!normalized || path.includes("\0") || posix2.isAbsolute(path) || normalized === ".." || normalized.startsWith("../")) {
      throw Error(`${selection === void 0 ? "--path" : "--selection-json"} requires nonempty paths inside --worktree`);
    }
  }
  const diffRange = base === void 0 ? void 0 : `${base}..HEAD`;
  const result = walkRules({ ...options, worktree, paths, rev, diffRange });
  if (profile === "housekeeping") {
    const { mode, rev: rev2, entries, missing, pathsUnresolved } = result;
    const sources = entries.map((entry) => ({ tier: tiers[entry.kind], ...entry }));
    return console.log(JSON.stringify({ mode, rev: rev2, sources, missing, pathsUnresolved }));
  }
  const hotfix = profile === "hotfix";
  const { rules, overrides, review } = result;
  if (overrides && !rules.includes(overrides)) rules.push(overrides);
  if (review) rules.push(review);
  const label = hotfix ? "Rules" : "Rule";
  const lines = (rules.length ? rules : ["none"]).map((path) => `${label}: ${path}`);
  for (const path of result.missing) lines.push(`Missing: ${path}`);
  if (hotfix && result.pathsUnresolved) lines.push("Unresolved: true");
  if (lines.some((line) => /[\r\n]/.test(line))) throw Error("Cannot forward multiline paths; use single-line names");
  console.log(lines.join("\n"));
}
function main() {
  const { values } = parseArgs({ options: {
    help: { type: "boolean", short: "h" },
    worktree: { type: "string" },
    rev: { type: "string" },
    profile: { type: "string" },
    "base-sha": { type: "string" },
    "selection-json": { type: "string" },
    format: { type: "string" },
    path: { type: "string", multiple: true, default: [] },
    "paths-file": { type: "string" },
    "paths-json": { type: "string" },
    diff: { type: "string" },
    "existing-rule": { type: "string", multiple: true },
    "link-from": { type: "string" },
    "include-overrides": { type: "boolean" },
    "include-review": { type: "boolean" },
    "include-readme": { type: "boolean" },
    "include-plain-paths": { type: "boolean" },
    "include-entries": { type: "boolean" },
    "exclude-name": { type: "string", multiple: true }
  } });
  if (values.profile !== void 0) return walkProfile(values);
  for (const flag of ["base-sha", "selection-json"]) {
    if (values[flag] !== void 0) throw Error(`--${flag} requires --profile`);
  }
  if (values.help) return console.log(usage);
  if (!values.worktree) throw Error("--worktree <dir> is required");
  if (!["lines", "json"].includes(values.format ?? "lines")) throw Error("Use --format lines or --format json");
  const paths = values.path;
  if (values["paths-file"] !== void 0) {
    const text = readFileSync2(values["paths-file"], "utf8");
    for (const line of text.split(/\r?\n/)) if (line.trim()) paths.push(line);
  }
  if (values["paths-json"] !== void 0) {
    const selected = JSON.parse(readFileSync2(values["paths-json"], "utf8"));
    if (!Array.isArray(selected) || !selected.every((path) => typeof path === "string")) {
      throw Error("--paths-json requires a JSON array of path strings");
    }
    for (const path of selected) paths.push(path);
  }
  const result = walkRules({
    worktree: values.worktree,
    rev: values.rev,
    paths,
    diffRange: values.diff,
    existingRules: values["existing-rule"],
    linkFrom: values["link-from"]?.split(",").map((name) => name.trim()),
    includeOverrides: values["include-overrides"],
    includeReview: values["include-review"],
    includeReadme: values["include-readme"],
    includePlainPaths: values["include-plain-paths"],
    includeEntries: values["include-entries"],
    excludeNames: values["exclude-name"]
  });
  if (values.format === "json") return console.log(JSON.stringify(result));
  if (result.pathsUnresolved) console.log("Rules: root only - paths unresolved");
  for (const path of result.rules) console.log(`Rules: ${path}`);
  for (const path of result.missing) console.log(`Rules: missing: ${path}`);
  for (const label of ["Overrides", "Review", "Readme"]) {
    const key = label.toLowerCase();
    if (key in result) console.log(`${label}: ${result[key] ?? "none"}`);
  }
}
try {
  main();
} catch (error) {
  console.error(`gauntlet-rules-walk: ${error.message}`);
  process.exitCode = 1;
}
