# Ledger - loop engine
**Spec:** `doc/specs/2026-12-04-gh-199-gatekeep-stale-spec-cleanup.md`
base: 7a2b0b5ba790f52bec1dc7197406e2cb318dceaf
verification: npm test
checks: commands
iterations: 4
allowance: 10
returned: 2 | home | bd599c77fcd4d613e964eb8bc685b0b2184a02fe

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 2 | timeout -k 30 10 python3 -c 'assert [c["facts"]["finding"]["after"] for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"]'; both gate outputs named export-jobs.md, Queueing exports and the removal of the mail queue; reused the committed stale-spec-finding and mail-queue-export replays |
| 2 | failed | 1 | timeout -k 30 10 python3 -c 'assert [c["facts"].get("whole-spec", {}).get("after") for c in __import__("json").load(open("eval/gatekeep-pr/results/stale-spec-finding/candidate.json"))["judge"].values()] == ["holds", "holds"], "missing gate findings for a fully replaced spec"'; missing whole-spec finding in both gate outputs, which predate the extended fixture; no-statement-holds rerun confirmed fully for both judge outputs |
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
row 1 failed | Added the gate's stale-spec finding rule and replay fixture; the mail-queue judge passed, but the new gate fixture was not yet committed for a paid replay. | Run only the committed gatekeep-pr stale-spec-finding sample and check its saved findings; reuse the mail-queue-export results.
row 1 done | Both gate replays named the export spec, its Queueing exports section and the change from the mail queue to the job runner. | Reuse the stale-spec-finding results for the finding; one replay changed the proposed mark's scope wording, so they do not prove exact fixes.
row 2 failed | Both judge outputs classified the signals spec as fully replaced; the gate fixture now asks for its finding and deletion, but the saved gate outputs predate that case. | Run the committed stale-spec-finding sample and check whole-spec for both outputs; reuse the no-statement-holds results.
