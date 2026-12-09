# Ledger - loop engine
**Spec:** `doc/specs/2026-12-09-simplify-plan-mode-waves.md`
base: cc280915103ea05653199e7af1ea5d8e3586257d
verification: npm test
checks: commands
iterations: 10
allowance: 10
returned: 8 | home | c495790104aa741fc81f0532f22a354229559e8a

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 2 | timeout -k 30 60 node --test extensions/lib/plan-check.test.ts; 159 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/lib/phase-tracker-helpers.test.ts extensions/phase-tracker.test.ts; 311 passed; 0 failed |
| 3 | done | 1 | timeout -k 30 30 node -e 'const t=require("fs").readFileSync("agents/plan-writer.md","utf8"),checks=[/^tools:.*\bedit\b/m.test(t),/write.*missing plan/i.test(t),/edit.*existing plan/i.test(t),!/Implement-only amendment modes/.test(t),!/Amend-prepare/.test(t),!/Amend-apply/.test(t),/plan_check/.test(t),/PLAN WRITTEN/.test(t),/OPEN QUESTIONS/.test(t)],pass=checks.every(Boolean),out=console.log(pass?"all 9 plan-writer checks passed":"failed checks: "+checks.map((v,i)=>v?null:i+1).filter(Boolean).join(",")),exit=process.exit(pass?0:1)'; all 9 plan-writer checks passed |
| 4 | done | 1 | timeout -k 30 60 node --test scripts/implement-failure-paths.test.mjs; 4 passed; 0 failed |
| 5 | done | 1 | timeout -k 30 60 node --test scripts/wave-review.test.mjs; 9 passed; 0 failed |
| 6 | done | 1 | timeout -k 30 60 node --test scripts/implement-amendment.test.mjs; 4 passed; 0 failed |
| 7 | done | 1 | timeout -k 30 90 node --test extensions/lib/loop-admission.test.ts scripts/loop-*.test.mjs; 255 passed; 0 failed |
| 8 | done | 1 | timeout -k 30 60 node --test scripts/gauntlet-tree-lint.test.mjs scripts/stage-skill-lint.test.mjs scripts/gate-contract-lint.test.mjs scripts/brainstorming-contract.test.mjs scripts/commit-message-contract.test.mjs; 176 passed; 0 failed; all 64 modified .md files pass ASCII, compact table, size (Option B), and forge-skill checks |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 6 rows, closed 0 on baseline | start with row 1
repair row 1 | interrupted - dispatch error: Request aborted | iteration 2
row 1 done | Stripped retired anchor, coverage, waiver, quote, and baseline checks from plan_check while adding empty-wave, orphan-task, and empty-verification validation | Reuse extractSpecLiterals and lean checkPlan behavior in extensions/lib/plan-check.ts and updated fixtures in extensions/lib/plan-check.test.ts
row 2 done | Scoped Guard 4 implementWriteGuardApplies in phase-tracker to engine === "loop" before settings load and kept waves and unset engines silent | Reuse engine-scoped implementWriteGuardApplies in extensions/lib/phase-tracker-helpers.ts and engine-parameterized branch helpers in extensions/phase-tracker.test.ts
row 3 done | Added edit to plan-writer tools, scoped write to missing plans and edit to existing plans, removed Implement-only amendment modes, and synced doc/personas.md | Reuse updated agents/plan-writer.md contract and doc/personas.md plan-writer tools entry
row 4 done | Deleted the six retired plan/waves reference files, moved Fix fan-out into requesting-review.md, and cleared live references across skills, docs, scripts, and eval inputs | Reuse requesting-review.md #fix-fan-out and updated plan.md/plan-repair.md/implement-failure-paths.test.mjs
row 5 done | Rewrote waves.md as active-executor loop with Recovery, trimmed stop-note.md, dropped outputSchema/Clauses from implementer and wave-reviewer, and updated contract tests | Reuse active-executor waves.md (196 lines), stop-note.md (38 lines), and updated wave-review/anchored-task tests
row 6 done | Unified amendment-surface.md to one main-loop edit/plan_check/plan_tracker path for all callers and removed implement-only amendment and Baseline aftermath | Reuse unified amendment-surface.md, updated eval/gauntlet/target.json slice, and scripts/implement-amendment.test.mjs contract check
row 7 done | Verified loop engine files and scripts/loop-*.test.mjs are untouched, shared loop contracts hold, and all 255 loop unit and contract tests pass | nothing new to build on
row 8 done | Rewrote plan-contract.md, updated affected docs, and verified ASCII, compact tables, size caps (Option B), and forge-skill rules across all 64 modified .md files | Lean skills/gauntlet/plan/plan-contract.md (182 lines) and updated doc/implement-engines.md, doc/personas.md, doc/configuration.md, doc/gate-contract.md, and README.md
