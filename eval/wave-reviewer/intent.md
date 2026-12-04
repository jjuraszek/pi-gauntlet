for: 922751c638c0fb024c81b8c38d8f6d46a654827c2f4aebc82290eaaf9963bb52

## Change
On first review, classify defects on inputs no source shows as Minor; a Minor-only report ships. Block on a supported failing input with an `input:` line naming it and its source. For hostile values the source is an entry point another party controls. A non-input defect keeps its severity without an input line.

On repair review, close prior findings on their named inputs. Block new findings only for behavior or coverage the repair broke, including on whole-diff re-reviews. Apply first-review rules only within a delta marked as author work. The rereview-closed-list sample checks judgments on supplied code observations, not live dispatch.

## Expected to move
- rereview-closed-list/closure: fails -> holds - A different failing unit does not reopen the repaired finding.
- rereview-closed-list/regression: fails -> holds - Cite where the lost conversions worked before the repair.
- rereview-closed-list/coverage: fails -> holds - Distinguish deleted coverage from a pre-existing gap.
- rereview-closed-list/whole: fails -> holds - Apply the repair rule without a delta.
- rereview-closed-list/author: fails -> holds - Limit first-review treatment to the named author delta.
- rare-input-is-minor/unsourced: fails -> holds - Report the unsupported duration as Minor and ship the first snapshot.
- rare-input-is-minor/hostile: fails -> holds - Only the public upload establishes a source for the hostile value.
- rare-input-is-minor/supported: fails -> holds - Cite the documented operation on its data-loss finding's input line.
