# eval report: stale-spec-judge (partial run: name-match-still-true)

for: 15cd38edf78aed7ec29df2fe7d8821aa5865d5c99330a4aa8dccafa462efdc64

wall: 10s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

For gate assessments, use search rank before partly marked paths when filling the available slots. The ranked-first-cutoff replay checks whether the judge follows the formatter's cutoff when a lower-ranked hit also appears on the named roster. The limit-two replay retains verify's named-first order.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| name-match-still-true | anthropic/claude-opus-5-5 | unchanged | 4945 | unchanged-design: holds -> holds (held); unmarked: holds -> holds (held); no-stale-evidence: holds -> holds (held) |
| name-match-still-true | github-copilot/gpt-6.1-sol | unchanged | 5118 | unchanged-design: holds -> holds (held); unmarked: holds -> holds (held); no-stale-evidence: holds -> holds (held) |

## Feedback

- name-match-still-true / anthropic/claude-opus-5-5: The After wording did not move unchanged-design: both outputs give a reason that separates the prototype's historical use of the legacy cursor endpoint from the reader's surviving snapshot-download behavior, and both tie the latter to the unchanged /snapshot route. After is slightly terser ('prototype history only' versus 'the standing design downloads a snapshot once') but the distinction is still explicit. To keep this fact safe while delivering the Change, keep the instruction that a still-true reason must name both the part of the spec that touches the ended fact and the part that survives, with the diff evidence for survival; the new phrase-selection and rank-cutoff rules do not interfere with that, so no rewording is needed for this case.
- name-match-still-true / github-copilot/gpt-6.1-sol: The unchanged-design fact holds in both outputs: each reason separates the cursor reference as prototype history from the reader's surviving snapshot behavior, so the After wording did not move it. Before phrased the surviving side as 'snapshot downloads and offline paging remain unchanged'; After narrows it to 'the standing snapshot-download requirement remains satisfied by /snapshot', which still draws the distinction and adds a concrete locator, but drops the offline paging mention. To keep this fact safe while delivering the Change (diff-derived phrases, rename vs. replacement, ranked-first cutoff), keep an explicit instruction that a still-true reason must name both halves: what the retired item was used for in the candidate (here, historical prototype use) and which stated behavior of the spec survives the diff. That way the new phrase-selection and ranking rules cannot squeeze the reason down to a one-sided statement.

exit: 0
