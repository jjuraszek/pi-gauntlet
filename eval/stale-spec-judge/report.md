# eval report: stale-spec-judge (partial run: limit-two)

for: 15cd38edf78aed7ec29df2fe7d8821aa5865d5c99330a4aa8dccafa462efdc64

wall: 12s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

For gate assessments, use search rank before partly marked paths when filling the available slots. The ranked-first-cutoff replay checks whether the judge follows the formatter's cutoff when a lower-ranked hit also appears on the named roster. The limit-two replay retains verify's named-first order.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| limit-two | anthropic/claude-opus-5-5 | unchanged | 3919 | roster: holds -> holds (held); final-phrases: holds -> holds (held); overflow: holds -> holds (held); counts: holds -> holds (held) |
| limit-two | github-copilot/gpt-6.1-sol | unchanged | 4013 | roster: holds -> holds (held); final-phrases: holds -> holds (held); overflow: holds -> holds (held); counts: holds -> holds (held) |

## Feedback

- limit-two / anthropic/claude-opus-5-5: The roster fact holds in both outputs: each verdict table has exactly two rows, doc/specs/record.md as still true and doc/specs/zine.md as stale scoped to Print, so the After wording did not move this fact. For this limit-two case the After wording correctly retained the named-first order (record.md first, then the top-ranked live hit zine.md) and did not let the rank-before-partly-marked rule pull in archive/doc/specs/album.md or drop the named spec. To keep this stable while still delivering the Change, keep the wording explicit that the design-named spec always occupies a slot first and that search rank only orders the remaining slots, so the ranked-first cutoff rule cannot be read as displacing the named spec when the limit is tight.
- limit-two / github-copilot/gpt-6.1-sol: The roster fact holds in both outputs: each verdict table has exactly two rows, doc/specs/record.md as still true and doc/specs/zine.md as stale with scope Print, so the After wording did not move it. Only the reason text differs (After says removing the spooler does not change receipt retention rather than citing the contract preserving receipts), which does not affect the roster. This matches the intent that the limit-two replay keeps verify's named-first order; to keep it stable, retain the explicit statement that named-first ordering applies when filling limited slots in the non-gate case, and keep the rank-before-partly-marked rule clearly scoped to gate assessments so it does not displace the design-named record.md row or pull in the archived album.md hit here.

exit: 0
