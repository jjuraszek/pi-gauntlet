import { lstatSync, readFileSync, readlinkSync, realpathSync, statSync } from "node:fs";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { OVERRIDE_LOCATIONS } from "./overrides.ts";
import { gitRun } from "./vcs.ts";

interface WalkOptions {
  worktree: string;
  rev?: string;
  paths?: string[];
  diffRange?: string;
  existingRules?: string[];
  linkFrom?: string[];
  includeOverrides?: boolean;
  includeReview?: boolean;
  includeReadme?: boolean;
  includePlainPaths?: boolean;
  includeEntries?: boolean;
  excludeNames?: string[];
}

type Entry = { path: string; kind: "file" | "directory" | "other" };
type Source = {
  lookup(path: string): Entry | "blocked" | undefined;
  read(path: string): string;
};

const outside = (path: string) => posix.isAbsolute(path) || path === ".." || path.startsWith("../");

function checkoutSource(worktree: string): Source {
  const root = realpathSync(worktree);
  const repoRelative = (file: string) => relative(root, file).split(sep).join("/");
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
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "ELOOP") return "blocked";
        if (code === "ENOTDIR") return;
        if (code !== "ENOENT") throw error;
        if (!lstatSync(candidate, { throwIfNoEntry: false })?.isSymbolicLink()) return;
        const target = resolve(realpathSync(dirname(candidate)), readlinkSync(candidate));
        if (outside(repoRelative(target))) return "blocked";
      }
    },
    read: path => readFileSync(join(root, path), "utf8"),
  };
}

function git(worktree: string, ...args: string[]) {
  const result = gitRun(args, worktree, undefined, { raw: true, env: { GIT_NO_LAZY_FETCH: "1" } });
  if (!result.ok) throw Error(`git ${args.join(" ")}: ${result.stderr}`);
  return result.stdout;
}

