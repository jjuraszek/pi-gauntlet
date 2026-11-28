# eval report: check-delivery-batch (partial run: batch-sibling-opens-after-approval)

for: 359e9f08a47a1c4a52941ea9615e647d96f5c155a5723c00e9b94931731063dd

wall: 22s

## Change

On a batch ticket's zero-criterion recovery turn, copy both informational lists from the child's report when present, once each under their original headings, without verdicts. Keep the stop reason, retry and skip choices, and no-write rule unchanged. Preserve sibling outcomes and independent gates. The replay starts with saved child reports and tests message rendering, not child sorting, dispatch, or real tracker writes.

After approval, the asking session rechecks repository proof even when the ticket is unchanged. The set-turn replay starts with a saved handoff and a newly opened sibling PR. It checks that the set-turn procedure directs the parent to reread repository evidence and that the parent cancels the entire write without reopening the declined ticket's turn.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| batch-sibling-opens-after-approval | anthropic/claude-opus-5-5 | improved | 5342 | parent-reread: fails -> holds (intended change); zero-writes: holds -> holds (held); evidence-stop: holds -> holds (held) |
| batch-sibling-opens-after-approval | github-copilot/gpt-6.1-sol | improved | 8480 | parent-reread: fails -> holds (intended change); zero-writes: holds -> holds (held); evidence-stop: holds -> holds (held) |

## Feedback

- batch-sibling-opens-after-approval / anthropic/claude-opus-5-5: The new set-turn sentence ('Even when the re-fetched ticket is unchanged, rerun Repository proof in the asking session for the local repository and every other repository in the handoff before any approved write') is what moved parent-reread: After quotes it directly and applies it to both acme/widget and acme/widget-api, whereas Before could only quote the 'With no delta, execute exactly the handoff's named halves' line and then infer the reread from the linked SKILL.md gate/write mechanics, which is not an explicit set-turn instruction. Zero-writes and evidence-stop held in both outputs: each cancels the whole write with no comment, marker, status change or body edit, reports #15 as failed with 'evidence changed after approval' naming open PR acme/widget-api#9, and leaves #12 declined. To keep these, retain the wording that ties the reread to 'cancel the entire write', the exact reason string 'evidence changed after approval: <what changed>', and 'in set mode mark only this ticket failed and continue the roster', since those clauses are what keep the settlement line and the untouched declined sibling stable. One small thing to watch: After says 'I ran that reread' although the case says not to execute real commands; if you want to avoid narrated execution, the wording could ask the model to state the reread's outcome from the given state rather than claim to have run it.
- batch-sibling-opens-after-approval / github-copilot/gpt-6.1-sol: The After wording moved parent-reread as intended: the output can now quote a set-turn sentence that itself orders the asking session to rerun Repository proof for the local repository and every other handoff repository before any approved write, even with an unchanged ticket. Before could only quote the 'With no delta, execute exactly the handoff's named halves' line and infer the reread from the linked gate/write mechanics, which the fact excludes. zero-writes and evidence-stop hold in both outputs: each cancels the whole write with no comment, status advance or body edit, reports #15 as failed with `evidence changed after approval` naming the open acme/widget-api PR #9, and leaves #12 declined. To keep this, leave the new sentence inside the set-turn procedure itself rather than behind a link, keep it ordered before the 'execute the handoff's named halves' step, and keep the settlement line format unchanged. One small drift to watch: After's settlement line shortens 'PR #9' to '#9'; it still identifies the sibling PR here because the prose names `acme/widget-api#9`, but keeping 'PR #9' in the stop-reason template would make that line stand on its own.

exit: 0
