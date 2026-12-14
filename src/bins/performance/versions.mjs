import { compareMajor, dash, fmtCost, fmtCount, fmtMin, majorOf, num, pair, stat, sumOrNull, table } from "./shared.mjs";

export const key = "by_version";
const HEADER = ["n", "shipped", "truncated", "wall p50/max", "tokens p50/max", "cost p50/max", "cost total", "disp p50", "grants p50/max", "reopens p50/max", "loops p50/max", "findings p50 b/M/m", "models"];
export const aggregate = (entries) => rollup(entries, false);
export const aggregateByRepo = (entries) => rollup(entries, true);

function rollup(entries, byRepo) {
  const groups = new Map();
  for (const { row } of entries) {
    const major = majorOf(row.version);
    const key = byRepo ? JSON.stringify([major, row.repo]) : major;
    if (!groups.has(key)) groups.set(key, { major, rows: [] });
    groups.get(key).rows.push(row);
  }
  return [...groups.values()].map(({ major, rows: all }) => {
    const shipped = all.filter((r) => r.status === "shipped" && !r.truncated);
    const models = {};
    for (const r of shipped) for (const m of r.models) models[m] = (models[m] ?? 0) + 1;
    return {
      major,
      ...(byRepo ? { repo: all[0].repo } : { repos: [...new Set(all.map(r => r.repo))].sort() }),
      n: all.length,
      shipped: shipped.length,
      truncated: all.filter((r) => r.truncated).length,
      wall_s: stat(shipped, (r) => r.wall_s),
      tokens: stat(shipped, (r) => r.tokens),
      cost: stat(shipped, (r) => r.cost),
      cost_total: sumOrNull(shipped.map(r => num(r.cost))),
      dispatches: { p50: stat(shipped, (r) => r.dispatches).p50 },
      grants: stat(shipped, (r) => r.grants),
      reopens: stat(shipped, (r) => r.reopens),
      loops: stat(shipped, (r) => r.loops),
      findings: {
        blocker: { p50: stat(shipped, (r) => r.findings?.blocker ?? null).p50 },
        major: { p50: stat(shipped, (r) => r.findings?.major ?? null).p50 },
        minor: { p50: stat(shipped, (r) => r.findings?.minor ?? null).p50 },
      },
      models,
    };
  }).sort((a, b) => compareMajor(a.major, b.major) || (byRepo ? a.repo.localeCompare(b.repo) : 0));
}
const versionRow = (g) => [
  g.major, g.repo ?? g.repos.join(", "), String(g.n), String(g.shipped), String(g.truncated),
  pair(g.wall_s, fmtMin), pair(g.tokens, fmtCount), pair(g.cost, fmtCost), fmtCost(g.cost_total),
  dash(g.dispatches.p50), pair(g.grants, dash), pair(g.reopens, dash), pair(g.loops, dash),
  `${dash(g.findings.blocker.p50)}/${dash(g.findings.major.p50)}/${dash(g.findings.minor.p50)}`,
  Object.entries(g.models).map(([m, n]) => `${m}:${n}`).join(",") || "-",
];
export const renderText = (agg) => ["by version", table(["major", "repos", ...HEADER], agg.map(versionRow))].join("\n");
export const renderByRepo = (agg) => ["by repo", table(["major", "repo", ...HEADER], agg.map(versionRow))].join("\n");
