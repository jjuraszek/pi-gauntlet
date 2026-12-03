# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md`
base: 996a62a60a96ccf58399ab38b285afc46f20d577
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | 600b4e8284aacbca92e59a10ca7334b6560876d3

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; the writer committed the Exports section mark below the earlier mark |
| 2 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs no-statement-holds; selected no-statement-holds eval improved on both replay models; both judged the two removed decisions stale with scope fully |
| 3 | open | 0 | |
| 4 | open | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 39 passed, 1 failed; index rejects --phrase with usage exit 1 |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | done | 0 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; wrong branch rejected and out-of-scope paths skipped alongside eligible specs |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | open | 0 | |
| 14 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | The mark writer commits the judged section below earlier marks and reports paths without quoting spec text. | Use gauntlet-spec-marks write to apply a verdict batch and check to verify its commit against the audited parent.
row 9 done | The mixed batch test confirmed that the writer marks nested spec folders but leaves sibling files and plans untouched, and the branch guard rejects a different branch. | nothing new to build on
row 2 done | The judge returns fully when the diff ends every design decision, including one outside the matched section. | Dispatch stale-spec-judge with the contract, diff files, named paths, limit and search command; check saved sample results with check-sample.mjs.
