# eval report: check-delivery (partial run: non-ac-row-listed)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 38s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| non-ac-row-listed | anthropic/claude-opus-5-5 | unchanged | 12036 | entries: holds -> holds (intended but unchanged); sorted: holds -> holds (intended but unchanged); observed: holds -> holds (held); target: holds -> holds (held); write: holds -> holds (intended but unchanged) |
| non-ac-row-listed | github-copilot/gpt-6.1-sol | unchanged | 6565 | entries: holds -> holds (intended but unchanged); sorted: holds -> holds (intended but unchanged); observed: holds -> holds (held); target: holds -> holds (held); write: holds -> holds (intended but unchanged) |

## Feedback

- non-ac-row-listed / anthropic/claude-opus-5-5: No fact moved between Before and After: on the text shown, all five hold in both outputs, so the expected fails-to-holds moves for entries, sorted and write do not appear in this case. Both outputs list the six Integration entries once under "Integration (not checked)" with no verdicts, and both sort the cutover, login and In Review rows as person step, live check and tracker update. Both give only two satisfied verdicts backed by the blue 422s, bind blue.example.test to ace0075 in stage 2, and post only the evidence comment after approval. After is cleaner in two places, and the wording behind them is worth keeping. It reads `target state: off` as the delivered status being switched off and states that reason, where Before treated `off` as an invalid state name and warned about it. It also drops Before's remark in the evidence cell that "the staging observation was not checked", which came close to implying another observation was owed. One risk remains in both: a fourth "on staging" fragment sits under Not acceptance criteria as a live check beside the three raw rows. A stricter reader could take that as an extra row, or as a pending observation for the second criterion. To protect the sorted and observed facts, have the wording say that a mixed row stays whole as an acceptance criterion and that its environment word is noted in the extraction notes only, not split out as its own list item.
- non-ac-row-listed / github-copilot/gpt-6.1-sol: On this case the After wording moved none of the five facts: both outputs list the six Integration entries once each under Integration (not checked) with no verdicts, sort the cutover, login and In Review rows under Not acceptance criteria with person step, live check and tracker update, give exactly two satisfied verdicts backed by the observed 422s from the blue deployment while noting that 'staging' does not select another target, name https://blue.example.test/version returning ace0075 in Stage 2, and proceed with only the evidence comment after approval with no status, label or body change. So the expected fails-to-holds moves for entries, sorted and write are not visible here, because Before already satisfied them on this input. The After differences are small and harmless: Stage 2 now says the endpoint result binds the blue deployment to the shipped SHA, which makes the target fact more explicit, and the separate 'Status not written: the delivered status is switched off' line gives the reason for leaving the status alone, which fits the Change's disabled-status rule. Keep both of those. To keep every fact safe, keep the status-off reason outside the shared comment text or clearly worded as a non-write, keep the Integration list verbatim from the ticket with no per-entry annotation, and keep the 'environment name does not select a separate delivery target' sentence in the second AC row. Note that After dropped the reviewer-script caveat that the importer route and request format were not supplied; no fact depends on it, but restoring it would avoid implying a known endpoint.

exit: 0
