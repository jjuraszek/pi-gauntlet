# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-219-plan-widget-theme-refresh.md`
base: ad13f71030e12e67f7ad1ea809a9a151379f8c5f
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | df5084280a86a9ac2c802b560ba332b4aee49814

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; all five roles retain dark colors after switching to light and invalidating |
| 2 | open | 0 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; 7 foreground calls before first render instead of 0; 7 total after refresh instead of 14 |
| 3 | open | 0 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; 86 passed; 4 failed on theme refresh, cache reuse after refresh, coalescing and formatting retry |

## Decisions

row 0 done | seeded 3 rows, closed 0 on baseline | row 1
