import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { checkoutOfSync } from "./checkout.ts";
import { readSharedSection } from "./overrides.ts";
import { gitRun } from "./vcs.ts";

export const TELEMETRY_REF = "refs/telemetry/records";

export function trackerRefs(text: string): string[] {
  const tokens = text.match(/https?:\/\/[^\s<>\])]+|[\w.-]+\/[\w.-]+#\d+|#\d+|\b[A-Z][A-Z0-9]*-\d+\b|\bgh-\d+\b/g) ?? [];
  return [...new Set(tokens.map(ref => ref.replace(/[.,;]+$/, ""))
    .filter(ref => !ref.startsWith("http") || /\/(?:issues\/\d+|pull\/\d+|issue\/[A-Z][A-Z0-9]*-\d+)(?:\/[^\s]*)?$/.test(ref))
    .map(ref => ref.startsWith("gh-") ? `#${ref.slice(3)}` : ref))];
}

export function parseTrackerValue(section: string): "linear" | "github" | "none" | undefined {
  const value = /^-[\t ]*tracker:[\t ]*(\S+)[\t ]*$/im.exec(section)?.[1].toLowerCase();
  return value === "linear" || value === "github" || value === "none" ? value : undefined;
}

export function readTrackerPolicy(root: string, fs?: Parameters<typeof readSharedSection>[2]) {
  const top = checkoutOfSync(root)?.toplevel ?? root;
  const tracker = parseTrackerValue(readSharedSection(top, "issue-tracker", fs));
  const repo = telemetryRepo(root).toLowerCase();
  return { tracker, repo: repo.startsWith("local/") ? undefined : repo };
}

const normalizeGh = (ref: string) => ref.replace(/^gh-(\d+)$/i, "#$1");
const linearKey = (ref: string) => ref.startsWith("http")
  ? /\/issue\/([A-Z][A-Z0-9]*-\d+)(?:\/|$)/.exec(ref)?.[1]
  : /^[A-Z][A-Z0-9]*-\d+$/.test(ref) ? ref : undefined;

function bindingRefs(value: string): string[] {
  const refs = (value.match(/[^,\s]+/g) ?? []).map(token => normalizeGh(token.replace(/[.;]+$/, "")));
  // A marker containing prose isn't a list, even if one word looks like a ticket.
  return refs.every(ref => trackerRefs(ref).includes(ref)) ? refs : [];
}

