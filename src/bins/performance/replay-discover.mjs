import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative } from "node:path";
import { parseArgs } from "node:util";
import { gitSync, resolveRepoTargets } from "../../../extensions/lib/checkout.ts";
import { DEFAULT_SPEC_DIRS } from "../../../extensions/lib/gauntlet-settings.ts";
import { sha256 } from "../../../extensions/lib/plan-check.ts";
import { listReplaySnapshots, replayMetadataDir } from "../../../extensions/lib/replay-snapshots.ts";
import { TELEMETRY_REF, telemetryRepo, trackingRef } from "../../../extensions/lib/telemetry-branch.ts";
import { isSpecPath } from "../../../extensions/lib/telemetry-paths.ts";
import { vcsFor } from "../../../extensions/lib/vcs.ts";
import { parseRecord } from "../../../extensions/lib/telemetry-record.ts";
import { bindInputs, commit, complete, explicitCase, git, patch, roles } from "./replay-inputs.mjs";
import { retainedSpec, scanSessions } from "./replay-sessions.mjs";
import { planReplay } from "./replay-baselines.mjs";
import { preparePair, prepareReplay } from "./replay-provision.mjs";

const provenanceOrder = ["captured-snapshot", "user-supplied", "session-transcript", "git-telemetry"];
const digest = value => sha256(Buffer.from(JSON.stringify(value)));
const reapproval = "Replay inputs or plan changed: return to Step 1 for reapproval";
const list = { type: "string", multiple: true, default: [] };
const caseOrder = (a, b) => b.validity.localeCompare(a.validity) ||
  (Date.parse(b.capturedAt) || 0) - (Date.parse(a.capturedAt) || 0) || a.id.localeCompare(b.id);

