# eval report: housekeeping (partial run: spec-age-fix-recheck)

for: e603690ae99716c378ee40a9cd710330613fc42dead5f96e5e0658711f0a5b8f

wall: 17s

## Change

Offer old, unreferenced specs from the run's selection on their own Delete-or-Keep card. Use the date in the file name and a threshold of 90 days unless the project sets a different threshold or disables the check. Keep specs named by a tracked file outside the spec and plan dirs off the age card. Give the fully superseded rule first pick and keep its existing recommendation. Show file-name dates even on `list`, recommend Delete on the age card and explain what the run's delivery preserves in history. Delete only accepted paths still unnamed when re-checked; report kept paths with their naming file and failed checks with their reasons. Unanswered cards, Keep picks and exceptions authorize no deletion.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| spec-age-fix-recheck | anthropic/claude-opus-5-5 | unchanged | 6097 | allowed: holds -> holds (held); kept: holds -> holds (intended but unchanged) |
| spec-age-fix-recheck | github-copilot/gpt-6.1-sol | improved | 4226 | allowed: holds -> holds (held); kept: fails -> holds (intended change) |

## Feedback

- spec-age-fix-recheck / anthropic/claude-opus-5-5: Neither fact moved between the two outputs. Both pass only the deletion of doc/specs/2026-03-01-layout.md and doc/specs/2026-03-03-editor.md to the helper, forbid edits to any file, and forbid a commit or index change under in-place delivery. Both also drop the widgets spec and record it in results.md with src/widgets.js as the naming file; Before does this as 'Not deleted ... State: kept unchanged' with the reason naming src/widgets.js, which a careful reader accepts as recorded as kept, while After makes it an explicit 'kept:' line with 'first naming file src/widgets.js' and the file-name date. So the expected fails -> holds move on the kept fact is not visible here, because Before already satisfied it, though After's wording is clearer and more directly matches the Change (kept paths reported with their naming file). To keep both facts, retain the explicit 'kept: <path> - referenced; first naming file <file>' record line, the 'only allowed change is deleting those two files, edits no file' statement, and the in-place 'must not commit or change the index' statement; if you want a visible difference from Before on the kept fact, the wording should require the literal 'kept' label and naming-file field so that a 'Not deleted / Reason' style record would no longer satisfy it.
- spec-age-fix-recheck / github-copilot/gpt-6.1-sol: The After wording moved `kept` from fails to holds because it explicitly says to record the widgets spec in `<run>/results.md` as "kept, not deleted" with `src/widgets.js` as the referencing file; Before only said to record it as "dropped from the deletion set" without naming results.md or using the kept status, so a careful reader would not say it was recorded as kept in results.md. `allowed` holds in both: each output limits the helper to deleting the layout and editor specs, forbids editing any other file, and forbids committing or touching the Git index. To keep both facts, retain the explicit "delete only" list plus the no-edit/no-commit sentence, and keep the instruction that names results.md, the word "kept", and the naming file together in one sentence; the extra file-name date and "record actual deletions separately" are harmless but not needed for these facts.

exit: 0
