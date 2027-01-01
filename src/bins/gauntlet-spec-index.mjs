#!/usr/bin/env node
import { readFileSync, appendFileSync, existsSync, statSync, lstatSync, readdirSync, mkdirSync, rmSync, realpathSync, openSync, readSync, closeSync } from "node:fs";
import { join, dirname, basename, isAbsolute, matchesGlob, relative, resolve, sep } from "node:path";
import { homedir } from "node:os";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { extractGauntletSection, mergeGauntlet, planDirsFor, resolveFlowGuards, resolveSpecIndex, resolveTelemetry } from "../../extensions/lib/gauntlet-settings.ts";
import { readSharedSection } from "../../extensions/lib/overrides.ts";
import { readTelemetryBranch, telemetryRepo } from "../../extensions/lib/telemetry-branch.ts";
import { DEFAULT_MARK_OPEN, parseWriterMark } from "./spec-mark-format.mjs";

const SCHEMA_VERSION = 8;
const CACHE_SIDECARS = ["-journal", "-wal", "-shm"];
const LEGACY_MARK = /^([^\]]+)\]\((\S+)\) - (.+)$/s;
const FULLY_BANNER = /^> \*\*Superseded by:\*\* \[.*\]\(.*\) - fully$/;
const MIN_NODE = [24, 15, 0];
const DRAFT_MARKER = "# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing";
const EXCLUDE_LINE = "/.pi/gauntlet/index.sqlite*";
const SKIP_DIRS = new Set([".worktrees", "node_modules", "build"]);
const FENCE = /^ {0,3}(`{3,}|~{3,})/;
const ATX_HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*)|$)/;
const DOC_INCLUDES = ["**/doc/**/*.md", "**/docs/**/*.md", "README.md", "AGENTS.md"];
const DOC_EXCLUDE_GLOBS = ["**/node_modules/**", ".pi/gauntlet/**", ".worktrees/**"];
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS meta  (key TEXT PRIMARY KEY, value TEXT);
  CREATE TABLE IF NOT EXISTS files (corpus TEXT NOT NULL, path TEXT NOT NULL, mtime_ms INTEGER, size INTEGER, PRIMARY KEY (corpus, path));
  CREATE VIRTUAL TABLE IF NOT EXISTS specs USING fts5(
    path UNINDEXED, title UNINDEXED, body, state UNINDEXED,
    tokenize = 'porter unicode61');
  CREATE VIRTUAL TABLE IF NOT EXISTS docs USING fts5(
    path UNINDEXED, title UNINDEXED, body,
    tokenize = 'porter unicode61');
`;

const usage = () => {
  process.stderr.write('usage: gauntlet-spec-index (--prepare [--spec-dir <dir> ... --rev <commit> --cache <absolute path>] | [--corpus specs|docs] [--prepared [--cache <absolute path>]] ([--phrase "<text>"]... [--named <path>]... [--full-mark <regex>] [--exclude <repo-relative path>]... [--read [--page N | --unread] | --limit N] | --read --unread --last [--after <epoch seconds>]))\n');
  process.exit(1);
};
const die = (msg) => {
  process.stderr.write(`${msg}\n`);
  process.exit(2);
};

const compareCodePoints = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b));

