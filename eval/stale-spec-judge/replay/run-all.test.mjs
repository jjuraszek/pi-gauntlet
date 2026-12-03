import assert from "node:assert/strict";
import { test } from "node:test";
import { addedBannerLines, bannerTargetsSpec } from "./run-all.mjs";

for (const [name, href, expected] of [
  ["matches the run spec despite a fragment", "../../doc/specs/queue.md#design", true],
  ["rejects a different filename with the same suffix", "../../doc/specs/retry-queue.md", false],
]) {
  test(name, () => {
    const line = `+> **Superseded by:** [Successor](${href}) - scope`;
    assert.equal(bannerTargetsSpec(line, "doc/specs/queue.md", "docs/specs/old.md"), expected);
  });
}

for (const [name, fence] of [["backtick", "```"], ["tilde", "~~~"]]) {
  test(`selects title and body marks but skips a ${name}-fenced example`, () => {
    const mark = "> **Superseded by:** [Switchboard](switchboard.md) - routing";
    const lines = ["# Previous design", mark, "## Examples", `${fence}md`, mark, fence, "## Routing", mark];
    const patch = ["@@ -1,0 +2 @@", `+${mark}`, "@@ -3,0 +5 @@", `+${mark}`, "@@ -5,0 +8 @@", `+${mark}`].join("\n");
    assert.deepEqual(addedBannerLines(patch, lines, "doc/specs/switchboard.md", "doc/specs/previous.md"), new Set([1, 7]));
  });
}
