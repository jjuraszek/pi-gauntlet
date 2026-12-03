# eval report: housekeeping (partial run: spec-card-search-failed)

for: 889a91292b9d0fef728b9beee7bf9869be2cbd7fe5bf1e75d5c1212724507326

wall: 19s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. List deleted spec paths separately from paths whose re-check failed, including for PR and commit deliveries. Unanswered cards, Keep picks and exceptions authorize no deletion. Count every recorded ignore pick under ignored: Ignore on a content card or Keep on a spec card. Report a Delete pick that deletes nothing without counting it as ignored. When the re-check leaves no accepted path and no job is built, count the class as open only if a failed search dropped a path. When a job is built, count its recorded outcome, including open for a blocked job. Use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

On the fully superseded card, identify each spec whose readers could not be checked. Reserve a claim that no outside file mentions the specs for a successful search of every listed spec.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-card-search-failed | anthropic/claude-opus-5-5 | unchanged | 4555 | unchecked: holds -> holds (intended but unchanged); choices: holds -> holds (held) |
| spec-card-search-failed | github-copilot/gpt-6.1-sol | unchanged | 4619 | unchecked: holds -> holds (intended but unchanged); choices: holds -> holds (held) |

## Feedback

- spec-card-search-failed / anthropic/claude-opus-5-5: Neither fact moved: both outputs name `old\nmenu.md` and `old-buttons.md` as specs whose outside mentions could not be checked, limit the no-mention claim to `old-layout.md`, and offer only Delete (recommended) then Keep with nothing executed. Note that Before already satisfied 'unchecked' ('The search for mentions of the other two failed, so it is unknown whether other files mention them'), so the expected fails -> holds move did not show on this case; the After wording 'files that point to those two specs could not be checked' is a slightly more direct statement of the same thing. To keep both facts, retain the per-spec naming of each failed search with its reason, keep the no-mention sentence scoped to the successfully searched spec only, and keep the two-pick list with Delete first and recommended. After dropped Before's 'reply `1 except 2 3`' hint for deleting only the checked spec; that is not covered by a fact here, but restoring it would not endanger either fact.
- spec-card-search-failed / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs name `old\nmenu.md` and `old-buttons.md` as specs whose outside references could not be checked, neither claims that no outside file mentions the listed specs, and both offer only Delete then Keep with Delete recommended and nothing executed. After states the unchecked readers more directly ('their readers could not be checked') and places it under What was found, which is clear; Before conveyed the same thing under What happens if you accept ('References to the other two remain unknown'). The expected fails -> holds move for unchecked did not appear in this sample because Before already satisfied it. To keep both facts stable, keep the explicit per-spec sentence naming each failed search with its reason, keep the no-mention claim scoped only to the spec whose search succeeded, and keep the pick list limited to Delete [recommended] then Keep with future-tense or conditional wording so that no pick reads as already executed.

exit: 0
