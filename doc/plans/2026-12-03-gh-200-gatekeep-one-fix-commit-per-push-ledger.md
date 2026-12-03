# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-200-gatekeep-one-fix-commit-per-push.md`
base: 7c05eb7ec03b1abb82a8b05c12c2ebe573a83db2
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 7835577640ace852c99ea013bc173e77bfea06a5

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test scripts/gatekeep-combine-fixes.test.mjs; 1 failed: missing combine-plan-shell recipe |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
