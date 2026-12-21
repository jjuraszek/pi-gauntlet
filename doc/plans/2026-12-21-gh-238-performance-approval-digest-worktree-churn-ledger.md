# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-238-performance-approval-digest-worktree-churn.md`
base: 900a21b9a3a06b68bffa5140b95e9b4bc58d7975
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | d28344885490943361b0b6af2fb805d98ff4e17a

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 180 node --test src/bins/gauntlet-performance-replay.test.mjs; 18 passed, 0 failed; trial setup and blind judging retained approval across linked worktree addition, removal with fewer omitted cases and unrelated telemetry updates |
| 2 | done | 1 | timeout -k 30 180 node --test src/bins/gauntlet-performance-replay.test.mjs; 20 passed, 0 failed; both Step 2 modes required reapproval for a same-origin clone, changed cases or inputs, models, judge and verification command; removing a selected session blocked approval and live checkout temp isolation held |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Excluded live roots, omitted case counts and telemetry summaries from replay approval and rebuilt the CLI bundle. | Use fixture(t).plan and writeCouncilSession in gauntlet-performance-replay.test.mjs to test drift at both Step 2 entry points.
row 2 done | Verified that trial setup and blind judging reject changes to approved replay inputs and the loss of a selected session. | Use fixture(t).assertReapproval in gauntlet-performance-replay.test.mjs to check both Step 2 errors against an approved plan and run.