async function repositories(targets, warnings) {
  const repos = [];
  for (const target of targets) {
    if (target.kind === "dir") { warnings.push(`${target.path}: not a repository`); continue; }
    const { root, kind } = target;
    const metadata = await replayMetadataDir({ toplevel: root, via: kind }, gitSync);
    const primary = kind === "jj" && metadata ? dirname(metadata) : target.primary;
    const existing = repos.find(r => r.primary === primary);
    if (existing) { existing.roots.push(root); continue; }
    const repo = telemetryRepo(primary);
    const roots = new Set([primary, root]);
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
  const runs = new Map();
  const refs = [TELEMETRY_REF, trackingRef("origin"), trackingRef("telemetry")];
  const available = git(primary, "for-each-ref", "--format=%(refname)", ...refs)?.split("\n") ?? [];
  if (!available.some(ref => refs.includes(ref))) warnings.push(`${repo}: no local or cached telemetry refs`);
  for (const ref of refs.filter(ref => available.includes(ref))) {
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
  const paths = new Set(runs.map(r => r.spec));
  const log = git(root, "log", "--format=%x00%H %P %cI", "--name-only", "--diff-filter=AM", "--no-renames", "HEAD", "--",
    ...DEFAULT_SPEC_DIRS.map(dir => `:(glob)**/${dir}/*.md`), ...[...paths].map(path => `:(literal)${path}`));
  const seen = new Set();
  for (const entry of log?.split("\0").slice(1) ?? []) {
    const [header, ...files] = entry.trim().split("\n");
    const [head, parent, ...rest] = header.split(" ");
    for (const specPath of files) {
      if (seen.has(specPath) || !(paths.has(specPath) || isSpecPath(specPath, DEFAULT_SPEC_DIRS))) continue;
      seen.add(specPath);
      const spec_before = git(root, "cat-file", "blob", `${head}:${specPath}`);
      const run = runs.find(r => r.spec === specPath);
      const base_sha = commit(root, run?.derived?.diff?.base) ?? (parent || undefined);
      const common = { specPath, capturedAt: run?.shipped_at ?? rest.at(-1), runId: run?.run_id, provenance: "git-telemetry" };
      for (const role of requested) {
        if (!["spec-council-member", "plan-writer", "wave-reviewer"].includes(role)) continue;
        const inputs = { spec_before, base_sha: role === "spec-council-member" ? base_sha ?? head : base_sha };
        if (role === "wave-reviewer") inputs.diff_before = patch(root, base_sha, head);
        emit(repo, { ...common, role, inputs });
      }
    }
  }
}

function assignments(values) {
  return [...new Set(values.length ? values : roles)].map(value => {
    const [role, slot = role === "spec-council-member" ? "0" : role.endsWith("implementer") ? "ordinary" : "default", extra] = value.split(":");
    const valid = role === "spec-council-member" ? /^(0|[1-9]\d*)$/.test(slot)
      : role.endsWith("implementer") ? ["ordinary", "escalation"].includes(slot) : slot === "default";
    if (!roles.includes(role) || !valid || extra !== undefined) throw Error(`Unsupported replay role or slot: ${value}`);
    return { role, slot };
  });
}

// Keep the bytes out of the planning JSON. Approved replay reruns discovery and retrieves only pinned cases.
export async function discoverReplay(args, payloads) {
  const { values } = parseArgs({ args, options: { dir: list, role: list, input: list, json: { type: "boolean" },
    "session-model": { type: "string" }, "sessions-dir": { type: "string" }, "profile-stdin": { type: "boolean" },
    matrix: { type: "string" }, judge: { type: "string" }, approved: { type: "string" }, pair: { type: "string" } } });
  if (values.pair !== undefined && !values.approved) throw Error("Pair requires approved replay");
  if (values.approved !== undefined) payloads = new Map();
  const requests = values.matrix === undefined ? undefined : JSON.parse(values.matrix);
  if (requests !== undefined && (!Array.isArray(requests) || !requests.length)) throw Error("Expected nonempty replay matrix");
  const cwd = process.cwd(), agentDir = process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
  const { targets, warnings } = resolveRepoTargets({ cwd, rawPaths: values.dir, includeCwdWhenExplicit: false, includeJj: true });
  const repos = await repositories(targets, warnings);
  const matrix = assignments(requests?.map(m => `${m.role}:${m.slot}`) ?? values.role);
  if (values.approved !== undefined && requests?.some(m => !repos.some(r => r.repo === m.repo))) throw Error(reapproval);
  const requested = [...new Set(matrix.map(s => s.role))];
  const groups = bindInputs(values.input, repos, requested, cwd);
  const slots = [], candidates = [];
  function emit(repo, row) {
    const { role, inputs, observed, provenance } = row;
    if (!requested.includes(role)) return;
    if (!complete(role, inputs)) { warnings.push(`${repo.repo}: incomplete ${role} inputs (${provenance})`); return; }
    const verified = role.startsWith("spec-council-") ? !!observed?.audit_output
      : role.endsWith("-reviewer") && typeof observed?.repair_diff === "string" && observed.repair_diff !== inputs.diff_before;
    const inputDigest = digest(Object.entries(inputs).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b)));
    const root = repo.roots.find(r => row.specPath?.startsWith(`${r}/`));
    const specPath = root && isAbsolute(row.specPath) ? relative(root, row.specPath) : row.specPath;
    const identity = digest([repo.repo, role, inputs.base_sha, row.specKey ?? specPath, inputDigest]);
    const id = `${repo.repo.replace(/[^\w.-]+/g, "-")}:${role}:${provenance}:${identity.slice(0, 16)}`;
    const round = row.runId && row.roundId && JSON.stringify([repo.repo, role, row.runId, row.roundId]);
    const item = { id, repo: repo.repo, role, provenance, validity: verified ? "verified-catch-rate" : "non-catch-rate",
      validityNote: verified ? "paired pre-change input" : role.startsWith("spec-council-") ? "post-council or unpaired (not catch-rate)" : "landed or unpaired (not catch-rate)",
      outcome_basis: row.outcome_basis,
      capturedAt: row.capturedAt ?? null, inputDigest, inputsSummary: Object.keys(inputs).filter(key => inputs[key] !== undefined).sort(),
      inputRefs: { specPath, baseSha: inputs.base_sha, caseId: id }, judgeOutcomeRef: verified ? digest(observed) : null };
    candidates.push({ item, identity, round, payload: payloads && { primary: row.primary ?? repo.primary, specPath, inputs, observed } });
  }
  for (const repo of repos) {
    const runs = repo.kind === "git" ? records(repo, warnings) : [];
    const store = repo.kind === "jj" && vcsFor(repo.primary)?.run(["--ignore-working-copy", "git", "root"], repo.primary);
    const archiveRoot = store?.ok ? store.stdout : repo.primary;
    for (const { role, slot } of matrix) {
      if (requests && !requests.some(m => m.repo === repo.repo && m.role === role && m.slot === slot)) continue;
      const historyModels = [...new Set(runs.flatMap(r => r.derived?.personas?.[role]?.models ?? []))].sort();
      slots.push({ repo: repo.repo, role, slot, historyModels, pooledRuns: runs.length });
    }
    if (repo.metadata) for (const row of listReplaySnapshots(repo.metadata, undefined, warning => warnings.push(warning))) {
      emit(repo, { role: row.role, provenance: "captured-snapshot", runId: row.run_id, roundId: row.round_id, capturedAt: row.captured_at,
        inputs: { ...row.inputs, base_sha: commit(archiveRoot, row.base_sha) },
        primary: archiveRoot, observed: row.observed, ...retainedSpec(repo, row.spec_path) });
    }
    if (repo.kind === "git") committedCases(repo, runs, requested, emit);
  }
  if (repos.length) scanSessions(values["sessions-dir"] ?? join(agentDir, "sessions"), repos, emit, warnings);
  for (const group of groups) emit(group.repo, explicitCase(group, cwd, warnings));
  const cases = [], seen = new Set();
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
    const eligible = cases.filter(c => c.repo === repo && c.role === role);
    const verifiedCatchRate = eligible.filter(c => c.validity === "verified-catch-rate").length;
    const byProvenance = {};
    for (const c of eligible) byProvenance[c.provenance] = (byProvenance[c.provenance] ?? 0) + 1;
    coverage[`${repo}:${role}:${slot}`] = { eligible: eligible.length, verifiedCatchRate, nonCatchRate: eligible.length - verifiedCatchRate, byProvenance };
  }
  const plan = planReplay(repos, slots, cases, agentDir, values, requests);
  const approvalDigest = requests && !plan.blockers.length ? digest([
    repos.map(({ roots: _roots, ...repo }) => repo),
    slots.map(({ omitted: _omitted, pooledRuns: _pooledRuns, historyModels: _historyModels, ...slot }) => slot),
    plan,
  ]) : undefined;
  if (values.approved !== undefined) {
    if (values.approved !== approvalDigest) throw Error(reapproval);
    if (values.pair !== undefined) return preparePair(JSON.parse(values.pair), { slots, judge: plan.judge, approvalDigest }, payloads);
    return prepareReplay({ repos, slots, approvalDigest }, payloads);
  }
  return { schema: 1, repos, warnings, slots, cases, coverage, ...plan, approvalDigest };
}
