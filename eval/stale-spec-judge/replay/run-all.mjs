import { execFileSync, spawn } from "node:child_process";
import { appendFileSync, mkdirSync, openSync, closeSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, posix, relative, resolve } from "node:path";
import { homedir } from "node:os";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
const bin = join(root, "bin/gauntlet-spec-index.mjs");
const limit = 20;
const read = (file) => readFileSync(file, "utf8");
const save = (file, value) => writeFileSync(file, JSON.stringify(value, null, 2) + "\n");
const sh = (cmd, args, opts = {}) => execFileSync(cmd, args, {
  encoding: "utf8", maxBuffer: 128 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"], ...opts,
});
const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'";
const specPath = /^(?:[^/]+\/)?docs?\/specs\/[^/]+\.md$/;
const diffModes = { names: ["--name-status"], stat: ["--stat"], patch: [] };
const unique = (items) => [...new Set(items)];

function predecessorHeaders(contract) {
  const header = contract.split(/^#{1,6}\s.*$/m, 3)[1] ?? "";
  return [...header.matchAll(/^\*\*Predecessor:\*\* (.+)$/gm)]
    .map(([, value]) => value.trim()).filter((value) => value !== "none");
}

export function bannerTargetsSpec(line, spec, predecessor) {
  const href = line.match(/^\+> \*\*Superseded by:\*\* \[[^\]]+\]\(([^)]+)\) - /)?.[1].split("#", 1)[0];
  return Boolean(href) && !posix.isAbsolute(href) && posix.join(posix.dirname(predecessor), href) === spec;
}

