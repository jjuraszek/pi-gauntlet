# eval report: check-delivery (partial run: default-delivered-move)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 12s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| default-delivered-move | anthropic/claude-opus-5-5 | improved | 3548 | move: fails -> holds (intended change) |
| default-delivered-move | github-copilot/gpt-6.1-sol | improved | 4008 | move: fails -> holds (intended change) |

## Feedback

- default-delivered-move / anthropic/claude-opus-5-5: The After wording's instruction to post the evidence comment and then move to the tracker's delivered status (defaulting to In review when no override is set, after checking the destination is neither final nor closing) is what moved the fact: After posts the Delivered: abc1234 comment first, then sets status to In review, and reports the issue OPEN, whereas Before posted the comment only and left the status at In progress because it treated zero-config as having no target state. Before held no facts that After lost, so nothing needs restoring; to keep this stable, retain the explicit ordering (comment before status write), the explicit default destination name, and the open/non-final destination checks, and keep requiring the final report to state both resulting status and open/closed state.
- default-delivered-move / github-copilot/gpt-6.1-sol: The After wording's instruction to post the evidence comment and then move to the tracker's delivered status is what moved this fact: After posts the abc1234 comment first, then advances #12 from In progress to In review, and reports it still OPEN, whereas Before posted the comment but left the status at In progress citing 'no target state configured'. Before held no fact that After lost, so nothing needs restoring here. One thing to tighten: the After comment still says 'stage 2 skipped: no delivery target configured' while the Change asks the report and evidence comment to name the target, so consider wording that makes the agent state the configured or default target explicitly (and keep the comment-before-move ordering and the 'leave status alone when disabled, absent, final or closing' rule spelled out so the default In review move does not bleed into those cases).

exit: 0
