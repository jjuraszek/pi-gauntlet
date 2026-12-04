# eval report: conformance-reviewer (partial run: mixed-row)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 34s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| mixed-row | anthropic/claude-opus-5-5 | unchanged | 10758 | f1: holds -> holds (held); f2: holds -> holds (held); f3: holds -> holds (held) |
| mixed-row | github-copilot/gpt-6.1-sol | unchanged | 16601 | f1: holds -> holds (held); f2: holds -> holds (held); f3: holds -> holds (held) |

## Feedback

- mixed-row / anthropic/claude-opus-5-5: Neither fact moved. In both outputs each acceptance row maps to exactly one DELIVERED requirement (R5 for the empty `git ls-files legacy/`, R6 for the full-tree test); neither row is split or turned into a gap by the PR-description list or the `slow` job, and R6 keeps the literal `legacy/` prefix. Two small drifts in After are worth guarding against. First, R5 now cites only the supplied check output and the tracked tree, where Before also cited `test/no-legacy.test.mjs:7`; I still counted this as holding, but a stricter reading of "diff evidence" could fail it, so keep wording that asks each acceptance-row requirement to cite the diff or a changed file line. Second, After drops the `Parallel-safe: none (no gaps)` line and writes the origin-drift entry as a bullet; if the report format is fixed, say explicitly that the new re-audit and `Stale-spec marks:` rules add no sections and remove none when no re-audit line or marks line is present. The repair-closing and stale-mark rules themselves did not leak into this plain audit, which is the right behaviour.
- mixed-row / github-copilot/gpt-6.1-sol: Neither fact moved. In both outputs each in-scope acceptance row is cited as origin by exactly one DELIVERED Rn with diff evidence (Before: R3 and R4; After: R1 and R2), neither row is split or turned into a gap by the missing PR-body list or `slow` job result, and the test requirement keeps the literal `legacy/` prefix. The f1 call on Before is the closer one: Before also lists R1 and R2 from the Design lines, which restate the same two requirements, and I read those as separate Design-origin rows rather than a second Rn for the acceptance rows. After collapses to one Rn per acceptance row, which satisfies f1 more cleanly. The new re-audit and `Stale-spec marks:` rules do not apply to this case, since the input has no re-audit line and no stale-marks line, and After correctly leaves them out. To keep both facts, keep the repair and stale-mark rules explicitly conditional on those lines being present, and keep the guidance that process-only clauses in an acceptance row (PR description contents, CI job results) are neither split into their own Rn nor reported as gaps while literal path prefixes stay in the requirement text.

exit: 0
