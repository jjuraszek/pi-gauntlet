import { test } from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { chmodSync, copyFileSync, mkdtempSync, mkdirSync, readdirSync, existsSync, statSync, writeFileSync, readFileSync, rmSync, utimesSync, symlinkSync } from "node:fs";
import { join, dirname, basename } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { isolatedGitEnv } from "../extensions/test-support/git-env.mjs";
import { parseWriterMark } from "../src/bins/spec-mark-format.mjs";

const CLI = join(dirname(fileURLToPath(import.meta.url)), "gauntlet-spec-index.mjs");
const EMPTY_AGENT = mkdtempSync(join(tmpdir(), "gsi-empty-agent-"));
const GIT_ENV = isolatedGitEnv(EMPTY_AGENT);
process.on("exit", () => rmSync(EMPTY_AGENT, { recursive: true, force: true }));
const git = (root, args, options = {}) => {
  const result = spawnSync("git", ["-c", "commit.gpgsign=false", ...args], {
    cwd: root, encoding: "utf8", ...options, env: { ...process.env, ...GIT_ENV, ...options.env },
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout.trim();
};
const telemetry = (root, path, text, key = "gauntlet") => {
  const env = { GIT_INDEX_FILE: join(root, ".git/telemetry-index") };
  git(root, ["read-tree", "refs/telemetry/records"], { env });
  const blob = git(root, ["hash-object", "-w", "--stdin"], { input: text });
  git(root, ["update-index", "--add", "--cacheinfo", "100644", blob, `team/product/${key}/${path}`], { env });
  const tree = git(root, ["write-tree"], { env });
  const commit = git(root, ["commit-tree", tree, "-p", "refs/telemetry/records", "-m", "telemetry fixture"]);
  git(root, ["update-ref", "refs/telemetry/records", commit]);
};
const DRAFT = "# CONTEXT DRAFT - NOT A SPEC - fully replaced at spec-writing";
const docFiller = (n) => `# Filler ${n}\n\n## Design\n\nnothing of note here\n`;
const decoy = "# ptarmigan gannet decoy\n\n## ptarmigan gannet\n\nbody\n";
const docsRepo = () => {
  const root = gitRepo();
  write(root, "doc/guide.md", "# Guide\n\n## Configuring the ptarmigan gannet\n\nprose about setup\n");
  write(root, "README.md", "# Repo\n\nThe body mentions ptarmigan once.\n");
  for (let n = 1; n <= 4; n++) write(root, `doc/filler-${n}.md`, docFiller(n));
  for (const p of ["doc/specs/a.md", "docs/specs/b.md", "doc/plans/p.md", "docs/plans/q.md", "node_modules/x/doc/a.md", "build/doc/b.md", ".pi/gauntlet/n.md", ".worktrees/w/doc/g.md"]) write(root, p, decoy);
  write(root, ".gitignore", "build/\n");
  write(root, "doc/draft.md", `${DRAFT}\n\n## ptarmigan gannet\n`);
  commit(root);
  return root;
};
const docsPaths = (root) => withDb(root, (db) => db.prepare("SELECT path FROM docs ORDER BY path").all().map((r) => r.path));
const overrides = (root, globs) => write(root, ".pi/gauntlet.md", `# shared\n## issue-tracker\n- tracker: none\n\n## spec-index\n${globs.map((g) => `- docs: \`${g}\``).join("\n")}\n\n## release\nnothing\n`);

const write = (root, rel, text) => {
  mkdirSync(join(root, dirname(rel)), { recursive: true });
  writeFileSync(join(root, rel), text);
};

const gitRepo = () => {
  const root = mkdtempSync(join(tmpdir(), "gsi-"));
  git(root, ["init", "-q"]);
  git(root, ["remote", "add", "origin", "https://example.test/team/product.git"]);
  git(root, ["config", `url.${root}.insteadOf`, "https://example.test/team/product.git"]);
  const tree = git(root, ["mktree"], { input: "" });
  const tip = git(root, ["commit-tree", tree, "-m", "empty telemetry fixture"]);
  git(root, ["update-ref", "refs/telemetry/records", tip]);
  return root;
};
const commit = (root) => {
  git(root, ["add", "-A"]);
  git(root, ["commit", "-q", "-m", "fixture"]);
};
const filler = (n) => `# Filler ${n}\n\n**Goal:** filler goal ${n}.\n\n## Design\n\nnothing of note here\n`;
const repo = () => {
  const root = gitRepo();
  write(root, "doc/specs/a.md", "# Alpha zephyr widget\n\n**Goal:** rank the widget.\n\n## Design\n\nbody text\n");
  write(root, "svc-a/doc/specs/b.md", "# Beta service\n\n**Goal:** zephyr widget for the beta service.\n\nDeep in the body a zephyr appears.\n");
  for (const n of ["one", "two", "three", "four"]) write(root, `doc/specs/filler-${n}.md`, filler(n));
  write(root, ".worktrees/x/doc/specs/decoy1.md", "# zephyr widget decoy one\n");
  write(root, "build/doc/specs/decoy2.md", "# zephyr widget decoy two\n");
  write(root, "apps/svc/doc/specs/decoy3.md", "# zephyr widget decoy three\n");
  write(root, "doc/specs/draft.md", `${DRAFT}\n\nzephyr widget zephyr widget\n`);
  commit(root);
  return root;
};

const run = (cwd, args, { cli = CLI, nodeArgs = [] } = {}) => {
  const r = spawnSync(process.execPath, [...nodeArgs, cli, ...args], { cwd, encoding: "utf8", env: { ...process.env, ...GIT_ENV, PI_CODING_AGENT_DIR: EMPTY_AGENT } });
  const lines = r.stdout.split("\n").filter(Boolean);
  return { status: r.status, stderr: r.stderr, stdout: r.stdout, header: lines[0]?.split("\t"), rows: lines.slice(1).map((l) => l.split("\t")) };
};
const paths = (res) => res.rows.filter(([rank]) => /^\d+$/.test(rank)).map((r) => r[1]);
const withDb = (root, fn) => {
  const database = new DatabaseSync(join(root, ".pi/gauntlet/index.sqlite"));
  try {
    return fn(database);
  } finally {
    database.close();
  }
};

test("phrase search returns the old threshold under an unrelated title in a service's spec folder", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const hit = "svc/doc/specs/dispatch.md";
  const self = "doc/specs/current.md";
  const retired = "doc/specs/retired.md";
  const custom = "doc/specs/custom.md";
  const line = "The scheduler waits for 12 retries before releasing a batch.";
  for (const [path, banner] of [
    [hit, ""], [self, ""],
    [retired, `> **Superseded by:** [${self}](./current.md) - fully\n\n`],
    [custom, "> Retired in full\n\n"],
  ]) write(root, path, `# Dispatch\n\n${banner}## Design\n\n${line}\n`);
  write(root, "doc/specs/decoy.md", "# Routing\n\nAllow 12 attempts before any retries.\n");
  commit(root);
  const common = ["--exclude", `./${self}`, "--full-mark", "^> Retired in full$"];
  const retiredAlias = `./${retired}`;
  const r = run(root, ["--phrase", "12 retries", "--limit", "1", "--named", retiredAlias, ...common]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual([r.header, ...r.rows], [
    ["corpus", "2"], ["named", retiredAlias, "superseded"], ["phrase", "12 retries", "1"],
    ["rank", "path", "title", "phrases", "snippet"],
    ["1", hit, "Dispatch", "12 retries", line], ["more", "0"],
  ]);
  const missing = "../old/not indexed.md";
  const named = run(root, [...common, ...[hit, retired, custom, missing].flatMap((p) => ["--named", p])]);
  assert.deepEqual([named.header, ...named.rows], [
    ["corpus", "2"], ["named", hit, "live"], ["named", retired, "superseded"],
    ["named", custom, "superseded"], ["named", missing, "not indexed"],
  ]);
  const twin = "doc/specs/twin.md";
  const text = `# Dispatch\n\n## Design\n\n${line}\n\nRecorded by OWNER_UPDATE.py.\n`;
  for (const p of [hit, twin]) write(root, p, text);
  const phrases = ['owner"update.py', '12 RETRY'];
  const args = [...common, ...phrases.flatMap((p) => ["--phrase", p])];
  const ranked = [twin, hit].map((p, i) => [String(i + 1), p, "Dispatch", phrases.join(";"), "Recorded by OWNER_UPDATE.py."]);
  assert.deepEqual(run(root, args).rows, [
    ...phrases.map((p) => ["phrase", p, "2"]), ["rank", "path", "title", "phrases", "snippet"], ...ranked,
  ]);
  assert.deepEqual(run(root, [...args, "--limit", "1"]).rows.slice(-2), [ranked[0], ["more", "1"]]);
  for (const mode of [["--named", hit], ["--phrase", "retry"]]) assert.equal(run(root, [...mode, "--query", "12 retries"]).status, 1);
  assert.equal(run(root, ["--named", hit, "--corpus", "docs"]).status, 1);
  const invalid = run(root, ["--phrase", "!?"]);
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /!\?/);
});

