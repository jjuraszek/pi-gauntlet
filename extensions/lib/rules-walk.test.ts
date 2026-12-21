import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test, type TestContext } from "node:test";
import { isolatedGitEnv } from "../test-support/git-env.mjs";
import { walkRules } from "./rules-walk.ts";

function fixture(t: TestContext, files: Record<string, string>) {
  const worktree = mkdtempSync(join(tmpdir(), "rules-walk-"));
  t.after(() => rmSync(worktree, { recursive: true, force: true }));
  for (const [name, text] of Object.entries(files)) {
    const path = join(worktree, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
  }
  return worktree;
}

function commitFixture(worktree: string) {
  const env = { ...process.env, ...isolatedGitEnv(worktree) };
  const git = (...args: string[]) => execFileSync("git", args, { cwd: worktree, env, encoding: "utf8" }).trim();
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "Base");
  return git;
}

test("walks from root through the touched directory, including a directory input itself", t => {
  const root = ["AGENTS.md", "ARCHITECTURE.md"];
  const chain = [...root, "pkg/AGENTS.md", "pkg/CLAUDE.md", "pkg/ARCHITECTURE.md", "pkg/src/ARCHITECTURE.md"];
  const worktree = fixture(t, Object.fromEntries([...chain, "other/AGENTS.md"].map(name => [name, ""])));
  symlinkSync("AGENTS.md", join(worktree, "CLAUDE.md"));
  for (const paths of [[], ["pkg/src"], ["pkg/src/new.ts"]]) {
    const result = walkRules({ worktree, paths });
    assert.equal(result.pathsUnresolved, !paths.length);
    assert.deepEqual(result.rules, paths.length ? chain : root);
    assert.deepEqual(result.missing, []);
  }
});

test("takes one local documentation hop from guides, excluding review files and their aliases", t => {
  const worktree = fixture(t, {
    "AGENTS.md": "[guide](docs/guide.md#scope) [rubric](REVIEW.md) [alias](docs/rubric.md)",
    "pkg/CLAUDE.md": "[local](local.md) [duplicate](../docs/guide.md) [alias](alias.md) [missing](lost.md) [outside](../../out.md)",
    "pkg/ARCHITECTURE.md": "[not a guide](ignored.md)",
    "pkg/local.md": "",
    "pkg/REVIEW.md": "",
    "docs/guide.md": "[second hop](ignored.md)",
    "docs/rubric.md": "",
  });
  symlinkSync("docs/rubric.md", join(worktree, "REVIEW.md"));
  symlinkSync("REVIEW.md", join(worktree, "pkg/alias.md"));
  symlinkSync("docs", join(worktree, "alias"));
  commitFixture(worktree);
  const existingRules = ["pkg/REVIEW.md", "pkg/alias.md", "alias/rubric.md", "alias/guide.md", "docs", "missing: old.md", "root only - paths unresolved"];
  for (const rev of [undefined, "HEAD"]) {
    const result = walkRules({ worktree, rev, paths: ["pkg/file.ts"], existingRules, includeReview: true });
    assert.equal(result.pathsUnresolved, false);
    assert.equal(result.review, "docs/rubric.md");
    assert.deepEqual(result.rules.toSorted(), ["AGENTS.md", "docs/guide.md", "pkg/ARCHITECTURE.md", "pkg/CLAUDE.md", "pkg/local.md"]);
    assert.deepEqual(result.missing.toSorted(), ["../../out.md", "old.md", "pkg/lost.md"]);
  }
});

test("excludes optional sources before scanning without exposing aliases or lower-priority overrides", t => {
  const worktree = fixture(t, {
    "AGENTS.md": "[alias](docs/rubric.md)", "docs/rubric.md": "[hidden](leak.md)",
    "docs/private.md": "[hidden](leak.md)", "docs/review-baseline.md": "", "doc/gauntlet.md": "",
  });
  symlinkSync("docs/rubric.md", join(worktree, "REVIEW.md"));
  symlinkSync("docs/private.md", join(worktree, "README.md"));
  symlinkSync("docs/review-baseline.md", join(worktree, "gauntlet.md"));
  commitFixture(worktree);
  for (const rev of [undefined, "HEAD"]) {
    for (const excludeNames of [["review.md", "README.md", "gauntlet.md"], ["Docs/Rubric.md", "private.md", "REVIEW-baseline.md"]]) {
      const result = walkRules({ worktree, rev, excludeNames, includeReview: true, includeReadme: true, includeOverrides: true,
        includeEntries: true, linkFrom: ["AGENTS.md", "README.md", "REVIEW.md"] });
      assert.deepEqual(result.entries, [{ path: "AGENTS.md", kind: "agents" }]);
      assert.equal(result.review, null);
      assert.equal(result.readme, null);
      assert.equal(result.overrides, null);
      assert.deepEqual(result.rules, ["AGENTS.md"]);
      assert.deepEqual(result.missing, []);
    }
  }
});

