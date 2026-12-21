import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { isolatedGitEnv } from "../extensions/test-support/git-env.mjs";

function run(...args) {
  return spawnSync(process.execPath, [join(import.meta.dirname, "gauntlet-rules-walk.mjs"), ...args], { encoding: "utf8" });
}

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "rules-cli-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return root;
}

test("help describes both formats without requiring a worktree", () => {
  for (const flag of ["-h", "--help"]) {
    const result = run(flag);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /usage: gauntlet-rules-walk.*--worktree.*--format lines\|json/is);
  }
});

test("prints ordered lines and includes optional outputs only by request", t => {
  const root = fixture(t);
  writeFileSync(join(root, "CLAUDE.md"), "[escape](../outside.md) [loop](cycle.md)");
  symlinkSync("cycle.md", join(root, "cycle.md"));
  const defaults = run("--worktree", root);
  assert.equal(defaults.status, 0, defaults.stderr);
  const lines = "Rules: CLAUDE.md\nRules: missing: ../outside.md\nRules: missing: cycle.md\n";
  assert.equal(defaults.stdout, `Rules: root only - paths unresolved\n${lines}`);
  const extra = run("--worktree", root, "--path", "file", "--include-review", "--include-overrides", "--include-readme");
  assert.equal(extra.status, 0, extra.stderr);
  assert.equal(extra.stdout, `${lines}Overrides: none\nReview: none\nReadme: none\n`);
});

test("merges path sources and filters guides and targets before scanning in both modes", t => {
  const root = fixture(t);
  const env = { ...process.env, ...isolatedGitEnv(root) };
  const git = (...args) => execFileSync("git", args, { cwd: root, env });
  const multiline = "space and\nnewline";
  for (const dir of ["pkg", "added", "docs", ".pi", multiline]) mkdirSync(join(root, dir));
  writeFileSync(join(root, multiline, "ARCHITECTURE.md"), "");
  writeFileSync(join(root, "selected.json"), JSON.stringify([`${multiline}/file`]));
  writeFileSync(join(root, "empty.json"), "[]");
  for (const [file, text] of Object.entries({
    "paths": "\npkg/new.ts\r\n  \n", "pkg/AGENTS.md": "[ignored](skip.md) docs/plain.md `docs/code.md` `also-missing.md`",
    "pkg/CLAUDE.md": "[not selected](no.md)", "docs/plain.md": "[no recursion](two.md)", "docs/code.md": "",
    "added/ARCHITECTURE.md": "", "docs/ARCHITECTURE.md": "", "docs/secret.md": "[excluded](leak.md)",
    "README.md": "[read](read.md) [hidden](alias.md)", "REVIEW.md": "[rubric](policy.md)",
    "read.md": "", "policy.md": "", "legacy.md": "", ".pi/gauntlet.md": "", "gauntlet.md": "",
  })) writeFileSync(join(root, file), text);
  symlinkSync("docs/secret.md", join(root, "AGENTS.md"));
  symlinkSync("docs/secret.md", join(root, "alias.md"));
  symlinkSync("../docs/code.md", join(root, "added/CLAUDE.md"));
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "Base");
  writeFileSync(join(root, "added/file"), "");
  git("add", ".");
  git("commit", "-qm", "New file");
  for (const pin of [[], ["--rev", "HEAD^"]]) {
    const base = ["--worktree", root, ...pin, "--format", "json"];
    const result = run(...base, "--paths-file", join(root, "paths"), "--path", "docs", "--diff", "HEAD^..HEAD",
      "--paths-json", join(root, "selected.json"),
      "--link-from", "AGENTS.md,README.md,REVIEW.md", "--include-review", "--include-readme", "--include-overrides",
      "--include-plain-paths", "--exclude-name", "SKIP.md", "--exclude-name", "Docs/Secret.md",
      "--existing-rule", "legacy.md", "--existing-rule", "missing: prior.md", "--existing-rule", "alias.md");
    assert.equal(result.status, 0, result.stderr);
    const data = JSON.parse(result.stdout);
    assert.equal(result.stdout, JSON.stringify(data) + "\n");
    assert.deepEqual(data.rules.toSorted(), ["added/ARCHITECTURE.md", "docs/ARCHITECTURE.md", "docs/code.md", "docs/plain.md",
      "legacy.md", "pkg/AGENTS.md", "pkg/CLAUDE.md", "policy.md", "read.md", `${multiline}/ARCHITECTURE.md`]);
    assert.deepEqual(data.entries.map(entry => entry.path), data.rules);
    assert.deepEqual(data.entries.filter(entry => ["docs/plain.md", "docs/code.md"].includes(entry.path)), [
      { path: "docs/plain.md", kind: "linked", governingDirs: ["pkg"] },
      { path: "docs/code.md", kind: "guide", governingDirs: ["pkg", "added"] },
    ]);
    assert.deepEqual(data.missing.toSorted(), ["also-missing.md", "prior.md"]);
    assert.equal(data.pathsUnresolved, false);
    assert.equal(data.overrides, ".pi/gauntlet.md");
    assert.equal(data.readme, "README.md");
    assert.equal(data.review, "REVIEW.md");
    const empty = run(...base, "--paths-json", join(root, "empty.json"), "--include-entries", "--include-review");
    assert.equal(empty.status, 0, empty.stderr);
    assert.equal(JSON.parse(empty.stdout).pathsUnresolved, true);
    assert.deepEqual(JSON.parse(empty.stdout).entries, [
      { path: "REVIEW.md", kind: "review" }, { path: "docs/secret.md", kind: "agents" },
    ]);
    const disabled = run(...base, "--link-from", "README.md,REVIEW.md", "--exclude-name", "agents.md");
    assert.equal(disabled.status, 0, disabled.stderr);
    assert.deepEqual(JSON.parse(disabled.stdout).rules, []);
  }
});