test("design lookup nominates all twelve body-only class hits among thirty specs", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const name = "ParcelRelay";
  write(root, "src/forward.js", `export class ${name} {}\n`);
  const hits = [];
  for (let i = 0; i < 30; i++) {
    const path = `doc/specs/archive-${i}.md`;
    const body = i < 12 ? `Use ${name} for dispatch.` : "Try again when delivery fails.";
    write(root, path, `# Archive ${i}\n\n**Goal:** Record an earlier decision.\n\n## Design\n\n${body}\n`);
    if (i < 12) hits.push(path);
  }
  const result = run(root, ["--read", "--phrase", name]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.header, ["corpus", "30"]);
  assert.deepEqual(result.rows.filter(([kind]) => kind === "phrase"), [["phrase", name, "12"]]);
  assert.deepEqual(result.rows.filter(([kind]) => kind === "doc").map((row) => row[1]).sort(), hits.sort());
});

test("documentation uses body names in both the read and ranked output", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = "doc/operation.md";
  write(root, path, "# Operations\n\n## Timeouts\n\nUse ParcelRelay after failure.\n");
  write(root, "doc/decoy.md", "# Operations\n\nTry again when delivery fails.\n");
  const args = ["--corpus", "docs", "--phrase", "ParcelRelay"];
  const read = run(root, [...args, "--read"]);
  assert.equal(read.status, 0, read.stderr);
  assert.deepEqual(read.header, ["corpus", "2"]);
  assert.deepEqual(read.rows.filter(([kind]) => kind === "doc"), [["doc", path, "Operations"]]);
  assert.match(read.stdout, /Use ParcelRelay after failure/);
  assert.doesNotMatch(read.stdout, /^(mark|files)\t/m);
  assert.deepEqual(run(root, args).rows.at(-1), ["1", path, "Operations", "ParcelRelay", "Use ParcelRelay after failure."]);
  for (const incompatible of [["--named", path], ["--full-mark", "fully"], ["--prepared"]]) assert.equal(run(root, [...args, ...incompatible]).status, 1);
});

test("read admits ranked passages within one checkout limit regardless of selector order", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = "doc/specs/archive.md";
  write(root, path, `# Archive\n\n## Earlier\n\nParcelRelay.\n\n## Unrelated\n\n${"padding ".repeat(100)}\n\n## Later\n\nParcelRelay calls ShipPort.\n`);
  const args = ["--read", "--phrase", "ShipPort", "--phrase", "ParcelRelay"];
  const unlimited = run(root, args);
  assert.deepEqual(unlimited.rows.filter(([k]) => k === "passage").map(r => r[2]), ["Earlier", "Later"]);
  const block = { specIndex: { readLimit: 90 } };
  write(root, ".pi/settings.json", JSON.stringify({ gauntlet: {}, piGauntlet: block }));
  assert.equal(run(root, args).stdout, unlimited.stdout);
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: block }));
  const legacy = run(root, args);
  assert.equal(legacy.stderr, "");
  write(root, ".pi/settings.json", JSON.stringify({ gauntlet: block }));
  const limited = run(root, args);
  assert.equal(limited.stdout, legacy.stdout);
  assert.equal(limited.status, 0, limited.stderr);
  assert.deepEqual(limited.rows, [["phrase", "ParcelRelay", "1"], ["phrase", "ShipPort", "1"], ["doc", path, "Archive"],
    ["passage", path, "Later", "3"], ["## Later"], ["ParcelRelay calls ShipPort."], ["page", "1", "1"]]);
  assert.deepEqual(run(root, [...args, "--unread"]).rows, [["phrase", "ParcelRelay", "1"], ["phrase", "ShipPort", "1"], ["not read", path, "Earlier"]]);
  for (const selectors of [args, ["--read", "--phrase", "ParcelRelay", "--phrase", "ShipPort", "--phrase", "ParcelRelay"]]) {
    assert.equal(run(root, selectors).stdout, limited.stdout);
  }
  for (const retired of [["--unit", "block"], ["--order", "rarity"], ["--pass", "1"], ["--added-phrase", "ShipPort"]]) {
    const result = run(root, [...args, ...retired]);
    assert.equal(result.status, 1, retired.join(" "));
    assert.match(result.stderr, /usage:/);
  }
});

test("read admits each spec's rare-name passage before either common-name passage", t => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const a = "doc/specs/a.md", b = "doc/specs/b.md";
  for (const [path, name] of [[a, "ShipPort"], [b, "LandPort"]]) {
    write(root, path, `# Archive\n\n## First\n\nMainPort\n\n## Later\n\n${name}\n`);
  }
  // Equal-sized passages: the budget fits any two, but not three.
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit: 110 } } }));
  const args = ["--read", "--phrase", "MainPort", "--phrase", "ShipPort", "--phrase", "LandPort"];
  const read = run(root, args);
  assert.equal(read.status, 0, read.stderr);
  assert.deepEqual(read.rows.filter(([kind]) => kind === "passage"), [["passage", a, "Later", "3"], ["passage", b, "Later", "3"]]);
  const unread = run(root, [...args, "--unread"]);
  assert.equal(unread.status, 0, unread.stderr);
  assert.deepEqual(unread.rows.filter(([kind]) => kind === "not read"), [["not read", a, "First"], ["not read", b, "First"]]);
});

test("read keeps headings and fenced blocks intact and skips oversized passages", t => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = "doc/specs/archive.md";
  const tilde = ["~~~text", "~~~example", "", "# Not a title", "> **Superseded by:** [next.md](next.md) - Limits", "Relay", "~~~~ \t"];
  const backtick = ["````text", "`````example", "", "```", "~~~~", "Relay", "   ```` \t"];
  write(root, path, [
    ...tilde, "", "# Relay", "", "## Fenced", "", ...backtick, "",
    "## Large", "", `Relay ${"x".repeat(512)}`, "", "Relay after large block", "",
  ].join("\n"));
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit: 400 } } }));
  const result = run(root, ["--read", "--phrase", "Relay"]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.rows.filter(([k]) => k === "passage").map(r => r.slice(2)), [["(top)", "7"], ["Relay", "1"], ["Fenced", "9"], ["Large", "1"]]);
  for (const fence of [tilde, backtick]) assert.ok(result.stdout.includes(fence.join("\n")));
  assert.deepEqual(result.rows.filter(([k]) => k === "doc" || k === "mark"), [["doc", path, "Relay"]]);
  assert.deepEqual(run(root, ["--phrase", "Relay"]).rows.at(-1), ["1", path, "Relay", "Relay", "Relay"]);
  assert.deepEqual(run(root, ["--read", "--unread", "--phrase", "Relay"]).rows.at(-1), ["not read", path, "Large"]);
  write(root, path, "# Archive\n\nRelay\n\nPort\n");
  assert.deepEqual(run(root, ["--read", "--unread", "--phrase", "Relay\n\nPort"]).rows, [["phrase", "Relay Port", "1"], ["not read", path, "(match spans passages)"]]);
});

