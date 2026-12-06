#!/usr/bin/env node

// src/bins/gauntlet-loop-admit.mjs
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { relative, resolve, sep } from "node:path";

// extensions/lib/loop-admission.ts
var cells = (line) => line.split(/(?<!\\)\|/).slice(1, -1).map((s) => s.trim());
var rowStart = /^\|\s*(\d+)\s*\|/;
var ordinaryDecision = /^row (\d+) (done|failed) \| .{1,200} \| .{1,200}$/;
var seedDecision = /^row 0 done \| seeded (\d+) rows, closed (\d+) on baseline \| .{1,200}$/;
var segments = (s) => s.split(";");
var owns = (map, id, repo) => map.some((r) => r[0] === id && r[2] === repo);
var same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
var malformed = () => {
  throw new Error("malformed ledger");
};
var lineCells = (line, expected) => line?.startsWith("|") && line.endsWith("|") && same(cells(line), expected);
function parseLedger(text) {
  const lines = text.split("\n").map((s) => s.trim());
  if (lines[0] !== "# Ledger - loop engine") malformed();
  let i = lines.findIndex((line) => line.startsWith("|"));
  if (i < 0 || !lineCells(lines[i], ["row", "status", "attempts", "evidence"])) malformed();
  const header = lines.slice(0, i).filter(Boolean);
  if (!lineCells(lines[++i], Array(4).fill("---"))) malformed();
  const rows = /* @__PURE__ */ new Map();
  while (lines[++i]) {
    const id = rowStart.exec(lines[i])?.[1];
    if (!id || rows.has(id)) return malformed();
    const row = cells(lines[i]);
    if (!/(?<!\\)\|$/.test(lines[i]) || row.length !== 4) throw new Error(`row ${id}: malformed row`);
    rows.set(id, row);
  }
  const skipBlanks = () => {
    while (lines[i] === "") i++;
  };
  skipBlanks();
  let mapping;
  if (lines[i] === "## Leg mapping") {
    i++;
    skipBlanks();
    if (!lineCells(lines[i++], ["row", "ac", "leg"]) || !lineCells(lines[i++], Array(3).fill("---"))) malformed();
    mapping = [];
    while (rowStart.test(lines[i] ?? "")) {
      const row = cells(lines[i]);
      if (!/(?<!\\)\|$/.test(lines[i++]) || row.length !== 3) malformed();
      mapping.push(row);
    }
    skipBlanks();
  }
  if (lines[i++] !== "## Decisions") malformed();
  const decisions = lines.slice(i).filter(Boolean);
  if (decisions.some((line) => /^#+\s/.test(line))) malformed();
  return { header, rows, mapping, decisions };
}
var miss = (reason) => ({ verdict: "miss", reason });
var cannot = (reason) => ({ verdict: "cannot-judge", reason });
var iterations = (header) => header.filter((l) => l.startsWith("iterations:"));
function admitHomeReturn({ before, after, tuple }) {
  const dispatch = /^(seed|[1-9]\d*) \| (\S+) \| [a-f0-9]{7,40}$/.exec(tuple);
  if (!dispatch) return cannot("invalid dispatched tuple");
  const [, target, repo] = dispatch;
  const seed = target === "seed";
  let old;
  try {
    old = parseLedger(before);
  } catch {
    return cannot("malformed before-image");
  }
  if (old.header.some((s) => s.startsWith("pending:"))) return cannot("before-image carries pending");
  const count = iterations(old.header);
  if (count.length !== 1 || !/^iterations: \d+$/.test(count[0])) return cannot("invalid before-image iteration");
  const belongs = (id) => !old.mapping || owns(old.mapping, id, repo);
  if (![...old.rows.keys()].some(belongs)) return cannot("no row for dispatched repo");
  if (!seed && (!belongs(target) || !["open", "failed"].includes(old.rows.get(target)?.[1] ?? ""))) return cannot("not an open or failed target of dispatched repo");
  const resultLines = after.split("\n").map((s) => s.trim());
  const start = resultLines.findIndex((s, i) => i > 0 && (s.startsWith("|") || s === "## Decisions" || s === "## Leg mapping"));
  const head = resultLines.slice(0, start < 0 ? void 0 : start);
  if (!head.includes(`returned: ${tuple}`) && !head.includes(`pending: ${tuple}`)) return cannot("result does not carry dispatched tuple");
  if (!head.includes(`iterations: ${BigInt(count[0].split(":")[1]) + 1n}`)) return cannot("result iteration is not before-image plus one");
  let next;
  try {
    next = parseLedger(after);
  } catch (err) {
    return miss(err.message);
  }
  if (iterations(next.header).length !== 1 || next.header.filter((l) => l.startsWith("returned:")).length > 1) return miss("malformed ledger");
  const fixed = (lines) => lines.filter((l) => !/^(iterations|pending|returned):/.test(l));
  const a = fixed(old.header), b = fixed(next.header);
  const flag = `seeded ${repo}: `;
  const flagIndex = seed ? a.indexOf(flag + "no") : -1;
  if (flagIndex >= 0) {
    if (!b.includes(flag + "yes")) return miss("seed: seeded flag not set");
    a[flagIndex] = flag + "yes";
  }
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] !== b[i]) return miss(`header changed: ${(b[i] ?? a[i]).split(":")[0]}`);
  }
  if (JSON.stringify(old.mapping) !== JSON.stringify(next.mapping)) return miss("leg mapping changed");
  if (next.header.some((l) => l.startsWith("pending:"))) return miss("retained pending");
  if (!same([...old.rows.keys()], [...next.rows.keys()])) return miss("rows added, removed or reordered");
  let evidenced = 0, closed = 0;
  const changed = [...next.rows.keys()].filter((id) => id === target || !same(old.rows.get(id), next.rows.get(id))).sort((a2, b2) => Number(a2) - Number(b2));
  for (const id of changed) {
    const [, status, attempts, evidence] = next.rows.get(id);
    const [, was, previous, priorEvidence] = old.rows.get(id);
    const reject = (why) => miss(`row ${id}: ${why}`);
    if (was === "cut") return reject("changed cut row");
    if (!belongs(id)) return reject("foreign row");
    if (seed) {
      if (attempts !== previous) return reject("attempts changed");
      if (was === "done") return reject("changed done row");
      if (status !== was && !(was === "open" && status === "done")) return reject("seed transition");
      if (evidence && evidence !== priorEvidence) evidenced++;
      if (was === "open" && status === "done") closed++;
    } else if (id === target) {
      if (!["done", "failed"].includes(status)) return reject("target status");
      if (!/^\d+$/.test(attempts) || Number(attempts) !== Number(previous) + 1) return reject("target attempts");
    } else {
      if (was === "done") return reject("changed done row");
      if (was !== "open") return reject("extra not open");
      if (status !== "done") return reject("extra not done");
      if (attempts !== previous) return reject("extra attempts");
    }
    const parts = segments(evidence);
    if (!parts[0].trim()) return reject("empty evidence");
    if (parts.length > 4) return reject("evidence over three result lines");
  }
  if (seed && !evidenced) return miss("seed: no row given evidence");
  if (!same(old.decisions, next.decisions.slice(0, old.decisions.length))) return miss("prior decisions changed");
  const decisions = next.decisions.slice(old.decisions.length);
  if (seed) {
    const match = seedDecision.exec(decisions[0]);
    if (decisions.length !== 1 || !match) return miss("seed decision mismatch");
    if (+match[1] !== evidenced || +match[2] !== closed) return miss("seed counts mismatch");
  } else {
    const seen = /* @__PURE__ */ new Set();
    const parsed = decisions.map((d) => ordinaryDecision.exec(d));
    const bad = parsed.indexOf(null);
    if (bad >= 0) return miss(`decision ${bad + 1}: malformed`);
    for (const d of parsed) {
      if (seen.has(d[1])) return miss(`row ${d[1]}: duplicate decision`);
      seen.add(d[1]);
    }
    for (const d of parsed) {
      if (!changed.includes(d[1]) || next.rows.get(d[1])?.[1] !== d[2]) return miss(`row ${d[1]}: unmatched decision`);
    }
    for (const id of changed) if (!seen.has(id)) return miss(`row ${id}: missing decision`);
    if (parsed[0][1] !== target) return miss("target decision not first");
  }
  return { verdict: "admitted", decision: decisions[0], rows: changed.map(Number), decisions };
}

