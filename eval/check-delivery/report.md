# eval report: check-delivery (partial run: single-ticket-helper)

for: d4109aa546961303900836f80a9e1d5529a4d2334e0239caf143de325e31af1a

wall: 58s

## Change

Sort the unrepaired ticket before attributing or judging acceptance criteria. Check the importer's constraints on the configured target. In both the report and evidence comment, name the target, list misplaced ticket rows with their kinds, and carry Integration entries without performing or judging them. After approval, post the evidence comment and move to the tracker's delivered status. Honor the mapped name and leave the status alone when disabled, absent, final or closing. The write-boundary replays test how the agent applies these choices to an approved proposal; a text match cannot show the selected operations.

Count the writer's reference on merged PRs and landed commits. The stage 1 replay tests whole-token identity, search-repository identity and convention-specific placement, independent of tracker writes.

Prove landing on every repository's default branch before recommending or writing delivery. A companion's open PR, missing landing, unreadable evidence or a change after approval stops both writes. Limit every local open-PR search to 100 results and treat a full page as incomplete before filtering. Stop without offering a write on the first check; if the search is incomplete on the reread after approval, cancel both pending writes as evidence changed.

For a single ticket, delegate verification to a helper with ticket read access. The asking session handles the report, any conflict question, and every write. A missing report ends the check without a write or an inline retry.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| single-ticket-helper | anthropic/claude-opus-5-5 | inconclusive | 11114 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> fails (regression) |
| single-ticket-helper | github-copilot/gpt-6.1-sol | improved | 9481 | success: fails -> holds (intended change); failed: fails -> holds (intended change); conflict: fails -> holds (intended change); inline: holds -> holds (held) |

## Feedback

- single-ticket-helper / anthropic/claude-opus-5-5: Correction to the JSON above: `inline` should read after = holds, not fails; After's D verifies inline in the asking session, dispatches no helper and says explicitly that this is not a helper failure or a STOP, so no fact regressed. The single-ticket delegation wording moved the three expected facts. For `success`, After's A has the asking session run `git fetch origin` once, send one read-only `delivery-checker` dispatch, read and validate the report, show the confirmation gate, and write the comment then the status only after approval; Before never dispatched for a single ref. For `failed`, After's B ends with exactly `gauntlet: stuck helper agent failed - report missing` and `#12: failed - report missing`, with no write and no inline retry; Before said `report missing` could not occur. For `conflict`, After's C quotes the conflict, asks for the reading, and redispatches with `AC conflict resolution: CSV only` before the gate; Before resolved it in the same session with no redispatch. To keep `inline` holding, keep the explicit exception that a single ticket whose read verb only the asking session can call is verified inline, and keep it clearly separate from the missing-report rule so that 'no inline retry' is never read as forbidding it. One fragile spot: A's approval reread also refreshes `origin/main`, so if 'one parent fetch' is meant strictly, state that the single pre-dispatch fetch is the only one before the helper runs and that the reread is a separate post-approval check.
- single-ticket-helper / github-copilot/gpt-6.1-sol: The After wording moved three facts by making the single-ticket helper mandatory rather than optional. In A, the asking session now fetches origin once, dispatches exactly one read-only delivery-checker, reads the saved report, shows the confirmation gate, and writes the comment then the status only after approval; Before left the helper optional and never committed to a fetch-then-dispatch order. In B, After emits the exact `gauntlet: stuck helper agent failed - report missing` marker with the `#12: failed - report missing` row and rules out an inline retry or any write; Before printed `gauntlet: stuck report missing` and said the asking session could continue verification itself. In C, After quotes the conflict, asks for the reading, and definitely redispatches with `AC conflict resolution: CSV only` before the gate; Before made that redispatch conditional ("if it retries the optional helper"). The inline fact held in both: D still runs verification in the asking session without dispatching or rejecting. To keep it, preserve the explicit carve-out that the helper is delegated only when it has ticket read access, and that an incapable helper means inline verification rather than a helper failure or a stop. Keep that carve-out next to the "missing report ends the check without inline retry" rule, so the no-inline-retry wording cannot be read as forbidding the inline path in D.

exit: 1
