import assert from "node:assert/strict";
import { test } from "node:test";
import { bannerTargetsSpec } from "./run-all.mjs";

for (const [name, href, expected] of [
  ["matches the run spec despite a fragment", "../../doc/specs/queue.md#design", true],
  ["rejects a different filename with the same suffix", "../../doc/specs/retry-queue.md", false],
]) {
  test(name, () => {
    const line = `+> **Superseded by:** [Successor](${href}) - scope`;
    assert.equal(bannerTargetsSpec(line, "doc/specs/queue.md", "docs/specs/old.md"), expected);
  });
}
