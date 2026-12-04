# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-196-design-time-spec-lookup.md`
base: 5413881d6c8e0d8881ef40d5e2a927ebad31a1db
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 2 | home | e82fc66b37791de0854c100da2ba6b4a5efed918

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; all 12 body-only class hits and no decoys nominated; 46 passed |
| 2 | failed | 2 | timeout -k 30 30 node eval/gauntlet/replay/lookup/score.mjs eval/gauntlet/replay/lookup/runs-ceb086fe5aeedf46/251f8049239bae57f8dd063103220d3915b7bfab24bdd4c03105db5d74a10cd2.json; stage 1 scout read 126978 spec characters across five invocations against a 100000-character limit; 111 private cases built; no winner measured |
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
