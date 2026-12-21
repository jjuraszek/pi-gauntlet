import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";

export function assertInstalledSkillHelpers(worktree, run) {
  writeFileSync(join(worktree, "ARCHITECTURE.md"), "# Layers");
  writeFileSync(join(worktree, "REVIEW.md"), "# Review");
  const walk = (profile) => run("bin/gauntlet-rules-walk.mjs", [
    "--profile", profile, "--worktree", worktree, "--path", "src/file",
  ]);
  assert.equal(walk("hotfix"), "Rules: ARCHITECTURE.md\n");
  assert.equal(walk("ticket-audit"), "Rule: ARCHITECTURE.md\nRule: REVIEW.md\n");
  assert.deepEqual(JSON.parse(walk("housekeeping")).sources, [
    { tier: 2, path: "REVIEW.md", kind: "review" },
    { tier: 4, path: "ARCHITECTURE.md", kind: "architecture" },
  ]);
  for (const [skill, helper] of [
    ["gatekeep-pr", "trusted-policy"],
    ["gatekeep-pr", "prior-delivery"],
    ["housekeeping", "arch-audit"],
  ]) {
    const help = run(`skills/${skill}/scripts/${helper}.mjs`, ["--help"]);
    assert.ok(help.startsWith(`Usage: node ${helper}.mjs `), help);
  }
}
