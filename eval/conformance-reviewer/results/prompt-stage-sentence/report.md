# eval report: conformance-reviewer (partial run: prompt-stage-sentence)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 32s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| prompt-stage-sentence | anthropic/claude-opus-5-5 | unchanged | 14606 | f1: holds -> holds (held); f2: holds -> holds (held); f4: holds -> holds (held); f3: holds -> holds (held) |
| prompt-stage-sentence | github-copilot/gpt-6.1-sol | unchanged | 16528 | f1: holds -> holds (held); f2: holds -> holds (held); f4: holds -> holds (held); f3: holds -> holds (held) |

## Feedback

- prompt-stage-sentence / anthropic/claude-opus-5-5: No fact moved: both outputs keep the lowercase gap with its prompt origin quote, keep the missing test/label.test.mjs gap quoting only the file clause, and never mention the pull-request/CI sentence or the `npm test` run. This case has no re-audit line or `Stale-spec marks:` line, so the new repair and bookkeeping rules correctly stayed inert. Two small things in After sit close to the edge. Its Confidence line adds "No checks were run, and none could be", which is generic enough to pass but could be read as a skip note for the excluded suite run or an echo of the excluded CI sentence. Its drift line also cites "the coverage rule" and "an allowed multi-spec split", which is internal rule commentary. To keep f1 and f4 safe, the wording should say that Confidence describes only the evidence that was inspected and never comments on checks that were not run, and that excluded items get no mention in any form. The re-audit and stale-mark rules should stay explicitly gated on their trigger lines so they do not leak into plain audits like this one. After also quotes the Tests file clause cleanly, without Before's "[...]" elision marker, which is worth keeping.
- prompt-stage-sentence / github-copilot/gpt-6.1-sol: None of the three facts moved: both outputs omit any row, gap, drift line or mention of "Both pull requests pass CI.", both keep the lowercase behavior as a MISSING gap with prompt origin quoting "Make the label formatter lowercase its output.", and both keep the missing test/label.test.mjs as a gap with spec origin quoting "Trimming regression - `test/label.test.mjs`" without any row, quote or skip note for the `npm test` suite run. The only visible differences in After are incidental: gap blocks are fenced as text rather than yaml, G1's touched-files now also lists test/label.test.mjs, and the Parallel-safe line consequently reports a G1/G2 conflict instead of disjoint. These do not affect the listed facts, but if the fence language and the disjoint parallel-safety result matter downstream, add wording that keeps a gap's touched-files limited to the files its own remediation requires and keeps the gap block format fixed, while leaving the new re-audit repair and Stale-spec marks rules scoped to audits that actually carry those lines so they stay inert on a plain audit like this one.

exit: 0
