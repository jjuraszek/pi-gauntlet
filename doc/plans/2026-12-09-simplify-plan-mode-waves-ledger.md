# Ledger - loop engine
**Spec:** `doc/specs/2026-12-09-simplify-plan-mode-waves.md`
base: cc280915103ea05653199e7af1ea5d8e3586257d
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 2 | home | 6866c98453ea008e09cf5c34d66031d192b5b1f4

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 2 | timeout -k 30 60 node --test extensions/lib/plan-check.test.ts; 159 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/phase-tracker-helpers.test.ts extensions/phase-tracker.test.ts; 311 passed; 0 failed |
| 3 | open | 0 | timeout -k 30 30 grep -q '^tools:.*edit' agents/plan-writer.md; exit 1; agents/plan-writer.md tools frontmatter lacks edit |
| 4 | open | 0 | timeout -k 30 30 test ! -e skills/gauntlet/plan/open-questions.md; exit 1; skills/gauntlet/plan/open-questions.md still exists |
| 5 | open | 0 | timeout -k 30 30 grep -q '^## Recovery$' skills/gauntlet/implement/waves/waves.md; exit 1; skills/gauntlet/implement/waves/waves.md lacks ## Recovery |
| 6 | open | 0 | timeout -k 30 30 bash -c '! grep -q "## Implement-local maintenance boundaries" skills/gauntlet/amendment-surface.md'; exit 1; skills/gauntlet/amendment-surface.md still contains Implement-local maintenance boundaries |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 6 rows, closed 0 on baseline | start with row 1
repair row 1 | interrupted - dispatch error: Request aborted | iteration 2
row 1 done | Stripped retired anchor, coverage, waiver, quote, and baseline checks from plan_check while adding empty-wave, orphan-task, and empty-verification validation | Reuse extractSpecLiterals and lean checkPlan behavior in extensions/lib/plan-check.ts and updated fixtures in extensions/lib/plan-check.test.ts
row 2 done | Scoped Guard 4 implementWriteGuardApplies in phase-tracker to engine === "loop" before settings load and kept waves and unset engines silent | Reuse engine-scoped implementWriteGuardApplies in extensions/lib/phase-tracker-helpers.ts and engine-parameterized branch helpers in extensions/phase-tracker.test.ts
