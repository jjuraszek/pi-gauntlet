#!/usr/bin/env node
// Seal the common-dir record and publish it without touching the checkout or its index.
import { existsSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { isAbsolute, join, relative, resolve } from "node:path";
import process from "node:process";
import { DEFAULT_TELEMETRY_DIR, extractGauntletSection, mergeGauntlet, planDirsFor, resolveFlowGuards, resolveTelemetry } from "../../extensions/lib/gauntlet-settings.ts";
import { isSpecPath, isSupersededByBanner, recordPathFor, repoRelativeToolPath, toPosix } from "../../extensions/lib/telemetry-paths.ts";
import { changedNames, computeShipDiff, gitRun, validateBase, vcsFor } from "../../extensions/lib/vcs.ts";
import { compareRecords, extractRunTickets, readTrackerPolicy, syncTelemetryBranch, TELEMETRY_REF, telemetryDir, telemetryRepo, trackingRef } from "../../extensions/lib/telemetry-branch.ts";
import { derive, parseRecord, serializeRecord, validLegs } from "../../extensions/lib/telemetry-record.ts";

const OPTIONS = new Set(["pr", "squash"]);

const fail = (code, message) => {
  process.stderr.write(message + "\n");
  process.exit(code);
};
const usage = () => fail(1, "usage: gauntlet-telemetry-seal --worktree <abs path> --option <pr|squash> --base <ref> [--spec <spec path inside the checkout>]\n       gauntlet-telemetry-seal [--worktree <abs path>] --migrate [<telemetry dir>]\n       gauntlet-telemetry-seal [--worktree <abs path>] <--migrate-records|--migrate-branch|--retire-branch>");

function parseArgs(argv) {
  const opts = { worktree: undefined, option: undefined, base: undefined, spec: undefined, legs: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const value = argv[i + 1];
    const takes = (key) => {
      if (value === undefined || value.startsWith("--")) usage();
      opts[key] = argv[++i];
    };
    if (a === "--migrate") opts.migrate = value !== undefined && !value.startsWith("--") ? argv[++i] : ".pi/gauntlet/telemetry";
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
    }
    else usage();
  }
  const modes = [opts.migrate !== undefined, opts.migrateRecords, opts.migrateBranch, opts.retireBranch].filter(Boolean).length;
  if (modes > 1) usage();
  if (modes) {
    opts.worktree ??= process.cwd();
    if (opts.option || opts.base || opts.spec || opts.legs.length) usage();
  } else if (!opts.base || !OPTIONS.has(opts.option)) usage();
  if (!opts.worktree || !isAbsolute(opts.worktree)) usage();
  return opts;
}

function readLayer(file) {
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    process.stderr.write(`warning: ${file}: ${e.message}; using {} for this layer\n`);
    return {};
  }
}

// Resolves gauntlet.telemetry and the spec/plan dirs from the same two layers
// the recorder reads (gauntlet-settings-loader.ts), without the pi import.
function settings(root) {
  const agentDir = process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
  const preset = readLayer(join(agentDir, "settings.json"));
  const repo = readLayer(join(root, ".pi", "settings.json"));
  const merged = mergeGauntlet(extractGauntletSection(preset).block, extractGauntletSection(repo).block);
  const { specDirs } = resolveFlowGuards(merged);
  return { telemetry: resolveTelemetry(merged), planDirs: planDirsFor(specDirs), specDirs };
}

function walkRecords(absDir) {
  if (!existsSync(absDir)) return [];
  const out = [];
  for (const e of readdirSync(absDir, { withFileTypes: true })) {
    const p = join(absDir, e.name);
    if (e.isDirectory()) out.push(...walkRecords(p));
    else if (e.isFile() && e.name.endsWith(".yaml")) out.push(p);
  }
  return out;
}

