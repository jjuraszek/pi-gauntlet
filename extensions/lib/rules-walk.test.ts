import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test, type TestContext } from "node:test";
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
  const result = walkRules({ worktree, paths: ["pkg/file.ts"] });
  assert.deepEqual(result.rules.toSorted(), ["AGENTS.md", "docs/guide.md", "pkg/ARCHITECTURE.md", "pkg/CLAUDE.md", "pkg/local.md"]);
  assert.deepEqual(result.missing.toSorted(), ["../../out.md", "pkg/lost.md"]);
});
