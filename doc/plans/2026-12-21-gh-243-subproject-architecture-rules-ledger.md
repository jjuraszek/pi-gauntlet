# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-243-subproject-architecture-rules.md`
base: b2a500feff89b9386d3366c6f17313a7fde857e6
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 343f03013b765e7650308c989a475214fdc8ba4a

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 uv run --offline --no-project --python 3.14 --with pytest python -B -m pytest -p no:cacheprovider --tb=short skills/chase-bug/scripts/test_rules_walk.py; 6 failed because skills/chase-bug/scripts/rules_walk.py is missing |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
