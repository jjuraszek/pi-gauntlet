# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-228-forge-skill-bundled-scripts.md`
base: c60abbe529e094c37d771d241f7ccd8c467dce48
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 807dbf460533c813659276f6b7f714411cbad3d7

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert "scripts/" in open("skills/forge-skill/SKILL.md").read().split("## Conventions")[1].split("Supporting files")[1].split("\x7c")[1]'; pi column names scripts/ for executable helpers |
| 2 | open | 0 | |
| 3 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The pi convention now directs authors to run helpers in scripts/ by skill-relative path instead of loading them as prose. | Use the Supporting files row in skills/forge-skill/SKILL.md as the path convention for bundled scripts.