function migrate(root, dir, repo, remote) {
  const writes = new Map();
  for (const path of walkRecords(dir).sort()) {
    const record = parseRecord(readFileSync(path, "utf8"));
    if (!record) {
      process.stderr.write(`warning: skipped unparseable schema-1 record ${path}\n`);
      continue;
    }
    record.repo ??= repo;
    writes.set(`${repo}/gauntlet/${toPosix(relative(dir, path))}`, serializeRecord(record));
  }
  const result = syncTelemetryBranch(root, writes, remote);
  if (!result.ok) return console.log(`telemetry: not pushed (${result.reason})`);
  console.log(`migrated ${writes.size} records from ${dir}`);
}

const LEGACY_REF = "refs/heads/gauntlet/telemetry";

function migrateRef(root, remote = "origin", { retireBranch: retire, migrateRecords }) {
  const required = (args, options) => {
    const result = gitRun(args, root, undefined, options);
    if (!result.ok) throw new Error(result.stderr || `git ${args[0]} failed`);
    return result.stdout;
  };
  const discover = (ref, tracking) => {
    const found = gitRun(["ls-remote", "--exit-code", remote, ref], root);
    if (found.code === 2) return undefined;
    if (!found.ok) throw new Error(found.stderr || "git ls-remote failed");
    required(["fetch", "--no-tags", remote, tracking ? `+${ref}:${tracking}` : ref]);
    return required(["rev-parse", "--verify", tracking ?? "FETCH_HEAD"]);
  };
  const push = (args, config = []) => {
    // Keep the full rejection diagnostic; the ordinary best-effort seal only needs its first line.
    const result = spawnSync("git", [...config, "push", ...args], { cwd: root, encoding: "utf8", timeout: 30_000 });
    if (result.status !== 0) {
      const stderr = result.stderr?.trim() || result.error?.message || "git push failed";
      const retry = retire ? "gauntlet/telemetry moved since verification - re-run --migrate-branch then --retire-branch"
        : `destination changed since comparison - re-run ${migrateRecords ? "--migrate-records" : "--migrate-branch"}`;
      throw new Error(`${stderr}\n${retry}`);
    }
  };
  const publish = (parent, message, editIndex) => {
    const scratch = mkdtempSync(join(tmpdir(), "gauntlet-ref-migration-"));
    try {
      const env = { GIT_INDEX_FILE: join(scratch, "index") };
      const index = args => required(args, { env });
      index(parent ? ["read-tree", parent] : ["read-tree", "--empty"]);
      editIndex(index);
      const tree = index(["write-tree"]);
      const author = { ...env, GIT_AUTHOR_NAME: "gauntlet", GIT_AUTHOR_EMAIL: "gauntlet@local", GIT_COMMITTER_NAME: "gauntlet", GIT_COMMITTER_EMAIL: "gauntlet@local" };
      const commit = required(["-c", "commit.gpgsign=false", "commit-tree", tree, ...(parent ? ["-p", parent] : []), "-m", message], { env: author });
      push([`--force-with-lease=${TELEMETRY_REF}:${parent ?? ""}`, remote, `${commit}:${TELEMETRY_REF}`]);
    } finally {
      rmSync(scratch, { recursive: true, force: true });
    }
  };
  if (migrateRecords) {
    const tip = discover(TELEMETRY_REF, trackingRef(remote));
    const local = gitRun(["rev-parse", "--verify", "--quiet", TELEMETRY_REF], root);
    if (!local.ok && local.code !== 1) throw new Error(local.stderr || "git rev-parse failed");
    if (local.ok && (!tip || required(["rev-list", "-1", `${tip}..${local.stdout}`]))) {
      throw new Error(`Unpublished local telemetry: push ${TELEMETRY_REF} to the configured telemetry remote, then re-run --migrate-records`);
    }
    const repo = telemetryRepo(root);
    const from = `${repo}/brainstorming/`, to = `${repo}/gauntlet/`;
    const tree = tip ? required(["ls-tree", "-r", "-z", tip, "--", from, to], { raw: true }) : "";
    const blobs = new Map();
    for (const entry of tree.split("\0").filter(Boolean)) {
      const tab = entry.indexOf("\t");
      const [mode, type, oid] = entry.slice(0, tab).split(" ");
      if (type === "blob") blobs.set(entry.slice(tab + 1), { mode, oid });
    }
    const moves = [...blobs].filter(([path]) => path.startsWith(from) && path.endsWith(".yaml"));
    if (!moves.length) return console.log("nothing to migrate");
    publish(tip, "Move run records to the gauntlet key", index => {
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
    // A configured remote (even by URL) prunes tracking refs on deletion. Use an ephemeral alias with no fetch mapping.
    const remotes = required(["remote"]).split("\n");
    const pushRemote = remotes.includes(remote) ? required(["remote", "get-url", "--push", remote]) : remote;
    let alias = `gauntlet-retire-${process.pid}`;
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
  publish(destOid, "Carry legacy gauntlet telemetry", index => {
    for (const { path, source } of compared.missing) {
      const entry = required(["ls-tree", "-z", source.oid, "--", path], { raw: true });
      const [mode, , blob] = entry.slice(0, entry.indexOf("\t")).split(" ");
      index(["update-index", "--add", "--cacheinfo", mode, blob, path]);
    }
  });
  console.log(`carried: ${compared.missing.length} records from ${[...new Set(compared.missing.map(({ source }) => source.label))].join(", ")}`);
}

const isoNow = () => new Date().toISOString().replace(/\.\d{3}Z$/, "Z");

function runCommits(root, spec, base) {
  const resolves = ref => gitRun(["rev-parse", "--verify", "--quiet", ref], root).ok;
  const excludedBases = [base];
  if (resolves(`${base}@{upstream}`)) excludedBases.push(`${base}@{upstream}`);
  const origin = `refs/remotes/origin/${base}`;
  if (/^[\w.-]+$/.test(base) && resolves(origin)) excludedBases.push(origin);

  // A stale local base can leave unrelated squashes on the first-parent chain.
  const range = ["HEAD", "--not", ...excludedBases];
  const intro = gitRun(["log", "--first-parent", "--reverse", "--diff-filter=A", "--format=%H", ...range, "--", spec], root);
  const specIntro = intro.ok && intro.stdout.split("\n")[0];
  if (!specIntro) return [];
  if (resolves(`${specIntro}^`)) range.push(`${specIntro}^`);
  const log = gitRun(["log", "--first-parent", "--no-merges", "--format=%s%x00%(trailers)%x00", ...range], root, undefined, { raw: true });
  if (!log.ok) return [];
  return Array.from(log.stdout.matchAll(/([^\0]*)\0([^\0]*)\0/g), ([, subject, trailers]) =>
    ({ subject: subject.trim(), trailers: trailers.split(/\r?\n/) }));
}

function runTickets(vcs, record, base) {
  const read = (args, options) => {
    const result = gitRun(args, vcs.root, undefined, options);
    return result.ok ? result.stdout : "";
  };
  const specPath = record.spec ?? "";
  const specText = specPath && read(["cat-file", "blob", `HEAD:${specPath}`], { raw: true });
  const branch = record.branch ?? read(["branch", "--show-current"]);
  const commits = specPath ? runCommits(vcs.root, specPath, base) : [];
  return extractRunTickets({ specText, specPath, branch, commits, ...readTrackerPolicy(vcs.root) });
}

const normalized = (legs) => [...new Set(legs.map((leg) => JSON.stringify([leg.repo.toLowerCase(), leg.sha ?? leg.pr])))].sort();
const sameLegs = (record, legs) => JSON.stringify(normalized(record.legs ?? [])) === JSON.stringify(normalized(legs));

function branchBlob(root, path, remote) {
  const local = gitRun(["rev-parse", "--verify", TELEMETRY_REF], root);
  const tracking = trackingRef(remote ?? "origin");
  // A fetched descendant supersedes a stale head; divergent local commits remain pending writes.
  const fetched = local.ok && gitRun(["merge-base", "--is-ancestor", TELEMETRY_REF, tracking], root).ok;
  const ref = !local.ok || fetched ? tracking : TELEMETRY_REF;
  const blob = gitRun(["show", `${ref}:${path}`], root, undefined, { raw: true });
  return blob.ok ? blob.stdout : undefined;
}

async function seal(vcs, rec, o) {
  const abs = rec;
  const path = `${o.repo}/gauntlet/${toPosix(relative(o.store, rec))}`;
  if (!existsSync(abs)) {
    const sync = syncTelemetryBranch(vcs.root, new Map(), o.remote);
    const stored = parseRecord(branchBlob(vcs.root, path, o.remote) ?? "");
    if (stored?.status !== "shipped") return console.log("no telemetry run");
    if (!sameLegs(stored, o.legs)) fail(1, `seal legs differ: stored ${JSON.stringify(stored.legs ?? [])}; supplied ${JSON.stringify(o.legs)}`);
    return console.log(sync.ok ? `already sealed ${rec}` : `telemetry: not pushed (${sync.reason}); record kept at ${path}`);
  }
  const prior = readFileSync(abs, "utf8");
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
    for (const path of out.modified_files ?? []) {
      if (!isSpecPath(path, o.specDirs) || repoRelativeToolPath(vcs.root, vcs.root, path) !== path) continue;
      const file = gitRun(["cat-file", "blob", `HEAD:${path}`], vcs.root, undefined, { raw: true });
      if (file.ok && isSupersededByBanner(file.stdout, parsed.spec)) marked.push(path);
    }
    if (marked.length) parsed.supersedes = [...new Set([...(Array.isArray(parsed.supersedes) ? parsed.supersedes : []), ...marked])];
    parsed.derived = derive(parsed, now); // derive(rec, shipped_at): duration_s and gates.ship_option consistent at seal time
    writeFileSync(abs, serializeRecord(parsed));
  }
  const bytes = readFileSync(abs, "utf8");
  const storedBytes = branchBlob(vcs.root, path, o.remote);
  const stored = parseRecord(storedBytes ?? "");
  const already = stored?.status === "shipped" && sameLegs(stored, o.legs) && storedBytes === bytes;
  const sync = syncTelemetryBranch(vcs.root, new Map([[path, bytes]]), o.remote);
  if (sync.committed) unlinkSync(abs);
  if (!sync.ok) return console.log(`telemetry: not pushed (${sync.reason}); record kept at ${sync.committed ? path : rec}`);
  console.log(`${already ? "already sealed" : "sealed"} ${rec}`);
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const vcs = existsSync(opts.worktree) ? vcsFor(opts.worktree) : undefined;
  if (!vcs) fail(1, "not a git or jj checkout");
  const root = vcs.root;
  let rel;
  if (opts.spec) {
    // root is the resolved toplevel; an absolute --spec may spell a symlinked prefix.
    const specAbs = isAbsolute(opts.spec) && existsSync(opts.spec) ? realpathSync(opts.spec) : opts.spec;
    rel = repoRelativeToolPath(root, root, specAbs);
    if (!rel) usage();
  }
  const { telemetry, planDirs, specDirs } = settings(root);
  if (telemetry.warning) process.stderr.write(`warning: ${telemetry.warning}\n`);
  if (!telemetry.enabled) return console.log("telemetry disabled");
  if (vcs.kind === "jj") return console.log("telemetry: not pushed (jj workspace: no git remote)");
  if (opts.migrateBranch || opts.retireBranch || opts.migrateRecords) {
    try { return migrateRef(root, telemetry.remote, opts); }
    catch (error) { fail(1, error.message); }
  }
  const dir = DEFAULT_TELEMETRY_DIR;
  if (opts.migrate === undefined && !validateBase(vcs, opts.base)) fail(1, `no base ref ${opts.base}`);
  const store = telemetryDir(root);
  const repo = telemetryRepo(root);
  if (!store) {
    process.stderr.write("warning: telemetry needs a git store\n");
    return;
  }
  if (opts.migrate !== undefined) return migrate(root, resolve(opts.worktree, opts.migrate), repo, telemetry.remote);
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
  process.stderr.write(`warning: telemetry: not pushed (${error.message})\n`);
});
