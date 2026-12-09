# Ledger - loop engine
**Spec:** `doc/specs/2026-12-09-simplify-plan-mode-waves.md`
base: cc280915103ea05653199e7af1ea5d8e3586257d
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 3cddbd0a642ef925171d31d7f8c155f9b9c571d4

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test extensions/lib/plan-check.test.ts; 216 passed; 1 failed; lean task plan failed on table-closure, baseline-line, and placeholder-scan |
| 2 | open | 0 | timeout -k 30 60 node --test extensions/lib/phase-tracker-helpers.test.ts; 40 passed; 1 failed; implementWriteGuardApplies returned true for engine waves |
| 3 | open | 0 | timeout -k 30 30 grep -q '^tools:.*edit' agents/plan-writer.md; exit 1; agents/plan-writer.md tools frontmatter lacks edit |
| 4 | open | 0 | timeout -k 30 30 test ! -e skills/gauntlet/plan/open-questions.md; exit 1; skills/gauntlet/plan/open-questions.md still exists |
| 5 | open | 0 | timeout -k 30 30 grep -q '^## Recovery$' skills/gauntlet/implement/waves/waves.md; exit 1; skills/gauntlet/implement/waves/waves.md lacks ## Recovery |
| 6 | open | 0 | timeout -k 30 30 bash -c '! grep -q "## Implement-local maintenance boundaries" skills/gauntlet/amendment-surface.md'; exit 1; skills/gauntlet/amendment-surface.md still contains Implement-local maintenance boundaries |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 6 rows, closed 0 on baseline | start with row 1
