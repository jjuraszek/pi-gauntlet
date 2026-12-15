# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-228-forge-skill-bundled-scripts.md`
base: c60abbe529e094c37d771d241f7ccd8c467dce48
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 31df7e81118f0d9107034013cd2c632fffa8629d

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 10 python3 -c 'assert "scripts/" in open("skills/forge-skill/SKILL.md").read().split("## Conventions")[1].split("Supporting files")[1].split("\x7c")[1]'; AssertionError: pi column lacks scripts/ |
| 2 | open | 0 | |
| 3 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
