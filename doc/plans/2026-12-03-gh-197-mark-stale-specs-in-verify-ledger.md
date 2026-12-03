# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md`
base: 996a62a60a96ccf58399ab38b285afc46f20d577
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 3 | home | 01a71a73e64db25492057ab165733b1355722b72

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; the writer committed the Exports section mark below the earlier mark |
| 2 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs no-statement-holds; selected no-statement-holds eval improved on both replay models; both judged the two removed decisions stale with scope fully |
| 3 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs name-match-still-true; both replay models returned still true for prototype history and distinguished the surviving snapshot design |
| 4 | open | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 39 passed, 1 failed; index rejects --phrase with usage exit 1 |
| 5 | open | 0 | |
| 6 | open | 0 | |
| 7 | open | 0 | |
| 8 | open | 0 | |
| 9 | done | 0 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; wrong branch rejected and out-of-scope paths skipped alongside eligible specs |
| 10 | open | 0 | |
| 11 | open | 0 | |
| 12 | open | 0 | |
| 13 | done | 0 | timeout -k 30 20 python3 -c 'assert [[j["facts"][f]["after"] for f in ("failed", "missing", "roster")] for j in __import__("json").load(open("eval/conformance-check/results/stale-check-failed/candidate.json"))["judge"].values()] == [["holds"] * 3] * 2'; both replay models rejected all three failed checks without marking or blocking verify |
| 14 | open | 0 | |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | The mark writer commits the judged section below earlier marks and reports paths without quoting spec text. | Use gauntlet-spec-marks write to apply a verdict batch and check to verify its commit against the audited parent.
row 9 done | The mixed batch test confirmed that the writer marks nested spec folders but leaves sibling files and plans untouched, and the branch guard rejects a different branch. | nothing new to build on
row 2 done | The judge returns fully when the diff ends every design decision, including one outside the matched section. | Dispatch stale-spec-judge with the contract, diff files, named paths, limit and search command; check saved sample results with check-sample.mjs.
row 3 done | Verify sends candidates to the read-only judge and prepares marks only for validated stale verdicts; both replay models left the prototype history unmarked. | Extend the judge handoff in stale-specs.md and replay name-match-still-true to check that historical mentions stay unmarked.
row 13 done | Verify rejects a failed search, missing evidence or a roster mismatch before writing, and reports the reason without blocking completion. | Use the stale-check-failed sample to replay all three failure paths at closure emission.
