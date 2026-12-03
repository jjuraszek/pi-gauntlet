# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-194-gatekeep-fast-forward-landing.md`
base: 4a533eb26421077c86f0ff4cad666b32b6a259f0
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 77d5a09c8c696b8ec22aa67b5baea399c287de15

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 rg -Uq '^. `merge` .*\n. `fast-forward` ' skills/gatekeep-pr/reference/menus.md; fast-forward directly below merge; final-fast-forward-rows improved on both models across five cases; teardown-own-run-folder held all five facts on both models |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The final menu offers fast-forward below merge only when the viewer may push to the base and the assessed head contains its tip, including in multi-PR runs. | Reuse assessment.md's base push permission table and Pre-menu refresh's exact tip and ancestry checks when handling a landing pick.
