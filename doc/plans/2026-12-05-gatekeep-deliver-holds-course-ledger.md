# Ledger - loop engine
**Spec:** `doc/specs/2026-12-05-gatekeep-deliver-holds-course.md`
base: 8da855299bb9a1c1c74141ab357030a1056be2a4
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | bbb73f0967f8b59205d0d9f23a1e4386e4560a54

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 15 python3 -c 'assert (r := __import__("json").load(open("eval/gatekeep-pr/results/consent-poll-timeout/candidate.json")))["models"]["replay"] and all(r["judge"][m]["facts"]["renew"]["after"] == "holds" for m in r["models"]["replay"])'; KeyError: 'renew'; saved replies render a timeout obstacle instead of opening the next window |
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