function parseArgs(argv) {
  if (argv.length === 1 && argv[0] === "--prepare") return { prepare: true, corpus: "specs" };
  let prepare, prepared, rev, cache, read, page, unread, last, after;
  const dirs = new Set();
  let corpus = "specs";
  let limit, fullMark;
  const exclude = [], phrases = [], named = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--prepare") prepare = true;
    else if (argv[i] === "--prepared") prepared = true;
    else if (argv[i] === "--rev" && argv[i + 1]) rev = argv[++i];
    else if (argv[i] === "--cache" && isAbsolute(argv[i + 1] ?? "")) cache = argv[++i];
    else if (argv[i] === "--spec-dir" && argv[i + 1] !== undefined) {
      const dir = argv[++i].trim().replace(/^\.\//, "").replace(/\/+$/, "");
      if (!dir || dir === "." || isAbsolute(dir) || dir.split("/").includes("..")) usage();
      dirs.add(dir);
    } else if (argv[i] === "--read") read = true;
    else if (argv[i] === "--unread") unread = true;
    else if (argv[i] === "--last") last = true;
    else if (argv[i] === "--after" && /^\d+$/.test(argv[i + 1] ?? "") && Number.isSafeInteger(Number(argv[i + 1]))) after = Number(argv[++i]);
    else if (argv[i] === "--page" && /^[1-9]\d*$/.test(argv[i + 1] ?? "")) page = argv[++i];
    else if (argv[i] === "--phrase" && argv[i + 1] !== undefined) {
      const phrase = argv[++i];
      if (!/[\p{L}\p{N}]/u.test(phrase)) {
        process.stderr.write(`phrase has no letter or digit: ${JSON.stringify(phrase)}\n`);
        usage();
      }
      phrases.push(phrase);
    } else if (argv[i] === "--named" && argv[i + 1] !== undefined) named.push(argv[++i]);
    else if (argv[i] === "--full-mark" && argv[i + 1] !== undefined) {
      try { fullMark = new RegExp(argv[++i]); } catch { usage(); }
    } else if (argv[i] === "--corpus" && Object.hasOwn(CORPORA, argv[i + 1] ?? "")) corpus = argv[++i];
    else if (argv[i] === "--limit" && /^[1-9]\d*$/.test(argv[i + 1] ?? "")) limit = Number(argv[++i]);
    else if (argv[i] === "--exclude" && argv[i + 1] !== undefined) exclude.push(argv[++i]);
    else usage();
  }
  if (prepare) {
    if (!rev || !dirs.size || !cache || prepared || corpus !== "specs" || limit || fullMark || exclude.length || phrases.length || named.length || read || page || unread || last || after !== undefined) usage();
    return { prepare, corpus, dirs, rev, cache };
  }
  if (rev || dirs.size || (cache && !prepared)) usage();
  if (last) {
    if (!read || !unread || phrases.length || named.length || fullMark || exclude.length) usage();
  } else if (after !== undefined || (!phrases.length && !named.length)) usage();
  if (corpus === "docs" && (named.length || fullMark || prepared)) usage();
  if ((read && limit !== undefined) || (!read && (page || unread)) || (page && unread)) usage();
  const selectors = (xs) => read ? [...new Set(xs)].sort(compareCodePoints) : xs;
  return { corpus, limit, exclude, phrases: selectors(phrases), named: selectors(named), fullMark, prepared, cache, read, page, unread, last, after };
}

function nodeOk() {
  const cur = process.versions.node.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (cur[i] !== MIN_NODE[i]) return cur[i] > MIN_NODE[i];
  return true;
}

const git = (cwd, args) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();

function repoRoot() {
  try {
    return git(process.cwd(), ["rev-parse", "--show-toplevel"]);
  } catch {
    return die("gauntlet-spec-index: not inside a git repository");
  }
}

function readLayer(file) {
  if (!existsSync(file)) return {};
  try { return JSON.parse(readFileSync(file, "utf8")); } catch (e) { process.stderr.write(`warning: ${file}: ${e.message}; using {} for this layer\n`); return {}; }
}
function settingsFor(root) {
  const agentDir = process.env.PI_CODING_AGENT_DIR || join(homedir(), ".pi", "agent");
  const block = (dir) => extractGauntletSection(readLayer(join(dir, "settings.json"))).block;
  return mergeGauntlet(block(agentDir), block(join(root, ".pi")));
}
function specDirsFor(root) {
  const specDirs = resolveFlowGuards(settingsFor(root)).specDirs;
  return { specDirs, planDirs: planDirsFor(specDirs) };
}

