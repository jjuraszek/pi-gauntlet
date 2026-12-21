# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-249-node-skill-helpers.md`
base: b9e04db2b412976df814e016d4e43271da61478e
verification: npm test
checks: commands
iterations: 8
allowance: 10
returned: 7 | home | 9f8f3313f6cc31df2929310fb269d2e02fe3f14c

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test scripts/node-skill-helpers-contracts.test.mjs; 1 passed; 0 failed |
| 2 | done | 1 | timeout -k 30 60 node --test scripts/rules-walk-profiles.test.mjs bin/gauntlet-rules-walk.test.mjs; 17 passed, 0 failed; all 10 pinned consumer comparisons matched with no checkout drift |
| 3 | done | 1 | timeout -k 30 60 node --test scripts/loop-implementer-actions.test.mjs bin/gauntlet-rules-walk.test.mjs scripts/rules-walk-profiles.test.mjs scripts/node-skill-helpers-contracts.test.mjs; 29 passed, 0 failed; partial evals: chase-bug hotfix-subproject-rules improved and loop-implementer hotfix-prospective-walk unchanged, all candidate facts held on both models |
| 4 | done | 1 | timeout -k 30 120 node --test scripts/gatekeep-prior-delivery.test.mjs scripts/gatekeep-plain-payloads.test.mjs scripts/gatekeep-trusted-policy-script.test.mjs scripts/gatekeep-trusted-policy.test.mjs scripts/housekeeping-arch-audit.test.mjs eval/housekeeping/architecture.test.mjs; 52 passed, 0 failed; review and repair goldens matched pinned Python bytes; both consumer scopes, shards and verify-clean results matched with no checkout drift |
| 5 | done | 1 | timeout -k 30 120 node --test scripts/node-skill-helpers-contracts.test.mjs scripts/rules-walk-profiles.test.mjs scripts/gatekeep-prior-delivery.test.mjs scripts/gatekeep-plain-payloads.test.mjs scripts/gatekeep-trusted-policy-script.test.mjs scripts/housekeeping-arch-audit.test.mjs eval/housekeeping/architecture.test.mjs; 57 passed, 0 failed; CI pack check accepted 201 real paths and 6 controls and rejected 5 direct and nested test leaks; npm run build:bins left all six bundles unchanged |
| 6 | done | 1 | timeout -k 30 60 node --test scripts/node-skill-helpers-contracts.test.mjs bin/gauntlet-rules-walk.test.mjs scripts/brainstorming-contract.test.mjs scripts/gatekeep-trusted-policy.test.mjs scripts/gatekeep-plain-payloads.test.mjs eval/housekeeping/architecture.test.mjs; 101 passed, 0 failed; partial evals: shape-ticket audit-subproject-architecture improved and gatekeep-pr-scope prior-delivery-assessment unchanged after clarifying invalid trailers; gatekeep-pr trusted-policy-repair-pi-handoff, trusted-policy-repair-claude-handoff, trusted-policy-review-pi-handoff and trusted-policy-review-claude-handoff improved on both models |
| 7 | done | 1 | timeout -k 30 120 node --test scripts/brainstorming-contract.test.mjs scripts/loop-engine-contract.test.mjs scripts/node-skill-helpers-contracts.test.mjs scripts/gauntlet-tree-lint.test.mjs bin/gauntlet-rules-walk.test.mjs eval/housekeeping/architecture.test.mjs; 185 passed, 0 failed; partial evals: loop dispatch-rules-and-walker and conformance-check whole-diff-rules-and-rubric held all facts on both models after baseline reseeds; shape-ticket audit-subproject-architecture and chase-bug hotfix-subproject-rules improved on both models |
| 8 | open | 0 | |
| 9 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Set Node >=24.15.0 as the repository default for bundled helpers while preserving the generic Python default. | Follow the # forge-skill block in .pi/gauntlet.md for helper placement, builds and tests.
row 2 done | Replaced three Python adapters with Node profiles and matched both consumers; skill instructions and their prerequisite assertions still name the removed adapters. | Run bin/gauntlet-rules-walk.mjs with --profile hotfix, ticket-audit or housekeeping and --worktree, and add scripts/rules-walk-profiles.test.mjs to CI.
row 3 done | Switched hotfix preflight and both walks to Node while preserving trusted bundle isolation; README.md still lists Python for hotfixes. | Use skills/chase-bug/hotfix.md Step 4 for the cumulative and path-only commands and scripts/loop-implementer-actions.test.mjs to check the injected instruction.
row 4 done | Ported trusted policy, prior delivery and architecture audits to Node and removed the remaining Python suites; gatekeep-pr and housekeeping instructions still invoke Python. | Run the new scripts/gatekeep-prior-delivery.test.mjs, scripts/gatekeep-trusted-policy-script.test.mjs and scripts/housekeeping-arch-audit.test.mjs suites in CI.
row 5 done | CI now runs the migrated suites and rejects skill tests in npm packages; the gatekeep payload and housekeeping architecture tests still expect Python in the instructions. | Add future helper suites to the skill helper test group in scripts/ci.mjs.
row 6 done | Each skill now owns its Node requirements and recovery instructions; scripts/claude-plugin-smoke.test.mjs still looks for the deleted Python adapter. | Use bin/gauntlet-rules-walk.test.mjs to check the housekeeping command when merging the base rules into Check.
row 7 done | Centralized rule collection for scouts, planners, loop workers and verification, and repaired package links so the unchanged tree lint passes. | Link skills/gauntlet/rules-walk.md by phase and paste its ordinary walk with the resolved bin path into scout tasks.
