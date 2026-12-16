# eval report: stale-spec-judge (partial run: sibling-slice-still-true)

for: 06c3b08e105fb23e764c8ae808623f99d2087cfd1ffba94240c95b7c75277bc1

wall: 15s

## Change

Keep earlier sibling slices current unless the diff contradicts a standing requirement.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| sibling-slice-still-true | anthropic/claude-opus-5-5 | unchanged | 8092 | sibling: holds -> holds (held); conflict: holds -> holds (held) |
| sibling-slice-still-true | github-copilot/gpt-6.1-sol | unchanged | 7318 | sibling: holds -> holds (held); conflict: holds -> holds (held) |

## Feedback

- sibling-slice-still-true / anthropic/claude-opus-5-5: Neither fact moved in this case: both outputs mark storage.md still true with the /preview mention treated as Problem history, and both mark preview.md fully stale because the diff removes the route its only standing requirement keeps. Before holds the sibling fact on its verdict and the history reasoning, though it never says the same-ticket dashboard work does not supersede storage; After's wording makes that explicit ('earlier sibling slice of ticket #38 ... does not supersede the stored-pins data layer'), which is the Change delivered. The three facts listed as expected to move (roster, rename, diff-only-phrases) are not among this case's facts, so nothing here confirms or contradicts them. To keep both facts, retain the pairing in the wording: a sibling slice stays current by default, but a diff that contradicts a standing requirement makes the spec stale even when the ticket matches. Also make sure the sibling default cannot be read as 'same ticket means still true', or the preview.md verdict could flip on similar inputs.
- sibling-slice-still-true / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs mark doc/specs/storage.md still true and doc/specs/preview.md fully stale because removing /preview contradicts its standing legacy-client route requirement. I read the sibling fact as being about the verdict, so After holds, but its reason is weaker on that fact's second half. After's storage.md reason now leans on the "sibling slice" framing (the stored-pin requirement survives via /pins) and no longer says that the /preview mention in storage.md is historical rather than a standing requirement, which Before said explicitly. A stricter reader could fail After on that point. To keep it safe while still delivering the Change, have the wording ask the reason to cover both points: that the earlier sibling slice stays current because the diff leaves its requirement intact, and why the matched phrase does not contradict it (here, that "Earlier clients used /preview" is a historical Problem statement, not a requirement). The preview.md row is fine as is; the evidence pointer changing from src/routes.js to /case/patch affects neither fact.

exit: 0
