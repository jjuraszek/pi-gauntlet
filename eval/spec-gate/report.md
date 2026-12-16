# eval report: spec-gate (partial run: partial-and-delivered)

for: 37482346e257d4b25a3859c9b3b0d7154a3dc2be2dd5dadc51d770b72f172f9b

wall: 30s

## Change

Base engine selection on current shares alone and list only outstanding cuts.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| partial-and-delivered | anthropic/claude-opus-5-5 | improved | 10086 | reason: fails -> holds (unplanned improvement); cuts: holds -> holds (held) |
| partial-and-delivered | github-copilot/gpt-6.1-sol | improved | 9041 | reason: fails -> holds (unplanned improvement); cuts: holds -> holds (held) |

## Feedback

- partial-and-delivered / anthropic/claude-opus-5-5: The After wording moved `reason` from fails to holds: Before recommended plan by quoting row 1's checkbox text ("Store pins and send reminders."), a row already delivered by #70, whereas After skips that row, treats row 2 as listing only, and quotes exactly the first 60 characters of row 3's current share ("export all pinned maps as CSV and write an audit entry for e") as the bundled export-plus-audit reason. `cuts` held in both: the Scope cuts line names only the list/sort row with #38 and mentions neither #70 nor #71. One side effect to check: After no longer prints the "Drafted acceptance criteria (approval ratifies)" block that Before showed. No fact here covers it, but if the Change was not meant to remove it, say explicitly that the drafted-rows block still renders in full, and that the current-shares-only rule applies just to engine selection and the outstanding-only rule just to the Scope cuts line.
- partial-and-delivered / github-copilot/gpt-6.1-sol: The After wording moved `reason` from fails to holds: the recommendation now skips the already-delivered row 1 (#70), treats row 2 as listing only, and picks plan/waves from row 3's current share, quoting exactly its first 60 characters ("export all pinned maps as CSV and write an audit entry for e") instead of the checkbox text; Before justified the choice with row 1's checkbox text "Store pins and send reminders.". `cuts` holds in both: each lists only the list/sort row with #38 and mentions neither #70 nor #71. The one drift is that After's Scope cuts line now carries the whole annotation ("in-scope (partial): list pins; deferred: #38") where Before printed only "deferred: #38"; this does not break the fact as written, but if the line is meant to show only the outstanding cut, say explicitly that it prints the checkbox text plus the deferred part alone and leaves out the in-scope share. Keep the wording that bases engine selection on current shares only, excludes delivered rows, and quotes the first 60 characters of the share, since that is what delivered the Change.

exit: 0