test("prepared lookup reads cached marks and passages even after file removal", t => {
  const root = gitRepo(); t.after(() => rmSync(root, {recursive:true, force:true}));
  const p = 'doc/specs/archive.md', successor = 'doc/specs/routes.md';
  write(root, p, `  # Archive\n\n> **Superseded by:** [${successor}](routes.md) - Limits\n\n## Delivery\n\nForward with ParcelRelay.\n`);
  assert.equal(run(root,['--prepare']).status,0);
  rmSync(join(root,p));
  const args = ['--read','--phrase','ParcelRelay'];
  const cached = run(root,['--prepared',...args]);
  assert.equal(cached.status,0,cached.stderr);
  assert.ok(cached.stdout.includes(`mark\t${p}\tLimits\t${successor}\n`));
  assert.match(cached.stdout,/Forward with ParcelRelay/);
  assert.deepEqual(run(root,args).header,['corpus','0']);
});

test("read lookup uses the writer's default-format successor and scope", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cases = [
    ["doc/specs/routing.md", "doc/specs/routes.md", "./routes.md", '"Routing" section only'],
    ["doc/specs/exports.md", "doc/specs/transport.md", "./transport.md", '"Exports" section only'],
    ["doc/specs/retired.md", "doc/specs/transport.md", "./transport.md", "fully"],
    ["service/doc/specs/legacy.md", "doc/specs/transport.md", "../../../doc/specs/transport.md", "fully"],
    ["doc/specs/retry.md", "doc/specs/New Rate.md", "./New Rate.md", "Retry"],
    ["doc/specs/rates.md", "doc/specs/Rate](1) - 2.md", "./Rate](1) - 2.md", "Retries (HTTP) - fully"],
  ];
  for (const [path, successor, href, scope] of cases) {
    const mark = `> **Superseded by:** [${successor}](${href}) - ${scope}`;
    assert.deepEqual(parseWriterMark(mark, path), { successor, scope }, path);
    write(root, path, `# Title\n\n${mark}\n`);
  }
  const custom = "doc/specs/custom.md";
  write(root, custom, "# Title\n\n> **Superseded by:** [doc/specs/transport.md](./transport.md) (fully)\n");
  const result = run(root, ["--read", ...cases.flatMap(([path]) => ["--named", path]), "--named", custom]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(result.rows.filter(([kind]) => kind === "named").sort(), [
    ...cases.map(([path, , , scope]) => ["named", path, scope === "fully" ? "superseded" : "live"]),
    ["named", custom, "live"],
  ].sort());
  assert.deepEqual(result.rows.filter(([kind]) => kind === "mark").sort(), cases
    .filter(([, , , scope]) => scope !== "fully")
    .map(([path, successor, , scope]) => ["mark", path, scope, successor]).sort());
});

test("a request-named amendment needs no phrase hit and still obeys the passage limit", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = "doc/specs/archive.md", successor = "doc/x/b_(v2).md";
  const scope = "Retries (HTTP) - Fallback";
  const mark = `> **Superseded by:** [${successor}](../x/b_(v2).md) - ${scope}`;
  write(root, path, `## Preface\n\nIntro.\n\n# Actual title\n\n${mark}\n\n## Attempts\n\nStop after one try.\n`);
  const args = ["--read", "--named", path];
  const named = ["named", path, "live"];
  assert.deepEqual(run(root, args).rows, [named, ["doc", path, "Actual title"], ["mark", path, scope, successor],
    ["passage", path, "Actual title", "3"], ["# Actual title"], [mark], ["page", "1", "1"]]);
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit: 1 } } }));
  assert.deepEqual(run(root, [...args, "--unread"]).rows, [named, ["not read", path, "Actual title"]]);
});

test("named selectors keep their row order but spend the read budget in indexed path order", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const a = "doc/specs/a.md", z = "doc/specs/z.md";
  write(root, a, "# A\n\nUse A.\n");
  write(root, z, "# Z\n\nUse Z.\n");
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit: 50 } } }));
  const ranked = run(root, ["--named", a, "--named", `./${z}`]);
  assert.equal(ranked.status, 0, ranked.stderr);
  assert.equal(ranked.stdout, `corpus\t2\nnamed\t${a}\tlive\nnamed\t./${z}\tlive\n`);
  const result = run(root, ["--read", "--named", `./${z}`, "--named", a]);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `corpus\t2\nnamed\t./${z}\tlive\nnamed\t${a}\tlive\ndoc\t${a}\tA\n`
    + `passage\t${a}\tA\t3\n# A\n\nUse A.\npage\t1\t1\n`);
  assert.equal(run(root, ["--read", "--unread", "--named", `./${z}`, "--named", a]).stdout,
    `corpus\t2\nnamed\t./${z}\tlive\nnamed\t${a}\tlive\nnot read\t${z}\tZ\n`);
});

test("ordinary request words in a spec do not nominate it for an absent code name", t => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/archive.md", "# Delivery\n\nTry again when delivery fails.\n");
  const result = run(root, ["--read", "--phrase", "ParcelRelay"]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual([result.header, ...result.rows], [["corpus", "1"], ["phrase", "ParcelRelay", "0"], ["page", "1", "1"]]);
});

test("design nomination requires literal identifier punctuation without changing ranked hits", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/hit.md", "# History\n\nUse READ_limit for #196.\n");
  write(root, "doc/specs/decoy.md", "# History\n\nThe reading limits apply to 196 specs.\n");
  const args = ["--phrase", "#196", "--phrase", "read_limit"];
  for (const [mode, count] of [[[], "2"], [["--read"], "1"]]) {
    const result = run(root, [...mode, ...args]);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(result.rows.filter(([kind]) => kind === "phrase"), [["phrase", "#196", count], ["phrase", "read_limit", count]]);
  }
});

test("phrase ranking ignores fully marked and excluded specs", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const first = "doc/specs/a.md", second = "doc/specs/b.md", ineligible = "doc/specs/c.md";
  write(root, first, "# Dispatch\n\nred heron\n");
  write(root, second, "# Dispatch\n\nblue ibis\n");
  const args = ["--phrase", "red heron", "--phrase", "blue ibis", "--limit", "1"];
  const baseline = run(root, args);
  assert.equal(baseline.status, 0, baseline.stderr);
  assert.deepEqual(baseline.rows.slice(-2), [["1", first, "Dispatch", "red heron", "red heron"], ["more", "1"]]);

  for (const [kind, banner, exclude] of [
    ["fully marked", `> **Superseded by:** [${first}](./a.md) - fully\n\n`, []],
    ["excluded", "", ["--exclude", ineligible]],
  ]) {
    write(root, ineligible, `# Dispatch\n\n${banner}red heron\n`);
    const result = run(root, [...args, ...exclude]);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, baseline.stdout, kind);
  }
});

test("phrase search ignores specs in a parent-relative configured directory", (t) => {
  const root = gitRepo();
  const sibling = mkdtempSync(join(dirname(root), "gsi-companion-"));
  t.after(() => {
    rmSync(root, { recursive: true, force: true });
    rmSync(sibling, { recursive: true, force: true });
  });
  const folder = `../${basename(sibling)}`;
  const local = "doc/specs/local.md", external = `${folder}/external.md`;
  const phrase = "mail queue";
  write(root, local, `# Local\n\n${phrase}\n`);
  const initial = run(root, ["--named", local]);
  assert.equal(initial.status, 0, initial.stderr);
  // Older caches can already contain the outside path in both tables.
  withDb(root, (db) => {
    db.prepare("INSERT INTO specs (path, body, state) VALUES (?, ?, 'live')").run(external, phrase);
    db.prepare("INSERT INTO files (corpus, path) VALUES ('specs', ?)").run(external);
  });
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { flowGuards: { specDirs: ["doc/specs", folder] } } }));
  write(sibling, "external.md", `# External\n\n${phrase}\n`);
  const result = run(root, ["--phrase", phrase, "--named", external]);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual([result.header, ...result.rows], [
    ["corpus", "1"], ["named", external, "not indexed"], ["phrase", phrase, "1"],
    ["rank", "path", "title", "phrases", "snippet"], ["1", local, "Local", phrase, phrase],
  ]);
  withDb(root, (db) => {
    assert.deepEqual(db.prepare("SELECT path FROM specs").all().map((row) => row.path), [local]);
    assert.deepEqual(db.prepare("SELECT path FROM files WHERE corpus = 'specs'").all().map((row) => row.path), [local]);
  });
});

