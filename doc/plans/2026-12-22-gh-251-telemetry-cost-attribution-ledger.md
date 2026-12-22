# Ledger - loop engine
**Spec:** `doc/specs/2026-12-22-gh-251-telemetry-cost-attribution.md`
base: a7031b4dc3b3be64ac301d25fe6fe145b0747180
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 3 | home | 4827616fbb8ede8a75896d25989b18d7e04d5108

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --test extensions/lib/telemetry-branch.test.ts extensions/telemetry-leg-trackers.test.ts src/bins/gauntlet-performance-rollup.test.mjs; 39 passed, 0 failed; the seal split the run cost across six explicit bindings |
| 2 | done | 0 | timeout -k 30 120 node --test src/bins/gauntlet-telemetry-seal.test.mjs; 8 passed, 0 failed; backmerges and stale history excluded, missing boundaries and failed logs kept only spec and branch bindings |
| 3 | done | 1 | timeout -k 30 120 node --test extensions/telemetry-leg-rounds.test.ts; 11 passed, 0 failed; PR and delivery each kept their own tokens and cost while nested delivery stayed in the open PR |
| 4 | done | 0 | timeout -k 30 120 node --test extensions/telemetry-leg-fields.test.ts; 10 passed, 0 failed; annotated PRs, Markdown rows and count-matched write links preserved item identity and outcomes |
| 5 | done | 0 | timeout -k 30 120 node -e "for (const command of ['npm run build:bins', 'git diff --exit-code -- bin/']) require('node:child_process').execSync(command, {stdio:'inherit'})"; all six bundles match a fresh build |

## Decisions
row 0 done | seeded 4 rows, closed 0 on baseline | row 1
row 1 done | The seal now keeps only explicit ticket bindings allowed by the repo tracker and ignores incidental text and foreign issues. | Use telemetry-branch.ts's parseTrackerValue for leg tracker checks and extractRunTickets for ordered run bindings.
row 2 done | The seal limits first-parent non-merge history to the run's spec introduction and skips commit evidence without that boundary. | Use sealFixture in gauntlet-telemetry-seal.test.mjs to exercise local histories and read the sealed record.
row 5 done | Rebuilt the seal CLI and confirmed all six bundles match a fresh build. | Use npm run build:bins after library changes to regenerate the shipped CLIs.
row 3 done | Thinking-first PR settlements now seal before delivery, and only provisional follow-ups can switch skills based on keyed rows and terminal markers. | Use legSession in telemetry-leg-rounds.test.ts to replay turns and inspect each published record.
row 4 done | Settlement parsing now reads annotated PRs and Markdown ticket rows and accepts linked prose only when the write count matches. | Call settlementItems in telemetry-leg.ts with a skill and terminal text to extract the settled items.
