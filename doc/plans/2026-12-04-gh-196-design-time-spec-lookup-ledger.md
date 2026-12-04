# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md`
base: 5413881d6c8e0d8881ef40d5e2a927ebad31a1db
verification: npm test
checks: commands
iterations: 7
allowance: 10
returned: 2 | home | 64e585bfe790d44c0474d27023508c6314f30e83

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; all 12 body-only class hits and no decoys nominated; 46 passed |
| 2 | done | 5 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; prepared lookup nominated the body hit after file removal; 49 passed; live confirmation N1/passage/rank/E2 recall 40/96 vs 32/96 today, precision 138/183 |
| 3 | open | 0 | |
| 4 | open | 0 | |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; docs read and ranked output both nominate the body-only class hit and omit the decoy; 47 passed |
| 9 | open | 0 | |
| 10 | open | 0 | |
| 11 | open | 0 | |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | row 1
row 1 done | The scout passes code names to the index and its class fixture nominates all twelve body hits without the ordinary-word decoys. | Use readNominations in the spec index for ranked body hits and bounded passage output.
row 8 done | The documentation lookup passes the same code names to phrase search and returns a document whose body alone names the class. | Replay the scout's names with --corpus docs --read to get documentation passages without spec metadata.
row 2 failed | Both consumer checkouts and session stores were located, but the private replay configuration is missing, so no winner was measured. | Supply the scout and three judge assignments in the private configuration and build the replay runner before testing downstream behavior.
row 2 failed | The live replay reached stage 1, where one scout read 126978 spec characters against the 100000-character limit. | Enforce one budget per corpus across calls, replay the cached arguments locally, then resume the experiment before choosing a winner.
row 2 failed | The cached replay stayed within both read limits, but the live configuration assigns all three votes to one judge model. | Configure two more distinct judge models and resume the experiment on the existing cases before selecting a winner.
amended | 1 item | Independent judge calls
row 2 escalated | implModel round | allowed attempts 10
repair row 2 | interrupted - dispatch error: four-hour runtime limit | iteration 6
row 2 done | The index nominated the cached body hit after file removal, and the replay confirmed 40 of 96 reference specs against 32 for today's lookup. | Use eval/gauntlet/replay/lookup/results.md to reconcile the winning E2 entry instruction before downstream work.
amended | 1 item | Confirmed entry instruction