test("gate refresh searches committed blobs in trusted folders without changing the checkout", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const cache = join(root, ".git/gate/index.sqlite");
  const tracked = ".pi/gauntlet/index.sqlite", exclude = join(root, ".git/info/exclude");
  const files = ["doc/specs/old.md", "svc/notes/new.md"];
  const body = "# Dispatch\n\nSend exports through the mail queue.\n";
  for (const p of [...files, "other/decoy.md", "apps/svc/notes/deep.md", "build/notes/tool.md"]) write(root, p, body);
  symlinkSync("old.md", join(root, "doc/specs/link.md"));
  write(root, tracked, "tracked sentinel");
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { flowGuards: { specDirs: ["other"] } } }));
  commit(root);
  const head = git(root, ["rev-parse", "HEAD"]), before = readFileSync(exclude);
  const prepare = ["--prepare", "--spec-dir", "  ./doc/specs/  ", "--spec-dir", "doc/specs", "--spec-dir", "notes", "--rev", head, "--cache", cache];
  const check = () => {
    const result = run(root, prepare);
    assert.equal(result.status, 0, result.stderr);
    const found = run(root, ["--prepared", "--cache", cache, "--phrase", "mail queue"]);
    assert.equal(found.status, 0, found.stderr);
    assert.deepEqual(found.header, ["corpus", "2"]);
    assert.deepEqual(found.rows.slice(2).map(row => row[1]), files);
    assert.equal(readFileSync(join(root, tracked), "utf8"), "tracked sentinel");
    assert.deepEqual(readFileSync(exclude), before);
  };
  check();
  assert.equal(git(root, ["status", "--porcelain"]), "");
  write(root, files[0], "# Working copy\n");
  write(root, "doc/specs/local.md", "# Mail queue\n\nmail queue\n");
  check();
  for (const dir of ["", "  ", ".", "/absolute", "outside/../notes"]) {
    assert.equal(run(root, ["--prepare", "--rev", head, "--cache", cache, "--spec-dir", dir]).status, 1, dir);
  }
  const opts = [["--spec-dir", "notes"], ["--cache", cache], ["--rev", head]];
  for (let mask = 1; mask < 7; mask++) {
    const args = opts.filter((_, i) => mask & (1 << i)).flat();
    assert.equal(run(root, ["--prepare", ...args]).status, 1, args.join(" "));
  }
  assert.equal(run(root, ["--prepare", "--rev", head, "--cache", "relative", "--spec-dir", "notes"]).status, 1);
  assert.notEqual(run(root, ["--prepare", "--rev", "no-such-commit", "--cache", cache, "--spec-dir", "notes"]).status, 0);
});

test("the shipped bin prepares and searches a gate cache when yaml cannot be resolved", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  // A checkout above the scratch directory can otherwise supply its own yaml.
  const hook = ".git/plugin/no-yaml.mjs";
  write(root, hook, `
    import { registerHooks } from 'node:module';
    registerHooks({ resolve(specifier, context, nextResolve) {
      if (specifier === 'yaml') throw Object.assign(new Error('Cannot resolve yaml'), { code: 'ERR_MODULE_NOT_FOUND' });
      return nextResolve(specifier, context);
    }});
  `);
  const cli = join(root, dirname(hook), basename(CLI));
  copyFileSync(CLI, cli);
  const standalone = { cli, nodeArgs: ["--import", join(root, hook)] };

  const spec = "doc/specs/relay.md", phrase = "mail queue";
  write(root, spec, `# Relay\n\n${phrase}\n`);
  commit(root);
  const cache = join(root, ".git/index.sqlite");
  const prepared = run(root, ["--prepare", "--spec-dir", "doc/specs", "--rev", "HEAD", "--cache", cache], standalone);
  assert.equal(prepared.status, 0, prepared.stderr);
  const found = run(root, ["--prepared", "--cache", cache, "--phrase", phrase], standalone);
  assert.equal(found.status, 0, found.stderr);
  assert.deepEqual(found.rows.at(-1), ["1", spec, "Relay", phrase, phrase]);
});

test("explicit cache preparation rejects unrelated files and preserves their bytes", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/relay.md", "# Relay\n");
  commit(root);
  const prepare = ["--prepare", "--spec-dir", "doc/specs", "--rev", "HEAD", "--cache"];
  const sqlite = join(root, ".git/unrelated.sqlite");
  const db = new DatabaseSync(sqlite);
  db.exec("CREATE TABLE unrelated (value TEXT); INSERT INTO unrelated VALUES ('keep')");
  db.close();
  const plain = join(root, ".git/unrelated.txt");
  writeFileSync(plain, "keep this file\n");
  for (const [kind, cache, occupied] of [
    ["unrelated SQLite database", sqlite, [sqlite]],
    ["plain file and sidecars", plain, [plain, ...["-journal", "-wal", "-shm"].map(suffix => plain + suffix)]],
    ["missing cache with a sidecar", `${plain}.missing`, [`${plain}.missing-wal`]],
  ]) {
    for (const path of occupied) if (path !== sqlite && path !== plain) writeFileSync(path, `keep ${basename(path)}\n`);
    const before = occupied.map(path => readFileSync(path));
    const result = run(root, [...prepare, cache]);
    assert.notEqual(result.status, 0, kind);
    assert.ok(result.stderr.includes(cache), result.stderr);
    assert.deepEqual(occupied.map(path => readFileSync(path)), before, kind);
    assert.equal(existsSync(cache), occupied.includes(cache), kind);
  }
});

test("a judge search leaves the index cache and Git metadata unchanged", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const spec = "doc/specs/relay.md", phrase = "mail queue";
  write(root, spec, `# Relay\n\n${phrase}\n`);
  const snapshot = () => [".pi/gauntlet", ".git"].map((dir) => {
    const base = join(root, dir);
    if (!existsSync(base)) return null;
    return ["", ...readdirSync(base, { recursive: true }).sort()].map((name) => {
      const path = join(base, name), st = statSync(path, { bigint: true });
      return [name, st.mtimeNs, st.isFile() ? createHash("sha256").update(readFileSync(path)).digest("hex") : null];
    });
  });
  const args = ["--prepared", "--exclude", "doc/specs/current.md", "--phrase", phrase];
  const cold = snapshot();
  const missing = run(root, args);
  assert.deepEqual(snapshot(), cold);
  assert.notEqual(missing.status, 0);

  const prepared = run(root, ["--prepare"]);
  assert.equal(prepared.status, 0, prepared.stderr);
  write(root, spec, "# Changed after preparation\n");
  const warm = snapshot();
  const result = run(root, args);
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(snapshot(), warm);
  assert.deepEqual(result.rows.at(-1), ["1", spec, "Relay", phrase, phrase]);
});

test("a warm phrase search reads indexed bodies and named states without opening spec files", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const live = "doc/specs/live.md", retired = "doc/specs/retired.md";
  write(root, live, "# Dispatch\n\n## Design\n\nTrack 12 retries.\n");
  write(root, retired, "# Earlier\n\n> Retired in full\n\n## Design\n\nTrack 12 retries.\n");
  const args = ["--phrase", "12 retries", "--named", live, "--named", retired, "--full-mark", "^> Retired in full$"];
  const fresh = run(root, args);
  assert.equal(fresh.status, 0, fresh.stderr);
  assert.deepEqual(fresh.rows, [
    ["named", live, "live"], ["named", retired, "superseded"], ["phrase", "12 retries", "1"],
    ["rank", "path", "title", "phrases", "snippet"], ["1", live, "Dispatch", "12 retries", "Track 12 retries."],
  ]);
  for (const p of [live, retired]) chmodSync(join(root, p), 0);
  const warm = run(root, args);
  assert.equal(warm.status, 0, warm.stderr);
  assert.equal(warm.stdout, fresh.stdout);
});

