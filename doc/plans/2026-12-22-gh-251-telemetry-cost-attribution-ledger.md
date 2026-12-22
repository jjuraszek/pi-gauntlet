# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-gh-251-telemetry-cost-attribution.md`
base: a7031b4dc3b3be64ac301d25fe6fe145b0747180
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 32ed7cfc769d3a345a02f32edad203e87d455b42

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test extensions/lib/telemetry-branch.test.ts extensions/telemetry-leg-trackers.test.ts src/bins/gauntlet-performance-rollup.test.mjs; 39 passed, 0 failed; the seal split the run cost across six explicit bindings |
| 2 | done | 0 | timeout -k 30 120 node --test src/bins/gauntlet-telemetry-seal.test.mjs; 8 passed, 0 failed; backmerges and stale history excluded, missing boundaries and failed logs kept only spec and branch bindings |
| 3 | open | 0 | timeout -k 30 120 node --test extensions/telemetry-leg-rounds.test.ts; 2 passed, 1 failed; thinking-first PR settlement left only one record instead of two before delivery |
| 4 | open | 0 | timeout -k 30 120 node --test extensions/telemetry-leg-fields.test.ts; 7 passed, 2 failed; annotated linked PR and written-count prose both returned empty items |
| 5 | done | 0 | timeout -k 30 120 node -e "for (const command of ['npm run build:bins', 'git diff --exit-code -- bin/']) require('node:child_process').execSync(command, {stdio:'inherit'})"; all six bundles match a fresh build |

## Decisions
row 0 done | seeded 4 rows, closed 0 on baseline | row 1
row 1 done | The seal now keeps only explicit ticket bindings allowed by the repo tracker and ignores incidental text and foreign issues. | Use telemetry-branch.ts's parseTrackerValue for leg tracker checks and extractRunTickets for ordered run bindings.
row 2 done | The seal limits first-parent non-merge history to the run's spec introduction and skips commit evidence without that boundary. | Use sealFixture in gauntlet-telemetry-seal.test.mjs to exercise local histories and read the sealed record.
row 5 done | Rebuilt the seal CLI and confirmed all six bundles match a fresh build. | Use npm run build:bins after library changes to regenerate the shipped CLIs.
