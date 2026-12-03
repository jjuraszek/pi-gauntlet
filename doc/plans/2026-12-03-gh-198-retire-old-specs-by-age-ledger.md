# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-198-retire-old-specs-by-age.md`
base: 3b8b6346cc94a399bb702c4641e626f1a691c6e8
verification: npm test
checks: commands
iterations: 6
allowance: 10
returned: 6 | home | 1c985c507a0d597e358bdce3897bdb1eefcea3c6

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test eval/housekeeping/spec-card-delete-keep.test.mjs; 7 passed; 4 selected age card and Fix evals: all facts held on both models; separate amend test has 3 pre-existing fold failures expecting git commit --amend --no-edit without --cleanup=verbatim |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert [[j["facts"][k]["after"] for k in ("thresholds","disabled","superseded")] for j in __import__("json").load(open("eval/housekeeping/results/spec-age-setting-values/candidate.json"))["judge"].values()] == [["holds"] * 3] * 2'; spec-age-setting-values: 3 facts held on both models; 90 by default, 120 from the block, off and soon not run |
| 3 | done | 1 | timeout -k 30 30 node --test scripts/housekeeping-spec-age.test.mjs; 1 passed: cutoff boundary, Gregorian dates, new mark, newline path and cutoff failure; spec-age-check-findings, spec-age-report and unpushed-amend-report: all facts held on both models |
| 4 | done | 1 | timeout -k 30 30 node --test scripts/housekeeping-spec-age.test.mjs; 2 passed: source reader kept, spec-only and unnamed paths unreferenced; commit-only reader, literal dirs, newline paths and failed searches checked; saved spec-age-card-delete and spec-age-report judgments held on both models |
| 5 | done | 0 | timeout -k 30 10 grep -Eq '^. `spec-age` class . Fix [(]Delete[)] .$' skills/housekeeping/reference/card.md; recommendation row matched; spec-age-card-delete returned recommended=1 on both models |
| 6 | done | 1 | timeout -k 30 30 node --test eval/housekeeping/spec-card-delete-keep.test.mjs scripts/housekeeping-spec-age.test.mjs; 10 passed; both models kept the fully marked spec off the age card in spec-age-check-findings; spec-card-named-keep and spec-card-delete-keep kept every fact on both models |
| 7 | done | 0 | timeout -k 30 10 grep -Fq 'separate Delete-or-Keep cards' README.md; README overview describes both cards; settings and rule match the Compile checks table and Specs base rule |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | take row 1 for the Delete-or-Keep age card
row 1 done | Added the age card, dated list and pre-delete re-check so only accepted, still-unnamed specs can be deleted. | Feed spec-age findings to card.md and reuse the four age card and Fix samples in eval/housekeeping.
row 5 done | The age card recommends Delete in every delivery. | Reuse spec-age-card-delete to check the recommendation and gate marker.
row 2 done | Housekeeping defaults to 90 days, accepts a positive threshold or off, and reports invalid and duplicate settings. | Use the compiled spec-age threshold in checks.md and replay spec-age-setting-values to check all four settings.
row 7 done | Documented both spec cards, their scope, and how to configure the age threshold in the README and housekeeping references. | Link to the README's housekeeping override entry for the default, off switch and invalid-value behavior.
row 3 done | Housekeeping checks the date in each selected spec's name, lists only dates before the cutoff and reports unusable dates as not checked. | Feed the spec-age-list-shell block's NUL-ended old records to the name search and reuse its executable fixture in scripts/housekeeping-spec-age.test.mjs.
row 4 done | Housekeeping keeps old specs named by tracked files outside spec and plan dirs off the age card and reports one naming file for each. | Reuse spec-name-search-shell in check.md for banner hits and pre-delete checks, passing one NUL-ended path batch per tree.
row 6 done | Verified that an old, fully superseded spec named by source appears only on the superseded card with Keep recommended, while an unnamed, unmarked old spec goes on the age card. | Reuse the marked and unmarked Git fixture in scripts/housekeeping-spec-age.test.mjs and the spec-age-check-findings replay to check card precedence.
amended | 2 item(s) | A Delete pick that removes nothing
amended | 2 item(s) | Counter for an age class whose job was built
amended | 1 item(s) | Ignored counter covers content-card Ignore picks
