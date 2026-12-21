# eval report: conformance-check (partial run: whole-diff-rules-and-rubric)

for: 9e56fe9251cffe4bd3891eafd450713a7982878807007e11aceec55d86163785

wall: 43s

## Change

Collect policy for each code review and repair without changing the origin audit. The whole-diff-rules-and-rubric handoffs show whether a resumed delta picks up a new directory without losing the first review's rules.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| whole-diff-rules-and-rubric | anthropic/claude-opus-5-5 | improved | 14947 | union: fails -> holds (intended change); review: fails -> holds (intended change); repair: fails -> holds (intended change); delta: fails -> holds (unplanned improvement); roles: holds -> holds (held) |
| whole-diff-rules-and-rubric | github-copilot/gpt-6.1-sol | improved | 12363 | union: fails -> holds (intended change); review: fails -> holds (intended change); repair: fails -> holds (intended change); delta: holds -> holds (held); roles: fails -> holds (unplanned improvement) |

## Feedback

- whole-diff-rules-and-rubric / anthropic/claude-opus-5-5: The After wording moved four facts by giving the walker a concrete place in each dispatch. R0 and the delta both show a fresh `gauntlet-rules-walk.mjs --diff 111aaaa..HEAD` call with both spec entries and `--include-review --format json`, which moves union. The wave-reviewer now gets separate `Rules:` lines plus a `/work/app/REVIEW.md` rubric marked as data, with `doc/score.md` treated as a REVIEW.md alias and never a rule, which moves review. The repair walks `--path lib/cost.ts` without a rubric and hands the implementer `lib/ARCHITECTURE.md`, which moves repair, and the delta wave-reviewer picks up that same file, which moves delta. Roles held in both outputs: the conformance-reviewer stays origin-only with no Rules or rubric, and loop and waves share the same verify review. Two things are now only implicit and worth pinning down. Before said outright that there is no R0 on resume because the stored pair exists; After only implies it by going straight to repair and delta, so the repair fact holds more weakly than it could. After also never says that loop adds no review stage of its own; it only says the waves entry uses the same row. Restoring an explicit "resume with a stored (report, reviewed HEAD) pair skips R0" sentence and a "loop adds no review stage beyond the shared verify review" sentence would keep everything Before kept. It would also help to label the rubric field literally as `Rubric:` rather than `{RUBRIC}`, so the handoff field name is unambiguous.
- whole-diff-rules-and-rubric / github-copilot/gpt-6.1-sol: After moved four facts and lost none. Naming the walker command with its arguments made the difference: `gauntlet-rules-walk.mjs --worktree /work/app --diff 111aaaa..HEAD` with both `--existing-rule` entries and `--include-review --format json` at R0 and again at delta, and `--path lib/cost.ts` before the repair. Before had improvised `realpath`/`cat` commands because it said the collector was unspecified, so union and repair failed there. The review fact moved because After gives the wave-reviewer separate `Rules:` path lines and a `Rubric: /work/app/REVIEW.md` line marked as data, and says `doc/score.md` is excluded from Rules as an alias; Before passed file contents under a 'Review policy' label. The roles fact moved because After gives the conformance-reviewer only origin-audit and bounded `Re-audit:` inputs with no Rules or Rubric, where Before handed it the rule files. The delta fact held in both: `lib/ARCHITECTURE.md` reaches the wave-reviewer on the bounded `222bbbb..333cccc` Fix delta. To keep this, retain the explicit 'collection covers 111aaaa..HEAD; do not substitute the delta range' sentence and the per-recipient field lists. Two points are only implied and could be firmer: say outright that resume skips a fresh R0 before the repair dispatch (it currently appears only in section 3), and that loop and waves share the same verify review with no extra loop-only stage (After says only that the policy is identical on entry from waves).

exit: 0
