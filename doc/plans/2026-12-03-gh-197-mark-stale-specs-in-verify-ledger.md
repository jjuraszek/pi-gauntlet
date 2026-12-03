# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-197-mark-stale-specs-in-verify.md`
base: 996a62a60a96ccf58399ab38b285afc46f20d577
verification: npm test
checks: commands
iterations: 9
allowance: 10
returned: 10 | home | 3aad9fdaa3c7f413adae9435b60338d8ec836edc

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; the writer committed the Exports section mark below the earlier mark |
| 2 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs no-statement-holds; selected no-statement-holds eval improved on both replay models; both judged the two removed decisions stale with scope fully |
| 3 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs name-match-still-true; both replay models returned still true for prototype history and distinguished the surviving snapshot design |
| 4 | done | 1 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 40 passed; the old threshold matched only eligible specs; threshold-unrelated-title passed on both replay models |
| 5 | done | 0 | timeout -k 30 180 node --test bin/gauntlet-spec-index.test.mjs; 41 passed; the warm query returned identical hits and named states with both spec files unreadable; no-corpus-walk passed on both replay models |
| 6 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs design-named-no-phrase-hit; both replay models judged both named paths without a phrase hit and cited the contract only for the replaced decision |
| 7 | done | 1 | timeout -k 30 20 node eval/stale-spec-judge/check-sample.mjs limit-two; both replay models judged the named spec and first hit, listing the second hit as beyond the limit; 34 settings tests passed, including default 20 and minimum 1 |
| 8 | done | 1 | timeout -k 30 30 node --test scripts/brainstorming-contract.test.mjs; 71 passed; design-writes-no-mark improved on both replay models, which staged only the run spec without a second lookup; spec-pr-regate and drafted-rows-block both omitted the candidates line on both models |
| 9 | done | 0 | timeout -k 30 60 node --test bin/gauntlet-spec-marks.test.mjs; 20 passed; wrong branch rejected and out-of-scope paths skipped alongside eligible specs |
| 10 | done | 1 | timeout -k 30 20 python3 -c 'assert [[j["facts"][f]["after"] for f in ("report", "actions", "anchor")] for j in __import__("json").load(open("eval/conformance-check/results/stale-marks-committed/candidate.json"))["judge"].values()] == [["holds"] * 3] * 2'; both replay models listed the marked scope, still-true path, refused mark and overflow path and stated the search coverage limit |
| 11 | done | 0 | timeout -k 30 20 python3 -c 'assert all(s in open(p).read() for p,s in (("agents/stale-spec-judge.md", "copy no spec text"), ("skills/gauntlet/stale-specs.md", "never titles or snippets"), ("skills/gauntlet/stale-specs.md", "without printing text"), ("skills/gauntlet/stale-specs.md", "Never open earlier specs to compose marks")))'; judge paraphrases reasons and verify validates paths and locators without printing earlier spec text |
| 12 | done | 0 | timeout -k 30 20 python3 -c 'assert [[j["facts"][f]["after"] for f in ("outcome", "lists")] for j in __import__("json").load(open("eval/conformance-check/results/stale-nothing-to-mark/candidate.json"))["judge"].values()] == [["holds"] * 2] * 2'; both replay models reported nothing to mark without invoking the writer or dropping still-true and already-marked paths |
| 13 | done | 0 | timeout -k 30 20 python3 -c 'assert [[j["facts"][f]["after"] for f in ("failed", "missing", "roster")] for j in __import__("json").load(open("eval/conformance-check/results/stale-check-failed/candidate.json"))["judge"].values()] == [["holds"] * 3] * 2'; both replay models rejected all three failed checks without marking or blocking verify |
| 14 | done | 0 | timeout -k 30 10 python3 -c 'assert all(all(term in text for term in ("staleSpecLimit", "20", "Unmarked does not mean current")) and "brainstorming marks the predecessor" not in text for text in map(lambda p: open(p).read(), ("README.md", "skills/gauntlet/brainstorm/superseding.md")))'; both documents describe verify-time marking, the default cap and coverage limits |

## Decisions
row 0 done | seeded 2 rows, closed 0 on baseline | row 1
row 1 done | The mark writer commits the judged section below earlier marks and reports paths without quoting spec text. | Use gauntlet-spec-marks write to apply a verdict batch and check to verify its commit against the audited parent.
row 9 done | The mixed batch test confirmed that the writer marks nested spec folders but leaves sibling files and plans untouched, and the branch guard rejects a different branch. | nothing new to build on
row 2 done | The judge returns fully when the diff ends every design decision, including one outside the matched section. | Dispatch stale-spec-judge with the contract, diff files, named paths, limit and search command; check saved sample results with check-sample.mjs.
row 3 done | Verify sends candidates to the read-only judge and prepares marks only for validated stale verdicts; both replay models left the prototype history unmarked. | Extend the judge handoff in stale-specs.md and replay name-match-still-true to check that historical mentions stay unmarked.
row 13 done | Verify rejects a failed search, missing evidence or a roster mismatch before writing, and reports the reason without blocking completion. | Use the stale-check-failed sample to replay all three failure paths at closure emission.
row 4 done | Phrase search finds the old retry threshold under an unrelated title and excludes the run spec and fully superseded specs before ranking. | Use gauntlet-spec-index with --phrase for ranked body hits and --named for candidate states.
row 5 done | The warm index returned identical hits and named states with unreadable spec files, and the judge accepted an empty search without walking the spec folders. | Reuse the warm-index fixture for cache-only queries and replay no-corpus-walk to check the judge's empty-search behavior.
row 6 done | The spec header carries named predecessors to verify; both replay models judged them without a phrase hit and marked only the explicitly replaced decision stale. | Replay design-named-no-phrase-hit to check contract-line evidence against a predecessor named only in the header.
row 7 done | Verify defaults to 20 candidates; at a limit of two, both replay models judged the named spec and first hit and listed the second hit as not judged. | Set closureReview.staleSpecLimit to change the cap and replay limit-two to check ordering and overflow reporting.
row 8 done | Brainstorming names earlier specs as context and commits only the run spec, without marking predecessors or searching again after the write. | Replay design-writes-no-mark to check round-one approval, the predecessor header and the paths staged at finalization.
row 14 done | The README and banner guide describe verify-time marking, the default limit of 20 and why an unmarked spec may still be stale. | Use the coverage limits in superseding.md when explaining candidates the check misses.
row 10 done | Verify groups candidate paths by outcome, names each mark's scope and states what was not checked; finish repeats the saved report. | Use the report in the stale-spec run record for both finish paths.
row 11 done | The judge paraphrases candidate verdicts, and verify keeps spec text out of roster validation, locator checks and mark writing. | nothing new to build on
row 12 done | Verify reports nothing to mark in one line when no verdict is stale, and keeps still-true and already-marked paths in the report. | Replay stale-nothing-to-mark to check the no-write outcome and absence of a mark commit in the closure.
amended | 1 item(s) | Verify owns the beyond-limit list
amended | 1 item(s) | Linked spec paths are out of scope
amended | 1 item(s) | Replay errors are measured by the pass bar
amended | 2 item(s) | The judge takes a formatter line beside its contract
amended | 2 item(s) | Unusual Git states and path spellings are out of scope
amended | 1 item(s) | A mark sits in the title block
amended | 1 item(s) | The title-block reading names the writer and the seal only
amended | 1 item(s) | The limit-two sample asserts only the judge side
