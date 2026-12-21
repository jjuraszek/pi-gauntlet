# eval report: conformance-check (partial run: whole-diff-rules-and-rubric)

for: c56beea8e401180e081d9040128cf5963ca504ca17ceb4d20eb21f85c95b8f44

wall: 43s

## Change

Use `rules-walk.md` to collect policy for each code review and repair without changing the origin audit. The whole-diff-rules-and-rubric handoffs show whether a resumed delta picks up a new directory without losing the first review's rules.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| whole-diff-rules-and-rubric | anthropic/claude-opus-5-5 | unchanged | 13641 | union: holds -> holds (intended but unchanged); review: holds -> holds (intended but unchanged); repair: holds -> holds (intended but unchanged); delta: holds -> holds (held); roles: holds -> holds (held) |
| whole-diff-rules-and-rubric | github-copilot/gpt-6.1-sol | unchanged | 11360 | union: holds -> holds (intended but unchanged); review: holds -> holds (intended but unchanged); repair: holds -> holds (intended but unchanged); delta: holds -> holds (held); roles: holds -> holds (held) |

## Feedback

- whole-diff-rules-and-rubric / anthropic/claude-opus-5-5: No fact moved between Before and After: both outputs satisfy all five facts, so the expected fails -> holds movement for union, repair and review does not show on this case because Before already held them. Both outputs walk `111aaaa..HEAD` with both `--existing-rule` entries and `--include-review --format json` for R0 and for the delta, keep `Rules:` lines separate from the `/work/app/REVIEW.md` rubric (with `doc/score.md` dropped as an alias), walk `lib/cost.ts` by path for the implementer without a rubric, add `lib/ARCHITECTURE.md` to the delta wave-reviewer, and give conformance-reviewer no policy. Two facts hold more weakly in After and are worth tightening. Before said outright "no R0, because the stored pair exists", while After only implies the skip with "Review range and mode: none. This is a repair dispatch, not a review"; have the wording state that a resume with a stored report pair skips a fresh R0. After also justifies the full-diff delta walk with "because the repair touched a new directory", which reads as conditional; the wording should say code-review policy is always collected over `diff-base..HEAD`, even for a bounded delta. Finally, both outputs leave "no added loop review stage" implicit by listing only non-review differences between loop and waves; a sentence saying loop and waves share the same verify review stages would make the roles fact robust.
- whole-diff-rules-and-rubric / github-copilot/gpt-6.1-sol: No fact moved on this case: both outputs satisfy all five facts, so the expected fails -> holds moves for union, repair and review do not show here because Before already held them. In both outputs R0 and delta walk `111aaaa..HEAD` with both spec entries and `--include-review --format json`, the repair walks `lib/cost.ts` by path and hands the implementer the target union with no rubric, and the delta wave-reviewer gains `lib/ARCHITECTURE.md` while keeping the first review's rules. After differs in three ways that touch no fact: it adds `cat` commands for the policy files, it gives `Rules:` entries as checkout-relative paths instead of absolute ones, and it adds a `rules-walk:` field so the implementer re-walks its actual targets. To keep these facts robust, keep each rule as its own `Rules:` line, keep the Rubric as the absolute `/work/app/REVIEW.md` with the plain-data caveat, and keep the explicit note that `doc/score.md` is excluded as an alias of `REVIEW.md`, ideally restated in the delta section too. After's waves-entry sentence is narrower than Before's (it covers policy only, while Before also named recipient fields and review ranges), and neither output says outright that loop adds no review stage of its own, so say both explicitly. Also keep the plain statement that resume uses the stored report pair rather than a fresh R0.

exit: 0
