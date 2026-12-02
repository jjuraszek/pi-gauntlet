# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-191-one-worktree-removal-mechanism.md`
base: 0bb600070e4b9c9c56821f84041ade82008dd348
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | dda65e972b26fbe8e653d1e50d2c871f4743c280

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test scripts/wave-review.test.mjs; 19 passed, 0 failed; hook observed the registered repair base and the applied delta |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Isolated wave repairs pass the live repair base to the primary checkout's hook after reporting the delta result. | Use the worktree-remove-shell block and extend the linked-checkout fixture in scripts/worktree-removal.test.mjs to check removal outcomes.
