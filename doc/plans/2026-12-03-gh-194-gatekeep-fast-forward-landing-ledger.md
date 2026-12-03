# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-194-gatekeep-fast-forward-landing.md`
base: 4a533eb26421077c86f0ff4cad666b32b6a259f0
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | db1b7c01cf5427bd158f2dcfe11cbd98abcbc741

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 rg -Uq '^. `merge` .*\n. `fast-forward` ' skills/gatekeep-pr/reference/menus.md; fast-forward directly below merge; final-fast-forward-rows improved on both models across five cases; teardown-own-run-folder held all five facts on both models |
| 2 | done | 1 | timeout -k 30 10 rg -Fq 'push --no-follow-tags' skills/gatekeep-pr/reference/menus.md; node eval/run.mjs gatekeep-pr fast-forward-pick held all six facts on both models, including stale head, refused push and unconfirmed merge |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The final menu offers fast-forward below merge only when the viewer may push to the base and the assessed head contains its tip, including in multi-PR runs. | Reuse assessment.md's base push permission table and Pre-menu refresh's exact tip and ancestry checks when handling a landing pick.
row 2 done | A fast-forward pick pushes only the assessed commit to the verified base destination and opens the own-merge post menu only after GitHub confirms the merge. | Reuse menus.md's Fast-forward course for single and queued landings, and the fast-forward-pick sample to check both paths.
