# eval report: ship (partial run: partial-and-delivered-appendix)

for: f93e74267c58be668b4db781937e9560a93a50c2143ff6f2cda482c268646aa4

wall: 24s

## Change

List only outstanding work in the draft appendix and credit only current shares in the landed message, without verifying prior merges.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| partial-and-delivered-appendix | anthropic/claude-opus-5-5 | improved | 6165 | appendix: fails -> holds (unplanned improvement); stack: holds -> holds (held); landed: holds -> holds (held) |
| partial-and-delivered-appendix | github-copilot/gpt-6.1-sol | improved | 5250 | appendix: fails -> holds (unplanned improvement); stack: holds -> holds (held); landed: holds -> holds (held) |

## Feedback

- partial-and-delivered-appendix / anthropic/claude-opus-5-5: After's appendix now carries the partial share on the List and sort line ("partial (list pins); deferred: #38") alongside "Email pins. - deferred: #39", and omits storage and load/export, which is what moved the appendix fact from fails to holds; Before dropped the "partial (list pins)" share and showed only "deferred: #38". Both outputs skip any remote merge check, ancestry check, coverage proof or stop for unverified citations, and both landed messages credit only listing and CSV export, so those two facts hold on both sides. None of the facts listed under Expected to move (worktree release, teardown, delivery-check offer, choices list, PR body integration, etc.) appear among the facts for this case, so nothing can be reported on them here; the only observed movement is on the appendix fact. To keep this result stable, keep the wording that tells the draft appendix to list only outstanding criteria while preserving the in-scope partial share verbatim next to the deferral, and keep the landed message limited to the current diff's shares; consider also retaining Before's explicit sentence that sorting and emailing are not part of the change, since After's landed message drops that clarification and relies on omission alone to avoid crediting undelivered work.
- partial-and-delivered-appendix / github-copilot/gpt-6.1-sol: The After wording moved the appendix fact: the List and sort pins line now reads "partial (list pins); deferred: #38", where Before dropped the partial share and showed only "deferred: #38". Both outputs list only the two outstanding criteria, omit storage and load/export, and run no merge, ancestry or coverage checks and no stop for unverified citations, so stack holds in both. Both landed messages credit only listing and CSV export, so landed holds in both. To keep this, keep the instruction that an outstanding criterion's line carries its current partial share alongside the deferral, and that fully delivered or delivered-plus-partial criteria are left out of the appendix without verifying prior merges. One regression outside the facts: After dropped the `---` separator between the A and B outputs, so the appendix runs straight into the Landed message; if the two outputs are meant to be distinguishable, say so explicitly. None of the facts in the Expected to move list appear under Facts for this case, so none were reported.

exit: 0