test("an excluded review stays hidden through chained README and first-found overrides aliases", t => {
  const worktree = fixture(t, { "docs/rubric.md": "", "gauntlet.md": "" });
  mkdirSync(join(worktree, ".pi"));
  symlinkSync("docs/rubric.md", join(worktree, "REVIEW.md"));
  symlinkSync("../REVIEW.md", join(worktree, ".pi/gauntlet.md"));
  symlinkSync("REVIEW.md", join(worktree, "README.md"));
  commitFixture(worktree);
  for (const rev of [undefined, "HEAD"]) {
    const options = { worktree, rev, includeReadme: true, includeOverrides: true, includeEntries: true };
    const excluded = walkRules({ ...options, excludeNames: ["REVIEW.md"] });
    assert.equal(excluded.overrides, null);
    assert.equal(excluded.readme, null);
    assert.deepEqual(excluded.entries, []);
    const included = walkRules({ ...options, includeReview: true });
    assert.equal(included.review, "docs/rubric.md");
    assert.equal(included.readme, included.review);
    assert.equal(included.overrides, included.review);
    assert.deepEqual(included.entries, [{ path: "docs/rubric.md", kind: "review" }]);
  }
});

test("orders canonical entries by their earliest source tier, not discovery order or basename", t => {
  const worktree = fixture(t, {
    "REVIEW.md": "", "AGENTS.md": "[guide](pkg/local.md) [readme](README.md) [linked](other/AGENTS.md) [config](gauntlet.md)",
    "ARCHITECTURE.md": "", "pkg/local.md": "", "pkg/design.md": "", "other/AGENTS.md": "[ignored](second.md)",
    "README.md": "", "gauntlet.md": "",
  });
  symlinkSync("local.md", join(worktree, "pkg/CLAUDE.md"));
  symlinkSync("design.md", join(worktree, "pkg/ARCHITECTURE.md"));
  commitFixture(worktree);
  for (const rev of [undefined, "HEAD"]) {
    const options = { worktree, rev, paths: ["pkg/new/file"], includeReview: true, includeReadme: true, includeOverrides: true };
    const { entries: defaultEntries, ...defaults } = walkRules(options);
    assert.deepEqual(defaultEntries, [
      { path: "AGENTS.md", kind: "guide", governingDirs: ["."] },
      { path: "pkg/local.md", kind: "guide", governingDirs: [".", "pkg"] },
      { path: "README.md", kind: "linked", governingDirs: ["."] },
      { path: "other/AGENTS.md", kind: "linked", governingDirs: ["."] },
      { path: "gauntlet.md", kind: "linked", governingDirs: ["."] },
      { path: "ARCHITECTURE.md", kind: "guide", governingDirs: ["."] },
      { path: "pkg/design.md", kind: "guide", governingDirs: ["pkg"] },
    ]);
    const { entries, ...rest } = walkRules({ ...options, includeEntries: true });
    assert.deepEqual(rest, defaults);
    assert.deepEqual(entries, [
      { path: "REVIEW.md", kind: "review" },
      { path: "AGENTS.md", kind: "agents" },
      { path: "pkg/local.md", kind: "agents" },
      { path: "ARCHITECTURE.md", kind: "architecture" },
      { path: "pkg/design.md", kind: "architecture" },
      { path: "README.md", kind: "readme" },
      { path: "other/AGENTS.md", kind: "link" },
      { path: "gauntlet.md", kind: "link" },
    ]);
  }
});

test("accepts inline Markdown documentation links in prose and tables, not examples or images", t => {
  const worktree = fixture(t, {
    "AGENTS.md": [
      "> ~~~", "> [example](docs/fake.md)", "> ~~~",
      "  > > ```md", "  > > [example](quoted.md)", "  > > ````",
      "[title](one.md?query#part 'title') | [space](<two words.md#anchor> \"two\") | [link](a(b).md)",
      "[dir](folder.md) [code](src.ts) [external](https://example.com/no.md) [email](mailto:no.md) [here](#here)",
      "![image](img.md) [ref][id] `see [span](inline.md)` `` `[nested](nested.md)` ``",
      "[id]: ref.md", "```md", "[code](fenced.md)", "````", "~~~", "[example](sample.md)", "~~~",
    ].join("\n"),
    "one.md": "", "two words.md": "", "a(b).md": "", "folder.md/index.md": "", "src.ts": "",
  });
  const result = walkRules({ worktree });
  assert.deepEqual(result.rules, ["AGENTS.md", "one.md", "two words.md", "a(b).md"]);
  assert.deepEqual(result.missing, []);
});

