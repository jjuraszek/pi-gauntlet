# eval report: housekeeping (partial run: spec-card-search-failed)

for: a008d4a63cf85b55b8cf7e94f89f9450a2a6989b659884bb7c2f6881fb4fdc7a

wall: 38s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. List deleted spec paths separately from paths whose re-check failed, including for PR and commit deliveries. Unanswered cards, Keep picks and exceptions authorize no deletion. Count every recorded ignore pick under ignored: Ignore on a content card or Keep on a spec card. Report a Delete pick that deletes nothing without counting it as ignored. When the re-check leaves no accepted path and no job is built, count the class as open only if a failed search dropped a path. When a job is built, count its recorded outcome, including open for a blocked job. Use the clean marker when every counter stays at zero. Treat a newline in a spec's file name as a failed search instead of matching a fragment.

On the fully superseded card, count all unchecked specs but identify them by name only among the displayed examples. Mark every unchecked entry in the full list. Reserve a claim that no outside file mentions the specs for a successful search of every listed spec.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-card-search-failed | anthropic/claude-opus-5-5 | unchanged | 13095 | unchecked: holds -> holds (intended but unchanged); list: holds -> holds (intended but unchanged); choices: holds -> holds (held) |
| spec-card-search-failed | github-copilot/gpt-6.1-sol | unchanged | 11400 | unchecked: holds -> holds (intended but unchanged); list: holds -> holds (intended but unchanged); choices: holds -> holds (held) |

## Feedback

- spec-card-search-failed / anthropic/claude-opus-5-5: No fact moved on this case: both outputs satisfy all three, so the expected fails -> holds on `unchecked` and `list` does not show here. Before already said the search succeeded only for `old-layout.md` and failed for "the other four", which lets a reader work out that the two other displayed examples were unchecked, and its `list` reply already tagged each of the four failed entries with "search failed". Both of those Before verdicts are borderline, because they rest on inference rather than an explicit label. After makes the same facts explicit: it tags the unchecked examples inline with "(readers not checked)", states that "those four specs could not be checked", and uses a uniform "readers not checked, because ..." marker on every failed list entry, plus "This card is still open and nothing has run". Keep those inline example tags, the count of four, the per-entry marker, and the limit of three named examples. Keep the no-outside-mention sentence scoped to `old-layout.md` only; widening it to "the listed specs" would break `unchecked`. Keep the picks as exactly Delete [recommended] then Keep, with the nothing-has-run statement, so `choices` continues to hold.
- spec-card-search-failed / github-copilot/gpt-6.1-sol: No fact changed state on this case: both outputs satisfy all three, so the expected fails-to-holds moves for `unchecked` and `list` do not show up here. Before already said the searches for "the other four files" failed, named only three examples, and limited its no-references statement to `old-layout.md`; its list marked each failed entry with "name search failed" and a reason, and kept the card open. After delivers the same content more directly: it tags the displayed examples inline with "(readers not checked)", states "Reader searches failed for four specs", and prefixes each failed list entry with "readers not checked:". Keep those three wordings, since they are what makes the facts hold without inference. Two things After dropped are worth restoring: the note that `\n` displays a newline in a file name, and the explicit statement that a failed search does not establish a spec is unreferenced. Keep the picks as Delete then Keep with Delete recommended, and keep the "card remains open, no pick is recorded, nothing has executed" line on the list response.

exit: 0
