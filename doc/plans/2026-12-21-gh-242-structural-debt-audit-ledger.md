# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-242-structural-debt-audit.md`
base: 18b28a22080fcbff71851ddd3c8a5e35bc124219
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 3c5ebfbd072933f4e39fabd9667ccc961a9981e9

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test eval/housekeeping/architecture.test.mjs extensions/telemetry-leg-no-write.test.ts; 13 passed; no sync on confirmed, declined or stopped architectural runs and one on standalone ticket settlement; 12 Python discovery and state checks passed |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 60 node --test eval/housekeeping/architecture.test.mjs; 3 passed; checked opt-in Ticket and Ignore choices, separate confirmation, declines and one ticket queue on successful exits |
| 6 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Routed human-only architectural runs through read-only discovery and Git checks before default Select and suppressed nested ticket telemetry through settlement. | Build on arch_audit.py discover and verify-clean, the scope's selected_files and rules, and the fixture in eval/housekeeping/architecture.test.mjs.
row 5 done | Routed Ticket picks through individual shape-ticket confirmations on early go, empty Select, clean Check and Fix, skipping writes on safety stops. | Use the card replies in architecture.md and the Ticket gates section in fix.md to carry approved class evidence through arch-decisions.md and arch-results.md.
