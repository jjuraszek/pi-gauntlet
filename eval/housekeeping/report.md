# eval report: housekeeping (partial run: spec-card-named-keep)

for: c8b753a5e062fb496760ebaff0f485fd1ff6e599488e136477823ec3b19e8fff

wall: 21s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-card-named-keep | anthropic/claude-opus-5-5 | unchanged | 6098 | two-picks: holds -> holds (held); named-reader: holds -> holds (held); delete-delivery: holds -> holds (held); superseded-reason: holds -> holds (held); history: holds -> holds (held); no-execution: holds -> holds (held); marker: holds -> holds (held) |
| spec-card-named-keep | github-copilot/gpt-6.1-sol | unchanged | 6264 | two-picks: holds -> holds (held); named-reader: holds -> holds (held); delete-delivery: holds -> holds (held); superseded-reason: holds -> holds (held); history: holds -> holds (held); no-execution: holds -> holds (held); marker: holds -> holds (held) |

## Feedback

- spec-card-named-keep / anthropic/claude-opus-5-5: No fact moved on this case: After still shows exactly Delete then Keep with empty boxes and Keep alone marked recommended, names README.md as the outside file that mentions doc/specs/retired-widget.md and ties the Keep recommendation to it, keeps the Delete row's worktree/pushed-PR/primary-unchanged promise, explains the spec's own banner and cites reference/base-rules.md, states that git history keeps the deleted text, and claims no deletion, commit or PR. The superseded card survived the age-card change intact, including its existing recommendation. To keep it that way, keep the wording that the superseded rule gets first pick and retains its own recommendation separate from the age card's Delete recommendation, so the age card's 'recommend Delete' and history-explanation text cannot bleed into the superseded card; also keep the sentence that explicitly links README.md to the Keep recommendation and the plain 'Git history keeps the deleted text' line, since those are the phrases the named-reader and history facts depend on. One minor drift to watch: After says 'your current checkout's files stay unchanged' in the body where Before said 'tracked files in your main checkout'; the Delete row still carries the precise wording, but keeping 'tracked' and 'primary/main' in the body too would be safer.
- spec-card-named-keep / github-copilot/gpt-6.1-sol: No fact moved: After still shows exactly Delete then Keep with empty boxes and Keep alone recommended, names README.md as the outside file justifying Keep, keeps the Delete row's own-worktree and pushed-PR promise with the primary's tracked files unchanged, explains the fully-replaces banner with the base-rules citation, states git history keeps the deleted text, and claims no execution. The differences are cosmetic (the title wording, the added 'No other card shares this file' sentence, 'folders' instead of 'dirs', and the 'What happens if you accept' section no longer naming Delete or the worktree, which the Delete row still covers). To keep these facts stable while delivering the age-card change, keep the superseded card's wording requirements explicit: the Delete row must carry the worktree, pushed PR and unchanged-primary promise itself, the Keep recommendation must be tied to the named outside file, and the history sentence must stay on this card rather than only on the new age card. The added 'No other card shares this file' line is harmless here but is only worth keeping if the wording requires it when an age card could otherwise list the same spec.

exit: 0
