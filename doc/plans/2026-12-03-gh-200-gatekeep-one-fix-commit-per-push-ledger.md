# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-200-gatekeep-one-fix-commit-per-push.md`
base: 7c05eb7ec03b1abb82a8b05c12c2ebe573a83db2
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 4d7be72e4f35bdb190068ffbea14c1743f51225d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test scripts/gatekeep-combine-fixes.test.mjs; 16 passed, 0 failed; combine-fixes-around-merge and combine-failure-stops improved on both replay models (partial coverage) |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Gatekeep combines each run of fixes before pushing, preserves base merges, and checks that the result has the reviewed files. | Reuse the marked recipes in fix-wave.md and the reviewed fixture in gatekeep-combine-fixes.test.mjs for later push checks.