test("S1: a repo with only docs/specs/ is indexed under the default dirs", (t) => {
  const root = gitRepo(); t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "docs/specs/a.md", "# Alpha zephyr widget\n\n**Goal:** rank the widget.\n");
  for (const n of ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]) write(root, `docs/specs/filler-${n}.md`, filler(n));
  commit(root);
  const r = run(root, ["--phrase", "zephyr widget"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["docs/specs/a.md"]);
});

test("S2: repo flowGuards.specDirs replaces the defaults for the specs corpus", (t) => {
  const root = gitRepo(); t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { flowGuards: { specDirs: ["design/specs"] } } }));
  write(root, "design/specs/a.md", "# Alpha zephyr widget\n\n**Goal:** rank the widget.\n");
  write(root, "doc/specs/decoy.md", "# zephyr widget decoy\n");
  write(root, "docs/specs/decoy2.md", "# zephyr widget decoy two\n");
  for (const n of ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine"]) write(root, `design/specs/filler-${n}.md`, filler(n));
  commit(root);
  const r = run(root, ["--phrase", "zephyr widget"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["design/specs/a.md"]);
});

test("S3: docs corpus excludes configured spec and plan dirs by literal path components, including glob metacharacters", (t) => {
  const root = gitRepo(); t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { flowGuards: { specDirs: ["docs/[draft]/specs"] } } }));
  write(root, "docs/[draft]/specs/s.md", decoy);
  write(root, "docs/[draft]/plans/p.md", decoy);
  write(root, "docs/guide.md", "# Guide\n\n## Configuring the ptarmigan gannet\n\nprose\n");
  for (let n = 1; n <= 4; n++) write(root, `docs/filler-${n}.md`, docFiller(n));
  commit(root);
  const r = run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["docs/guide.md"]);
  const specs = run(root, ["--phrase", "ptarmigan gannet"]);
  assert.equal(specs.status, 0, specs.stderr);
  assert.ok(withDb(root, (db) => db.prepare("SELECT path FROM specs").all().map((x) => x.path)).includes("docs/[draft]/specs/s.md"));
});

test("1: corpus boundary, ordering, draft skip, git status clean, exclude written once", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r1 = run(root, ["--phrase", "zephyr widget"]);
  assert.equal(r1.status, 0, r1.stderr);
  assert.deepEqual(paths(r1), ["doc/specs/a.md", "svc-a/doc/specs/b.md"]);
  const status = git(root, ["status", "--porcelain"]);
  assert.equal(status, "");
  run(root, ["--phrase", "zephyr widget"]);
  const exclude = readFileSync(join(root, ".git/info/exclude"), "utf8");
  assert.equal(exclude.split("\n").filter((l) => l === "/.pi/gauntlet/index.sqlite*").length, 1);
});

test("3: incremental refresh updates only the edited row; delete removes rows", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  run(root, ["--phrase", "zephyr widget"]);
  const before = withDb(root, (database) => Object.fromEntries(database.prepare("SELECT path, mtime_ms, size FROM files").all().map((r) => [r.path, `${r.mtime_ms}:${r.size}`])));
  const b = join(root, "svc-a/doc/specs/b.md");
  writeFileSync(b, "# Beta service wombat kudu\n\n**Goal:** zephyr widget for the beta service.\n\nDeep in the body a zephyr appears.\n");
  utimesSync(b, new Date(), new Date(Date.now() + 5000));
  assert.deepEqual(paths(run(root, ["--phrase", "wombat kudu"])), ["svc-a/doc/specs/b.md"]);
  const after = withDb(root, (database) => Object.fromEntries(database.prepare("SELECT path, mtime_ms, size FROM files").all().map((r) => [r.path, `${r.mtime_ms}:${r.size}`])));
  assert.equal(after["doc/specs/a.md"], before["doc/specs/a.md"]);
  assert.notEqual(after["svc-a/doc/specs/b.md"], before["svc-a/doc/specs/b.md"]);
  const count = (root, sql, path) => withDb(root, (database) => Object.values(database.prepare(sql).get(path))[0]);
  assert.equal(count(root, "SELECT count(*) FROM specs WHERE path = ?", "svc-a/doc/specs/b.md"), 1);
  rmSync(b);
  run(root, ["--phrase", "zephyr widget"]);
  assert.equal(count(root, "SELECT count(*) FROM specs WHERE path = ?", "svc-a/doc/specs/b.md"), 0);
  assert.equal(count(root, "SELECT count(*) FROM files WHERE path = ?", "svc-a/doc/specs/b.md"), 0);
});

test("4: schema_version mismatch rebuilds the db", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  run(root, ["--phrase", "zephyr widget"]);
  withDb(root, (database) => database.prepare("UPDATE meta SET value = '999' WHERE key = 'schema_version'").run());
  const r = run(root, ["--phrase", "zephyr widget"]);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(paths(r).length, 2);
  assert.equal(withDb(root, (database) => database.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get().value), "8");
});

test("5: a non-SQLite database is rebuilt", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, ".pi/gauntlet/index.sqlite", "not a sqlite database");
  const r = run(root, ["--phrase", "zephyr widget"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["doc/specs/a.md", "svc-a/doc/specs/b.md"]);
  assert.equal(withDb(root, (database) => database.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get().value), "8");
});

test("6: telemetry join is output-only and tolerant", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  run(root, ["--phrase", "zephyr widget"]);
  const filesBefore = withDb(root, (database) => JSON.stringify(database.prepare("SELECT * FROM files ORDER BY path").all()));
  write(root, "x", "x\n");
  write(root, "y", "y\n");
  telemetry(root, "doc/specs/a.yaml", "status: abandoned\n", "brainstorming");
  const files = (r) => r.rows.filter(([kind]) => kind === "files");
  const lookup = () => run(root, ["--read", "--phrase", "zephyr widget"]);
  assert.deepEqual(files(lookup()), []);
  telemetry(root, "doc/specs/a.yaml", "derived: { modified_files: [x, y] }");
  assert.deepEqual(files(lookup()), [["files", "doc/specs/a.md", "x;y"]]);
  assert.equal(withDb(root, (database) => JSON.stringify(database.prepare("SELECT * FROM files ORDER BY path").all())), filesBefore);
  telemetry(root, "doc/specs/a.yaml", "status: shipped");
  assert.deepEqual(files(lookup()), [["files", "doc/specs/a.md", "missing"]]);
  telemetry(root, "doc/specs/a.yaml", "status: [unclosed");
  const r = lookup();
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(files(r), []);
  assert.match(r.stderr, /a\.yaml/);
});

test("6b: files cell is the AC fixture - present paths kept, gone paths dropped, no list is missing", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/a.md", "# Alpha quokka wallaby\n\n**Goal:** quokka.\n");
  write(root, "doc/specs/b.md", "# Beta quokka wallaby\n\n**Goal:** quokka too.\n");
  for (const n of ["one", "two", "three"]) write(root, `doc/specs/filler-${n}.md`, filler(n));
  write(root, "src/x.ts", "export {};\n");
  telemetry(root, "doc/specs/a.yaml", "status: shipped\nderived:\n  modified_files:\n    - src/x.ts\n    - src/gone.ts\n");
  telemetry(root, "doc/specs/b.yaml", "status: shipped\n");
  commit(root);
  const r = run(root, ["--read", "--phrase", "quokka wallaby"]);
  assert.equal(r.status, 0, r.stderr);
  const cells = Object.fromEntries(r.rows.filter(([kind]) => kind === "files").map((row) => [row[1], row[2]]));
  assert.equal(cells["doc/specs/a.md"], "src/x.ts");
  assert.equal(cells["doc/specs/b.md"], "missing");
});

