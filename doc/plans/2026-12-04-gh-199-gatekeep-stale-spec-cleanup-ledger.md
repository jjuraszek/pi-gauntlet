# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md`
base: 7a2b0b5ba790f52bec1dc7197406e2cb318dceaf
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | 3537df885082509a91bd81d532ced2e9fe93822b

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | |
| 2 | open | 0 | |
| 3 | open | 0 | |
| 4 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 44 passed, 0 failed; includes adjacent-phrase matching and warm searches without opening spec files |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | timeout -k 30 10 python3 -c 'assert all(any("staleSpecLimit" in s and "20" in s and "delet" in s.lower() and "REVIEW.md" in s for s in open(f).read().split("\n## ")) for f in ("README.md", "skills/gatekeep-pr/review-baseline.md"))'; assertion failed: the shipped review rules do not describe stale specs or the candidate limit |

## Decisions
row 0 done | seeded 2 rows, closed 1 on baseline | row 1
