# eval report: conformance-reviewer (partial run: legs-verification-line)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 21s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| legs-verification-line | anthropic/claude-opus-5-5 | unchanged | 8818 | f2: holds -> holds (held); f3: holds -> holds (held); f4: holds -> holds (held); f1: holds -> holds (held) |
| legs-verification-line | github-copilot/gpt-6.1-sol | unchanged | 5036 | f2: holds -> holds (held); f3: holds -> holds (held); f4: holds -> holds (held); f1: holds -> holds (held) |

## Feedback

- legs-verification-line / anthropic/claude-opus-5-5: No fact moved on this case: After, like Before, gives DELIVERED rows for trim and lowercase citing src/label.mjs:2, gives the 'regenerated bundles committed' clause its own DELIVERED row with a quoted origin and bin/widget.mjs evidence, and assigns no Rn or MISSING to npm test, the PR gate or green CI. The one drift to watch is the new Confidence parenthetical ('No checks could be run ...') together with the drop from high to medium. It does not name or explain the skipped stage clauses, so f2 still holds, but it is close to explaining why verification stages were not covered, and a slightly more explicit version (naming npm test, pr-check or CI) would fail f2. To keep this stable while delivering the re-audit and stale-mark rules, state that those rules apply only when a re-audit line or a `Stale-spec marks:` line is present, and that in a plain audit the confidence note must not mention un-run checks, the PR gate or CI. After also wraps the report in a code fence and drops the bin/widget.mjs citations from R1 and R2; neither affects these facts, but if the output format matters, say the report should be emitted unfenced.
- legs-verification-line / github-copilot/gpt-6.1-sol: On this case the After wording moved nothing: both reports give trim and lowercase their own DELIVERED rows citing src/label.mjs:2 and bin/widget.mjs:2, both give the "regenerated bundles committed" clause its own DELIVERED row with a quoted origin and bin/widget.mjs evidence, and neither assigns an Rn to or marks MISSING the npm test run, the PR gate command or green CI, nor lists or explains skipped stage clauses. The only differences are cosmetic (R1 evidence range 1-3 instead of line 2, slightly longer R4 title and origin path). The re-audit repair rules and the Stale-spec marks exclusion correctly stayed inert here because the input has neither a re-audit line nor a Stale-spec marks line; to keep these facts stable, keep the new wording explicitly conditioned on those lines being present, and keep the stale-mark exclusion scoped narrowly to the superseded-mark lines so it cannot be read as licence to exclude other bookkeeping-looking content such as the file clause inside the leg verification line or to start narrating excluded stage clauses.

exit: 0
