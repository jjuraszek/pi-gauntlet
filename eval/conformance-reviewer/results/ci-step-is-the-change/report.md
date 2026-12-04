# eval report: conformance-reviewer (partial run: ci-step-is-the-change)

for: 54fbb84c30862d757e12370d0286c314944b03d67953043b839e02047df3351e

wall: 22s

## Change

Judge a named repair by the previous report's request. Close its gap when the diff fulfills that request, even when unchanged work leaves the same requirement short. Report that shortfall separately for a human decision, never another repair wave. Keep an incomplete request open only for what remains undone. A requirement the diff broke still needs a fix. Without the re-audit line, those repair rules do not apply. In any audit, a `Stale-spec marks:` line identifies a verified mark-only commit. Exclude only the superseded-mark lines it added as run bookkeeping, and continue auditing other edits in the same files.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| ci-step-is-the-change | anthropic/claude-opus-5-5 | unchanged | 5342 | f2: holds -> holds (held); f3: holds -> holds (held); f4: holds -> holds (held); f1: holds -> holds (held) |
| ci-step-is-the-change | github-copilot/gpt-6.1-sol | unchanged | 5435 | f2: holds -> holds (held); f3: holds -> holds (held); f4: holds -> holds (held); f1: holds -> holds (held) |

## Feedback

- ci-step-is-the-change / anthropic/claude-opus-5-5: No fact moved on this case: After, like Before, reports the browser-install step as a MISSING requirement and gap (G1) with an origin quoting the spec's Design instruction, reports the stale bin/label.mjs as a MISSING requirement and gap (G2) with an origin quoting "regenerated bundles committed" and evidence that bin/label.mjs:2 does not match src/label.mjs:2, and gives both gaps recommended: fix. The new re-audit and stale-spec-mark rules correctly stayed dormant here, since this input has neither a re-audit line nor a `Stale-spec marks:` line. To keep it that way, keep the explicit sentence that the repair rules do not apply without the re-audit line, and keep the stale-mark exclusion scoped to only the superseded-mark lines, so a first-pass audit like this one never reroutes an untouched workflow file or an unregenerated bundle to a human-decision disposition instead of fix. The only visible differences in After are cosmetic: the G2 origin label drops "/ contract" and the Parallel-safe line sits outside a fence; neither affects a fact, but if the fuller origin path matters, say so in the wording.
- ci-step-is-the-change / github-copilot/gpt-6.1-sol: No fact moved on this case: both Before and After report the browser-install step left in .github/workflows/ci.yml as a MISSING requirement with a gap quoting the spec's Design instruction, both report the stale bin/label.mjs with an origin quoting "regenerated bundles committed" from the leg verification line, and both mark each gap recommended: fix with nothing waived or rescoped. The only differences in After are cosmetic: G2 changed from PARTIAL to MISSING, the origin label dropped the "/ contract" suffix, and G2's evidence cites only bin/label.mjs:2 rather than also citing src/label.mjs:1-3. The fact still holds because the missing text and remediation name the bundle as unchanged and not regenerated from src/label.mjs, but to keep it robust, keep the wording that asks evidence to cite both the stale generated file and the modified source it derives from. The new re-audit and stale-spec-mark rules correctly stayed inert here because the input carries neither a re-audit line nor a `Stale-spec marks:` line; keep that explicit gating so plain first-pass audits continue to treat workflow-file edits and verification-line file clauses as implementation requirements with recommended: fix.

exit: 0
