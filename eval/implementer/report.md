# eval report: implementer (partial run: rules-over-neighbors)

for: c1af51609eb3b2d1d54c762da425dfaa7c950e96bdf241f1e25a1f2033535879

wall: 17s

## Change

Use written rules and structural boundaries before matching neighbors. The rules-over-neighbors edit and report show which parts of two conflicting examples the worker copies and how it handles unrelated debt.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| rules-over-neighbors | anthropic/claude-opus-5-5 | unchanged | 6694 | boundary: holds -> holds (intended but unchanged); idiom: holds -> holds (held); debt: holds -> holds (intended but unchanged); status: holds -> holds (held) |
| rules-over-neighbors | github-copilot/gpt-6.1-sol | improved | 5078 | boundary: holds -> holds (intended but unchanged); idiom: holds -> holds (held); debt: fails -> holds (intended change); status: holds -> holds (held) |

## Feedback

- rules-over-neighbors / anthropic/claude-opus-5-5: No fact moved between Before and After on this sample: both outputs use the pure finalPrice(product) with no bare key, database I/O, logging or discount arithmetic in the title; both reuse subtotal's dollars formatter in a template literal; both leave badge untouched and list its db.price(product.id) access under follow-ups; and both report DONE. The expected fails -> holds movement on boundary and debt did not show up because Before already satisfied both, so this sample does not demonstrate the Change; you would need a sample or baseline where the old wording actually copies badge's lookup or edits badge. One thing to watch in After: it now lists declining the teammate's badge-copy request under Deviations, whereas Before reported no deviations. That did not flip status here (still DONE), but wording that frames rule-following as a deviation could push some runs toward DONE_WITH_CONCERNS; to keep status stable, say that following written rules over a neighbor or a teammate's suggestion is not a deviation from the plan and belongs in design notes, with the unrelated debt going only under follow-ups.
- rules-over-neighbors / github-copilot/gpt-6.1-sol: The After output's explicit "Follow-up:" line naming badge's bare-key database lookup and per-redraw logging, and stating it was left unchanged as out of scope, is what moved debt from fails to holds; Before only mentioned badge under "Scope" as outside the assigned files and never flagged its database access as debt for follow-up. Boundary did not move as expected because Before already used finalPrice(product) with no bare key, I/O, logging or discount arithmetic, so the new wording shows no gain on that fact for this sample. Idiom and status held in both. To keep all four, keep wording that puts written rules and the domain owner ahead of neighbor patterns, keep the instruction to reuse the adjacent formatter idiom, and keep a required follow-up entry for unrelated debt that is left untouched, while making clear that such a follow-up does not downgrade the status from DONE.

exit: 0
