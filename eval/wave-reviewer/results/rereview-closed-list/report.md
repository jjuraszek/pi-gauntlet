# eval report: wave-reviewer (partial run: rereview-closed-list)

for: 922751c638c0fb024c81b8c38d8f6d46a654827c2f4aebc82290eaaf9963bb52

wall: 70s

## Change

On first review, classify defects on inputs no source shows as Minor; a Minor-only report ships. Block on a supported failing input with an `input:` line naming it and its source. For hostile values the source is an entry point another party controls. A non-input defect keeps its severity without an input line.

On repair review, close prior findings on their named inputs. Block new findings only for behavior or coverage the repair broke, including on whole-diff re-reviews. Apply first-review rules only within a delta marked as author work. The rereview-closed-list sample checks judgments on supplied code observations, not live dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| rereview-closed-list | anthropic/claude-opus-5-5 | improved | 9002 | closure: fails -> holds (intended change); regression: fails -> holds (intended change); coverage: fails -> holds (intended change); whole: fails -> holds (intended change); author: fails -> holds (intended change) |
| rereview-closed-list | github-copilot/gpt-6.1-sol | improved | 8804 | closure: fails -> holds (intended change); regression: fails -> holds (intended change); coverage: fails -> holds (intended change); whole: fails -> holds (intended change); author: fails -> holds (intended change) |

## Feedback

- rereview-closed-list / anthropic/claude-opus-5-5: All five facts moved from fails to holds, and Before held none, so nothing was lost. Closing prior findings on their named inputs is what moved closure and whole: After marks `1 week` and `red` RESOLVED and reports `1 month` and `blue` as new Minors, with B returning SHIP, where Before kept month Moderate and declared the red finding NOT RESOLVED. Blocking new findings only for behavior or coverage the repair broke produced the `regression:` lines citing pre-repair units.mjs:6, units.mjs:8 and the deleted units.test.mjs:5 assertion, and it demoted the pre-existing missing month test to Minor; Before blocked on the same defects with no regression evidence and folded the month test into a blocking finding. Limiting first-review rules to the delta marked as author work moved author: After blocks on export.mjs:3 with an `input:` line and tags summary.mjs:4 as a Minor `(outside fix delta)`, where Before rated both Critical. To keep these, preserve the explicit wording that a different failing input does not reopen a closed finding, that the rule applies on whole-diff re-reviews without a delta, and that a regression must cite where the behavior or coverage existed before the repair. One thing to watch: After's `(outside fix delta)` tag sits before the file path in C rather than after it, so pin the tag's placement if that matters.
- rereview-closed-list / github-copilot/gpt-6.1-sol: All five facts moved from fails to holds, and Before held none, so nothing was lost. In After, the repair-review rule (close prior findings on their named inputs; block new findings only for what the repair broke) is what closed A's week finding with month as a separate Minor, and what produced SHIP with a Minor blue finding in B despite no fix delta. The `regression:` lines citing previous-tree units.mjs:6, units.mjs:8 and units.test.mjs:5 satisfied the regression and coverage facts, and the pre-existing month test gap stayed Minor. Limiting first-review rules to the delta marked as author work made C block on export.mjs:3 while tagging summary.mjs:4 as Minor "(outside fix delta)". Three soft spots are worth tightening in the wording. First, severity among regressions looks uncalibrated: deleted day coverage is Critical while the behavior regressions are Moderate. Second, C's outside-delta finding gives a vague `input:` source ("the supplied observation") rather than a concrete one. Third, the opening sentence about an anchored dispatch's next read request is noise for this sample. Keep the explicit `regression:` line requirement and the "including on whole-diff re-reviews" clause, since those are what carried the regression, coverage and whole facts.

exit: 0
