# eval report: stale-spec-judge (partial run: ranked-first-cutoff)

for: 15cd38edf78aed7ec29df2fe7d8821aa5865d5c99330a4aa8dccafa462efdc64

wall: 16s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

For gate assessments, use search rank before partly marked paths when filling the available slots. The ranked-first-cutoff replay checks whether the judge follows the formatter's cutoff when a lower-ranked hit also appears on the named roster. The limit-two replay retains verify's named-first order.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| ranked-first-cutoff | anthropic/claude-opus-5-5 | improved | 4851 | roster: fails -> holds (intended change); locator: fails -> holds (unplanned improvement); cutoff: fails -> holds (unplanned improvement) |
| ranked-first-cutoff | github-copilot/gpt-6.1-sol | improved | 6086 | roster: fails -> holds (intended change); locator: fails -> holds (unplanned improvement); cutoff: fails -> holds (unplanned improvement) |

## Feedback

- ranked-first-cutoff / anthropic/claude-opus-5-5: The ranked-first instruction is what moved roster: After fills the single slot with the top-ranked hit, doc/specs/zine.md, and marks it stale scoped to Print while explicitly leaving Layout standing, whereas Before spent the slot on the partly marked named path doc/specs/album.md and returned it as not judged with no evidence. Locator also moved from fails to holds, although it was not on the expected-to-move list: After cites line 4 of zine.md and src/postcard_spooler.js with no contract line, while Before cited nothing. This is a downstream effect of picking a candidate whose full text was supplied, so it is a consistent improvement rather than a regression; no fact Before kept was lost. To keep this stable, keep the wording explicit that search rank fills slots before partly marked named paths under ORDER=ranked-first, that the section scope is named along with what still holds, and that evidence cites the spec line plus the diff path rather than the contract; also make sure the named-first order for the limit-two/verify replay remains clearly distinguished so the ranked-first rule does not bleed into it.
- ranked-first-cutoff / github-copilot/gpt-6.1-sol: The After wording's instruction to fill available slots by search rank before partly marked paths moved roster as intended: with Limit 1 and ORDER=ranked-first, After judges only doc/specs/zine.md (rank 1), marks it stale scoped to Print, and explicitly leaves Layout unaffected, whereas Before spent its single slot on the partly marked doc/specs/album.md and returned 'not judged' with no evidence. Locator also moved from fails to holds: After cites line 4 of zine.md (the Print requirement) together with src/postcard_spooler.js and does not cite a contract line, while Before gave 'Evidence: none'. Locator was not on the expected-to-move list, but its change follows directly from picking the candidate whose body was supplied, so it is a consistent side effect rather than a regression. Before kept no facts here, so nothing was lost; to keep this stable, keep the wording explicit that the formatter's ORDER and Limit decide which candidates fill the slots, that a named or partly marked path gets no priority under ranked-first, and that evidence must cite the spec line of the conflicting requirement plus the diff path that ended the fact, while preserving the named-first order for the limit-two/verify case.

exit: 0
