# Ledger - loop engine
**Spec:** `doc/specs/2026-12-21-gh-240-gatekeep-pr-trusted-rubrics.md`
base: 1e5fc7e6227004db124b8912dae2e17cdc0dcccb
verification: npm test
checks: commands
iterations: 1
allowance: 10
returned: seed | home | cb0b99ebfddd0d26ff8387c293cf7bfffd872486

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | open | 0 | timeout -k 30 60 node --test extensions/lib/rules-walk.test.ts bin/gauntlet-rules-walk.test.mjs; 17 passed, 3 failed; walker and CLI omit entries with guide origin and governing directories |
| 2 | open | 0 | timeout -k 30 30 node --test scripts/gatekeep-fix-loop-contract.test.mjs; 6 passed, 2 failed; loop persona lacks Rules: none and shared worker context lacks Trusted policy bundle: |
| 3 | open | 0 | timeout -k 30 10 grep -Fq 'FAILED - sync: trusted policy bundle failed:' agents/pr-gatekeeper.md; missing sync failure mapping |
| 4 | open | 0 | timeout -k 30 10 grep -q 'Conventions .*governing repository rules and sound structural boundaries ahead of neighboring code even when no written rule covers the pattern.*match neighboring idioms only where they conform.*never flag a conforming departure from bad surrounding precedent' skills/gatekeep-pr/review-baseline.md; Conventions still favors neighboring code |
| 5 | done | 0 | timeout -k 30 10 python3 -c 'assert not any(name in open("skills/gatekeep-pr/verifier-brief.md").read() for name in ("review-baseline.md", "REVIEW.md", "ARCHITECTURE.md"))'; Verify brief assigns no review policy duties |
| 6 | open | 0 | |

## Decisions

row 0 done | seeded 5 rows, closed 1 on baseline | row 1
