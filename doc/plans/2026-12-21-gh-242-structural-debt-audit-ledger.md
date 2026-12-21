# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-242-structural-debt-audit.md`
base: 18b28a22080fcbff71851ddd3c8a5e35bc124219
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 4 | home | b9511055b38096602cf7201b52e9a9f023ea670f

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test eval/housekeeping/architecture.test.mjs extensions/telemetry-leg-no-write.test.ts; 13 passed; no sync on confirmed, declined or stopped architectural runs and one on standalone ticket settlement; 12 Python discovery and state checks passed |
| 2 | done | 1 | timeout -k 30 60 env PYTHONDONTWRITEBYTECODE=1 uv run --no-project --python 3.14 --with pytest pytest -q -p no:cacheprovider --tb=short skills/housekeeping/scripts/test_arch_audit.py; 18 passed; the shipped walker found root, nested and empty-target rules and root review; 4 Node checks passed including the five-class duty |
| 3 | done | 0 | timeout -k 30 60 node --test eval/housekeeping/architecture.test.mjs; 5 passed including two real quotes with a false binding and the independent rejection duty; 21 Python checks passed including canonical aliases, bad evidence, inbound edges and peer ordering |
| 4 | done | 1 | timeout -k 30 60 env PYTHONDONTWRITEBYTECODE=1 uv run --no-project --python 3.14 --with pytest pytest -q -p no:cacheprovider --tb=short skills/housekeeping/scripts/test_arch_audit.py; 24 passed including class counts, citations, numbered hotspots, recommendations and zero survivors; 5 Node checks passed and the empty classes route skips cards before Select; Pyright and both Ruff checks passed |
| 5 | done | 0 | timeout -k 30 60 node --test eval/housekeeping/architecture.test.mjs; 3 passed; checked opt-in Ticket and Ignore choices, separate confirmation, declines and one ticket queue on successful exits |
| 6 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Routed human-only architectural runs through read-only discovery and Git checks before default Select and suppressed nested ticket telemetry through settlement. | Build on arch_audit.py discover and verify-clean, the scope's selected_files and rules, and the fixture in eval/housekeeping/architecture.test.mjs.
row 5 done | Routed Ticket picks through individual shape-ticket confirmations on early go, empty Select, clean Check and Fix, skipping writes on safety stops. | Use the card replies in architecture.md and the Ticket gates section in fix.md to carry approved class evidence through arch-decisions.md and arch-results.md.
row 2 done | Routed the five-class audit through discovered rule and review files and read-only helpers with up to 20 files each. | Use the scope's shards and arch_audit.py validate with paired --candidates and --shard options to check class IDs, citations and coverage.
row 3 done | Checked canonical endpoints and quotations on disk, ordered ownership peers and required independent verification of each edge and class before counting. | Reuse check_candidate for normalization and group only arch-verified.json candidates, carrying dropped, not_reviewed and omitted_by_budget_count into the report.
row 4 done | Added class cards with distinct verified counts, cited hotspots and concrete change directions, skipping cards and continuing to Select when none survive. | Run arch_audit.py summarize on arch-verified.json and use each class's count, rule_sources, recommended, hotspots and numbered list in arch-findings.json.
