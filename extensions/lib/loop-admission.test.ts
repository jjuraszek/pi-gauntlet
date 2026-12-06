import assert from "node:assert/strict";
import { test } from "node:test";
import { admitHomeReturn } from "./loop-admission.ts";

const sha = "a".repeat(40);
const tuple = `2 | home | ${sha}`;
const before = `# Ledger - loop engine
**Spec:** \`doc/specs/example.md\`
base: ${"b".repeat(40)}
verification: npm test
checks: commands
iterations: 1
allowance: 4
returned: seed | home | ${sha}

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | node --test totals.test.mjs; assertion failed |
| 3 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 2
`;

for (const [status, extras] of [["done", []], ["failed", []], ["done", [1, 3]], ["failed", [1]]] as const) {
  test(`admit a ${status} target with ${extras.length} extras`, () => {
    const evidence = `node --test totals.test.mjs; ${status === "done" ? "1 passed" : "1 failed"}`;
    const decisions = [`row 2 ${status} | Checked totals | Reuse the totals fixture`];
    let after = before.replace("iterations: 1", "iterations: 2")
      .replace(`returned: seed | home | ${sha}`, `returned: ${tuple}`)
      .replace("| 2 | open | 0 | node --test totals.test.mjs; assertion failed |", `| 2 | ${status} | 1 | ${evidence} |`);
    for (const n of extras) {
      after = after.replace(`| ${n} | open | 0 | |`, `| ${n} | done | 0 | test -f totals.json |`);
      decisions.push(`row ${n} done | Checked the totals file | nothing new to build on`);
    }
    after += decisions.join("\n") + "\n";
    const result = admitHomeReturn({ before, after, tuple });
    assert.ok(result.verdict === "admitted", JSON.stringify(result));
    assert.equal(result.decision, decisions[0]);
    assert.deepEqual(result.decisions, decisions);
    assert.deepEqual([...result.rows].sort((a, b) => a - b), [2, ...extras].sort((a, b) => a - b));
  });
}
