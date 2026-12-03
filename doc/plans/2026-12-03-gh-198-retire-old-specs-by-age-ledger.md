# Ledger - loop engine
**Spec:** `doc/specs/2026-12-03-gh-198-retire-old-specs-by-age.md`
base: 3b8b6346cc94a399bb702c4641e626f1a691c6e8
verification: npm test
checks: commands
iterations: 3
allowance: 10
returned: 2 | home | 72f9f0ef50b9e4049b893e964c65035338f80cc4

| row | status | attempts | evidence |
|---|---|---|---|
| 1 | done | 1 | timeout -k 30 30 node --test eval/housekeeping/spec-card-delete-keep.test.mjs; 7 passed; 4 selected age card and Fix evals: all facts held on both models; separate amend test has 3 pre-existing fold failures expecting git commit --amend --no-edit without --cleanup=verbatim |
| 2 | done | 1 | timeout -k 30 10 python3 -c 'assert [[j["facts"][k]["after"] for k in ("thresholds","disabled","superseded")] for j in __import__("json").load(open("eval/housekeeping/results/spec-age-setting-values/candidate.json"))["judge"].values()] == [["holds"] * 3] * 2'; spec-age-setting-values: 3 facts held on both models; 90 by default, 120 from the block, off and soon not run |
| 3 | open | 0 | timeout -k 30 30 node --test scripts/housekeeping-spec-age.test.mjs; 1 failed: missing spec-age-list-shell block |
| 4 | open | 0 | |
| 5 | done | 0 | timeout -k 30 10 grep -Eq '^. `spec-age` class . Fix [(]Delete[)] .$' skills/housekeeping/reference/card.md; recommendation row matched; spec-age-card-delete returned recommended=1 on both models |
| 6 | open | 0 | |
| 7 | done | 0 | timeout -k 30 10 grep -Fq 'separate Delete-or-Keep cards' README.md; README overview describes both cards; settings and rule match the Compile checks table and Specs base rule |

## Decisions
row 0 done | seeded 1 rows, closed 0 on baseline | take row 1 for the Delete-or-Keep age card
row 1 done | Added the age card, dated list and pre-delete re-check so only accepted, still-unnamed specs can be deleted. | Feed spec-age findings to card.md and reuse the four age card and Fix samples in eval/housekeeping.
row 5 done | The age card recommends Delete in every delivery. | Reuse spec-age-card-delete to check the recommendation and gate marker.
row 2 done | Housekeeping defaults to 90 days, accepts a positive threshold or off, and reports invalid and duplicate settings. | Use the compiled spec-age threshold in checks.md and replay spec-age-setting-values to check all four settings.
row 7 done | Documented both spec cards, their scope, and how to configure the age threshold in the README and housekeeping references. | Link to the README's housekeeping override entry for the default, off switch and invalid-value behavior.
