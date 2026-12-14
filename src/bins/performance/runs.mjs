import {
  BIG_CACHE_WRITE, PHASES, TOKEN_KEYS, compareMajor, dash, findingsCell, fmtCost, fmtCount, fmtMin,
  majorOf, num, obj, str, sumOrNull, table,
} from "./shared.mjs";

export function callsOf(phase) {
  const raw = phase?.parent_calls;
  if (!Array.isArray(raw)) return null;
  return raw.filter(c => Array.isArray(c) && c.length === 3 && c.every(v => num(v) !== null));
}

export function bigStats(calls) {
  if (calls === null) return { big_calls: null, big_write_share: null };
  const total = calls.reduce((a, c) => a + c[1], 0);
  const bigs = calls.filter(c => c[1] > BIG_CACHE_WRITE);
  const big = bigs.reduce((a, c) => a + c[1], 0);
  return { big_calls: bigs.length, big_write_share: total === 0 ? null : big / total };
}

export function sumFindings(reviews) {
  return Object.fromEntries(["blocker", "major", "minor"].map(severity => {
    const counters = reviews.map(review => {
      if (!obj(review)) return null;
      if (!Object.hasOwn(review, "findings")) return 0;
      const findings = obj(review.findings);
      if (!findings) return null;
      return Object.hasOwn(findings, severity) ? num(findings[severity]) : 0;
    });
    return [severity, counters.includes(null) ? null : counters.reduce((a, b) => a + b, 0)];
  }));
}

export const key = "runs";
const HEADER = ["run_id", "repo", "spec", "version", "status", "engine", "iterations", "wall", "b/p/i/v/s min", "tokens", "cost", "models", "disp", "disp/task", "coord", "grants", "reopens", "loops", "findings", "council", "big"];
const runRow = (r) => [
  r.run_id.slice(0, 8), r.repo, r.spec, r.version, `${dash(r.status)}${r.truncated ? "*" : ""}`, r.engine, r.iterations === null ? "" : String(r.iterations), fmtMin(r.wall_s),
  PHASES.map((p) => (r.phase_min[p] === null ? "-" : String(Math.round(r.phase_min[p])))).join("/"),
  fmtCount(r.tokens), fmtCost(r.cost), r.models.join(",") || "-", dash(r.dispatches),
  r.dispatches_per_task === null ? "n/a" : r.dispatches_per_task.toFixed(2), r.coordinated ? "yes" : "no", dash(r.grants), dash(r.reopens), dash(r.loops),
  findingsCell(r.findings), dash(r.council),
  r.big_calls === null ? dash(null) : `${r.big_calls}/${r.big_write_share === null ? "-" : `${Math.round(r.big_write_share * 100)}%`}`,
];
function summarizeReads(coverage, phases) {
  if (coverage !== "complete" && coverage !== "partial") return;
  const files = new Map();
  let total = 0;
  for (const phase of Object.values(phases)) {
    for (const { path, bytes } of phase.skill_reads ?? []) {
      const file = files.get(path) ?? { path, bytes: 0, reads: 0 };
      file.bytes += bytes;
      file.reads++;
      files.set(path, file);
      total += bytes;
    }
  }
  const ranked = [...files.values()].sort((a, b) => b.bytes - a.bytes || (a.path < b.path ? -1 : 1));
  return { coverage, total_bytes: total, files: ranked.map(file => ({ ...file, share: total ? file.bytes / total : null })) };
}

export const aggregate = (entries) => entries.map(e => {
  const skill_reads = summarizeReads(e.skillReadCoverage, e.readPhases);
  return skill_reads ? { ...e.row, skill_reads } : e.row;
});

export const renderText = (rows) => {
  const blocks = [`runs (${rows.length})\n${table(HEADER, rows.map(runRow))}`];
  for (const { run_id, skill_reads } of rows) {
    if (!skill_reads) continue;
    const { coverage, total_bytes, files } = skill_reads;
    const header = `skill reads: run=${run_id} coverage=${coverage} total_bytes=${total_bytes}`;
    const ranked = files.map(f => [f.path, String(f.bytes), String(f.reads), f.share === null ? "-" : `${(f.share * 100).toFixed(1)}%`]);
    blocks.push(ranked.length ? `${header}\n${table(["path", "bytes", "reads", "share"], ranked)}` : header);
  }
  return blocks.join("\n\n");
};