function revisionSource(worktree: string, rev: string): Source {
  if (!rev || rev.startsWith("-") || rev.includes(":")) throw Error(`Invalid --rev: ${rev}`);
  const read = (path: string) => git(worktree, "show", `${rev}:${path}`, "--");
  const directories = new Map<string, Map<string, string>>();
  function modes(dir: string) {
    let entries = directories.get(dir);
    if (!entries) {
      entries = new Map();
      const listing = git(worktree, "ls-tree", "-z", dir ? `${rev}:${dir}` : rev);
      for (const line of listing.split("\0")) {
        if (line) entries.set(line.slice(line.indexOf("\t") + 1), line.slice(0, 6));
      }
      directories.set(dir, entries);
    }
    return entries;
  }
  return {
    read,
    lookup(path) {
      const pending = path.split("/");
      const resolved: string[] = [];
      let hops = 0;
      while (pending.length) {
        const name = pending.shift()!;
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
    },
  };
}

// Match complete examples and images so neither their links nor plain path text leak out.
const code = /(?<ticks>(?<!`)`+(?!`))(?<span>[\s\S]*?)(?<!`)\k<ticks>(?!`)/;
const inline = /(?<image>!?)\[[^\]\n]*\]\(\s*(?:<(?<angle>[^<>\n]+)>|(?<dest>(?:[^\s<>()]|\([^()\s]*\))+))(?:\s+(?:"[^"\n]*"|'[^'\n]*'|\([^()\n]*\)))?\s*\)/;
const plain = /(?<![\w./:#?=-])(?<path>[\p{L}\p{N}_./-]+\.md)(?![\w/-])/;

function* links(text: string, dir: string, includePlain: boolean) {
  const quote = /^ {0,3}> ?/;
  const item = /^ {0,3}(?:[-+*]|\d{1,9}[.)]) {1,4}(?! )/;
  const containers: RegExp[] = [];
  let fence: string | undefined;
  const prose = text.split(/\r\n?|\n/).map(line => {
    // A fence ends with its enclosing item or quote, even without a closing delimiter.
    for (const [depth, continuation] of containers.entries()) {
      const prefix = continuation.exec(line);
      if (!prefix) {
        containers.length = depth;
        fence = undefined;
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
      if (marker?.[1].startsWith(fence) && /^[ \t]*$/.test(marker[2])) fence = undefined;
      return "";
    }
    if (marker && (marker[1][0] === "~" || !marker[2].includes("`"))) {
      fence = marker[1];
      return "";
    }
    return line;
  }).join("\n").replace(/^ {0,3}\[[^\]\n]+\]:.*$/gm, "");
  const tokens = new RegExp([code, inline, ...(includePlain ? [plain] : [])].map(re => re.source).join("|"), "gu");
  for (const match of prose.matchAll(tokens)) {
    const { span, image, angle, dest, path } = match.groups!;
    if (span !== undefined || path) {
      const target = path ?? span.trim();
      if (includePlain && /^[^\s:`<>]+\.md$/.test(target)) yield { dir: "", target };
    } else if (!image) {
      const target = (angle ?? dest).split(/[?#]/, 1)[0];
      if (target && !/^(?:[a-z][\w+.-]*:|\/\/)/i.test(target)) yield { dir, target };
    }
  }
}

const guides = ["AGENTS.md", "CLAUDE.md", "ARCHITECTURE.md"];

export function walkRules(options: WalkOptions) {
  const { worktree, rev, diffRange, linkFrom = ["AGENTS.md", "CLAUDE.md"] } = options;
  const source = rev === undefined ? checkoutSource(worktree) : revisionSource(worktree, rev);
  const paths = [...(options.paths ?? [])];
  if (diffRange !== undefined) {
    // A single ref compares against the working tree, not a second Git object.
    if (!diffRange || diffRange.startsWith("-") || (rev !== undefined && !diffRange.includes(".."))) {
      throw Error(`Invalid --diff range: ${diffRange}. Use base..head or base...head.`);
    }
    const diff = git(worktree, "diff", "--no-renames", "--name-only", "-z", diffRange, "--");
    for (const path of diff.split("\0")) if (path) paths.push(path);
  }
  const rules = new Map<string, { path: string; kind: "guide" | "linked"; governingDirs: string[] }>();
  const agents = new Set<string>();
  const architecture = new Set<string>();
  const missing = new Set<string>();
  const scanned = new Map<string, { dir: string; target: string }[]>();
  const exclusions = new Set(options.excludeNames?.map(name => name.toLowerCase()));
  const excluded = (path: string) => exclusions.has(path.toLowerCase()) || exclusions.has(posix.basename(path).toLowerCase());
  function optional(path: string) {
    const entry = source.lookup(path);
    if (!entry || entry === "blocked" || entry.kind !== "file") return;
    // Keep the identity of an excluded rubric, and stop at the first overrides file even when excluded.
    return { canonical: entry.path, admitted: excluded(path) || excluded(entry.path) ? null : entry.path };
  }
  const rubric = optional("REVIEW.md");
  const review = rubric?.admitted ?? null;
  const isRubric = (path: string) => posix.basename(path) === "REVIEW.md" || path === rubric?.canonical;

  function admit(dir: string, target: string, guide = false, governingDir = dir || ".") {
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

  function scan(name: string, path: string, governingDir = ".") {
    if (!linkFrom.includes(name)) return;
    // Resolve links relative to the canonical file, but apply them in each guide's directory.
    let targets = scanned.get(path);
    if (!targets) {
      targets = [...links(source.read(path), posix.dirname(path), !!options.includePlainPaths)];
      scanned.set(path, targets);
    }
    for (const link of targets) admit(link.dir, link.target, false, governingDir);
  }

  const dirs = new Set([""]);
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

  function admitted(entry: ReturnType<typeof optional>) {
    if (!entry || (rubric && !review && isRubric(entry.canonical))) return null;
    return entry.admitted;
  }

  const readme = options.includeReadme ? admitted(optional("README.md")) : null;
  if (options.includeReview && review) scan("REVIEW.md", review);
  if (readme && !isRubric(readme)) scan("README.md", readme);
  const overrides = options.includeOverrides ? admitted(OVERRIDE_LOCATIONS.values().map(optional).find(Boolean)) : null;

  function orderedEntries() {
    // Links can reach a guide before its directory is walked. Assign provenance in tier order.
    const tiers = [
      ["review", [options.includeReview ? review : null]],
      ["agents", agents],
      ["architecture", architecture],
      ["readme", [readme]],
      ["link", rules.keys()],
      ["overrides", [overrides]],
    ] as const;
    const entries = new Map<string, typeof tiers[number][0]>();
    for (const [kind, paths] of tiers) {
      for (const path of paths) if (path && !entries.has(path)) entries.set(path, kind);
    }
    return Array.from(entries, ([path, kind]) => ({ path, kind }));
  }

  return {
    mode: rev === undefined ? "checkout" : "rev", rev: rev ?? null, pathsUnresolved: !paths.length,
    rules: [...rules.keys()],
    entries: options.includeEntries ? orderedEntries() : [...rules.values()],
    missing: [...missing],
    ...(options.includeOverrides && { overrides }),
    ...(options.includeReview && { review }),
    ...(options.includeReadme && { readme }),
  };
}
