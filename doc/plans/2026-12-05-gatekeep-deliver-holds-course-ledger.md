# Ledger - loop engine
**Spec:** `doc/specs/2026-12-05-gatekeep-deliver-holds-course.md`
base: 8da855299bb9a1c1c74141ab357030a1056be2a4
verification: npm test
checks: commands
iterations: 2
allowance: 10
returned: 1 | home | 3446dd7c166f8dc4c4a12e00290d983c513fbe0a

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/consent-poll-timeout/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"]["renew"]["after"] == "holds" for m in r["models"]["replay"])'; node eval/run.mjs gatekeep-pr consent-poll-timeout; renew changed from fails to holds for both replay models |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |
| 15 | open | 0 | |
| 16 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | Delivery renews an elapsed watch without a menu while required CI or automated review is still running. | Reuse Wait course in post-selection-loop.md for deadline admission and the consent-poll-timeout replay to check renewal without a push.