const TARGETS = ["spec-council-member", "spec-council-synthesizer", "conformance-reviewer", "wave-reviewer",
  "plan-writer", "loop-implementer", "implementer"];
const LEG_ROLES = { "gatekeep-pr": "pr-gatekeeper", "check-delivery": "delivery-checker", "shape-ticket": "leg:shape-ticket" };
const recordedModels = item => Array.isArray(item.models) ? item.models.filter(m => str(m)) : [];

function personaAssignment({ events, events_dropped }, role, persona) {
  const models = recordedModels(persona);
  if (!models.length) return { assignment: "unrecorded" };
  const dispatches = events.filter(e => e.kind === "dispatch" && e.agent === role);
  const observed = new Set([...models, ...dispatches.map(e => str(e.model)).filter(Boolean)]);
  if (observed.size > 1) return { assignment: "mixed", models: [...observed].sort() };
  const count = num(persona.dispatches);
  const covered = count > 1 && events_dropped === 0 && dispatches.length === count && dispatches.every(e => e.model === models[0]);
  if (count !== 1 && !covered) return { assignment: "unrecorded" };
  const suffix = /:(off|minimal|low|medium|high|xhigh|max)$/.exec(models[0]);
  return { assignment: "attributed", model: suffix ? models[0].slice(0, suffix.index) : models[0], thinking: suffix?.[1] ?? "unrecorded" };
}

function phaseAssignment({ events, events_dropped }, phase, data) {
  const model = str(data.model);
  if (!model) return { assignment: "unrecorded" };
  const thinking = str(data.thinking) || "unrecorded";
  const drivers = new Set([`${model}:${thinking}`]);
  let starts = 0, current = model, level = thinking;
  for (const e of events) {
    if (e.kind === "phase" && e.name === phase) {
      starts++;
      current = str(e.model) || "unrecorded";
      level = str(e.thinking) || "unrecorded";
    } else if (e.kind === "config_change" && e.phase === phase) {
      if (str(e.model) && e.model !== current) {
        current = e.model;
        level = "unrecorded";
      }
      level = str(e.thinking) || level;
    } else continue;
    drivers.add(`${current}:${level}`);
  }
  if (starts > 1 || drivers.size > 1) return { assignment: "mixed", models: [...drivers].sort() };
  if (events_dropped !== 0) return { assignment: "unrecorded" };
  return { assignment: "attributed", model, thinking };
}

const repoCounts = rows => Object.fromEntries([...Map.groupBy(rows, r => r.repo)].map(([repo, group]) => [repo, group.length]));
const totalTokens = items => sumOrNull(items.flatMap(item => TOKEN_KEYS.map(k => num(item.tokens?.[k]))));

function roleCoverage(rows) {
  return {
    runs: rows.length, shipped: rows.filter(r => r.status === "shipped" && !r.truncated).length,
    truncated: rows.filter(r => r.truncated).length, per_repo: repoCounts(rows),
  };
}

function roleSummary(entries, name, kind) {
  const phase = kind === "phase";
  const role = phase ? `phase:${name}` : name;
  const observations = [];
  for (const entry of entries) {
    const data = obj(phase ? entry.readPhases[name] : entry.personas[name]);
    if (!data) continue;
    const assignment = phase ? phaseAssignment(entry, name, data) : personaAssignment(entry, name, data);
    observations.push({ assignment, data, row: entry.row, review: obj(entry.reviews?.[name]) });
  }
  const assignments = [];
  for (const group of Map.groupBy(observations, o => JSON.stringify(o.assignment)).values()) {
    const bucket = { ...group[0].assignment, ...roleCoverage(group.map(o => o.row)) };
    const items = group.map(o => o.data);
    const tokens = totalTokens(items);
    const cost = sumOrNull(items.map(item => num(item.tokens?.cost)));
    if (phase) {
      const recorded = items.map(callsOf).filter(c => c !== null);
      const calls = recorded.length ? recorded.flat() : null;
      assignments.push({ ...bucket, phase_duration_s: sumOrNull(items.map(p => num(p.duration_s))),
        phase_tokens: tokens, phase_cost: cost, parent_calls: calls?.length ?? null, ...bigStats(calls) });
    } else {
      const reviews = group.map(o => o.review).filter(Boolean);
      assignments.push({ ...bucket, dispatches: sumOrNull(items.map(p => num(p.dispatches))), tokens, cost,
        reviews: reviews.length ? { nonzero_exit: sumOrNull(reviews.map(r => num(r.nonzero_exit))), findings: sumFindings(reviews) } : null });
    }
  }
  return { role, kind, status: observations.length ? "recorded" : "no_runs", ...roleCoverage(observations.map(o => o.row)), assignments };
}

