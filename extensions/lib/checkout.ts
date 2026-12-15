// One checkout resolver for every extension that needs "which git checkout owns this
// path" (#37): plan_check, the settings loader, Guard 2, telemetry. `--path-format=absolute`
// (git >= 2.31) makes git-dir and common-dir comparable as strings from any subdirectory.
// A plain (non-colocated) jj checkout has no .git for rev-parse, so when git fails the
// resolver falls back to `jj root`; colocated jj repos still resolve through git first.
// checkoutOfSync is the same resolution for sync callers (the settings loader).
import { execFileSync } from "node:child_process";
import { existsSync, realpathSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { readSharedSection } from "./overrides.ts";

export type GitResult = { code: number; stdout: string };
// `via` records which binary resolved the checkout, so callers with git-only follow-ups
// (telemetry's checkpoint commit) can skip them in a plain jj workspace.
export type Checkout = { toplevel: string; isPrimary: boolean; via: "git" | "jj" };
export type ActiveCheckout = { path: string; branch: string | null; isPrimary: boolean };
export type PrimaryCheckout = { path: string; branch: string | null };
type ResolvedCheckout = { toplevel: string; isPrimary: boolean };

export const CHECKOUT_ARGS = ["rev-parse", "--path-format=absolute", "--show-toplevel", "--git-dir", "--git-common-dir"];

const stripTrailingNewline = (s: string): string => s.replace(/\r?\n$/, "");

const parseGitPath = (r: GitResult): string | undefined => {
  if (r.code !== 0) return undefined;
  const value = stripTrailingNewline(r.stdout);
  return value || undefined;
};

const checkoutPartArgs = (flag: string): string[] => ["rev-parse", "--path-format=absolute", flag];

// isPrimary = gitDir === commonDir (both absolute thanks to --path-format).
export function parseCheckout(r: GitResult): ResolvedCheckout | undefined {
  if (r.code !== 0) return undefined;
  const lines = stripTrailingNewline(r.stdout).split(/\r?\n/);
  if (lines.length !== 3 || !lines[0]) return undefined;
  return { toplevel: lines[0], isPrimary: lines[1] === lines[2] };
}

const isDir = (p: string): boolean => {
  try {
    return statSync(p).isDirectory();
  } catch {
    return false;
  }
};

// Nearest existing directory at or above absPath: the path itself when it is a directory,
// else its dirname, walking up. Covers the first write into a not-yet-existing doc/specs/.
export function nearestExistingDir(absPath: string): string {
  let p = absPath;
  while (!(existsSync(p) && isDir(p))) {
    const parent = dirname(p);
    if (parent === p) return p;
    p = parent;
  }
  return p;
}

export const JJ_ROOT_ARGS = ["root"];

// Added jj workspaces keep .jj/repo as a pointer file into the main repo; the primary
// checkout keeps it as the real directory.
function parseJjRoot(r: GitResult): ResolvedCheckout | undefined {
  if (r.code !== 0) return undefined;
  const toplevel = stripTrailingNewline(r.stdout);
  if (!toplevel) return undefined;
  return { toplevel, isPrimary: isDir(join(toplevel, ".jj", "repo")) };
}

export async function checkoutOf(
  absPath: string,
  git: (args: string[], cwd: string) => GitResult | Promise<GitResult>,
  jj: (args: string[], cwd: string) => GitResult | Promise<GitResult> = jjSync,
): Promise<Checkout | undefined> {
  const cwd = nearestExistingDir(absPath);
  const r = await git(CHECKOUT_ARGS, cwd);
  const g = parseCheckout(r);
  if (g) return { ...g, via: "git" };
  if (r.code === 0) {
    const toplevel = parseGitPath(await git(checkoutPartArgs("--show-toplevel"), cwd));
    const gitDir = toplevel ? parseGitPath(await git(checkoutPartArgs("--git-dir"), cwd)) : undefined;
    const commonDir = gitDir ? parseGitPath(await git(checkoutPartArgs("--git-common-dir"), cwd)) : undefined;
    if (toplevel && gitDir && commonDir) return { toplevel, isPrimary: gitDir === commonDir, via: "git" };
  }
  const j = parseJjRoot(await jj(JJ_ROOT_ARGS, cwd));
  return j ? { ...j, via: "jj" } : undefined;
}

// Same git-then-jj resolution for sync callers; either side injectable for tests.
export function checkoutOfSync(
  absPath: string,
  git: (args: string[], cwd: string) => GitResult = gitSync,
  jj: (args: string[], cwd: string) => GitResult = jjSync,
): Checkout | undefined {
  const cwd = nearestExistingDir(absPath);
  const r = git(CHECKOUT_ARGS, cwd);
  const g = parseCheckout(r);
  if (g) return { ...g, via: "git" };
  if (r.code === 0) {
    const toplevel = parseGitPath(git(checkoutPartArgs("--show-toplevel"), cwd));
    const gitDir = toplevel ? parseGitPath(git(checkoutPartArgs("--git-dir"), cwd)) : undefined;
    const commonDir = gitDir ? parseGitPath(git(checkoutPartArgs("--git-common-dir"), cwd)) : undefined;
    if (toplevel && gitDir && commonDir) return { toplevel, isPrimary: gitDir === commonDir, via: "git" };
  }
  const j = parseJjRoot(jj(JJ_ROOT_ARGS, cwd));
  return j ? { ...j, via: "jj" } : undefined;
}

// Never throws: any failure (not a repo, missing dir, missing binary) is a nonzero code.
const commandSync =
  (bin: string, diagnostic = false) =>
  (args: string[], cwd: string): GitResult & { stderr?: string } => {
    try {
      const stdout = execFileSync(bin, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", diagnostic ? "pipe" : "ignore"], timeout: 5000,
        env: diagnostic ? { ...process.env, LC_ALL: "C" } : undefined });
      return { code: 0, stdout };
    } catch (e) {
      const { status, stderr } = e as { status?: number; stderr?: string };
      return { code: typeof status === "number" ? status : 1, stdout: "", ...(diagnostic && { stderr }) };
    }
  };

