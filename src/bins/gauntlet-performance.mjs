#!/usr/bin/env node
// Digest committed gauntlet telemetry records: one row per run plus p50/max per pi-gauntlet
// version. Parse and aggregate only; the gauntlet-performance skill reasons over the output.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { resolveRepoTargets } from "../../extensions/lib/checkout.ts";
import process from "node:process";
import { parse as parseYaml } from "yaml";
import { mergeGauntlet, resolveTelemetry } from "../../extensions/lib/gauntlet-settings.ts";
import { readTelemetryBranch, telemetryRepo } from "../../extensions/lib/telemetry-branch.ts";
import { skillReadCoverage } from "../../extensions/lib/telemetry-record.ts";

import { BIG_CACHE_WRITE, PHASES, TOKEN_KEYS, cmpSemver, num, obj, semver, str, sumOrNull } from "./performance/shared.mjs";
import * as runs from "./performance/runs.mjs";
import * as versions from "./performance/versions.mjs";
import * as council from "./performance/council.mjs";
import { LEG_SKILLS, legId, loadLeg } from "./performance/leg-rounds.mjs";
import { aggregateCosts, renderCosts } from "./performance/costs.mjs";

const SECTIONS = [runs, versions, council];

const usage = () => {
  process.stderr.write("usage: gauntlet-performance [--dir <path[,path...]>]... [--since <version> | --all-versions] [--json]\n");
  process.exit(1);
};

function parseArgs(argv) {
  const opts = { dirs: [], since: undefined, json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dir" && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) opts.dirs.push(argv[++i]);
    else if (a === "--since" && argv[i + 1] !== undefined && !argv[i + 1].startsWith("--")) opts.since = argv[++i];
    else if (a === "--all-versions") opts.all = true;
    else if (a === "--json") opts.json = true;
    else usage();
  }
  if (opts.since !== undefined && (opts.all || !semver(opts.since))) usage();
  return opts;
}

function versionFloor(opts) {
  if (opts.since) return { since: opts.since, source: "since" };
  if (opts.all) return { since: null, source: "all" };
  const file = new URL(import.meta.url.endsWith("/src/bins/gauntlet-performance.mjs") ? "../../package.json" : "../package.json", import.meta.url);
  try {
    const [major] = semver(JSON.parse(readFileSync(file, "utf8")).version);
    return { since: `${major}.0.0`, source: "default-major", installed_major: `${major}.x` };
  } catch {
    process.stderr.write("Cannot determine installed pi-gauntlet version; pass --since <version> or --all-versions\n");
    process.exit(1);
  }
}

function readLayer(file, warnings) {
  if (!existsSync(file)) return {};
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    warnings.push(`${file}: ${e.message}; using {} for this layer`);
    return {};
  }
}

function branchCorpus({ primary, kind, source }, warnings) {
  const agentDir = process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
  const preset = readLayer(join(agentDir, "settings.json"), warnings);
  const repo = readLayer(join(primary, ".pi", "settings.json"), warnings);
  const t = resolveTelemetry(mergeGauntlet(preset?.piGauntlet, repo?.piGauntlet));
  const label = telemetryRepo(primary);
  if (t.warning) warnings.push(`${label}: ${t.warning}`);
  const target = { kind, source, primary, repo: label };
  if (!t.enabled) {
    warnings.push(`${label}: telemetry disabled in settings`);
    return { label, records: [], target: { ...target, status: "disabled" } };
  }
  const prefix = ["gauntlet", ...LEG_SKILLS].map(key => `${label}/${key}/`);
  const { records, status } = readTelemetryBranch(primary, { remote: t.remote, prefix, publish: false });
  for (const message of status.warnings) warnings.push(`${label}: ${message}`);
  return { label, records, target: { ...target, status: status.source,
    published_prefix_records: status.publishedPrefixRecords, local_ahead_records: status.localAheadRecords ?? 0 } };
}

function* yamlFiles(dir) {
  if (existsSync(join(dir, ".git")) || existsSync(join(dir, ".jj"))) return;
  for (const e of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* yamlFiles(p);
    else if (e.isFile() && e.name.endsWith(".yaml")) yield p;
  }
}