test("6c: files cell edge cases - order, spaces kept, all gone, non-array, null record", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const yaml = "doc/specs/a.yaml";
  const files = () => run(root, ["--read", "--phrase", "zephyr widget"]).rows.find(([k]) => k === "files")?.[2] ?? "";
  write(root, "b.js", "");
  write(root, "a.js", "");
  write(root, "sp  aced.txt", "");
  telemetry(root, yaml, "status: shipped\nderived:\n  modified_files:\n    - a.js\n    - b.js\n");
  assert.equal(files(), "a.js;b.js");
  write(root, "tab\there.js", "");
  telemetry(root, yaml, 'status: shipped\nderived:\n  modified_files:\n    - a.js\n    - "tab\\there.js"\n');
  assert.equal(files(), "a.js;tab here.js");
  telemetry(root, yaml, "status: shipped\nderived:\n  modified_files:\n    - 'sp  aced.txt'\n    - 7\n");
  assert.equal(files(), "sp  aced.txt");
  telemetry(root, yaml, "status: shipped\nderived:\n  modified_files:\n    - nope1\n    - nope2\n");
  assert.equal(files(), "");
  telemetry(root, yaml, 'status: shipped\nderived:\n  modified_files: "x"\n');
  assert.equal(files(), "missing");
  telemetry(root, yaml, "");
  assert.equal(files(), "");
  telemetry(root, yaml, "- a\n- b\n");
  assert.equal(files(), "");
});

test("7: query sanitising tolerates embedded quotes", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/q.md", '# Quotes foo"bar ocelot\n\n**Goal:** "plain" ocelot words\n');
  let r = run(root, ["--phrase", 'foo"bar ocelot']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(paths(r).includes("doc/specs/q.md"));
  r = run(root, ["--phrase", '"plain" ocelot']);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(paths(r).includes("doc/specs/q.md"));
});

test("8: one ranked row per hit, five tab-separated fields, whitespace collapsed", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/specs/t.md", "# Tab\tin\ttitle narwhal manatee\n\n**Goal:** narwhal manatee.\n\nbody narwhal\nline two\twith tab narwhal\r\nmore\n");
  const r = run(root, ["--phrase", "narwhal manatee"]);
  assert.equal(paths(r).length, 1);
  assert.equal(r.rows.at(-1).length, 5);
  assert.equal(r.rows.at(-1)[2], "Tab in title narwhal manatee");
});

test("9: state is superseded only for a `- fully` banner in the title block", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const banner = "> **Superseded by:** [doc/specs/a.md](./a.md) - fully";
  write(root, "doc/specs/old-fully.md", `# Old kestrel marmot\n\n${banner}\n\n**Goal:** kestrel marmot.\n`);
  write(root, "doc/specs/old-trailing.md", `# Old trailing\n\n${banner} \n`);
  write(root, "doc/specs/blank-title.md", "# \n\nbody\n");
  write(root, "doc/specs/old-prose.md", `# Old two\n\n> Historical note kept for context.\n${banner}\n`);
  write(root, "doc/specs/old-section.md", '# Old three\n\n> **Superseded by:** [doc/specs/a.md](./a.md) - "Design" section only\n');
  write(root, "doc/specs/old-semicolon.md", `# Old four\n\n${banner}; see also b\n`);
  write(root, "doc/specs/old-fenced.md", `# Old five\n\n\`\`\`markdown\n${banner}\n\`\`\`\n`);
  write(root, "doc/specs/old-h2.md", `# Old six\n\n## History\n\n${banner}\n`);
  write(root, "doc/specs/old-h3.md", `# Old seven\n\n### Detail\n\n${banner}\n`);
  write(root, "doc/specs/old-scope-ends-fully.md", "# Old\n\n> **Superseded by:** [doc/specs/a.md](../x/b.md) - Retries (HTTP) - fully\n");
  // The pre-read full-mark regex accepted these links without validating the label or href.
  const baseFullMarks = [
    ["href-whitespace", "doc/specs/New Rate.md", "./New Rate.md"],
    ["href-unbalanced", "doc/specs/a.md", "./a).md"],
    ["empty-link", "", ""],
  ];
  for (const [name, successor, href] of baseFullMarks) {
    write(root, `doc/specs/old-${name}.md`, `# Old kestrel marmot\n\n> **Superseded by:** [${successor}](${href}) - fully\n`);
  }
  const r = run(root, ["--phrase", "kestrel marmot"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), []);
  const states = withDb(root, (database) => Object.fromEntries(database.prepare("SELECT path, state FROM specs WHERE path LIKE 'doc/specs/old-%'").all().map((row) => [row.path, row.state])));
  assert.deepEqual(states, {
    "doc/specs/old-fully.md": "superseded",
    "doc/specs/old-trailing.md": "live",
    "doc/specs/old-prose.md": "superseded",
    "doc/specs/old-section.md": "live",
    "doc/specs/old-semicolon.md": "live",
    "doc/specs/old-fenced.md": "live",
    "doc/specs/old-h2.md": "live",
    "doc/specs/old-h3.md": "superseded",
    "doc/specs/old-scope-ends-fully.md": "live",
    ...Object.fromEntries(baseFullMarks.map(([name]) => [`doc/specs/old-${name}.md`, "superseded"])),
  });
  assert.equal(withDb(root, (database) => database.prepare("SELECT state FROM specs WHERE path = 'doc/specs/a.md'").get().state), "live");
  assert.equal(withDb(root, (database) => database.prepare("SELECT title FROM specs WHERE path = 'doc/specs/blank-title.md'").get().title), "blank-title");

  const live = "doc/specs/live.md", retired = "doc/specs/retired.md";
  const partial = "> **Superseded by:** [doc/specs/b.md](./b.md) - Delivery";
  const example = "> **Superseded by:** [doc/specs/example.md](./example.md) - Example";
  write(root, live, `# Live\n\n~~~\n~~~text\n${banner}\n${example}\n~~~\n\n${partial}\n\nRelay.\n`);
  write(root, retired, `# Retired\n\n~~~\n~~~text\n~~~\n\n${banner}\n\nRelay.\n`);
  const read = run(root, ["--read", "--named", live, "--named", retired, "--phrase", "Relay"]);
  assert.equal(read.status, 0, read.stderr);
  assert.deepEqual(read.rows.filter(([kind]) => ["named", "phrase", "doc"].includes(kind)), [
    ["named", live, "live"], ["named", retired, "superseded"], ["phrase", "Relay", "1"], ["doc", live, "Live"],
  ]);
  assert.deepEqual(read.rows.filter(([kind]) => kind === "mark"), [["mark", live, "Delivery", "doc/specs/b.md"]]);
  assert.ok(read.rows.some(([line]) => line === "Relay."));
});

test("ranked search preserves pre-read spec states and ranks around title blocks", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const banner = "> **Superseded by:** [next.md](next.md) - fully";
  const path = (name) => `doc/specs/${name}.md`;
  const cases = [
    ["bare-h2", `# Title\n##\n${banner}`, "superseded"],
    ["blank-line", `# Title\n\n${banner}`, "superseded"],
    ["h2", `# Title\n## History\n${banner}`, "live"],
    ["setext", `Title\n=====\n${banner}`, "live"],
    ["blockquote", `# Title\n> Context.\n${banner}`, "superseded"],
    ["indent-h2", `# Title\n  ## History\n${banner}`, "superseded"],
    ["tab-h2", `# Title\n##\tHistory\n${banner}`, "superseded"],
    ["bare-h1", `#\n${banner}\n# Title`, "live"],
    ["tab-h1", `#\tTitle\n${banner}`, "live"],
  ];
  for (const [name, text] of cases) write(root, path(name), `${text}\n\nRelay.\n`);
  const result = run(root, ["--phrase", "Relay", ...cases.flatMap(([name]) => ["--named", path(name)])]);
  assert.equal(result.status, 0, result.stderr);
  // States and ranks were captured from the pre-read bundle.
  assert.deepEqual([result.header, ...result.rows], [
    ["corpus", "4"],
    ...cases.map(([name, , state]) => ["named", path(name), state]),
    ["phrase", "Relay", "4"],
    ["rank", "path", "title", "phrases", "snippet"],
    ["1", path("bare-h1"), "Title", "Relay", "Relay."],
    ["2", path("setext"), "setext", "Relay", "Relay."],
    ["3", path("tab-h1"), "tab-h1", "Relay", "Relay."],
    ["4", path("h2"), "Title", "Relay", "Relay."],
  ]);
});

