#!/usr/bin/env node

// src/bins/gauntlet-loop-admit.mjs
import { execFileSync } from "node:child_process";
import { readFileSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";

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
var lineCells = (line, expected) => line?.startsWith("|") && line.trimEnd().endsWith("|") && same(cells(line), expected);
function parseLedger(text) {
  const lines = text.split("\n");
  if (lines[0] !== "# Ledger - loop engine") malformed();
  let i = lines.findIndex((line) => line.trimStart().startsWith("|"));
  if (i < 0 || !lineCells(lines[i], ["row", "status", "attempts", "evidence"])) malformed();
  const header = lines.slice(0, i).map((line) => line.trim()).filter(Boolean);
  if (!lineCells(lines[++i], Array(4).fill("---"))) malformed();
  const rows = /* @__PURE__ */ new Map();
  const seen = /* @__PURE__ */ new Set();
  while (lines[++i]?.trim()) {
    const id = rowStart.exec(lines[i])?.[1];
    if (!id) return malformed();
    const numericId = BigInt(id);
    if (seen.has(numericId)) return malformed();
    const row = cells(lines[i]);
    if (!/(?<!\\)\|$/.test(lines[i].trimEnd()) || row.length !== 4) throw new Error(`row ${id}: malformed row`);
    seen.add(numericId);
    rows.set(id, row);
  }
  const skipBlanks = () => {
    while (lines[i]?.trim() === "") i++;
  };
  skipBlanks();
  let mapping;
  if (lines[i]?.trimEnd() === "## Leg mapping") {
    i++;
    skipBlanks();
    if (!lineCells(lines[i++], ["row", "ac", "leg"]) || !lineCells(lines[i++], Array(3).fill("---"))) malformed();
    mapping = [];
    while (rowStart.test(lines[i] ?? "")) {
      const row = cells(lines[i]);
      if (!/(?<!\\)\|$/.test(lines[i++].trimEnd()) || row.length !== 3) malformed();
      mapping.push(row);
    }
    skipBlanks();
  }
  if (lines[i++]?.trimEnd() !== "## Decisions") malformed();
  const decisions = lines.slice(i).map((line) => line.trim()).filter(Boolean);
  if (decisions.some((line) => /^#+\s/.test(line))) malformed();
  return { header, rows, mapping, decisions };
}
var miss = (reason) => ({ verdict: "miss", reason });
var cannot = (reason) => ({ verdict: "cannot-judge", reason });
var iterations = (header) => header.filter((l) => l.startsWith("iterations:"));
function checkCompanionDispatch(input) {
  const tuple = /^pending: (seed|\d+) \| (\S+) \| ([a-f0-9]{7,40})$/.exec(input.pending);
  if (!tuple) return miss("invalid pending");
  const lines = input.saved.split("\n");
  if (lines.filter((l) => l.startsWith("pending:")).length !== 1 || !lines.includes(input.pending) || !lines.includes(`iterations: ${input.iteration}`)) return miss("pending already applied or iteration mismatch");
  return { target: tuple[1], leg: tuple[2], before: tuple[3] };
}
function admitCompanionReturn({ saved, pending, iteration, returnText }) {
  const [target, leg] = pending.slice("pending: ".length).split(" | ");
  const seed = target === "seed";
  const [attribution, count, separator, ...body] = returnText.split("\n");
  if (attribution !== pending) return miss("pending mismatch");
  if (count !== `iteration: ${iteration}`) return miss("iteration mismatch");
  if (separator !== "") return miss("missing result separator");
  const table = (text) => text.split("\n").filter((l) => rowStart.test(l)).map(cells);
  const [ledger, mapping] = saved.split("## Leg mapping\n");
  if (!mapping) return miss("missing mapping");
  const map = table(mapping.split("## Decisions")[0]), oldRows = table(ledger);
  const ids = new Set(map.map((r) => r[0]));
  if (ids.size !== map.length || map.length !== oldRows.length || !oldRows.every((r) => ids.has(r[0]))) return miss("invalid mapping");
  const expected = oldRows.filter((r) => owns(map, r[0], leg) && (seed ? r[1] !== "cut" : r[0] === target));
  if (!expected.length || expected.some((r) => r[1] === "cut")) return miss("foreign or cut target");
  const lines = body.filter((l) => l.trim());
  const start = lines.findIndex((l) => /^row \d+ /.test(l));
  if (start <= 0) return miss("missing rows or decisions");
  const rowLines = lines.slice(0, start), decisions = lines.slice(start), decision = decisions[0];
  const rows = rowLines.map(cells);
  if (!rowLines.every((l) => l.startsWith("|") && l.endsWith("|")) || rows.some((r) => r.length !== 4)) return miss("malformed row");
  if (new Set(rows.map((r) => r[0])).size !== rows.length) return miss("duplicate row");
  if (seed ? rows.length !== expected.length : !rows.some((r) => r[0] === target)) return miss("missing target or seed row");
  for (const [id, status, attempts, evidence] of rows) {
    const old = (seed ? expected : oldRows).find((r) => r[0] === id);
    if (!old || !owns(map, id, leg)) return miss("foreign row");
    const selected = id === target;
    if (!(seed ? /^(open|done)$/ : selected ? /^(done|failed)$/ : /^done$/).test(status)) return miss("invalid status");
    if (!(seed ? /^(open|done)$/ : selected ? /^(open|failed)$/ : /^open$/).test(old[1])) return miss("changed cut or closed row");
    if (!/^\d+$/.test(attempts) || +attempts !== Number(old[2]) + Number(selected) || seed && +attempts !== 0) return miss("attempt mismatch");
    if (!evidence && !(seed && status === "open" && evidence === old[3]) || segments(evidence).length > 4 || /[<>]/.test(evidence)) return miss("unbounded evidence");
    if (seed && old[1] === "done" && status !== "done") return miss("lost baseline closure");
  }
  if (seed) {
    if (decisions.length !== 1) return miss("seed decision mismatch");
    const d = seedDecision.exec(decision);
    if (!d || +d[1] < 1 || +d[1] !== rows.filter((r) => r[3]).length || +d[2] !== rows.filter((r) => r[1] === "done").length) return miss("seed counts mismatch");
  } else {
    const parsed = decisions.map((l) => ordinaryDecision.exec(l));
    if (parsed.length !== rows.length || parsed.some((d) => !d)) return miss("invalid decision set");
    if (parsed[0][1] !== target || new Set(parsed.map((d) => d[1])).size !== rows.length) return miss("decision order or duplicate");
    if (!parsed.every((d) => rows.some((r) => r[0] === d[1] && r[1] === d[2]))) return miss("unmatched decision");
  }
  return { rows: rowLines, decisions, decision };
}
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
  const decisions = [];
  let matched = 0;
  for (const line of next.decisions) {
    if (line === old.decisions[matched]) matched++;
    else decisions.push(line);
  }
  if (matched !== old.decisions.length) return miss("prior decisions changed");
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
  const outside = (rel2) => rel2 === ".." || rel2.startsWith(`..${sep}`);
  let absolute = resolve(root, path);
  if (isAbsolute(path)) {
    const fromCheckout = relative(resolve(checkout), absolute);
    if (!outside(fromCheckout)) absolute = resolve(realpathSync(checkout), fromCheckout);
  }
  const rel = relative(root, absolute);
  if (outside(rel)) throw new Error("ledger path outside worktree");
  const snapshot = (rev) => git("show", `${rev}:${rel}`);
  return admitHomeReturn({ before: snapshot(sha), after: snapshot("HEAD"), tuple });
}
function companion([checkout, pending, iteration, savedPath, returnPath]) {
  let saved;
  const input = { pending, iteration, get saved() {
    return saved ??= readFileSync(savedPath, "utf8");
  } };
  const dispatch = checkCompanionDispatch(input);
  if (dispatch.reason) throw new Error(dispatch.reason);
  const git = (...args2) => execFileSync("git", ["-C", checkout, ...args2], { encoding: "utf8", env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" }, stdio: ["ignore", "pipe", "pipe"] }).trim();
  if (git("status", "--porcelain")) throw new Error("dirty companion");
  if (git("merge-base", "--is-ancestor", dispatch.before, "HEAD")) throw new Error("unrelated HEAD");
  if (git("rev-list", "--count", `${dispatch.before}..HEAD`) !== "1") throw new Error("expected one companion commit");
  const sha = git("rev-parse", "HEAD");
  const result = admitCompanionReturn({ ...input, returnText: readFileSync(returnPath, "utf8") });
  if (result.reason) throw new Error(result.reason);
  return { sha, ...result };
}
var [mode, ...args] = process.argv.slice(2);
try {
  if (mode === "companion") {
    console.log(JSON.stringify(companion(args)));
  } else {
    if (mode !== "home") throw new Error("expected home or companion mode");
    const result = home(args);
    console.log(JSON.stringify(result));
    process.exitCode = { admitted: 0, miss: 1, "cannot-judge": 2 }[result.verdict];
  }
} catch (err) {
  if (mode === "companion") {
    console.error(err.message.trimEnd());
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify({ verdict: "cannot-judge", reason: err.message }));
    process.exitCode = 2;
  }
}
