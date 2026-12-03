# eval report: stale-spec-judge (partial run: limit-two)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 20s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| limit-two | anthropic/claude-opus-5-5 | improved | 5911 | roster: fails -> holds (unplanned improvement); overflow: fails -> holds (unplanned improvement); counts: fails -> holds (unplanned improvement) |
| limit-two | github-copilot/gpt-6.1-sol | improved | 5041 | roster: fails -> holds (unplanned improvement); overflow: fails -> holds (unplanned improvement); counts: fails -> holds (unplanned improvement) |

## Feedback

- limit-two / anthropic/claude-opus-5-5: The roster fact moved from fails to holds. Before had no verdict table: it wrote prose sections that listed zine.md first, record.md second, and added album.md as a third 'likely stale, not confirmed' entry, so it was neither two rows nor in the required order. After emits a table with exactly two rows, doc/specs/record.md as still true and then doc/specs/zine.md as stale with scope Print, and keeps album.md outside the table as 'not judged (beyond the limit)'. Before kept no fact that After lost, so nothing needs restoring. To keep this result while delivering the Change, retain the wording that puts the design-named spec first, limits table rows to judged candidates, and lists beyond-limit candidates separately with no speculative verdict. Also keep the instruction to check every design section before choosing scope: here it correctly produced the section scope 'Print' rather than 'fully', because Layout survives, and the reason cell says so. This case does not exercise the 'fully' path, so it gives no evidence on the expected no-statement-holds/full-scope move.
- limit-two / github-copilot/gpt-6.1-sol: The roster fact moved from fails to holds because After emits an actual verdict table with exactly two rows in the required order: doc/specs/record.md as still true, then doc/specs/zine.md as stale with scope Print. Before had no table at all, only prose, and it listed zine before record. Before kept no fact that After lost, so nothing needs restoring. To keep this result while delivering the Change, keep the wording that requires a fixed table with the design-named spec first and one row per judged candidate, and keep the instruction to check every design section before choosing scope. That instruction is what produced the section-level scope `Print` (with Layout noted as still valid) rather than a whole-spec scope here. The 'Not judged (beyond the limit)' line outside the table is also worth keeping, since it stops doc/specs/album.md from appearing as a third row.

exit: 0