test("read pages preserve every ordered row and admit before cutting passage lines", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const path = "doc/specs/a.md", successor = "doc/specs/b.md";
  const mark = `> **Superseded by:** [${successor}](b.md) - Limits`;
  write(root, "file", "data\n");
  telemetry(root, "doc/specs/a.yaml", "derived: { modified_files: [file] }");
  const prefix = "Relay " + "x".repeat(7993);
  const tail = "é" + "x".repeat(7998);
  const shortLines = Array.from({ length: 1500 }, (_, i) => String(i));
  const text = ["# Title", "", mark, "~~~", prefix + tail.repeat(4), ...shortLines, "~~~"];
  write(root, path, text.join("\n") + "\n");
  const header = `passage\t${path}\tTitle\t`;
  const readLimit = [...text.join("\n")].length + header.length + String(text.length).length + 2;
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit } } }));
  const args = ["--read", "--named", path, "--phrase", "Relay"];
  const joined = [];
  let previous;
  for (let n = 1; n <= 3; n++) {
    const result = run(root, n === 1 ? args : [...args, "--page", String(n)]);
    assert.equal(result.status, 0, result.stderr);
    const lines = result.stdout.slice(0, -1).split("\n");
    assert.ok(Buffer.byteLength(result.stdout) <= 40000);
    assert.ok(lines.length <= 1500);
    assert.equal(lines.pop(), `page\t${n}\t3`);
    if (previous) {
      const bytesWithNextLine = Buffer.byteLength([...previous, lines[0], ""].join("\n")) + 64;
      assert.ok(bytesWithNextLine > 40000 || previous.length + 2 > 1500);
    }
    previous = lines;
    joined.push(...lines);
  }
  assert.deepEqual(joined, ["corpus\t1", `named\t${path}\tlive`, "phrase\tRelay\t1", `doc\t${path}\tTitle`,
    `files\t${path}\tfile`, `mark\t${path}\tLimits\t${successor}`, header + (text.length + 4),
    ...text.slice(0, 4), prefix, ...Array(4).fill(tail), ...text.slice(5)]);
  const unavailable = run(root, [...args, "--page", "4"]);
  assert.equal(unavailable.status, 1);
  assert.match(unavailable.stderr, /page 4 out of range: 3 pages/);
});

test("last unread lookup uses each corpus's last successful non-prepared read", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, ".pi/settings.json", JSON.stringify({ piGauntlet: { specIndex: { readLimit: 1 } } }));
  write(root, "doc/specs/a.md", "# Queue\n\n## Limits\n\nRelay\n");
  write(root, "doc/guide.md", "# Guide\n\n## Setup\n\nPort\n");
  const unread = ["--read", "--unread"], last = [...unread, "--last"];
  const docs = ["--corpus", "docs"], specSelectors = ["--named", "doc/specs/a.md", "--phrase", "Relay"];
  const docSelectors = [...docs, "--phrase", "Port"];
  const check = (args, expected) => {
    const result = run(root, args);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, expected);
  };
  const none = "last\tnone\n";
  check(last, none);
  assert.equal(run(root, ["--prepared", "--read", ...specSelectors]).status, 0);
  check(last, none);

  const since = Math.floor(Date.now() / 1000);
  assert.equal(run(root, ["--read", ...specSelectors, "--phrase", "Relay"]).status, 0);
  assert.equal(run(root, ["--read", ...docSelectors]).status, 0);
  assert.equal(run(root, ["--read", "--page", "2", "--phrase", "Missing"]).status, 1);
  const specsOutput = run(root, [...unread, ...specSelectors]).stdout;
  const docsOutput = run(root, [...unread, ...docSelectors]).stdout;
  assert.match(specsOutput, /^not read\tdoc\/specs\/a\.md\tQueue; Limits$/m);
  assert.match(docsOutput, /^not read\tdoc\/guide\.md\tSetup$/m);
  check([...last, "--after", String(since)], specsOutput);
  check([...last, ...docs], docsOutput);
  check([...last, "--after", String(Math.floor(Date.now() / 1000) + 60)], none);
  check(last, specsOutput);

  const replacement = ["--phrase", "Missing"];
  assert.equal(run(root, ["--read", ...replacement]).status, 0);
  check(last, run(root, [...unread, ...replacement]).stdout);
  check([...last, ...docs], docsOutput);
});

test("ranked and named gate lookups recognize a pull request as the full successor", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const spec = "doc/specs/beacon.md", phrase = "copper beacon";
  write(root, spec, "# Copper beacon\n\n> **Superseded by:** [acme/widgets#12](https://github.com/acme/widgets/pull/12) - fully\n");
  commit(root);
  const cache = join(root, ".git/gate/index.sqlite");
  const prep = run(root, ["--prepare", "--spec-dir", "doc/specs", "--rev", "HEAD", "--cache", cache]);
  assert.equal(prep.status, 0, prep.stderr);
  const db = new DatabaseSync(cache, { readOnly: true });
  t.after(() => db.close());
  assert.equal(db.prepare("SELECT state FROM specs WHERE path = ?").get(spec)?.state, "superseded");
  const ranked = run(root, ["--prepared", "--cache", cache, "--phrase", phrase]);
  assert.equal(ranked.status, 0, ranked.stderr);
  assert.deepEqual(paths(ranked), []);
  const named = run(root, ["--prepared", "--cache", cache, "--named", spec]);
  assert.equal(named.status, 0, named.stderr);
  assert.deepEqual(named.rows, [["named", spec, "superseded"]]);
});

test("prepared gate reads use the committed title block and passages without recording a lookup", (t) => {
  const root = gitRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const spec = "doc/specs/relay.md", phrase = "mail queue";
  write(root, spec, `# Relay\n\n> **Superseded by:** [Next](./next.md) - Limits\n\n## Routing\n\nUse the ${phrase}.\n`);
  commit(root);
  const selectors = ["--phrase", phrase, "--read"];
  const working = run(root, selectors);
  assert.equal(working.status, 0, working.stderr);
  const cache = join(root, ".git/gate/index.sqlite");
  write(root, spec, "# Changed in the working tree\n");
  const prep = run(root, ["--prepare", "--spec-dir", "doc/specs", "--rev", "HEAD", "--cache", cache]);
  assert.equal(prep.status, 0, prep.stderr);
  const prepared = ["--prepared", "--cache", cache];
  const read = run(root, [...prepared, ...selectors]);
  assert.equal(read.status, 0, read.stderr);
  assert.equal(read.stdout, working.stdout);
  assert.deepEqual([read.header, ...read.rows], [
    ["corpus", "1"], ["phrase", phrase, "1"], ["doc", spec, "Relay"],
    ["mark", spec, "Limits", "Next"], ["passage", spec, "Routing", "3"],
    ["## Routing"], ["Use the mail queue."], ["page", "1", "1"],
  ]);
  const last = run(root, [...prepared, "--read", "--unread", "--last"]);
  assert.equal(last.status, 0, last.stderr);
  assert.equal(last.stdout, "last\tnone\n");
});

test("10: usage errors exit 1, environment errors exit 2", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const phrase = ["--phrase", "zephyr"];
  for (const args of [[], ["--read"], ["--query", "zephyr widget"], ["--read", "--limit", "1", ...phrase],
    [...phrase, "--page", "1"], [...phrase, "--unread"], [...phrase, "--read", "--unread", "--page", "1"],
    [...phrase, "--read", "--page", "0"], [...phrase, "--read", "--page", "1.5"], [...phrase, "--read", "--page"],
    [...phrase, "--last"], [...phrase, "--after", "0"], ["--read", "--last"],
    ["--read", "--unread", "--last", ...phrase], ["--read", "--unread", "--last", "--named", "doc/specs/a.md"],
    ["--read", "--unread", "--after", "0", ...phrase], ["--read", "--unread", "--last", "--after", "bad"]]) {
    const result = run(root, args);
    assert.equal(result.status, 1, JSON.stringify(args));
    assert.match(result.stderr, /usage:/);
  }
  assert.equal(run(root, ["--phrase", "zephyr widget", "--limit", "0"]).status, 1);
  assert.equal(run(root, ["--phrase", "zephyr widget", "--limit", "x"]).status, 1);
  assert.equal(run(root, ["--phrase", "zephyr widget", "--json"]).status, 1);
  assert.equal(run(root, ["--phrase", "zephyr widget", "--exclude"]).status, 1);
  const bare = mkdtempSync(join(tmpdir(), "gsi-bare-"));
  t.after(() => rmSync(bare, { recursive: true, force: true }));
  assert.equal(run(bare, ["--phrase", "zephyr widget"]).status, 2);
});

