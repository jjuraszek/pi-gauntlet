# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-220-performance-multi-repo-history.md`
base: 8d3836bdee617ae545b6e7a0fc7c7f53c96d7848
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | 5e0b153de936c1b3dc9cc4ff86d73d8409d34abb

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/lib/checkout.test.ts extensions/lib/telemetry-branch.test.ts extensions/phase-tracker.test.ts src/bins/gauntlet-telemetry-readers.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs; 353 passed, 0 failed; pending records included without push or settings lock |
| 2 | done | 1 | timeout -k 30 90 node --test --test-reporter=spec bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs src/bins/gauntlet-telemetry-migration.test.mjs; 40 passed, 0 failed; two and three runs pooled for council assessment in 9.x |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The digest keeps the invocation checkout, refreshes selected primaries without pushing and merges local records before applying the version floor. | Reuse resolveRepoTargets for discovery and the filtered entries and legs in src/bins/gauntlet-performance.mjs for pooled summaries.
row 2 done | The digest pools runs and council rosters across repositories within each major and shows per-repository metrics in text and JSON. | Reuse majorOf and compareMajor in src/bins/performance/shared.mjs to group and sort role history with unknown versions last.
