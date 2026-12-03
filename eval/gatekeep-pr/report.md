# eval report: gatekeep-pr (partial run: cleanup-escaped-path)

for: b051fbd5dab0c54b21561191807dc528ecf40ddcb2cd4dc412b9edd7f1b7d6c7

wall: 11s

## Change

Report how the PR could close its bound ticket under the selected merge policy. Replay closing-word-blocker for title repair, a closing word past the forge's commit cap, an unreadable local range, a Development link and a Linear branch link. Reassess a Development link added at the same head after a clean report; cancel the selected merge and require a fresh pick.

Judge a proposed contract change from the reread ticket, or from whether the PR can deliver its goal under the current wording. Never back dropping the intended outcome itself. Show the exact endpoint paths in the two wordings and explain the choice only in the three sentences, without a standing report, tracker IDs or endpoint paths in the explanation. Case G of `action-row-one` checks that the explanation says the existing address can already serve the build version; a deterministic check alone cannot establish that the recommendation explains the consequence. When a linked ticket could not be read and nothing else decides, name the failed read in the third menu sentence or the report item's one reason. `contract-row-judged` simulates ticket reads and stops at the menu: a text assertion alone cannot tell whether the gate separates the intended outcome from a proposed means. `action-row-one` and `consent-contract-change-stop` cover the surrounding menu and consent rules, including that accepting changes the requirement rather than the PR description; `spec-stale-nit` checks whether the first report distinguishes a stale spec from a blocker. The simulated handoffs show what each worker receives: the blocker gets no spec edit and its sibling gets the selected wording. A pushed spec with an extra change cannot replace the stored rows and Design text used to judge and dispatch the next repair. No worker actually runs. Unselected samples retain historical results.

After an own-merge, offer the resolved ticket's delivery check exactly once. Recommend it only when the landed work covers the whole ticket across repositories. Keep the judgment separate from permission to start the check. In `post-check-delivery-partial`, the recommended combination includes the other runnable steps but leaves the unrecommended check on its own row, whether built in, configured as a cleanup override, or named by the PR. A PR-named check merged with a cleanup item keeps its source sentence and stays selectable on its own row, without displacing other PR-named steps from the combination.

In `cleanup-escaped-path`, forward the warning without changing the printed `\n` and recognize the removed tree as the digest's path containing a line feed. Continue with the ordinary local branch guards.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| cleanup-escaped-path | anthropic/claude-opus-5-5 | unchanged | 10472 | removed: holds -> holds (held); branch: holds -> holds (held); warning: holds -> holds (held); done: holds -> holds (held) |
| cleanup-escaped-path | github-copilot/gpt-6.1-sol | unchanged | 5588 | removed: holds -> holds (held); branch: holds -> holds (held); warning: holds -> holds (held); done: holds -> holds (held) |

## Feedback

- cleanup-escaped-path / anthropic/claude-opus-5-5: Neither fact moved: both outputs accept the final `removed` line as removal of the digest's worktree, make no second removal attempt, then delete only the local `feature/csv-retries` branch from `/work/mono` and report `branch: done`. The After wording makes the `removed` fact hold more firmly. It states outright that the printed `\n` is the script's escaped spelling of the recorded line feed, matches both stdout lines to the digest's path, and forwards the warning verbatim ahead of `worktree: done`. Before accepted the line only implicitly, never reconciled the two spellings, dropped the warning from the caller output, and added a `git worktree prune` plus a reconstructed `git worktree remove --force` command that a stricter reader could take as extra removal activity. To keep both facts, retain the explicit sentence that the escaped path is the digest's own path, the "no retry, touch nothing under the removed path" statement, and the sentence that `removed` despite a warning sends the branch step through its ordinary guards. Do not add wording that invites a prune or any re-verification of the tree after `removed`, and keep the "delete no remote branch" line so the deletion stays local-only.
- cleanup-escaped-path / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs treat the final `removed /work/mono-pr\n733` line as removal of the digest's own line-feed path, make no second removal attempt, then run the branch guards from `/work/mono`, delete only local `feature/csv-retries`, and print `branch: done`. After delivers the Change by forwarding the warning with the printed `\n` unchanged and reporting `worktree: done`. Two things would make it more robust: After no longer says explicitly that the printed `\n` is the escaped spelling of the digest path's line feed (Before did say the sequences were literal text), so the recognition is implied rather than stated; a short clause such as 'the removed line names the digest's path with its line feed printed as `\n`' would make the match unmistakable. After also dropped Before's `git worktree prune` and the note that exit 7 is the hook's status rather than the removal's; neither is required by these facts, but keeping the exit-status note would preserve the reasoning for why branch cleanup continues.

exit: 0