// src/bins/gauntlet-loop-admit.mjs
function home(args2) {
  if (args2.length !== 3) throw new Error("expected home <worktree> <ledger path> <tuple>");
  const [checkout, path, tuple] = args2;
  const sha = /^(?:seed|[1-9]\d*) \| \S+ \| ([a-f0-9]{7,40})$/.exec(tuple)?.[1];
  if (!sha) throw new Error("invalid dispatched tuple");
  const git = (...args3) => execFileSync("git", ["-C", checkout, ...args3], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], maxBuffer: Infinity });
  const root = realpathSync(git("rev-parse", "--show-toplevel").trimEnd());
  const rel = relative(root, resolve(root, path));
  if (rel === ".." || rel.startsWith(`..${sep}`)) throw new Error("ledger path outside worktree");
  const snapshot = (rev) => git("show", `${rev}:${rel}`);
  return admitHomeReturn({ before: snapshot(sha), after: snapshot("HEAD"), tuple });
}
var [mode, ...args] = process.argv.slice(2);
var result;
try {
  if (mode !== "home") throw new Error("expected home mode");
  result = home(args);
} catch (err) {
  result = { verdict: "cannot-judge", reason: err.message };
}
console.log(JSON.stringify(result));
process.exitCode = { admitted: 0, miss: 1, "cannot-judge": 2 }[result.verdict];
