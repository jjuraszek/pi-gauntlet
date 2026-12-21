# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-238-performance-approval-digest-worktree-churn.md`
base: 900a21b9a3a06b68bffa5140b95e9b4bc58d7975
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 46bd6a132e241116d3f36d26fe4ae9745feec6da

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 180 node --test src/bins/gauntlet-performance-replay.test.mjs; 18 passed, 0 failed; trial setup and blind judging retained approval across linked worktree addition, removal with fewer omitted cases and unrelated telemetry updates |
| 2 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Excluded live roots, omitted case counts and telemetry summaries from replay approval and rebuilt the CLI bundle. | Use fixture(t).plan and writeCouncilSession in gauntlet-performance-replay.test.mjs to test drift at both Step 2 entry points.
