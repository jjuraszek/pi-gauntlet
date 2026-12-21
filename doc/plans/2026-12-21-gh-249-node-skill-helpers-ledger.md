# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-249-node-skill-helpers.md`
base: b9e04db2b412976df814e016d4e43271da61478e
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 33e3c8d1ec6d3d89821bb1f1046b2cd8913db72b

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test scripts/node-skill-helpers-contracts.test.mjs; 1 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/rules-walk-profiles.test.mjs bin/gauntlet-rules-walk.test.mjs; 17 passed, 0 failed; all 10 pinned consumer comparisons matched with no checkout drift |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/loop-implementer-actions.test.mjs bin/gauntlet-rules-walk.test.mjs scripts/rules-walk-profiles.test.mjs scripts/node-skill-helpers-contracts.test.mjs; 29 passed, 0 failed; partial evals: chase-bug hotfix-subproject-rules improved and loop-implementer hotfix-prospective-walk unchanged, all candidate facts held on both models |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Set Node >=24.15.0 as the repository default for bundled helpers while preserving the generic Python default. | Follow the # forge-skill block in .pi/gauntlet.md for helper placement, builds and tests.
row 2 done | Replaced three Python adapters with Node profiles and matched both consumers; skill instructions and their prerequisite assertions still name the removed adapters. | Run bin/gauntlet-rules-walk.mjs with --profile hotfix, ticket-audit or housekeeping and --worktree, and add scripts/rules-walk-profiles.test.mjs to CI.
row 3 done | Switched hotfix preflight and both walks to Node while preserving trusted bundle isolation; README.md still lists Python for hotfixes. | Use skills/chase-bug/hotfix.md Step 4 for the cumulative and path-only commands and scripts/loop-implementer-actions.test.mjs to check the injected instruction.
