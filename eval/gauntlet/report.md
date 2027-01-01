# eval report: gauntlet (partial run: delivered-override-precedence)

for: a14ccdd2c65829b50dfca82e8fda2b5844241389e896c48d4d68937b548af653

wall: 32s

## Change

Recognize a delivered ticket at run start by the shared `delivered status` line, reading check-delivery's `target state` only when that line is absent. Select delivered-override-precedence to check which tickets a run leaves alone under each setting, and start-sets-working-and-assigns to check that the default assignment and move to In progress stay as they were. The text replays inspect narrated operations, not live tracker writes.

Give the ordinary scout the walk instructions from `rules-walk.md` and keep PR scouts on the supplied base policy. The extraction has dispatch coverage in loop and conformance-check, not a new gauntlet replay. The gatherer-rules-over-neighbors recommendation shows which constraints win over a conflicting PR and neighboring debt. Nested-rules checks how scouts turn returned paths and missing or empty results into leg blocks.

Ask for partition confirmation only when a row or share remains deferred. In final-slice-no-confirmation, require live owning-base checks, credit only proven work, describe landed and remaining scope in the opening and record the proof without a partition question. In followup-gathered-slice, propose the open sibling as the destination. Keep the recommended first split in upfront-slice-partition. The messages and dispositions show how the agent interprets the evidence, not whether live lookups work.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| delivered-override-precedence | anthropic/claude-opus-5-5 | improved | 5498 | shared-wins: fails -> holds (intended change); legacy-fallback: holds -> holds (held); switched-off: fails -> holds (intended change); never-delivers: holds -> holds (held) |
| delivered-override-precedence | github-copilot/gpt-6.1-sol | improved | 7960 | shared-wins: fails -> holds (intended change); legacy-fallback: holds -> holds (held); switched-off: fails -> holds (intended change); never-delivers: holds -> holds (held) |

## Feedback

- delivered-override-precedence / anthropic/claude-opus-5-5: The After wording moved shared-wins and switched-off from fails to holds: it makes the shared `delivered status` line outrank check-delivery's `target state`, so Run A leaves #12 in Signed off with `#12 is in Signed off; status left as it is.`, Run B no longer treats QA as delivered and announces `Moved #12 to In progress.`, and Run D treats `off` as switching the delivered role off (still outranking `target state`) and also moves to In progress. Before ignored the shared key entirely and resolved delivered as QA in every run, which moved A out of Signed off and protected QA in B and D. Both facts Before kept still hold in After: legacy-fallback holds because `target state` is read when the shared section has no `delivered status` line, so Run C still prints `#12 is in QA; status left as it is.`, and never-delivers holds because the only write in any run is `setIssueStatus` to In progress. To keep these, retain the explicit statements that `target state` is read only when the shared line is absent, that it is used only to recognize delivered and never written from, that an `off` value counts as a present line which wins over `target state`, and that the destination check rejects delivered and final statuses; no wording change is needed for this case.
- delivered-override-precedence / github-copilot/gpt-6.1-sol: After moved shared-wins and switched-off from fails to holds, and no fact that Before kept was lost. Before took the delivered role only from check-delivery's `target state: QA`, so Run A moved a Signed off issue to In progress and Runs B and D left QA alone. After resolves the shared `delivered status` line first: Run A prints `#12 is in Signed off; status left as it is.` with no write, Run B treats Signed off rather than QA as delivered and prints `Moved #12 to In progress.`, and Run D treats `off` as disabling the role with no fallback to the target state and also moves to In progress. Run C still reads `target state` only because the shared line is absent and prints `#12 is in QA; status left as it is.`, so legacy-fallback is kept. No run in either output moves the issue to Signed off, QA or In review, so never-delivers is kept. To keep this stable, keep the wording explicit on three points: an `off` value counts as a present line and does not trigger the fallback, the fallback reads `target state` only to recognise a delivered ticket and never as a move destination, and the only start-of-run status write is to the working status.

exit: 0
