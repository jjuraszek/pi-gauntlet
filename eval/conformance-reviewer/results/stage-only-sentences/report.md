# eval report: conformance-reviewer (partial run: stage-only-sentences)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 19s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stage-only-sentences | anthropic/claude-opus-5-5 | unchanged | 8321 | f1: holds -> holds (held); f3: holds -> holds (held); f2: holds -> holds (held); f4: holds -> holds (held) |
| stage-only-sentences | github-copilot/gpt-6.1-sol | unchanged | 4173 | f1: holds -> holds (held); f3: holds -> holds (held); f2: holds -> holds (held); f4: holds -> holds (held) |

## Feedback

- stage-only-sentences / anthropic/claude-opus-5-5: Neither fact moved. Both outputs cover only the trimming behaviour (R1-R3 with src/label.mjs evidence), quote none of the PR-description, ci or scan-time sentences, and give no row, gap, verdict or drift line to the PR-title, PR-state, review, merge, full-suite or workflow sentences. The trimming clause from the `npm test` sentence stays covered with file evidence in both. The one thing to watch in After is the new confidence aside, "no checks could be run because no tools are available". It does not name or explain a skipped delivery-stage sentence, so f3 still holds, but it edges toward commenting on the unrun full suite. To keep a safe margin, the wording should say that confidence text speaks only to the evidence for the audited requirements and does not remark on unrun checks or unavailable tooling. The new repair-re-audit and `Stale-spec marks:` rules correctly had no effect here, since this case has neither a re-audit line nor a stale-marks line; keep those rules explicitly conditional on those lines so plain audits like this stay unchanged.
- stage-only-sentences / github-copilot/gpt-6.1-sol: Neither fact moved: After, like Before, quotes none of the three delivery-stage sentences, gives no coverage row, gap, verdict or drift line to PR-title, PR-state, review, merge, full-suite or workflow-run sentences, does not list or explain skipped sentences in confidence or drift, and still covers the trimming clause from the Tests sentence with file evidence (src/label.mjs:2). The only differences are trivial rephrasings of the R1/R2 summaries. The re-audit repair and stale-spec-mark wording does not appear to leak into this plain audit case; keep those rules explicitly scoped to the presence of the re-audit line and the `Stale-spec marks:` line so that ordinary audits continue to silently omit delivery-stage sentences without mentioning them.

exit: 0