function discover(root) {
  const realRoot = realpathSync(root);
  const out = [];
  const seen = new Set();
  const collect = (relDir) => {
    const abs = join(root, relDir);
    let real;
    try {
      real = realpathSync(abs);
      const rel = relative(realRoot, real);
      if (rel === ".." || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return;
      if (!statSync(real).isDirectory()) return;
    } catch {
      return;
    }
    if (seen.has(real)) return;
    seen.add(real);
    for (const name of readdirSync(abs).sort()) {
      if (!name.endsWith(".md")) continue;
      const rel = `${relDir}/${name}`;
      const st = statSync(join(root, rel));
      if (st.isFile()) out.push({ path: rel, mtime_ms: Math.trunc(st.mtimeMs), size: st.size });
    }
  };
  const { specDirs } = specDirsFor(root);
  const svc = services(root).sort((a, b) => a.localeCompare(b));
  for (const d of specDirs) {
    collect(d);
    for (const s of svc) collect(`${s}/${d}`);
  }
  return out;
}

function discoverCommit(root, { rev, dirs }) {
  const commit = git(root, ["rev-parse", "--verify", "--end-of-options", `${rev}^{commit}`]);
  const tree = (...paths) => execFileSync("git", ["--literal-pathspecs", "ls-tree", "-z", commit, "--", ...paths], {
    cwd: root, encoding: "utf8", maxBuffer: Infinity,
  }).split("\0");
  const folders = new Set(dirs);
  for (const entry of tree()) {
    if (!entry.startsWith("040000 tree ")) continue;
    const service = entry.slice(entry.indexOf("\t") + 1);
    if (service.startsWith(".") || SKIP_DIRS.has(service)) continue;
    for (const dir of dirs) folders.add(`${service}/${dir}`);
  }
  const found = [];
  for (const entry of tree(...Array.from(folders, dir => `${dir}/`))) {
    const match = /^100(?:644|755) blob ([a-f0-9]+)\t(.+\.md)$/s.exec(entry);
    if (!match) continue;
    const [, oid, path] = match;
    found.push({ path, oid, mtime_ms: null, size: null });
  }
  return found;
}

// Top-level directories discover() would scan; a slash-free include also matches one level under them.
function services(root) {
  return readdirSync(root, { withFileTypes: true })
    .filter((e) => (e.isDirectory() || e.isSymbolicLink()) && !e.name.startsWith(".") && !SKIP_DIRS.has(e.name))
    .map((e) => e.name);
}

function includes(root) {
  const globs = [];
  let section;
  try {
    section = readSharedSection(root, "spec-index");
  } catch (e) {
    die(`gauntlet-spec-index: unreadable overrides file: ${e.message}`);
  }
  for (const line of section.split("\n")) {
    const m = /^-\s+docs:\s*(.+?)\s*$/.exec(line);
    if (m) globs.push(m[1].replace(/^[`"']+|[`"']+$/g, ""));
  }
  return globs.length ? globs : DOC_INCLUDES;
}

function firstLine(abs) {
  const fd = openSync(abs, "r");
  try {
    const buf = Buffer.alloc(128);
    const n = readSync(fd, buf, 0, 128, 0);
    return buf.toString("utf8", 0, n).split(/\r?\n/, 1)[0];
  } finally {
    closeSync(fd);
  }
}

// Literal path-component containment: a doc under any configured spec or plan dir is never a docs row.
function underDirs(rel, dirs) {
  const parts = rel.split("/");
  return dirs.some((d) => {
    const dp = d.split("/");
    for (let i = 0; i + dp.length < parts.length; i++) if (dp.every((c, j) => parts[i + j] === c)) return true;
    return false;
  });
}

function discoverDocs(root, globs) {
  const { specDirs, planDirs } = specDirsFor(root);
  const skip = [...specDirs, ...planDirs];
  const svc = services(root);
  const patterns = globs.flatMap((g) => (g.includes("/") ? [g] : [g, ...svc.map((s) => `${s}/${g}`)]));
  const listed = execFileSync("git", ["-C", root, "ls-files", "-co", "--exclude-standard", "-z", "--", "*.md"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).split("\0").filter(Boolean);
  const out = [];
  for (const rel of listed) {
    if (!patterns.some((p) => matchesGlob(rel, p))) continue;
    if (DOC_EXCLUDE_GLOBS.some((p) => matchesGlob(rel, p)) || underDirs(rel, skip)) continue;
    let st;
    try {
      st = lstatSync(join(root, rel));
      if (!st.isFile() || firstLine(join(root, rel)) === DRAFT_MARKER) continue;
    } catch {
      continue;
    }
    out.push({ path: rel, mtime_ms: Math.trunc(st.mtimeMs), size: st.size });
  }
  return out;
}

function ensureExclude(root) {
  const rel = git(root, ["rev-parse", "--git-path", "info/exclude"]);
  const abs = isAbsolute(rel) ? rel : join(root, rel);
  const cur = existsSync(abs) ? readFileSync(abs, "utf8") : "";
  if (cur.split("\n").includes(EXCLUDE_LINE)) return;
  mkdirSync(dirname(abs), { recursive: true });
  appendFileSync(abs, `${cur.length && !cur.endsWith("\n") ? "\n" : ""}${EXCLUDE_LINE}\n`);
}

async function openDb(root, prepared, cache) {
  const { DatabaseSync } = await import("node:sqlite");
  const dbPath = cache ?? join(root, ".pi/gauntlet/index.sqlite");
  const schemaVersion = (db) => Number(db.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get()?.value);
  const openReadOnly = () => {
    const db = new DatabaseSync(dbPath, { readOnly: true });
    if (!cache && schemaVersion(db) !== SCHEMA_VERSION) die("gauntlet-spec-index: stale prepared index; run --prepare first");
    db.exec("PRAGMA temp_store = MEMORY");
    return db;
  };
  const openWritable = () => {
    const db = new DatabaseSync(dbPath);
    db.exec("PRAGMA busy_timeout = 2000");
    return db;
  };
  const create = () => {
    const db = openWritable();
    try {
      db.exec(SCHEMA);
    } catch (e) {
      if (/fts5/i.test(e.message)) die("gauntlet-spec-index: this Node's SQLite has no FTS5 module");
      throw e;
    }
    db.prepare("INSERT OR REPLACE INTO meta VALUES ('schema_version', ?)").run(String(SCHEMA_VERSION));
    return db;
  };
  if (cache) {
    const entry = (path) => lstatSync(path, { throwIfNoEntry: false });
    try {
      // Even a read-only SQLite connection may write shared memory for a WAL.
      if (CACHE_SIDECARS.some(suffix => entry(dbPath + suffix))) throw new Error("SQLite sidecar exists");
      const existing = entry(dbPath);
      if (!existing && !prepared) {
        mkdirSync(dirname(dbPath), { recursive: true });
        closeSync(openSync(dbPath, "wx"));
        return create();
      }
      if (!existing?.isFile()) throw new Error("not a regular index cache file");
      const probe = openReadOnly();
      const expected = SCHEMA.trim().slice(0, -1).split(";").map(sql => sql.trim().replace(" IF NOT EXISTS", "")).sort();
      try {
        const actual = probe.prepare("SELECT sql FROM sqlite_schema WHERE name IN ('meta', 'files', 'specs', 'docs') ORDER BY sql").all();
        if (actual.length !== expected.length || actual.some(({ sql }, i) => sql !== expected[i]) || schemaVersion(probe) !== SCHEMA_VERSION) {
          throw new Error("unrecognized index cache schema");
        }
      } catch (e) {
        probe.close();
        throw e;
      }
      if (prepared) return probe;
      probe.close();
      return openWritable();
    } catch (e) {
      return die(`gauntlet-spec-index: ${dbPath}: ${e.message}`);
    }
  }
  if (prepared) return openReadOnly();
  mkdirSync(dirname(dbPath), { recursive: true });
  if (!existsSync(dbPath)) ensureExclude(root);
  const rebuild = (db) => {
    try { db?.close(); } catch {}
    for (const suffix of ["", ...CACHE_SIDECARS]) rmSync(dbPath + suffix, { force: true });
    return create();
  };
  let db;
  try {
    db = openWritable();
    if (schemaVersion(db) !== SCHEMA_VERSION) return rebuild(db);
    return db;
  } catch (e) {
    const missingMeta = e?.code === "ERR_SQLITE_ERROR" && e.errcode === 1 && /no such table:\s*meta/i.test(e.message);
    const corrupt = e?.code === "ERR_SQLITE_ERROR" && (e.errcode === 11 || e.errcode === 26);
    if (missingMeta || corrupt) return rebuild(db);
    try { db?.close(); } catch {}
    throw e;
  }
}

function fenceMask(lines) {
  const mask = new Array(lines.length).fill(false);
  let open = null;
  for (let i = 0; i < lines.length; i++) {
    const m = FENCE.exec(lines[i]);
    const suffix = m ? lines[i].slice(m[0].length) : "";
    if (open) {
      mask[i] = true;
      if (m && m[1][0] === open.ch && m[1].length >= open.len && !/[^ \t]/.test(suffix)) open = null;
    } else if (m && (m[1][0] === "~" || !suffix.includes("`"))) {
      mask[i] = true;
      open = { ch: m[1][0], len: m[1].length };
    }
  }
  return mask;
}

const headingAt = (lines, fenced, i) => fenced[i] ? null : ATX_HEADING.exec(lines[i]);

function parseDefaultMark(line, path) {
  if (!line.startsWith(DEFAULT_MARK_OPEN)) return;
  const mark = parseWriterMark(line, path);
  if (mark) return mark;
  const match = LEGACY_MARK.exec(line.slice(DEFAULT_MARK_OPEN.length));
  if (!match) return;
  const [, successor, href, scope] = match;
  let depth = 0;
  for (const char of href) {
    if (char === "(") depth++;
    else if (char === ")" && --depth < 0) return;
  }
  if (depth === 0) return { successor, scope };
}

function* titleBlockLines(lines, fenced, h1) {
  if (h1 < 0) return;
  for (let i = h1 + 1; i < lines.length; i++) {
    // A fenced example is opaque, not the end of the title section.
    if (fenced[i]) continue;
    // Ranked search keeps the original title-block boundary, not the passage grammar.
    if (lines[i].startsWith("## ")) break;
    yield lines[i];
  }
}

function fullyMarked(lines, fenced, h1, path, pattern) {
  for (const line of titleBlockLines(lines, fenced, h1)) {
    if (pattern) {
      if (pattern.test(line)) return true;
    } else {
      const mark = parseDefaultMark(line, path);
      // The old banner pattern covers legacy links, but can mistake part of a parsed scope for the link.
      if (mark ? mark.scope === "fully" : FULLY_BANNER.test(line)) return true;
    }
  }
  return false;
}

function findTitle(lines, fenced, path) {
  const h1 = lines.findIndex((line, i) => !fenced[i] && /^ {0,3}# /.test(line));
  const title = h1 >= 0 ? lines[h1].trimStart().slice(2).trim() : "";
  return { h1, title: title || basename(path, ".md") };
}

function extract(text, path, pattern) {
  const lines = text.split(/\r?\n/);
  const fenced = fenceMask(lines);
  const { h1, title } = findTitle(lines, fenced, path);
  const state = fullyMarked(lines, fenced, h1, path, pattern) ? "superseded" : "live";
  return { title, state };
}

function refresh(db, root, corpus, args) {
  const { table } = corpus;
  const found = args.rev ? discoverCommit(root, args) : corpus.discover(root);
  const known = new Map(db.prepare("SELECT path, mtime_ms, size FROM files WHERE corpus = ?").all(table).map((r) => [r.path, r]));
  const present = new Set(found.map((f) => f.path));
  const delRow = db.prepare(`DELETE FROM ${table} WHERE path = ?`);
  const delFile = db.prepare("DELETE FROM files WHERE corpus = ? AND path = ?");
  const insRow = db.prepare(`INSERT INTO ${table} (${corpus.columns.join(", ")}) VALUES (${corpus.columns.map(() => "?").join(", ")})`);
  const putFile = db.prepare("INSERT OR REPLACE INTO files (corpus, path, mtime_ms, size) VALUES (?, ?, ?, ?)");
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const path of known.keys()) if (!present.has(path)) { delRow.run(path); delFile.run(table, path); }
    for (const f of found) {
      const k = known.get(f.path);
      if (!f.oid && k && k.mtime_ms === f.mtime_ms && k.size === f.size) continue;
      const text = f.oid ? execFileSync("git", ["cat-file", "blob", f.oid], { cwd: root, encoding: "utf8", maxBuffer: Infinity }) : readFileSync(join(root, f.path), "utf8");
      delRow.run(f.path);
      if (text.split(/\r?\n/, 1)[0] === DRAFT_MARKER) { delFile.run(table, f.path); continue; }
      insRow.run(...corpus.row(text, f));
      putFile.run(table, f.path, f.mtime_ms, f.size);
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

const quote = (t) => `"${t.replaceAll('"', '""')}"`;
const print = (...fields) => process.stdout.write(fields.join("\t") + "\n");
const match = (phrase) => `body:${quote(phrase)}`;

function identifierCheck(phrase) {
  if (/^#\d+$/.test(phrase) || /[\p{L}\p{N}][^\p{L}\p{N}][\p{L}\p{N}]/u.test(phrase)) {
    const literal = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`(?<![\\p{L}\\p{N}])${literal}(?![\\p{L}\\p{N}])`, "iu");
  }
}

async function phraseSearch(db, root, { corpus, phrases, named, exclude, limit, fullMark, read, page, unread }) {
  const keyFor = (path) => relative(root, resolve(root, path));
  const excluded = new Set(exclude.map(keyFor));
  const states = new Map();
  let eligible = 0;
  let insert;
  if (phrases.length || read) {
    // BM25 uses table-wide statistics, so index only eligible bodies for phrase mode.
    db.exec("CREATE VIRTUAL TABLE temp.phrase_specs USING fts5(path UNINDEXED, title UNINDEXED, body, tokenize = 'porter unicode61')");
    insert = db.prepare("INSERT INTO phrase_specs (path, title, body) VALUES (?, ?, ?)");
  }
  const fields = insert ? "path, state, title, body" : fullMark ? "path, state, body" : "path, state";
  const selection = corpus === "docs" ? "path, 'live' AS state, title, body" : fields;
  for (const row of db.prepare(`SELECT ${selection} FROM ${corpus}`).iterate()) {
    const key = keyFor(row.path);
    if (isAbsolute(row.path) || key.startsWith(`..${sep}`)) continue;
    const state = fullMark && row.state === "live" ? extract(row.body, row.path, fullMark).state : row.state;
    states.set(key, state);
    if (state === "live" && !excluded.has(key)) {
      eligible++;
      insert?.run(row.path, row.title, row.body);
    }
  }
  const lines = [];
  const row = read ? (...fields) => lines.push(fields.join("\t")) : print;
  row("corpus", eligible);
  for (const path of named) row("named", filesCell(path), states.get(keyFor(path)) ?? "not indexed");
  if (read) {
    const { readLimit } = resolveSpecIndex(settingsFor(root));
    const namedPaths = named.map(keyFor).sort(compareCodePoints);
    await readNominations(db, root, corpus, phrases, namedPaths, eligible, readLimit, unread, row);
    if (unread) return print(lines.join("\n"));
    return printPage(lines, page ?? "1");
  }
  if (!phrases.length) return;

  const matches = new Map();
  const hits = db.prepare("SELECT path, highlight(phrase_specs, 2, char(1), char(2)) AS marked FROM phrase_specs WHERE phrase_specs MATCH ?");
  for (const phrase of phrases) {
    let count = 0;
    for (const row of hits.iterate(match(phrase))) {
      count++;
      if (!matches.has(row.path)) {
        const line = row.marked.split("\n").find((l) => l.includes("\u0001"));
        matches.set(row.path, { phrases: [], snippet: cell(line.replace(/[\u0001\u0002]/g, "")) });
      }
      matches.get(row.path).phrases.push(phrase);
    }
    print("phrase", filesCell(phrase), count);
  }
  print("rank", "path", "title", "phrases", "snippet");
  const ranked = db.prepare("SELECT path, title FROM phrase_specs WHERE phrase_specs MATCH ? ORDER BY bm25(phrase_specs), path");
  let rank = 0;
  for (const { path, title } of ranked.iterate(phrases.map(match).join(" OR "))) {
    if (rank === limit) break;
    const hit = matches.get(path);
    print(++rank, filesCell(path), cell(title), filesCell(hit.phrases.join(";")), hit.snippet);
  }
  if (limit !== undefined) print("more", matches.size - rank);
}

function cutPassages(lines, fenced) {
  const out = [];
  let heading = "(top)", start = -1, pendingHeading = false;
  const flush = (end) => {
    if (start >= 0) {
      while (end > start + 1 && !lines[end - 1].trim()) end--;
      out.push({ heading, start, text: lines.slice(start, end).join("\n"), lineCount: end - start, score: 0 });
    }
    start = -1;
    pendingHeading = false;
  };
  for (let i = 0; i < lines.length; i++) {
    const atx = headingAt(lines, fenced, i);
    if (atx) {
      flush(i);
      heading = (atx[2] ?? "").replace(/(?:^|\s)#+\s*$/, "").trim();
      start = i;
      pendingHeading = true;
    } else if (!fenced[i] && !lines[i].trim()) {
      if (!pendingHeading) flush(i);
    } else {
      if (start < 0) start = i;
      pendingHeading = false;
    }
  }
  flush(lines.length);
  return out;
}

function printPage(lines, requested) {
  const pages = [[]];
  let page = pages[0], bytes = 0;
  for (const line of lines) {
    const size = Buffer.byteLength(line) + 1;
    if (page.length && (bytes + size + 64 > 40000 || page.length + 2 > 1500)) {
      page = [];
      pages.push(page);
      bytes = 0;
    }
    page.push(line);
    bytes += size;
  }
  if (Number(requested) > pages.length) {
    process.stderr.write(`page ${requested} out of range: ${pages.length} pages\n`);
    process.exitCode = 1;
    return;
  }
  const output = [...pages[Number(requested) - 1], `page\t${requested}\t${pages.length}`].join("\n") + "\n";
  return new Promise((resolve, reject) => process.stdout.write(output, (error) => error ? reject(error) : resolve()));
}

function passageLines(text) {
  return text.split("\n").flatMap((line) => {
    if (Buffer.byteLength(line) <= 8000) return [line];
    const chunks = [], bytes = Buffer.from(line);
    for (let start = 0; start < bytes.length;) {
      let end = Math.min(start + 8000, bytes.length);
      while ((bytes[end] & 0xc0) === 0x80) end--;
      chunks.push(bytes.toString("utf8", start, end));
      start = end;
    }
    return chunks;
  });
}

async function readNominations(db, root, corpus, phrases, named, n, remaining, unread, row) {
  const checks = new Map(phrases.map((p) => [p, identifierCheck(p)]));
  const weights = new Map();
  const hits = new Set();
  const candidates = db.prepare("SELECT path, body FROM phrase_specs WHERE phrase_specs MATCH ?");
  for (const phrase of phrases) {
    let df = 0;
    for (const { path, body } of candidates.iterate(match(phrase))) {
      if (checks.get(phrase) && !checks.get(phrase).test(body)) continue;
      df++;
      hits.add(path);
    }
    row("phrase", filesCell(phrase), df);
    if (df) weights.set(phrase, Math.log1p(n / df));
  }

  const docs = new Map();
  const add = (row, isNamed) => {
    if (!row || docs.has(row.path)) return;
    const lines = row.body.split(/\r?\n/);
    const fenced = fenceMask(lines);
    const units = cutPassages(lines, fenced);
    const { h1, title } = findTitle(lines, fenced, row.path);
    if (isNamed && units.length) {
      const preferred = units.find((unit) =>
        h1 >= 0 ? unit.start === h1 : headingAt(lines, fenced, unit.start)) ?? units[0];
      preferred.score = Infinity;
    }
    docs.set(row.path, { path: row.path, lines, fenced, h1, title, units });
  };
  const byPath = db.prepare("SELECT path, body FROM phrase_specs WHERE path = ?");
  for (const path of named) add(byPath.get(path), true);
  if (hits.size) {
    const ranked = db.prepare("SELECT path, body FROM phrase_specs WHERE phrase_specs MATCH ? ORDER BY bm25(phrase_specs), path");
    for (const row of ranked.iterate(phrases.map(match).join(" OR "))) {
      if (hits.has(row.path)) add(row, false);
    }
  }
  // Use the same tokenizer for passage matches as for nomination. A hit across
  // a blank line nominates the document, but it doesn't match either passage.
  db.exec("CREATE VIRTUAL TABLE temp.units USING fts5(body, tokenize = 'porter unicode61')");
  const insert = db.prepare("INSERT INTO units(rowid,body) VALUES (?,?)");
  const units = [...docs.values()].flatMap((doc) => doc.units);
  units.forEach((unit, i) => insert.run(i + 1, unit.text));
  const matching = db.prepare("SELECT rowid FROM units WHERE units MATCH ?");
  for (const [phrase, weight] of weights) {
    for (const { rowid } of matching.iterate(match(phrase))) {
      const unit = units[rowid - 1];
      if (!checks.get(phrase) || checks.get(phrase).test(unit.text)) unit.score += weight;
    }
  }
  for (const doc of docs.values()) {
    doc.units = doc.units.filter((u) => u.score);
    doc.plan = doc.units.toSorted((a, b) => b.score - a.score);
  }
  for (let pass = 0; ; pass++) {
    let found = false;
    for (const doc of docs.values()) {
      const unit = doc.plan[pass];
      if (!unit) continue;
      found = true;
      unit.cells = ["passage", filesCell(doc.path), filesCell(unit.heading)];
      const header = [...unit.cells, unit.lineCount].join("\t");
      const cost = [...header].length + [...unit.text].length + 2;
      if (cost <= remaining) { unit.admitted = true; remaining -= cost; }
    }
    if (!found) break;
  }
  if (unread) {
    for (const doc of docs.values()) {
      const headings = [...new Set(doc.units.filter((u) => !u.admitted).map((u) => filesCell(u.heading)))];
      if (!doc.units.length) headings.push("(match spans passages)");
      if (headings.length) row("not read", filesCell(doc.path), headings.join("; "));
    }
    return;
  }
  let records;
  for (const doc of docs.values()) {
    const admitted = doc.units.filter((u) => u.admitted);
    if (!admitted.length) continue;
    row("doc", filesCell(doc.path), cell(doc.title));
    if (corpus === "specs") {
      records ??= telemetryCorpus(root);
      const files = await modifiedFiles(root, doc.path, records);
      if (files) row("files", filesCell(doc.path), filesCell(files));
      const { lines, fenced, h1 } = doc;
      for (const line of titleBlockLines(lines, fenced, h1)) {
        if (!/^(?:>|\s*$)/.test(line)) break;
        const mark = parseDefaultMark(line, doc.path);
        if (mark && mark.scope !== "fully") row("mark", filesCell(doc.path), filesCell(mark.scope), filesCell(mark.successor));
      }
    }
    for (const unit of admitted) {
      const lines = passageLines(unit.text);
      row(...unit.cells, lines.length);
      for (const line of lines) row(line);
    }
  }
}

function telemetryCorpus(root) {
  const settings = resolveTelemetry(settingsFor(root));
  if (settings.warning) process.stderr.write(`warning: ${settings.warning}\n`);
  if (!settings.enabled) return new Map();
  const repo = telemetryRepo(root);
  const prefix = `${repo}/gauntlet/`;
  const result = readTelemetryBranch(root, { remote: settings.remote, prefix });
  if (result.warning) process.stderr.write(`warning: ${result.warning}\n`);
  return new Map(result.records.map(({ path, bytes }) => [path.slice(prefix.length), bytes]));
}

async function modifiedFiles(root, specPath, records) {
  const p = specPath.replace(/\.md$/, ".yaml");
  const bytes = records.get(p);
  if (bytes === undefined) return "";
  const { parse: parseYaml } = await import("yaml");
  let rec;
  try {
    rec = parseYaml(bytes);
  } catch {
    process.stderr.write(`gauntlet-spec-index: warning: unreadable telemetry ${p}\n`);
    return "";
  }
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return "";
  const mf = rec.derived?.modified_files;
  return Array.isArray(mf)
    ? mf.filter((f) => typeof f === "string" && existsSync(join(root, f))).join(";")
    : "missing";
}

const cell = (v) => (v === null || v === undefined ? "" : String(v).replace(/\s+/g, " ").trim());
// Paths keep their spaces; only column and row delimiters are neutralised.
const filesCell = (v) => v.replace(/[\t\r\n]+/g, " ");

const CORPORA = {
  specs: {
    table: "specs", columns: ["path", "title", "body", "state"], discover,
    row: (text, f) => {
      const { title, state } = extract(text, f.path);
      return [f.path, title, text, state];
    },
  },
  docs: {
    table: "docs", columns: ["path", "title", "body"],
    discover: (root) => discoverDocs(root, includes(root)),
    row: (text, f) => [f.path, extract(text, f.path).title, text],
  },
};

async function main() {
  if (!nodeOk()) die(`gauntlet-spec-index needs Node >=24.15.0 (found ${process.versions.node})`);
  const args = parseArgs(process.argv.slice(2));
  const root = repoRoot();
  const { corpus, prepared, prepare, cache, read, unread, last, after } = args;
  const db = await openDb(root, prepared, cache);
  if (!prepared) refresh(db, root, CORPORA[corpus], args);
  const lastKey = `last_read_${corpus}`;
  if (last) {
    const record = db.prepare("SELECT value FROM meta WHERE key = ?").get(lastKey);
    const lookup = record && JSON.parse(record.value);
    if (!lookup || lookup.time < (after ?? 0)) print("last", "none");
    else {
      const { phrases, named, exclude, fullMark } = lookup;
      await phraseSearch(db, root, { ...args, phrases, named, exclude, fullMark: fullMark && new RegExp(fullMark) });
    }
  } else if (!prepare) {
    await phraseSearch(db, root, args);
    if (read && !unread && !prepared && !cache && !process.exitCode) {
      const { phrases, named, exclude, fullMark } = args;
      const lookup = { phrases, named, exclude, fullMark: fullMark?.source, time: Math.floor(Date.now() / 1000) };
      db.prepare("INSERT OR REPLACE INTO meta VALUES (?, ?)").run(lastKey, JSON.stringify(lookup));
    }
  }
  db.close();
}

main().catch((e) => {
  if (e?.code === "ERR_SQLITE_ERROR") die(`gauntlet-spec-index: ${e.message}`);
  throw e;
});
