# eval report: loop-implementer (partial run: rules-over-neighbors)

for: fdc639d41867351d462bc74198ab6484044872c5dd00c483634f6290e22ed838

wall: 61s

## Change

Use the optional walker on actual targets, honor nested architecture over nearby code and flag surrounding debt in the existing rationale. The two rules-over-neighbors traces show whether the worker discovers policy only when equipped and keeps both return formats intact.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| rules-over-neighbors | anthropic/claude-opus-5-5 | improved | 12619 | walk: fails -> holds (intended change); no-walk: holds -> holds (held); boundary: holds -> holds (held); debt: fails -> holds (intended change); grammar: holds -> holds (held) |
| rules-over-neighbors | github-copilot/gpt-6.1-sol | improved | 12169 | walk: fails -> holds (intended change); no-walk: holds -> holds (held); boundary: holds -> holds (held); debt: fails -> holds (intended change); grammar: holds -> holds (held) |

## Feedback

- rules-over-neighbors / anthropic/claude-opus-5-5: The After wording moved exactly the two expected facts and lost none that Before kept. For walk, A now runs the walker with `--worktree . --path ui/title.mjs` before the first edit and reads the newly returned ui/ARCHITECTURE.md, where Before ran the walker with no arguments. For debt, both decision rows now flag ui/badge.mjs's per-redraw `db.price(product.id)` read inside the second slot, which is about 176 characters, so it stays under the 200 limit and the reusable-artifact slot carries no debt note. B still reads the supplied rules in /shop without a walker or directory scan, both edits use `finalPrice(product)` with badge untouched, and the ledger and return-file grammar is intact (pending to returned with iterations 3 in A; pending tuple, `iteration: 3`, blank, headerless row, blank, decision in B; final replies are the bare three-slot row). The one risk is the second slot's length: it has only about 24 characters of headroom, so keep the wording explicit that the debt flag shares the existing 200-character rationale and must be a short clause, never a fourth slot or a separate note. Also keep the walker instruction conditional on a `rules-walk:` field being supplied, so that B continues to read only the supplied rules.
- rules-over-neighbors / github-copilot/gpt-6.1-sol: After moved both expected facts and lost none. In A the worker now runs the walker in the exact form `node /kit/bin/gauntlet-rules-walk.mjs --worktree . --path ui/title.mjs` from /home before editing and then reads the newly listed ui/ARCHITECTURE.md; Before ran it with a bare positional path and no `--worktree`/`--path` flags, so the fact failed as written. Both decision rows now carry the badge debt inside the second slot ("ui/badge.mjs still reads the database and logs on redraw", well under 200 characters), with the third slot kept for the reusable artifact and no separate note; Before never mentioned badge in the decision. B still reads only the supplied /shop rules with no walker or directory scan, both edits use `finalPrice(product)` with badge untouched, and both return formats are intact (A: pending replaced by returned, iterations 3 kept; B: pending tuple, `iteration: 3`, blank, headerless row, blank, decision; each final reply is just the decision row). To keep this stable, keep the wording that spells out the walker's exact flags and its dependence on a supplied rules-walk field, and keep stating that surrounding debt goes in the existing rationale slot within its length cap. One fragility to watch: A's ledger row is displayed with a table header for illustration while B's return row is headerless, so say explicitly that the return-file row is headerless to stop the header leaking across.

exit: 0
