# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-220-performance-multi-repo-history.md`
base: 8d3836bdee617ae545b6e7a0fc7c7f53c96d7848
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 076f74ff2b9ffee5cf8cf264e7658babede32809

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 120 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test --test-reporter=dot extensions/lib/checkout.test.ts extensions/lib/telemetry-branch.test.ts extensions/phase-tracker.test.ts src/bins/gauntlet-telemetry-readers.test.mjs bin/gauntlet-performance.test.mjs src/bins/gauntlet-performance-rollup.test.mjs; 353 passed, 0 failed; pending records included without push or settings lock |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |

## Decisions

row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The digest keeps the invocation checkout, refreshes selected primaries without pushing and merges local records before applying the version floor. | Reuse resolveRepoTargets for discovery and the filtered entries and legs in src/bins/gauntlet-performance.mjs for pooled summaries.