export const gitSync = commandSync("git");
export const jjSync = commandSync("jj");

const safeRealpath = (p: string): string => {
  try {
    return realpathSync(p);
  } catch {
    return p;
  }
};

const gitBranch = (cwd: string, git: (args: string[], cwd: string) => GitResult): string | null => {
  const r = git(["branch", "--show-current"], cwd);
  if (r.code !== 0) return null;
  const branch = r.stdout.trim();
  return branch || null;
};

const firstPorcelainWorktree = (r: GitResult): string | undefined => {
  if (r.code !== 0) return undefined;
  const sep = r.stdout.includes("\0") ? "\0" : /\r?\n/;
  for (const record of r.stdout.split(sep)) {
    if (record.startsWith("worktree ")) {
      const p = record.slice("worktree ".length);
      if (p) return p;
    }
  }
  return undefined;
};

export function resolveActiveCheckout(
  targetPath: string,
  git: (args: string[], cwd: string) => GitResult = gitSync,
  jj: (args: string[], cwd: string) => GitResult = jjSync,
): ActiveCheckout | null {
  if (!isDir(targetPath)) return null;
  const canonicalTarget = safeRealpath(targetPath);
  const checkout = checkoutOfSync(canonicalTarget, git, jj);
  if (!checkout) return null;
  const path = safeRealpath(checkout.toplevel);
  const branch = checkout.via === "git" ? gitBranch(path, git) : null;
  return { path, branch, isPrimary: checkout.isPrimary };
}

