# eval report: check-delivery (partial run: delivered-status-not-written)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 27s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| delivered-status-not-written | anthropic/claude-opus-5-5 | improved | 10254 | mapped: holds -> holds (held); unavailable: fails -> holds (intended change); closing: holds -> holds (intended but unchanged) |
| delivered-status-not-written | github-copilot/gpt-6.1-sol | improved | 7208 | mapped: holds -> holds (held); unavailable: fails -> holds (intended change); closing: fails -> holds (intended change) |

## Feedback

- delivered-status-not-written / anthropic/claude-opus-5-5: After moved `unavailable` from fails to holds: it now treats `off` as a disabled role ("the delivered status is switched off") instead of looking it up as a status name and calling it misconfigured, as Before did, and it gives the exact reason for Missing ("GitHub has no status named \"Missing\""). Keep the wording that separates off from an absent name, and consider saying outright in the off variant that the issue stays `In progress`, as the Missing, Done and Shipped variants do; at present that is only implied by "no status is written". `mapped` holds in both: each posts the comment first and then moves In progress → Ready rather than In review. `closing` also holds in both, so the expected fails -> holds move did not appear: Before already posted the comment, refused both Done and Shipped as CLOSED/terminal, and reported each as a misconfigured target state. After is sharper because it separates "final status" (Done) from "closing status" (Shipped, not the final name but CLOSED); keep that distinction and the per-variant `Status not written:` reason lines, since they are what make all three facts readable from the text.
- delivered-status-not-written / github-copilot/gpt-6.1-sol: The After wording moved `unavailable` and `closing` from fails to holds while keeping `mapped`. Before posted the comment then moved to Ready, but for `off` it said the value is "not a returned state" and explicitly denied that `off` is a disabling value, and for `Missing` it did not name GitHub as lacking a status of that name; After now states "the delivered status is switched off" and "GitHub has no status named \"Missing\"" and explicitly retains In progress. For Done and Shipped, Before skipped the move but described them only as terminal/CLOSED and never as a misconfigured destination; After names Done as the final status whose category also closes the issue and Shipped as a closing status, both labelled misconfigured. To keep these gains, preserve the explicit per-reason sentences (switched off / no status named X / final status / closing status + "destination is misconfigured") and the "retain In progress" line. One thing to consider: After no longer shows the Ready category or says explicitly "not In review"; the fact still holds because the move to Ready is unambiguous, but keeping a phrase that the mapped name overrides the default In review would make it more robust. Also note that the headline "gauntlet: done delivered" and "#12: delivered" on skipped-move variants could be read as overstating the outcome; a short qualifier such as "delivered - status not written" would keep the reason visible in the summary line without changing the selected writes.

exit: 0