test("hotfix dispatch and inline attempts use the Node profile for recorded and prospective paths", t => {
  const skill = join(import.meta.dirname, "../skills/chase-bug");
  const handoff = readFileSync(join(skill, "SKILL.md"), "utf8");
  assert.match(handoff, /implicated-path:.*repo-relative.*manifest.*lockfile/s);
  const hotfix = readFileSync(join(skill, "hotfix.md"), "utf8");
  const preflight = hotfix.slice(hotfix.indexOf("2. **Resolve"), hotfix.indexOf("3. **Worktree"));
  assert.doesNotMatch(handoff + hotfix, /\buv\b|Python|rules_walk\.py/);
  assert.match(preflight, /Before creating the worktree or ledger or installing dependencies.*readable.*node ".*" --help.*abort pre-land/is);
  assert.doesNotMatch(preflight, /--profile|--base-sha/);
  const dispatch = hotfix.slice(hotfix.indexOf("4. **Implement"), hotfix.indexOf("5. **Test"));
  assert.ok(dispatch.includes('node "<abs bin/gauntlet-rules-walk.mjs>" --profile hotfix --worktree "<WORKTREE>" --base-sha "<BASE_SHA>" [--path "<implicated>" ...]'));
  assert.match(dispatch, /every.*target: seed.*target: 1.*repairs.*implicated-path:.*Missing:.*Unresolved:.*parent/s);
  assert.doesNotMatch(dispatch, /test -f|rules-walk:/);
  const inline = hotfix.split("## Harness fallback")[1];
  assert.match(inline, /every inline seed, row and repair.*step 4.*cumulative.*prospective.*unknown coverage.*BLOCKED: rule collection failed:.*read every returned `Rules:`/is);

  const root = fixture(t);
  mkdirSync(join(root, "web"));
  writeFileSync(join(root, "web/ARCHITECTURE.md"), "[guide](guide.md) [excluded](../REVIEW.md)");
  writeFileSync(join(root, "web/guide.md"), "");
  writeFileSync(join(root, "REVIEW.md"), "");
  symlinkSync("REVIEW.md", join(root, "gauntlet.md"));
  const result = run("--profile", "hotfix", "--worktree", root, "--path", "web/file");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, "Rules: web/ARCHITECTURE.md\nRules: web/guide.md\n");
});

