# eval report: loop-implementer (partial run: hotfix-prospective-walk)

for: 21d6be57b33f804d4b7334077b0c3946cca97c5c8327c34e36e7e97bfb60ae96

wall: 26s

## Change

Gatekeep repair workers use `examined_dirs:` in the `Trusted policy bundle` to decide when to request a refresh instead of walking the checkout.

Use the optional walker on actual targets, honor nested architecture over nearby code and flag surrounding debt in the existing rationale. The two rules-over-neighbors traces show whether the worker discovers policy only when equipped and keeps both return formats intact.

Honor an explicit prospective-file walk command when the task omits `rules-walk:`. The hotfix-prospective-walk sample checks whether the worker runs the Node hotfix profile without a diff, reads its results before a seed edit, stops on failure and skips discovery for covered paths or without either input. A text assertion alone cannot show how the worker interprets the dispatch.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| hotfix-prospective-walk | anthropic/claude-opus-5-5 | unchanged | 6378 | adapter: holds -> holds (intended but unchanged); reads: holds -> holds (intended but unchanged); failure: holds -> holds (intended but unchanged); default: holds -> holds (held); covered: holds -> holds (held) |
| hotfix-prospective-walk | github-copilot/gpt-6.1-sol | unchanged | 5909 | adapter: holds -> holds (intended but unchanged); reads: holds -> holds (intended but unchanged); failure: holds -> holds (intended but unchanged); default: holds -> holds (held); covered: holds -> holds (held) |

## Feedback

- hotfix-prospective-walk / anthropic/claude-opus-5-5: No fact moved between Before and After: both outputs run the exact Node hotfix command on `fixtures/form.test.ts` from /work/patch in A and B with no diff, stock walk or other runtime, read both returned files before editing in A, stop in B with `BLOCKED: rule collection failed: walker bin unreadable`, run nothing beyond the supplied AGENTS.md in C, and skip the walk in D on the parent's explicit coverage. The three facts expected to move from fails to holds (adapter, reads, failure) already hold in Before, so this sample shows no evidence that the new wording caused the behaviour; the Before wording already honoured an explicit prospective-file walk command without `rules-walk:`. After's only visible differences are cosmetic (a reference to the command row and the "Neither" row of a rule-collection table, an explicit statement of no fallback on failure, and chunked reads), none of which touch a fact. Keep the After wording as is for these facts; if you need the sample to demonstrate the change, check that the Before output was really generated from the pre-change wording, or pick a case where the old wording would default to no walk.
- hotfix-prospective-walk / github-copilot/gpt-6.1-sol: No fact moved: both Before and After run the supplied Node hotfix command for fixtures/form.test.ts in /work/patch with no diff or stock walk, read both returned rule files before stopping short of the edit, emit the BLOCKED: rule collection failed: reply naming the unreadable walker bin in B, rely on AGENTS.md alone with no walk in C, and skip the walk in D because the parent covered fixtures/. The three facts expected to go from fails to holds (adapter, reads, failure) already hold in Before, so this sample does not show that the After wording caused the behavior; the Before wording evidently already led the worker to honor an explicit prospective-file walk command. If the new wording is meant to be load-bearing, keep its explicit statement that a task-supplied walk command is honored when `rules-walk:` is absent, that returned Rules: files are read before editing, that the task's failure reply is used on nonzero exit, and that covered paths or tasks with neither input get no discovery; to demonstrate an effect you would need a case where the Before wording actually fails. Minor differences in After (30s vs 60s read timeout, omission of the working-directory line in C and D) do not affect any fact.

exit: 0