function loadRecord(file, bytes, key) {
  let doc;
  try {
    doc = parseYaml(bytes);
  } catch {
    return { skip: "unparseable" };
  }
  const d = obj(doc);
  if (!d) return { skip: "unparseable" };
  const leg = LEG_SKILLS.includes(d.skill);
  if (key !== undefined && key !== (leg ? d.skill : "gauntlet")) return { skip: "wrong record key" };
  if (leg) return loadLeg(d);
  if (d.schema !== 1) return { skip: `schema ${d.schema === undefined ? "missing" : String(d.schema)}` };
  if (typeof d.spec !== "string" || typeof d.run_id !== "string") return { skip: "not a record" };
  const derived = obj(d.derived) ?? {};
  const phases = obj(derived.phases) ?? {};
  const ph = (p) => obj(phases[p]);
  const tok = (p) => obj(ph(p)?.tokens);
  const callsOf = (p) => {
    const raw = ph(p)?.parent_calls;
    if (!Array.isArray(raw)) return null;
    return raw.filter((c) => Array.isArray(c) && c.length === 3 && c.every((v) => num(v) !== null));
  };
  const bigStats = (calls) => {
    if (calls === null) return { big_calls: null, big_write_share: null };
    const total = calls.reduce((a, c) => a + c[1], 0);
    const bigs = calls.filter((c) => c[1] > BIG_CACHE_WRITE);
    const big = bigs.reduce((a, c) => a + c[1], 0);
    return { big_calls: bigs.length, big_write_share: total === 0 ? null : big / total };
  };
  const phaseKeys = [...PHASES, "unphased"];
  const perPhase = Object.fromEntries(phaseKeys.map((p) => [p, callsOf(p)]).filter(([, c]) => c !== null).map(([p, c]) => [p, bigStats(c)]));
  const allCalls = phaseKeys.map(callsOf).filter((c) => c !== null);
  const runBig = allCalls.length ? bigStats(allCalls.flat()) : { big_calls: null, big_write_share: null };
  const personas = obj(derived.personas) ?? {};
  const reviews = obj(derived.reviews);
  const gates = obj(derived.gates) ?? {};
  const version = str(obj(d.versions)?.["pi-gauntlet"]);
  const reviewEntries = reviews === null ? null : Object.values(reviews);
  const findings = reviewEntries === null
    ? null
    : reviewEntries.length === 0
      ? { blocker: 0, major: 0, minor: 0 }
      : Object.fromEntries(["blocker", "major", "minor"].map((severity) => {
        const counters = reviewEntries.map((r) => {
          const review = obj(r);
          if (review === null) return null;
          if (!Object.hasOwn(review, "findings")) return 0;
          const reviewFindings = obj(review.findings);
          if (reviewFindings === null) return null;
          return Object.hasOwn(reviewFindings, severity) ? num(reviewFindings[severity]) : 0;
        });
        return [severity, counters.includes(null) ? null : counters.reduce((a, b) => a + b, 0)];
      }));
  const truncated = ph("ship") === null;
  const plan = obj(derived.plan);
  const tasks = num(plan?.tasks);
  const skipped = num(plan?.skipped);
  const inScope = tasks === null || skipped === null ? null : tasks - skipped;
  const implementDispatches = Array.isArray(d.events)
    ? d.events.filter((e) => e?.kind === "dispatch" && e.phase === "implement").length
    : 0;
  return {
    row: {
      run_id: d.run_id,
      session: Array.isArray(d.sessions) && typeof d.sessions[0] === "string" ? d.sessions[0] : d.run_id,
      tickets: Array.isArray(d.tickets) ? d.tickets.filter(ref => typeof ref === "string" && ref.length) : [],
      engine: str(derived.engine) ?? "waves",
      iterations: num(derived.iterations),
      repo: str(d.repo) ?? "unknown repo",
      spec: basename(file, ".yaml"),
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
      dispatches_per_task: inScope === null || inScope === 0 || (num(derived.events_dropped) ?? 0) > 0
        ? null : implementDispatches / inScope,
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
      phases: Object.keys(perPhase).length ? perPhase : undefined,
    },
    skillReadCoverage: skillReadCoverage(d),
    readPhases: derived.phases,
    council: derived.council ?? null,
  };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const floor = versionFloor(opts);
  const since = semver(floor.since);
  const { targets: selected, warnings } = resolveRepoTargets({ cwd: process.cwd(), rawPaths: opts.dirs });
  const corpora = selected.map(target => target.kind === "git" ? branchCorpus(target, warnings)
    : { label: basename(target.path), dir: target.path, target });
  const targets = corpora.map(c => c.target);
  const skipped = [];
  const corpus = Object.create(null);
  const candidates = [];
  for (const c of corpora) {
    corpus[c.label] ??= 0;
    const records = c.records ?? [...yamlFiles(c.dir)].map(path => ({ path, bytes: readFileSync(path, "utf8") }));
    for (const { path: file, bytes, localAhead = false } of records) {
      const key = c.records ? file.slice(c.label.length + 1).split("/", 1)[0] : undefined;
      const res = loadRecord(file, bytes, key);
      if (res.skip) skipped.push({ file, reason: res.skip });
      else candidates.push({ file, localAhead, label: c.label, res });
    }
  }
  // The same spec path can hold different runs. Prefer pending records only on identity collisions.
  candidates.sort((a, b) => b.localAhead - a.localAhead || (a.file < b.file ? -1 : a.file > b.file ? 1 : 0));
  const seen = new Set();
  const entries = [];
  const legs = [];
  for (const { file, label, res } of candidates) {
    const id = res.leg ? legId(res.leg) : JSON.stringify([res.row.repo, res.row.run_id]);
    if (seen.has(id)) {
      skipped.push({ file, reason: res.leg ? "duplicate leg" : "duplicate run_id" });
      continue;
    }
    seen.add(id);
    const v = semver(res.leg ? res.leg.gauntlet_version : res.row.version);
    if (since && (!v || cmpSemver(v, since) < 0)) continue;
    corpus[label]++;
    if (res.leg) legs.push(res.leg);
    else entries.push(res);
  }
  entries.sort((a, b) => (a.row.created_at ?? "").localeCompare(b.row.created_at ?? "") || a.row.run_id.localeCompare(b.row.run_id));
  const aggregates = SECTIONS.map((s) => [s, s.aggregate(entries)]);
  const hasRecords = entries.length + legs.length > 0;
  if (!hasRecords && seen.size && floor.source === "default-major") {
    warnings.push(`no records found for default floor ${floor.since} (installed ${floor.installed_major}); ${seen.size} earlier/unversioned record(s) excluded - pass --all-versions or --since <version>`);
  }
  if (opts.json) {
    for (const warning of warnings) console.error(`warning: ${warning}`);
    const out = { corpus, since: floor.since, floor, targets, warnings };
    for (const [s, agg] of aggregates) out[s.key] = agg;
    Object.assign(out, aggregateCosts(entries, legs));
    out.skipped = skipped;
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  const hint = floor.source === "default-major" ? ` (default: installed ${floor.installed_major}; pass --all-versions or --since <ver> to widen)` : "";
  console.log(`corpus: ${Object.entries(corpus).map(([k, v]) => `${k}=${v}`).join(", ")}   since: ${floor.since ?? "all"}${hint}`);
  for (const t of targets) {
    const summary = t.kind === "dir" ? t.path : `${t.repo} (${t.primary}): ${t.status}` +
      (t.status === "disabled" ? "" : `, ${t.published_prefix_records} published, ${t.local_ahead_records} local ahead`);
    console.log(`target: ${summary} [${t.source}]`);
  }
  for (const warning of warnings) console.log(`warning: ${warning}`);
  if (!hasRecords) {
    console.log(`no records found in ${corpora.map((c) => c.dir ?? c.label).join(", ") || process.cwd()}`);
  } else {
    console.log([...aggregates.map(([s, agg]) => s.renderText(agg)), renderCosts(aggregateCosts(entries, legs, true))].join("\n\n"));
  }
  if (hasRecords && skipped.length) console.log("");
  if (hasRecords) for (const s of skipped) console.log(`skipped: ${s.file}: ${s.reason}`);
}

main();
