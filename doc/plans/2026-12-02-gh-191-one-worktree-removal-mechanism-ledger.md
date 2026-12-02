# Ledger - loop engine
**Spec:** `doc/specs/2026-12-02-gh-191-one-worktree-removal-mechanism.md`
base: 0bb600070e4b9c9c56821f84041ade82008dd348
verification: npm test
checks: commands
iterations: 5
allowance: 10
returned: 4 | home | 3e1c10b77d8ebbad250717967dc3f988d865c75e

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test scripts/wave-review.test.mjs; 19 passed, 0 failed; hook observed the registered repair base and the applied delta |
| 2 | done | 1 | timeout -k 30 120 node --test scripts/worktree-removal.test.mjs; 26 passed, 0 failed; inventory omitted the repair base after both built-in and hook removal |
| 3 | done | 1 | timeout -k 30 120 node --test scripts/worktree-removal.test.mjs; 27 passed, 0 failed; hook exit 7 warned with the repair-base path before confirmed removal |
| 4 | done | 1 | timeout -k 30 120 node --test scripts/worktree-removal.test.mjs; 28 passed, 0 failed; without settings the applied repair stayed staged, the base was gone from disk and inventory, and the hook marker was absent |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Isolated wave repairs pass the live repair base to the primary checkout's hook after reporting the delta result. | Use the worktree-remove-shell block and extend the linked-checkout fixture in scripts/worktree-removal.test.mjs to check removal outcomes.
row 2 done | Confirmed Git no longer lists the repair base after cleanup, including when the hook removes the tree or only its directory. | Extend the hook outcome table in scripts/worktree-removal.test.mjs to check the protocol result against the directory and Git inventory.
row 3 done | Confirmed that hook exit 7 warns with the repair-base path and cleanup still removes the base. | Replay waves/repair-base-hook-failure to check that the driver reports the warning and preserves the applied repair result.
row 4 done | Confirmed that cleanup without a configured hook removes the repair base, leaves the applied delta staged, and runs no consumer teardown. | Reuse the no-hook case in scripts/worktree-removal.test.mjs to check the run checkout's index, Git inventory, and hook marker after cleanup.
amended | 1 item(s) | Hook children that outlive the hook
amended | 1 item(s) | Hook processes that survive the first kill
amended | 1 item(s) | Registered path that holds another checkout
amended | 2 item(s) | Sibling worktree renamed onto a stale path
amended | 1 item(s) | Companion lines on a retried draft PR