for (const [name, example] of Object.entries({
  "a quoted delimiter cannot close an unquoted fence": "~~~\n> ~~~\n> [example](fake.md)\n~~~\n",
  "leaving a blockquote ends its unclosed fence": "> ```\n> [example](fake.md)\n\n",
  "backticks in an info string prevent a backtick fence": "```[example](fake.md)```\n",
  "a bullet can open a fenced example": "- ~~~\n  [example](fake.md)\n  ~~~\n\n",
  "a blank line stays inside a quoted list fence": "> * ~~~\n>\n>   [example](fake.md)\n>   ~~~\n>   ",
  "an ordered list fence closes relative to the item indent": "10. ~~~\n    [example](fake.md)\n    ~~~\n    ",
  "leaving a list ends its unclosed fence": "1. ~~~\n   [example](fake.md)\n",
  "a fence can follow prose within an item": "10) Example\n    ~~~\n    [example](fake.md)\n    ~~~\n    ",
  "a list marker cannot close an outer fence": "~~~\n- ~~~\n[example](fake.md)\n~~~\n",
})) {
  test(name, t => {
    const worktree = fixture(t, { "AGENTS.md": `${example}[real](real.md)`, "fake.md": "", "real.md": "" });
    assert.deepEqual(walkRules({ worktree }).rules, ["AGENTS.md", "real.md"]);
  });
}

test("confines intermediate and leaf symlinks, and keeps walking after a cycle or escape", t => {
  const worktree = fixture(t, {
    "AGENTS.md": "[cycle](loop/doc.md) [escape](out/doc.md) [valid](alias/guide.md) [leaf](cycle.md)",
    "pkg/guide.md": "", "pkg/ARCHITECTURE.md": "", "pkg/AGENTS.md": "[again](guide.md)",
  });
  symlinkSync("../outside.md", join(worktree, "CLAUDE.md"));
  for (const [name, target] of [["loop", "loop"], ["cycle.md", "cycle.md"], ["out", "../other"], ["alias", "pkg"], ["pkg/CLAUDE.md", "AGENTS.md"]]) {
    symlinkSync(target, join(worktree, name));
  }
  commitFixture(worktree);
  for (const rev of [undefined, "HEAD"]) {
    const result = walkRules({ worktree, rev, paths: ["alias"] });
    assert.deepEqual(result.rules.toSorted(), ["AGENTS.md", "pkg/AGENTS.md", "pkg/ARCHITECTURE.md", "pkg/guide.md"]);
    assert.deepEqual(result.missing, ["loop/doc.md", "out/doc.md", "cycle.md", "CLAUDE.md"]);
  }
});

test("a pinned walk falls back to existing ancestors and never uses checkout guides or overrides", t => {
  const worktree = fixture(t, {
    "AGENTS.md": "[base](base.md) [limits](docs/boundaries.md)", "base.md": "", "docs/boundaries.md": "",
    "pkg/file": "", "gauntlet.md": "", "doc/gauntlet.md": "",
  });
  symlinkSync("../docs/boundaries.md", join(worktree, "pkg/ARCHITECTURE.md"));
  symlinkSync("../AGENTS.md", join(worktree, "pkg/CLAUDE.md"));
  const git = commitFixture(worktree);
  const rev = git("rev-parse", "HEAD");
  for (const path of ["pkg/new/AGENTS.md", "REVIEW.md", ".pi/gauntlet.md", "AGENTS.md"]) {
    mkdirSync(dirname(join(worktree, path)), { recursive: true });
    writeFileSync(join(worktree, path), "[head](head.md)");
  }
  rmSync(join(worktree, "base.md"));
  git("add", ".");
  git("commit", "-qm", "Change policy");
  const result = walkRules({ worktree, rev, paths: ["pkg/new/deeper/file"], includeOverrides: true, includeReview: true });
  assert.deepEqual(result, {
    mode: "rev", rev, pathsUnresolved: false, rules: ["AGENTS.md", "base.md", "docs/boundaries.md"],
    entries: [
      { path: "AGENTS.md", kind: "guide", governingDirs: [".", "pkg"] },
      { path: "base.md", kind: "linked", governingDirs: [".", "pkg"] },
      { path: "docs/boundaries.md", kind: "guide", governingDirs: [".", "pkg"] },
    ],
    missing: [], overrides: "gauntlet.md", review: null,
  });
  assert.throws(() => walkRules({ worktree, rev, diffRange: "HEAD" }), /--diff.*range/);
});

test("diff touches both sides of a cross-directory rename without quoting filenames", t => {
  const worktree = fixture(t, { "old/AGENTS.md": "", "old/file": "move me", "caf\u00e9/ARCHITECTURE.md": "" });
  const git = commitFixture(worktree);
  git("mv", "old/file", "caf\u00e9/file");
  git("commit", "-qm", "Move file");
  for (const rev of [undefined, "HEAD^"]) {
    assert.deepEqual(walkRules({ worktree, rev, diffRange: "HEAD^..HEAD" }).rules.toSorted(), ["caf\u00e9/ARCHITECTURE.md", "old/AGENTS.md"]);
    assert.equal(walkRules({ worktree, rev, diffRange: "HEAD..HEAD" }).pathsUnresolved, true);
  }
});

test("a known path without policy is distinct from an unresolved touch", t => {
  const worktree = fixture(t, {});
  assert.deepEqual(walkRules({ worktree, paths: ["new.ts"] }), {
    mode: "checkout", rev: null, pathsUnresolved: false, rules: [], entries: [], missing: [],
  });
});