test("D1: --corpus specs and omitted --corpus are byte-identical", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const plain = run(root, ["--phrase", "zephyr widget"]);
  const explicit = run(root, ["--phrase", "zephyr widget", "--corpus", "specs"]);
  assert.equal(explicit.status, 0, explicit.stderr);
  assert.equal(explicit.stdout, plain.stdout);
});

test("D11: unknown --corpus exits 1 with usage", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r = run(root, ["--phrase", "zephyr widget", "--corpus", "notes"]);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /usage:/);
  assert.equal(run(root, ["--phrase", "zephyr widget", "--corpus"]).status, 1);
});

for (const schema of [3, 4, 5, 6, 7]) test(`D12: a schema ${schema} cache is rejected in prepared mode and rebuilt on refresh`, (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const args = ["--phrase", "zephyr widget"];
  run(root, args);
  withDb(root, (database) => {
    database.prepare("UPDATE meta SET value = ? WHERE key = 'schema_version'").run(String(schema));
    database.prepare("UPDATE specs SET state = 'superseded' WHERE path = 'doc/specs/a.md'").run();
  });
  const prepared = run(root, ["--prepared", ...args]);
  assert.equal(prepared.status, 2);
  assert.match(prepared.stderr, /--prepare/);
  const r = run(root, args);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["doc/specs/a.md", "svc-a/doc/specs/b.md"]);
  assert.equal(withDb(root, (database) => database.prepare("SELECT value FROM meta WHERE key = 'schema_version'").get().value), "8");
  const tables = withDb(root, (database) => database.prepare("SELECT name FROM sqlite_master WHERE name IN ('specs', 'docs') ORDER BY name").all().map((row) => row.name));
  assert.deepEqual(tables, ["docs", "specs"]);
  const cols = withDb(root, (database) => database.prepare("PRAGMA table_info(files)").all().map((row) => row.name));
  assert.deepEqual(cols, ["corpus", "path", "mtime_ms", "size"]);
});

test("D2: docs include defaults and fixed exclusions", (t) => {
  const root = docsRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const r = run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["doc/guide.md"]);
  assert.deepEqual(docsPaths(root), ["README.md", ...[1, 2, 3, 4].map((n) => `doc/filler-${n}.md`), "doc/guide.md"]);
  overrides(root, [".pi/**/*.md", ".worktrees/**/*.md", "doc/**/*.md"]);
  assert.equal(run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]).status, 0);
  assert.deepEqual(docsPaths(root), [".pi/gauntlet.md", ...[1, 2, 3, 4].map((n) => `doc/filler-${n}.md`), "doc/guide.md"]);
});

test("D4: no cross-corpus leakage", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/guide.md", "# zephyr widget guide\n\n## zephyr widget\n");
  for (let n = 1; n <= 4; n++) write(root, `doc/filler-${n}.md`, docFiller(n));
  assert.deepEqual(paths(run(root, ["--phrase", "zephyr widget"])), ["doc/specs/a.md", "svc-a/doc/specs/b.md"]);
  const docs = run(root, ["--corpus", "docs", "--phrase", "zephyr widget"]);
  assert.deepEqual(paths(docs), ["doc/guide.md"]);
});

test("D5: independent cache refresh in both directions", (t) => {
  const root = repo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/guide.md", "# Guide\n\n## zephyr widget\n");
  run(root, ["--phrase", "zephyr widget"]);
  run(root, ["--corpus", "docs", "--phrase", "zephyr widget"]);
  const files = () => withDb(root, (db) => Object.fromEntries(db.prepare("SELECT corpus, path, mtime_ms FROM files").all().map((r) => [`${r.corpus}:${r.path}`, r.mtime_ms])));
  const before = files();
  utimesSync(join(root, "doc/specs/a.md"), new Date(), new Date(Date.now() + 5000));
  run(root, ["--corpus", "docs", "--phrase", "zephyr widget"]);
  assert.deepEqual(files(), before);
  run(root, ["--phrase", "zephyr widget"]);
  assert.notEqual(files()["specs:doc/specs/a.md"], before["specs:doc/specs/a.md"]);
  assert.equal(files()["docs:doc/guide.md"], before["docs:doc/guide.md"]);
  assert.deepEqual(docsPaths(root), ["doc/guide.md"]);
});

test("D6: overrides replace defaults but cannot bypass exclusions", (t) => {
  const root = docsRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "notes/a.md", decoy);
  write(root, "CONTRIBUTING.md", decoy);
  write(root, "svc/CONTRIBUTING.md", decoy);
  write(root, "svc/doc/inner.md", decoy);
  commit(root);
  const search = () => run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  overrides(root, ["notes/**/*.md"]);
  assert.equal(search().status, 0);
  assert.deepEqual(docsPaths(root), ["notes/a.md"]);
  overrides(root, ["**/*.md"]);
  assert.equal(search().status, 0);
  const all = docsPaths(root);
  for (const p of ["doc/specs/a.md", "docs/specs/b.md", "doc/plans/p.md", "docs/plans/q.md", "node_modules/x/doc/a.md", "build/doc/b.md", "doc/draft.md", ".pi/gauntlet/n.md", ".worktrees/w/doc/g.md"]) assert.ok(!all.includes(p), p);
  assert.ok(all.includes("doc/guide.md"));
  overrides(root, ["CONTRIBUTING.md"]);
  assert.equal(search().status, 0);
  assert.deepEqual(docsPaths(root), ["CONTRIBUTING.md", "svc/CONTRIBUTING.md"]);
  write(root, ".pi/gauntlet.md", "# other\n## spec-index\n- docs: `notes/**/*.md`\n# shared\n## spec-index\n\nno bullets here\n");
  assert.equal(search().status, 0);
  assert.ok(docsPaths(root).includes("doc/guide.md"));
  assert.ok(docsPaths(root).includes("svc/doc/inner.md"));
});

test("D6b: overrides file resolution order", (t) => {
  const root = docsRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/gauntlet.md", "# shared\n## spec-index\n- docs: `notes/**/*.md`\n");
  write(root, "notes/a.md", decoy);
  const search = () => run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  assert.equal(search().status, 0);
  assert.deepEqual(docsPaths(root), ["notes/a.md"]);
  write(root, "gauntlet.md", "# shared\n## spec-index\n- docs: `other/**/*.md`\n");
  write(root, "other/b.md", decoy);
  assert.equal(search().status, 0);
  assert.deepEqual(docsPaths(root), ["other/b.md"]);
  overrides(root, ["doc/**/*.md"]);
  assert.equal(search().status, 0);
  assert.deepEqual(docsPaths(root), ["doc/filler-1.md", "doc/filler-2.md", "doc/filler-3.md", "doc/filler-4.md", "doc/gauntlet.md", "doc/guide.md"]);
});

test("D9: deleted files and symlinks are skipped, stale rows removed", (t) => {
  const root = docsRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  write(root, "doc/gone.md", "# Gone\n\n## ptarmigan gannet\n");
  commit(root);
  run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  assert.ok(docsPaths(root).includes("doc/gone.md"));
  rmSync(join(root, "doc/gone.md"));
  symlinkSync(join(root, "doc/specs/a.md"), join(root, "doc/link.md"));
  symlinkSync(join(root, "doc/nowhere.md"), join(root, "doc/dangling.md"));
  const r = run(root, ["--corpus", "docs", "--phrase", "ptarmigan gannet"]);
  assert.equal(r.status, 0, r.stderr);
  assert.deepEqual(paths(r), ["doc/guide.md"]);
  for (const p of ["doc/gone.md", "doc/link.md", "doc/dangling.md"]) assert.ok(!docsPaths(root).includes(p), p);
  assert.equal(withDb(root, (db) => db.prepare("SELECT count(*) AS c FROM files WHERE corpus = 'docs' AND path = 'doc/gone.md'").get().c), 0);
});
