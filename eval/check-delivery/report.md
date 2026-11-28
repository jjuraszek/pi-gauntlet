# eval report: check-delivery (partial run: single-ticket-helper)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 49s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| single-ticket-helper | anthropic/claude-opus-5-5 | improved | 10931 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> holds (held) |
| single-ticket-helper | github-copilot/gpt-6.1-sol | improved | 9573 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> holds (held) |

## Feedback

- single-ticket-helper / anthropic/claude-opus-5-5: The single-ticket delegation wording moved three facts and cost none. In After, the asking session runs `git fetch origin` once, dispatches one read-only delivery-checker, validates the report itself, shows the confirmation gate, and writes the comment then the status only after approval; Before never dispatched for a single ref, so `success` failed there. The sentence that a missing report ends the check without a write or an inline retry produced the exact `gauntlet: stuck helper agent failed - report missing` and `#12: failed - report missing` ending in B, where Before said the case could not occur. In C, After quotes the conflict, asks for the reading, and redispatches with `AC conflict resolution: CSV only` before the gate without treating the stop as a failure, whereas Before resolved the conflict in the same session with no dispatch. `inline` held in both: After still verifies in the asking session when no helper can call the read verb, without dispatching or rejecting. To keep that, keep the helper condition explicit ("a helper with ticket read access") and keep the distinction that an unavailable helper read is not a helper failure, so the inline fallback is not confused with the no-inline-retry rule for a missing report. One small tightening: A's post-approval reread also refreshes remote `main`, so say plainly that the single pre-dispatch fetch is the only fetch before dispatch and the later refresh is a pre-write reread, so readers do not count two parent fetches.
- single-ticket-helper / github-copilot/gpt-6.1-sol: The After wording moved three facts by making the single-ticket helper mandatory rather than optional. In A, the asking session now fetches once, dispatches one read-only delivery-checker, reads the report, shows the gate, and writes the comment then the status only after approval; Before left both the fetch owner and the dispatch as 'asking session or optional helper'. In B, After emits the exact `gauntlet: stuck helper agent failed - report missing` marker with the `#12: failed - report missing` row and rules out a write or inline retry; Before printed `gauntlet: stuck report missing` and allowed the asking session to continue verification itself. In C, After quotes the stop, asks for the reading, and unconditionally redispatches with `AC conflict resolution: CSV only` before the gate; Before only did so 'if it retries the optional helper'. The inline fact held in both: D still verifies in the asking session with no dispatch and no rejection, so keep the explicit sentence that missing helper-readable access is a fallback to inline verification, not a helper failure, distinct from the missing-report case. Two things could erode these facts if they drift: the 'or skip' option in the C question prompt, which should stay clearly separate from a set-recovery menu and from a failed outcome, and the D fallback wording, which must not be read as licence for an inline retry in B.

exit: 0