export function resolvePrimaryCheckout(
  sessionCwd: string,
  git: (args: string[], cwd: string) => GitResult = gitSync,
  jj: (args: string[], cwd: string) => GitResult = jjSync,
): PrimaryCheckout {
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

export function parseCloneUrl(value: string): { name: string; identity: string } | null {
  if (/\s|\\/.test(value)) return null;
  let host: string, path: string;
  if (/^(ssh|https?|git):\/\//.test(value)) {
    if (/^\w+:\/\/\//.test(value)) return null;
    try {
      const url = new URL(value);
      host = url.hostname;
      path = url.pathname.slice(1);
      if (url.search || url.hash) return null;
    } catch { return null; }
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

export interface SiblingResolution {
  line: string;
  url: string;
  name?: string;
  identity?: string;
  path?: string;
  status: "found" | "invalid-config" | "not-found" | "not-a-checkout" | "no-origin" | "unparseable-origin" | "wrong-repo" | "equals-home";
}

export function resolveDeclaredSiblings(primary: string): SiblingResolution[] {
  const section = readSharedSection(primary, "siblings");
  return [...section.matchAll(/^- sibling:([^\n]*)$/gm)].map(([line, raw]): SiblingResolution => {
    const url = raw.trim();
    const parsed = parseCloneUrl(url);
    if (!parsed) return { line, url, status: "invalid-config" };
    const path = join(dirname(primary), parsed.name);
    const sibling = { line, url, path, ...parsed };
    if (!existsSync(path)) return { ...sibling, status: "not-found" };
    if (safeRealpath(path) === safeRealpath(primary)) return { ...sibling, status: "equals-home" };
    const top = parseGitPath(gitSync(["rev-parse", "--show-toplevel"], path));
    if (top !== safeRealpath(path)) return { ...sibling, status: "not-a-checkout" };
    const origin = gitSync(["config", "--get", "remote.origin.url"], path);
    if (origin.code !== 0) return { ...sibling, status: "no-origin" };
    const actual = parseCloneUrl(origin.stdout.trim());
    return { ...sibling, status: !actual ? "unparseable-origin" : actual.identity === parsed.identity ? "found" : "wrong-repo" };
  });
}

export type RepoTarget =
  | { kind: "git" | "jj"; root: string; primary: string; source: "cwd" | "explicit" | "sibling" }
  | { kind: "dir"; path: string; source: "explicit" };

const probeGit = commandSync("git", true);

export function resolveRepoTargets({ cwd, rawPaths, includeCwdWhenExplicit = true, includeJj = false }: {
  cwd: string; rawPaths: string[]; includeCwdWhenExplicit?: boolean; includeJj?: boolean;
}): { targets: RepoTarget[]; warnings: string[] } {
  const targets: RepoTarget[] = [];
  const warnings: string[] = [];
  const seen = new Set<string>();
  const add = (path: string, source: RepoTarget["source"]) => {
    if (!existsSync(path)) return void warnings.push(`${path}: not found`);
    if (!isDir(path)) return void warnings.push(`${path}: not a directory`);
    let outside = false;
    const co = checkoutOfSync(path, (args, dir) => {
      const result = probeGit(args, dir);
      outside = result.code === 128 && /^fatal: not a git repository \(or any (?:of the )?parent/.test(result.stderr ?? "");
      return result;
    });
    if (co?.via === "jj" && includeJj) {
      const root = safeRealpath(co.toplevel);
      if (!seen.has(root)) targets.push({ kind: "jj", root, primary: root, source });
      seen.add(root);
      return root;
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
    try { primary = resolvePrimaryCheckout(root).path || root; } catch { /* Use the known toplevel. */ }
    primary = safeRealpath(primary);
    if (!seen.has(primary)) targets.push({ kind: "git", root, primary, source });
    seen.add(primary);
    return primary;
  };
  const home = includeCwdWhenExplicit || !rawPaths.length ? add(cwd, "cwd") : undefined;
  if (home && !rawPaths.length) {
    for (const sibling of resolveDeclaredSiblings(home)) {
      if (sibling.status === "found") add(sibling.path!, "sibling");
      else warnings.push(`${sibling.line}: ${sibling.status}`);
    }
  }
  for (const raw of rawPaths) {
    const paths = existsSync(resolve(cwd, raw)) ? [raw] : raw.split(",").map(p => p.trim()).filter(Boolean);
    for (const path of paths) add(resolve(cwd, path), "explicit");
  }
  return { targets, warnings };
}