export function extractRunTickets({ specText, specPath, branch, commits, tracker, repo }: {
  specText: string; specPath: string; branch: string;
  commits: { subject: string; trailers: string[] }[];
  tracker?: ReturnType<typeof parseTrackerValue>; repo?: string;
}): string[] {
  if (tracker === "none") return [];
  const refs = [...specText.matchAll(/^\*\*Ticket:\*\*[\t ]*(.+)$/gim)].flatMap(match => trackerRefs(match[1]));
  const branchRef = /^(?:[^/]+\/)?([gG][hH]-\d+|[A-Z][A-Z0-9]*-\d+)(?:[-/]|$)/.exec(branch)?.[1];
  const slug = /^\d{4}-\d{2}-\d{2}-([A-Za-z][A-Za-z0-9]*-\d+)(?:[-.]|$)/.exec(basename(specPath))?.[1];
  if (slug && !/^pr-/i.test(slug)) {
    const upper = slug.toUpperCase();
    const prefix = upper.split("-")[0] + "-";
    if (prefix === "GH-" || slug === upper || [...refs, branchRef ?? ""].some(ref => linearKey(ref)?.startsWith(prefix))) {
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
  return [...new Set(refs.map(normalizeGh))].filter(ref => {
    if (/\/pull\/\d+/.test(ref)) return false;
    const key = linearKey(ref);
    if (key) return tracker !== "github" && !/^(?:L\d+|MOD|PRC|GPT)-\d+$/i.test(key);
    if (tracker === "linear") return false;
    if (/^#\d+$/.test(ref)) return true;
    const target = /^https?:\/\/[^/]+\/(.+?)\/issues\/\d+/.exec(ref)?.[1] ?? /^(.+)#\d+$/.exec(ref)?.[1];
    return !!target && (!repo || target.toLowerCase() === repo.toLowerCase());
  });
}

export function telemetryDir(root: string): string | undefined {
  const result = gitRun(["rev-parse", "--path-format=absolute", "--git-common-dir"], root);
  return result.ok ? join(result.stdout, "gauntlet", "telemetry") : undefined;
}

export function telemetryRepo(root: string): string {
  // Read the configured URL, not get-url's transport rewrite (which may be local).
  const result = gitRun(["config", "--get", "remote.origin.url"], root);
  const match = result.stdout.match(/^(?:https?:\/\/[^/]+\/|ssh:\/\/(?:[^@/]+@)?[^/]+\/|(?:[^@\s]+@)?[^:\s/]+:)(.+)$/);
  const path = match?.[1].replace(/^\/+|\/+$/g, "").replace(/\.git$/, "");
  if (result.ok && path) return path;

  const top = checkoutOfSync(root)?.toplevel ?? root;
  const section = readSharedSection(top, "issue-tracker");
  const repo = /^-[\t ]*repo:[\t ]*(\S[^\r\n]*)$/m.exec(section)?.[1].trim();
  if (repo) return repo;
  const worktrees = gitRun(["worktree", "list", "--porcelain", "-z"], root);
  const primary = worktrees.ok ? /^worktree ([^\0]+)/.exec(worktrees.stdout)?.[1] : undefined;
  return `local/${basename(primary ?? top)}`;
}

export const trackingRef = (remote: string) => `refs/telemetry/fetched/${remote === "origin" ? "origin" : "telemetry"}`;
const fetchBranch = (root: string, remote: string) => gitRun(["fetch", "--no-tags", remote, `+${TELEMETRY_REF}:${trackingRef(remote)}`], root);

type RecordSnapshot = { label: string; oid: string | null };

export function compareRecords(root: string, sources: RecordSnapshot[], destination: RecordSnapshot): {
  conflicts: { path: string; a: string; b: string }[];
  missing: { path: string; source: RecordSnapshot }[];
} {
  const snapshots = [...sources, destination].map(source => {
    const blobs = new Map<string, string>();
    if (source.oid) {
      const tree = gitRun(["ls-tree", "-r", "-z", source.oid], root, undefined, { raw: true });
      if (!tree.ok) throw new Error(tree.stderr);
      for (const entry of tree.stdout.split("\0").filter(Boolean)) {
        const tab = entry.indexOf("\t");
        const [, type, oid] = entry.slice(0, tab).split(" ");
        if (type === "blob") blobs.set(entry.slice(tab + 1), oid);
      }
    }
    return { source, blobs };
  });
  const conflicts: { path: string; a: string; b: string }[] = [];
  const missing = new Map<string, RecordSnapshot>();
  const dest = snapshots.at(-1)!;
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

export function syncTelemetryBranch(root: string, records: ReadonlyMap<string, string>, remote = "origin"): { ok: boolean; committed: boolean; pushed: boolean; reason?: string; warning?: string } {
  const scratch = mkdtempSync(join(tmpdir(), "gauntlet-telemetry-index-"));
  const env = { GIT_INDEX_FILE: join(scratch, "index") };
  const git = (args: string[], input?: string) => {
    const result = gitRun(args, root, undefined, { env, input });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const tracking = trackingRef(remote);
  let fetchWarning: string | undefined;
  const fetch = () => {
    const result = fetchBranch(root, remote);
    fetchWarning = result.ok ? undefined : `fetch failed: ${result.stderr}`;
    return result;
  };
  const resolve = (ref: string) => {
    const result = gitRun(["rev-parse", "--verify", ref], root);
    return result.ok ? result.stdout : undefined;
  };
  const commit = (tree: string, parent: string | undefined, message: string) =>
    git(["-c", "commit.gpgsign=false", "commit-tree", tree, ...(parent ? ["-p", parent] : []), "-m", message]);
  let committed = false;
  try {
    let tip = resolve(TELEMETRY_REF);
    committed = records.size === 0 && !!tip;
    fetch();
    let upstream = resolve(tracking);
    if (records.size) {
      const parent = tip ?? upstream;
      git(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      for (const [path, content] of records) {
        const blob = git(["hash-object", "-w", "--stdin"], content);
        git(["update-index", "--add", "--cacheinfo", "100644", blob, path]);
      }
      const tree = git(["write-tree"]);
      const next = parent && git(["rev-parse", `${parent}^{tree}`]) === tree
        ? parent : commit(tree, parent, "telemetry: update records");
      git(["update-ref", TELEMETRY_REF, next, tip ?? ""]);
      tip = next;
      committed = true;
    }
    const pending = () => tip ? git(["rev-list", "--reverse", "--topo-order", tip, ...(upstream ? [`^${upstream}`] : [])]).split("\n").filter(Boolean) : [];
    if (!pending().length) return { ok: true, committed, pushed: false, warning: fetchWarning };
    const push = () => gitRun(["push", remote, `${TELEMETRY_REF}:${TELEMETRY_REF}`], root);
    const first = push();
    if (first.ok) return { ok: true, committed, pushed: true, warning: fetchWarning };
    const fetched = fetch();
    if (!fetched.ok) throw new Error(`${first.stderr}; refresh failed: ${fetched.stderr}`);
    upstream = resolve(tracking);
    let replayed = upstream;
    for (const sha of pending()) {
      git(replayed ? ["read-tree", replayed] : ["read-tree", "--empty"]);
      // Apply only this commit's changes, not its whole tree: remote-only records survive.
      const changes = git(["diff-tree", "--root", "--no-commit-id", "--raw", "--no-abbrev", "--no-renames", "-r", "-z", sha]).split("\0");
      for (let i = 0; i + 1 < changes.length; i += 2) {
        const [, mode, , blob] = changes[i].split(" ");
        const path = changes[i + 1];
        git(mode === "000000" ? ["update-index", "--force-remove", "--", path] : ["update-index", "--add", "--cacheinfo", mode, blob, path]);
      }
      replayed = commit(git(["write-tree"]), replayed, git(["log", "-1", "--format=%B", sha]));
    }
    // Publish the replay atomically only after every pending commit has survived it.
    if (replayed) git(["update-ref", TELEMETRY_REF, replayed, tip!]);
    const second = push();
    if (!second.ok) throw new Error(second.stderr);
    return { ok: true, committed, pushed: true };
  } catch (error) {
    const reason = (error as Error).message;
    return { ok: false, committed, pushed: false, reason, warning: [fetchWarning, `telemetry: not pushed (${reason})`].filter(Boolean).join("; ") };
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

export interface TelemetryRecordBlob {
  path: string;
  bytes: string;
  localAhead?: boolean;
}

export interface TelemetryReadStatus {
  source: "fetched" | "cached" | "local-only" | "empty";
  warnings: string[];
  localAheadCommits?: number;
  localAheadRecords?: number;
  diverged?: boolean;
  publishedPrefixRecords: number;
}

export function readTelemetryBranch(root: string, { remote = "origin", prefix = "", publish = true }: {
  remote?: string; prefix?: string | string[]; publish?: boolean;
} = {}): { records: TelemetryRecordBlob[]; warning?: string; status?: TelemetryReadStatus } {
  const records: TelemetryRecordBlob[] = [];
  const prefixes = Array.isArray(prefix) ? prefix : [prefix];
  const git = (...args: string[]) => {
    const result = gitRun(args, root, undefined, { raw: true });
    if (!result.ok) throw new Error(result.stderr);
    return result.stdout;
  };
  const readTree = (tip: string, localAhead = false, changed?: Set<string>) => {
    const tree = git("ls-tree", "-r", "-z", tip, "--", ...prefixes.filter(Boolean));
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("\t");
      const path = entry.slice(tab + 1);
      const [, type, sha] = entry.slice(0, tab).split(" ");
      if (type !== "blob" || !prefixes.some(p => path.startsWith(p)) || !path.endsWith(".yaml")) continue;
      if (changed && !changed.has(path)) continue;
      records.push({ path, bytes: git("cat-file", "blob", sha), ...(localAhead && { localAhead }) });
    }
  };
  const tracking = trackingRef(remote);
  const warnings: string[] = [];
  const status: TelemetryReadStatus = { source: "empty", warnings, publishedPrefixRecords: 0 };
  try {
    let fetchError: string | undefined;
    if (publish) {
      const synced = syncTelemetryBranch(root, new Map(), remote);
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
          // A whole-tree overlay would undo upstream corrections to untouched ancestor records.
          const changed = new Set<string>();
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
    warnings.push(`read failed: ${(error as Error).message}`);
  }
  return { records, warning: warnings.join("; ") || undefined, ...(!publish && { status }) };
}
