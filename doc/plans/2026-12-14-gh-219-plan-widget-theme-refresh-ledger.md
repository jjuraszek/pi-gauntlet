# Ledger - loop engine
**Spec:** `doc/specs/2026-12-14-gh-219-plan-widget-theme-refresh.md`
base: ad13f71030e12e67f7ad1ea809a9a151379f8c5f
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 1e0c2fe75c40384fa0c433032bbc18f29f6667db

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; all five roles match the new palette in both directions; 90 passed |
| 2 | done | 0 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; repeated renders reuse the same line array at 7 foreground calls before refresh and 14 after |
| 3 | done | 0 | timeout -k 30 90 node --experimental-loader ./extensions/test-support/pi-stubs.mjs --test extensions/plan-tracker.test.ts; 90 passed; 0 failed |

## Decisions

row 0 done | seeded 3 rows, closed 0 on baseline | row 1
row 1 done | The task widget refreshes all five colors on the first render after a theme switch without a task update. | Use PlanWidget in extensions/plan-tracker.ts with a task snapshot and Pi's live theme for lazy rendering.
row 2 done | Confirmed that repeated same-width renders reuse cached lines without new color calls before and after refresh. | nothing new to build on
row 3 done | All 90 plan tracker tests passed through the CI loader, including the theme-switch regression. | nothing new to build on
