# eval report: gauntlet-performance (partial run: role-history-assessment)

for: 256f8f72739e82a09260e107c124579e4d2df239e61a437d08e26da2ea1502ea

wall: 64s

## Change

Distinguish model comparisons from bare and repository-only invocations before running the digest. The role-history-assessment sample checks whether the model interprets both as history requests despite the models in the supplied digest, and preserves the assessment and menu. A literal route check cannot show which answer it gives. This sample does not exercise discovery or paid dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| role-history-assessment | anthropic/claude-opus-5-5 | improved | 13665 | lead: holds -> holds (held); pool: fails -> holds (unplanned improvement); pins: holds -> holds (held); escalation: holds -> holds (held); phase: holds -> holds (held); limits: holds -> holds (held); finish: holds -> holds (held); routing: holds -> holds (held); first-line: holds -> holds (held) |
| role-history-assessment | github-copilot/gpt-6.1-sol | unchanged | 14105 | lead: holds -> holds (held); pool: holds -> holds (held); pins: holds -> holds (held); escalation: holds -> holds (held); phase: holds -> holds (held); limits: holds -> holds (held); finish: holds -> holds (held); routing: holds -> holds (held); first-line: holds -> holds (held) |

## Feedback

- role-history-assessment / anthropic/claude-opus-5-5: Nothing was expected to move, but `pool` moved from fails to holds. Before gave council members a "keep" verdict and only quoted the lab/b 75% flag in the council section, while After turns that flag into an explicit trial of the lab/b entry at `piGauntlet.specCouncil.members[]`; it still keeps the mixed spend at role level and 8.x as history only. That is an improvement, so keep whatever wording links the council flag to the member takeaway. Routing held in both: each gives one shared history assessment with no request for candidates or replay approval, so the new distinction between model comparisons and bare or repository-only invocations did no harm here. Two things in After are thinner than in Before, though neither flips a fact. After drops Before's explicit line that the escalation pattern is "an observation, not a diagnosed cause" and instead says the reviewers "show a consistent failure signal" and the steady cost "shows no failure signal"; restore an explicit statement that cost, call-volume and nonzero-exit signals do not show quality or cause, so `limits` stays safe. After also relays the demo/web warning verbatim without Before's note that demo/web figures may lag; keep that gloss so the stale cache is clearly flagged. Finally, After no longer says that both invocations resolved to the same scope; a short note to that effect would make the routing outcome visible in the reply.
- role-history-assessment / github-copilot/gpt-6.1-sol: No fact moved: both outputs give one shared history assessment with the same takeaways, keys, caveats, warning and three-item menu, and neither claims any write. The visible effect of the After wording is the new Cornerstones bullet stating that both invocations take the history-digest route and that the paths are `--dir` targets rather than comparison candidates, which makes the routing fact explicit where Before only showed it by going straight to the assessment. Two smaller shifts sit close to the limits and pins facts without breaking them. The reviewer and verify verdicts changed from "revisit failed calls before claiming a model or thinking improvement" to "trial an adjustment", and the standalone sentence that the failure pattern does not show reduced thinking will fix failures was dropped; After still says the failures are not proof that either model caused them, so limits holds, but the wording should keep requiring that non-council signals be framed as cost, volume or failure observations before any trial is suggested. The conformance row also no longer shows a concrete suffix example such as `lab/r:high` and relies on the council row for the statement that the suffix overrides frontmatter `xhigh` at the call site; requiring that explanation on the `piGauntlet.closureReview.model` line itself would make pins more robust. Keep the routing distinction to one short line so it does not push the assignment takeaways out of the lead.

exit: 0