export function aggregateRoles(entries, legs) {
  const byMajor = Map.groupBy(entries, e => majorOf(e.row.version));
  const legGroups = Map.groupBy(legs, leg => majorOf(leg.gauntlet_version));
  const majors = new Set([...byMajor.keys(), ...legGroups.keys()]);
  return [...majors].sort(compareMajor).map(major => {
    const pool = byMajor.get(major) ?? [];
    const others = new Set(pool.flatMap(e => Object.keys(e.personas).filter(name => obj(e.personas[name]) && !TARGETS.includes(name))));
    const roles = [
      ...TARGETS.map(name => roleSummary(pool, name, "persona")),
      ...PHASES.map(name => roleSummary(pool, name, "phase")),
      ...[...others].sort().map(name => roleSummary(pool, name, "persona")),
    ];
    for (const [skill, role] of Object.entries(LEG_ROLES)) {
      const matches = (legGroups.get(major) ?? []).filter(leg => leg.skill === skill);
      if (!matches.length) continue;
      roles.push({ role, kind: "leg", skill, status: "unmeasured_leg", legs: matches.length, per_repo: repoCounts(matches),
        models: [...new Set(matches.flatMap(recordedModels))].sort(), tokens: totalTokens(matches), cost: sumOrNull(matches.map(l => num(l.cost))) });
    }
    return { major, roles };
  });
}

const formatRepos = counts => Object.keys(counts).sort().map(repo => `${repo}=${counts[repo]}`).join(", ");
const coverageText = r => `runs=${r.runs} shipped=${r.shipped} truncated=${r.truncated} ${formatRepos(r.per_repo)}`.trimEnd();

export function renderRoles(roleGroups) {
  const lines = ["roles"];
  for (const { major, roles } of roleGroups) {
    lines.push(`major: ${major}`);
    for (const r of roles) {
      if (r.kind === "leg") {
        lines.push(`${r.role} ${r.status} skill=${r.skill} legs=${r.legs} ${formatRepos(r.per_repo)} pooled models=${r.models.join(",") || "-"} tokens=${dash(r.tokens)} cost=${fmtCost(r.cost)}`);
        continue;
      }
      const source = r.kind !== "phase" ? "" : r.role === "phase:brainstorm" ? " session-startup" : ` piGauntlet.phaseModels.${r.role.slice(6)}`;
      lines.push(`${r.role}${source} ${r.status} ${coverageText(r)}`);
      for (const a of r.assignments) {
        const label = a.model ? `${a.model}:${a.thinking}` : a.models?.join(",") ?? "";
        const prefix = `  ${a.assignment} ${label} ${coverageText(a)}`;
        if (r.kind === "phase") {
          lines.push(`${prefix} parent_calls=${dash(a.parent_calls)} big_calls=${dash(a.big_calls)} big_write_share=${dash(a.big_write_share)}` +
            ` phase-total (incl. subagents) duration_s=${dash(a.phase_duration_s)} tokens=${dash(a.phase_tokens)} cost=${fmtCost(a.phase_cost)}`);
        } else {
          const review = a.reviews ? ` nonzero_exit=${dash(a.reviews.nonzero_exit)} findings(b/M/m)=${findingsCell(a.reviews.findings)}` : "";
          lines.push(`${prefix} dispatches=${dash(a.dispatches)} tokens=${dash(a.tokens)} cost=${fmtCost(a.cost)}${review}`);
        }
      }
    }
  }
  return lines.join("\n");
}