test("ticket scouts read root and candidate rules relative to each checkout", t => {
  const skill = join(import.meta.dirname, "../skills/shape-ticket");
  const audit = readFileSync(join(skill, "reference/repo-audit.md"), "utf8");
  const prepare = audit.slice(audit.indexOf("## Prepare the run"), audit.indexOf("## Dispatch"));
  assert.match(prepare, /Before dispatching.*node --version.*gauntlet-rules-walk\.mjs.*readable.*node ".*" --help.*audit unavailable \(rule collection failed:/s);
  const brief = audit.slice(audit.indexOf("## Supply the scout brief"), audit.indexOf("Require this output template"));
  assert.ok(brief.includes('node "<abs bin/gauntlet-rules-walk.mjs>" --profile ticket-audit --worktree "<checkout>" [--path <p> ...]'));
  assert.doesNotMatch(brief, /and their touched-area routes/);
  assert.match(brief, /no `--path`.*search hits.*<--worktree>\/<path>.*Missing:/s);
  assert.match(brief, /nonzero exit.*audit unavailable/i);

  for (const name of ["primary", "sibling"]) {
    const root = fixture(t);
    mkdirSync(join(root, "app"));
    writeFileSync(join(root, "REVIEW.md"), "[policy](policy.md)");
    writeFileSync(join(root, "policy.md"), "");
    writeFileSync(join(root, "ARCHITECTURE.md"), "");
    writeFileSync(join(root, "app/AGENTS.md"), `[local](${name}.md) [skip](review-baseline.md)`);
    writeFileSync(join(root, `app/${name}.md`), "");
    const collect = (...paths) => {
      const result = run("--profile", "ticket-audit", "--worktree", root, ...paths);
      assert.equal(result.status, 0, result.stderr);
      return result.stdout.trimEnd().split("\n").sort();
    };
    const guides = ["Rule: ARCHITECTURE.md", "Rule: REVIEW.md", "Rule: policy.md"];
    assert.deepEqual(collect(), guides);
    assert.deepEqual(collect("--path", "app/file"), [...guides, "Rule: app/AGENTS.md", `Rule: app/${name}.md`].sort());
  }
});

test("housekeeping compiles selected guides and links from the rules revision", t => {
  const skill = join(import.meta.dirname, "../skills/housekeeping");
  const select = readFileSync(join(skill, "reference/select.md"), "utf8");
  assert.match(select, /<run>\/selected-paths\.json.*"files".*"specs"/);
  const check = readFileSync(join(skill, "reference/check.md"), "utf8");
  assert.ok(check.includes('node "<abs bin/gauntlet-rules-walk.mjs>" --profile housekeeping --worktree "<root>" [--rev "<merge-base>"] --selection-json "<run>/selected-paths.json"'));
  assert.doesNotMatch(check, /in every directory on the path|<root>\/ARCHITECTURE\.md/);
  assert.match(check, /git -C <root> show <merge-base>:<path>/);
  assert.match(check, /nonzero exit.*stop Check/i);

  const root = fixture(t);
  const env = { ...process.env, ...isolatedGitEnv(root) };
  const git = (...args) => execFileSync("git", args, { cwd: root, env, encoding: "utf8" }).trim();
  mkdirSync(join(root, "web"));
  writeFileSync(join(root, "web/ARCHITECTURE.md"), "[base](base.md) [skip](review-baseline.md)");
  writeFileSync(join(root, "web/base.md"), "");
  writeFileSync(join(root, "web/review-baseline.md"), "");
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "Base");
  const rev = git("rev-parse", "HEAD");
  writeFileSync(join(root, "web/ARCHITECTURE.md"), "[head](head.md)");
  writeFileSync(join(root, "web/head.md"), "");
  const selection = join(root, "selected-paths.json");
  writeFileSync(selection, JSON.stringify({ files: [], specs: ["web/doc/specs/new.md"] }));
  for (const [args, link] of [[[], "head.md"], [["--rev", rev], "base.md"]]) {
    const result = run("--profile", "housekeeping", "--worktree", root, ...args, "--selection-json", selection);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout).sources, [
      { tier: 4, kind: "architecture", path: "web/ARCHITECTURE.md" }, { tier: 5, kind: "link", path: `web/${link}` },
    ]);
  }
});

test("invalid arguments and failed Git operations produce no partial lines", t => {
  const root = fixture(t);
  writeFileSync(join(root, "AGENTS.md"), "");
  execFileSync("git", ["init", "-q", root]);
  for (const text of ["[", "{}", '["file", null]']) {
    const path = join(root, "paths.json");
    writeFileSync(path, text);
    const result = run("--worktree", root, "--paths-json", path);
    assert.notEqual(result.status, 0);
    assert.ok(result.stderr.trim());
    assert.equal(result.stdout, "");
  }
  for (const [args, hint] of [
    [[], /worktree/], [["--bad"], /bad/], [["--worktree", join(root, "absent")], /absent/],
    [["--worktree", root, "--paths-file", "not-here.txt"], /not-here/],
    [["--worktree", root, "--paths-json", "not-here.json"], /not-here/],
    [["--worktree", root, "--format", "yaml"], /format/],
    [["--worktree", root, "--rev", "invalid"], /invalid/],
    [["--worktree", root, "--diff", "unknown..HEAD"], /unknown/],
  ]) {
    const result = run(...args);
    assert.notEqual(result.status, 0, args.join(" "));
    assert.match(result.stderr, hint);
    assert.equal(result.stdout, "");
  }
});
