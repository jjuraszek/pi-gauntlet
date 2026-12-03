# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-194-gatekeep-fast-forward-landing.md`
base: 4a533eb26421077c86f0ff4cad666b32b6a259f0
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 7a6cdc22c39aa1ef1f807b20081a3bc14d1bd43f

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 10 rg -Uq '^. `merge` .*\n. `fast-forward` ' skills/gatekeep-pr/reference/menus.md; no fast-forward row directly below merge |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
