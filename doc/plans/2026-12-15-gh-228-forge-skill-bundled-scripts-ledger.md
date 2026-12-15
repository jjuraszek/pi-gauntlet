# Ledger - loop engine
**Spec:** `doc/specs/2026-12-15-gh-228-forge-skill-bundled-scripts.md`
base: c60abbe529e094c37d771d241f7ccd8c467dce48
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | c5d870b204ad6534e7d96c4718dedc56e044b378

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 10 python3 -c 'assert "scripts/" in open("skills/forge-skill/SKILL.md").read().split("## Conventions")[1].split("Supporting files")[1].split("\x7c")[1]'; pi column names scripts/ for executable helpers |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert all(term in open("skills/forge-skill/SKILL.md").read().split("## Authoring rules")[1].split("## Persona rules")[0] for term in ["Skills only: Bundled scripts.","repeatable deterministic mechanics","tested bundled script","judgment","human approval","## Bundled scripts","scripts/","--help","--dry-run","nonzero","truncated","test_","uv run","--warnings","ruff check"])'; script and prose contract assertions passed |
| 3 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The pi convention now directs authors to run helpers in scripts/ by skill-relative path instead of loading them as prose. | Use the Supporting files row in skills/forge-skill/SKILL.md as the path convention for bundled scripts.
row 2 done | Forge Skill now requires tested scripts for repeatable mechanics and keeps judgment and approval in prose, with runtime and override guidance in the README. | Use the Bundled scripts section of skills/forge-skill/SKILL.md to check generated helpers and their approval gates.