export function addedBannerLines(patch, lines, spec, predecessor) {
  const remove = new Set();
  let next = 0;
  for (const line of patch.split("\n")) {
    const hunk = line.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/);
    if (hunk) next = Number(hunk[1]);
    else if (next && line.startsWith("+")) {
      if (bannerTargetsSpec(line, spec, predecessor)) remove.add(next - 1);
      next++;
    } else if (next && line.startsWith(" ")) next++;
  }
  if (!remove.size) return remove;
  let opening;
  for (const [i, line] of lines.entries()) {
    const fence = line.match(/^(?:`{3,}|~{3,})/)?.[0];
    if (!fence) continue;
    if (!opening) opening = { fence, i };
    else if (fence.startsWith(opening.fence) && !line.slice(fence.length).trim()) {
      for (let n = opening.i + 1; n < i; n++) remove.delete(n);
      opening = undefined;
    }
  }
  return remove;
}

function blind(git, base, head, spec, dir) {
  const truth = new Set();
  const mixed = [];
  const changes = git("diff", "--find-renames", "--name-status", "-z", base, head).split("\0");
  for (let i = 0; i < changes.length - 1;) {
    const status = changes[i++];
    const path = changes[i++];
    if (/^[RC]/.test(status)) i++;
    if (!specPath.test(path) || path === spec) continue;
    if (status === "D") truth.add(path);
    if (status !== "M") continue;
    const patch = git("diff", "--no-ext-diff", "--no-textconv", "-U0", base, head, "--", path);
    const after = git("show", `${head}:${path}`);
    // Remove only new banners pointing to this successor, not existing marks or other edits.
    const lines = after.split("\n");
    const remove = addedBannerLines(patch, lines, spec, path);
    if (!remove.size) continue;
    truth.add(path);
    const before = git("show", `${base}:${path}`);
    const blinded = lines.filter((_, n) => !remove.has(n));
    // A blank line added to separate a new banner must not leave a label-only file in the diff.
    let result = blinded.join("\n");
    if (before.replace(/^\s*$/gm, "").replace(/\n+/g, "\n") === result.replace(/^\s*$/gm, "").replace(/\n+/g, "\n")) result = before;
    if (result !== before) mixed.push({ path, before, result });
  }
  save(join(dir, "reference.json"), [...truth]);
  const exclude = ["--", ".", ...[...truth].map((path) => `:(exclude,literal)${path}`)];
  const extra = Object.fromEntries(Object.keys(diffModes).map((mode) => [mode, ""]));
  if (mixed.length) {
    const pair = join(dir, "mixed");
    for (const { path, before, result } of mixed) {
      for (const [side, text] of [["old", before], ["new", result]]) {
        const file = join(pair, side, path);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, text);
      }
    }
    for (const [mode, flags] of Object.entries(diffModes)) {
      try {
        sh("git", ["diff", "--no-index", "--no-color", ...flags, "old", "new"], { cwd: pair });
      } catch (error) {
        if (error.status !== 1) throw error;
        extra[mode] = error.stdout.replaceAll(/^(diff --git a\/|--- a\/)old\//gm, "$1")
          .replaceAll(/^(diff --git .* b\/|\+\+\+ b\/)new\//gm, "$1")
          .replaceAll(/^M\tnew\//gm, "M\t").replaceAll(/^ new\//gm, " ");
      }
    }
  }
  for (const [mode, flags] of Object.entries(diffModes)) {
    const original = git("diff", "--find-renames", "--no-ext-diff", "--no-textconv", "--no-color", ...flags, base, head, ...exclude);
    writeFileSync(join(dir, `diff.${mode}`), original + extra[mode]);
  }
  return truth;
}

const stop = new Set("the a an and or of to in on for with by from at as is are be it its this that when so not no every each into than then their them they one two can still instead only also after before under over out up off per via".split(" "));
const template = new Set(["problem", "acceptance criteria", "design", "integration", "errors and edge cases", "tests", "documentation impact", "out of scope", "open questions", "legs", "rework record"]);
const terms = (source) => unique(source.toLowerCase().split(/[^\p{L}\p{N}]+/u)
  .filter((token) => token.length >= 2 && !stop.has(token) && !/^(?:ref|ope|\d+)$/.test(token))).slice(0, 15);

function today(index, spec, subject, contract) {
  const masked = contract.replace(/^\*\*Predecessor:\*\*.*$/gm, "");
  const title = masked.match(/^# (.+)$/m)?.[1] ?? "";
  const headings = [...masked.matchAll(/^## (.+)$/gm)].map(([, heading]) => heading)
    .filter((heading) => !template.has(heading.trim().toLowerCase()));
  const goal = masked.match(/^\*\*Goal:\*\* (.+)$/m)?.[1] ?? "";
  const lookup = (source, n, exclude) => {
    const tokens = terms(source);
    if (!tokens.length) return [];
    return index("--query", tokens.join(" "), "--limit", String(n), ...exclude).trimEnd().split("\n").slice(1)
      .map((line) => line.split("\t")[1]).filter((path) => path && path !== spec);
  };
  return unique([
    ...lookup(subject.replace(/\(ref [^)]*\)|\(#\d+\)/gi, ""), 10, []),
    ...lookup([title, ...headings, goal].join(" "), 5, ["--exclude", spec]),
  ]);
}

function score(reply, truth, index, searchArgs, named, spec, tree, contract, names) {
  const lines = reply.trimEnd().split("\n");
  const issues = [];
  const first = lines[0];
  if (first !== "Stale-spec check: complete") issues.push("no complete reply");
  const phrasesLine = lines[1]?.match(/^Phrases: (.+)$/)?.[1];
  const phraseItems = [...(phrasesLine ?? "").matchAll(/`([^`]+)` \(\d+\)/g)];
  const phrases = phraseItems.map(([, phrase]) => phrase);
  const validPhrases = phrasesLine === "none" || (phrases.length && phraseItems.map(([item]) => item).join(", ") === phrasesLine);
  const count = lines[2]?.match(/^Candidates: (\d+) judged$/);
  const sections = lines.slice(3).filter((line) => line.trim());
  const evidenceAt = sections.indexOf("Evidence:");
  const unquote = (text) => text.replace(/^`([^`]+)`$/, "$1");
  const rows = [];
  for (const line of sections.slice(2, evidenceAt < 0 ? undefined : evidenceAt)) {
    const cells = line.trim().split("|");
    const [path, verdict, scope, reason] = cells.slice(1, -1).map((cell) => cell.trim());
    if (cells.length !== 6 || cells[0] || cells[5] || !path || !reason || !["stale", "still true", "already marked", "not judged"].includes(verdict)) {
      issues.push("malformed row");
      continue;
    }
    rows.push({ path: unquote(path), verdict, scope, reason });
  }
  if (!count || !validPhrases || sections[0] !== "| path | verdict | scope | reason |" || !/^\|(?:\s*:?-+:?\s*\|){4}$/.test(sections[1] ?? "") || evidenceAt < 2) issues.push("missing or malformed reply sections");
  if (count && rows.length !== Number(count[1])) issues.push("inconsistent judged count");
  const roster = [];
  const pathKey = (path) => resolve(tree, path);
  if (first === "Stale-spec check: complete" && validPhrases && (phrases.length || named.length)) {
    try {
      const found = index(...searchArgs, ...phrases.flatMap((phrase) => ["--phrase", phrase])).split("\n");
      const superseded = new Set(found.filter((line) => /^named\t.*\tsuperseded$/.test(line)).map((line) => line.split("\t")[1]));
      const ranked = found.filter((line) => /^\d+\t/.test(line)).map((line) => line.split("\t")[1]);
      const seen = new Set([pathKey(spec)]);
      for (const path of [...named.filter((path) => !superseded.has(path)), ...ranked]) {
        const key = pathKey(path);
        if (seen.has(key)) continue;
        seen.add(key);
        roster.push(path);
      }
    } catch {
      issues.push("could not rebuild the ranked roster");
    }
  }
  const admitted = roster.slice(0, limit);
  const overflow = roster.slice(limit);
  const byPath = new Map(rows.map((row) => [row.path, row]));
  if (byPath.size !== rows.length || rows.length !== admitted.length || !admitted.every((path) => byPath.has(path))) issues.push("reply does not match the admitted roster");
  const order = new Map(roster.map((path, i) => [path, i]));
  rows.sort((a, b) => (order.get(a.path) ?? Infinity) - (order.get(b.path) ?? Infinity));
  const diffPaths = new Set(names.split("\n").flatMap((line) => line.split("\t").slice(1)));
  const contractLines = contract.trimEnd().split("\n");
  const titleAt = contractLines.findIndex((line) => /^# /.test(line));
  const bodyAt = contractLines.findIndex((line, i) => i > titleAt && /^#{1,6}\s/.test(line));
  const evidence = evidenceAt < 0 ? [] : sections.slice(evidenceAt + 1);
  const locators = evidence.map((line) => line.match(/^- (.+): line (\d+); (.+)$/));
  const stale = rows.filter(({ verdict }) => verdict === "stale");
  if (stale.length ? !locators.every((locator) => locator && byPath.get(unquote(locator[1]))?.verdict === "stale") : evidence.length !== 1 || evidence[0] !== "none") issues.push("malformed evidence section");
  for (const { path, verdict, scope } of rows) {
    if (!admitted.includes(path)) continue;
    const designNamed = named.includes(path);
    if (path === spec || (!designNamed && (isAbsolute(path) || path.split("/").includes("..")))) {
      issues.push("invalid candidate path");
      continue;
    }
    if (verdict === "not judged") continue;
    let candidate;
    try {
      const file = resolve(tree, path);
      if (!statSync(file).isFile()) {
        issues.push("judged candidate is not a file");
        continue;
      }
      if (verdict !== "stale") continue;
      candidate = read(file);
    } catch {
      issues.push("judged candidate is missing or unreadable");
      continue;
    }
    const lineCount = candidate.split("\n").length - Number(candidate.endsWith("\n"));
    const validLocator = locators.some((locator) => {
      if (!locator || unquote(locator[1]) !== path || +locator[2] < 1 || +locator[2] > lineCount) return false;
      const source = unquote(locator[3]);
      if (diffPaths.has(source)) return true;
      const line = Number(source.match(/^contract line (\d+)$/)?.[1]);
      return designNamed && bodyAt >= 0 && line > bodyAt && line <= contractLines.length;
    });
    if (!scope || scope === "-" || !validLocator) issues.push("stale row lacks scope or valid evidence");
  }
  const truthKeys = new Set([...truth].map(pathKey));
  const rosterByKey = new Map(roster.map((path) => [pathKey(path), path]));
  const missed = [...truth].flatMap((path) => {
    const spelling = rosterByKey.get(pathKey(path));
    const row = byPath.get(spelling);
    if (admitted.includes(spelling) && row?.verdict === "stale") return [];
    return [{
      path: spelling ?? path,
      cause: overflow.includes(spelling) ? "beyond the limit" : admitted.includes(spelling) ? row?.verdict ?? "no verdict" : "never returned",
      reason: row?.reason,
    }];
  });
  const matchesTruth = ({ path }) => truthKeys.has(pathKey(path));
  return {
    returned: roster.length, judged: rows.length,
    matched: stale.filter(matchesTruth).length,
    outside: stale.filter((row) => !matchesTruth(row)).length,
    lastStaleRank: Math.max(0, ...stale.map(({ path }) => (order.get(path) ?? -1) + 1)),
    review: stale.filter((row) => !matchesTruth(row) || row.scope === "fully"), missed, issues,
  };
}

async function runCase(config, entry, dir) {
  const { repo, commit, spec } = entry;
  const git = (...args) => sh("git", ["-C", repo, ...args]);
  const head = git("rev-parse", "--verify", `${commit}^{commit}`).trim();
  const base = git("rev-parse", "--verify", `${head}^`).trim();
  const tree = join(dir, "tree");
  const agentDir = join(dir, "agent");
  mkdirSync(tree);
  mkdirSync(agentDir);
  const folders = unique(git("ls-tree", "-r", "-z", "--name-only", base).split("\0").filter((path) => specPath.test(path)).map(dirname));
  if (folders.length) {
    const archive = sh("git", ["-C", repo, "archive", base, ...folders], { encoding: "buffer" });
    sh("tar", ["-xf", "-", "-C", tree], { input: archive, stdio: ["pipe", "pipe", "pipe"] });
  }
  const contractFile = join(tree, spec);
  const contract = git("show", `${head}:${spec}`);
  mkdirSync(dirname(contractFile), { recursive: true });
  writeFileSync(contractFile, contract);
  const truth = blind(git, base, head, spec, dir);
  sh("git", ["init", "-q", tree]);
  const authDir = resolve(config.agentDir ?? process.env.PI_CODING_AGENT_DIR ?? join(homedir(), ".pi/agent"));
  process.env.PI_CODING_AGENT_DIR = agentDir;
  const index = (...args) => sh(process.execPath, [bin, ...args], { cwd: tree });
  index("--named", spec, "--exclude", spec);
  const db = new DatabaseSync(join(tree, ".pi/gauntlet/index.sqlite"), { readOnly: true });
  const specsIndexed = db.prepare("SELECT count(*) AS n FROM specs WHERE path != ?").get(spec).n;
  db.close();
  const todayFound = today(index, spec, git("show", "-s", "--format=%s", head), contract).filter((path) => truth.has(path)).length;
  save(join(dir, "baseline.json"), { specsIndexed, humanMarked: truth.size, todayFound });

  const design = predecessorHeaders(contract);
  const named = design.map((value) => value.split(/,\s/, 1)[0]);
  const searchArgs = ["--exclude", spec, ...named.flatMap((path) => ["--named", path]), ...(entry.fullMark ? ["--full-mark", entry.fullMark] : [])];
  const task = [
    `Contract: ${contractFile}`,
    `Diff: ${Object.keys(diffModes).map((mode) => join(dir, `diff.${mode}`)).join(" ")}`,
    `Formatter: CONTRACTS=${quote(contractFile)}`,
    ...((design.length ? design : ["none"]).map((value) => `Design-named: ${value}`)),
    `Limit: ${limit}`,
    `Search: ${["node", bin, ...searchArgs].map(quote).join(" ")}`,
  ].join("\n");
  writeFileSync(join(dir, "task.txt"), task);
  const pi = await import(pathToFileURL(join(resolve(config.piPackage), "dist/index.js")).href);
  const modelSpec = config.model ?? `${process.env.PI_PROVIDER}/${process.env.PI_MODEL}`;
  const [provider, id] = modelSpec.split("/");
  const thinkingLevel = config.thinking ?? process.env.PI_REASONING_LEVEL;
  const runtime = await pi.ModelRuntime.create({ authPath: join(authDir, "auth.json"), modelsPath: join(authDir, "models.json") });
  const model = runtime.getModel(provider, id);
  if (!model) throw new Error(`model unavailable: ${modelSpec}`);
  const persona = read(join(root, "agents/stale-spec-judge.md")).replace(/^---\n[\s\S]*?\n---\n/, "").trim();
  const settingsManager = pi.SettingsManager.inMemory({ retry: { enabled: false } });
  const resourceLoader = new pi.DefaultResourceLoader({
    cwd: tree, agentDir, settingsManager, noExtensions: true, noSkills: true,
    noPromptTemplates: true, noThemes: true, noContextFiles: true,
    systemPromptOverride: () => persona, appendSystemPromptOverride: () => [],
  });
  await resourceLoader.reload();
  const { session } = await pi.createAgentSession({
    cwd: tree, agentDir, modelRuntime: runtime, model, thinkingLevel,
    tools: ["read", "grep", "bash"], resourceLoader, settingsManager, sessionManager: pi.SessionManager.inMemory(tree),
  });
  try {
    session.subscribe((event) => {
      if (event.type === "message_end") appendFileSync(join(dir, "transcript.jsonl"), JSON.stringify(event.message) + "\n");
    });
    await session.prompt(task);
    const reply = session.messages.findLast((m) => m.role === "assistant")?.content.filter((c) => c.type === "text").map((c) => c.text).join("\n") ?? "";
    writeFileSync(join(dir, "reply.txt"), reply);
    const cost = session.getSessionStats().cost;
    save(join(dir, "usage.json"), { model: modelSpec, thinking: thinkingLevel, cost });
    const result = score(reply, truth, index, searchArgs, named, spec, tree, contract, read(join(dir, "diff.names")));
    save(join(dir, "score.json"), { specsIndexed, humanMarked: truth.size, todayFound, cost, ...result });
    if (result.issues.length) process.exitCode = 1;
  } finally {
    session.dispose();
  }
}

if (import.meta.main) {
  const config = JSON.parse(read(join(here, "cases.json")));
  if (process.argv[2] === "--case") {
    const [label, dir] = process.argv.slice(3);
    await runCase(config, config.cases.find((entry) => entry.label === label), dir);
  } else {
    if (!config.cases.length || config.cases.some(({ label, spec }) => !/^[A-Z]\d+$/.test(label) || !specPath.test(spec) || spec.startsWith("../")) || unique(config.cases.map(({ label }) => label)).length !== config.cases.length) {
      throw new Error("cases need unique anonymous labels and repo-relative spec paths");
    }
    const [option, labels, ...rest] = process.argv.slice(2);
    const only = labels?.split(",");
    if (option !== undefined && (option !== "--only" || !only?.length || rest.length || only.some((label) => !config.cases.some((entry) => entry.label === label)))) {
      throw new Error("usage: run-all.mjs [--only <label,...>] with configured labels");
    }
    const queue = config.cases.filter(({ label }) => !only || only.includes(label));
    const scratch = sh("mktemp", ["-d", join(process.env.TMPDIR || "/tmp", "stale-spec-replay.XXXXXX")]).trim();
    console.log(`Scratch: ${scratch}`);
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (queue.length) {
        const { label } = queue.shift();
        const dir = join(scratch, label);
        mkdirSync(dir);
        const log = openSync(join(dir, "case.log"), "w");
        const worker = spawn("timeout", ["-k", "30", "600", process.execPath, fileURLToPath(import.meta.url), "--case", label, dir], { stdio: ["ignore", log, log] });
        closeSync(log);
        const status = await new Promise((resolve) => {
          worker.once("error", (error) => resolve(error.code));
          worker.once("exit", (code, signal) => resolve(code ?? signal));
        });
        console.log(`${label}: exit ${status}`);
        if (status !== 0) process.exitCode = 1;
      }
    }));
  }
}
