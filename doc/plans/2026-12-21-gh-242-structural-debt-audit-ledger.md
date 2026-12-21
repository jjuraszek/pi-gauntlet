# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-242-structural-debt-audit.md`
base: 18b28a22080fcbff71851ddd3c8a5e35bc124219
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | fc7f4e88aa009b24a328fd009f647d118d2ea6a9

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test extensions/telemetry-leg-no-write.test.ts; 6 passed, 3 failed; confirmed and declined nested tickets each triggered one telemetry sync instead of zero |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
