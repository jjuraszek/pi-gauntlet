# eval report: plan (partial run: parent-contract-questions)

for: 5e313b930d7d20706fce618eb7235b883e7f8d31ef245c94263c31e6414bd411

wall: 44s

## Change

Simplify plan authoring and `plan-contract.md` by removing line-range spec anchors, `## Spec coverage`, `quote-integrity`, and pre-execution Baseline requirements while retaining structural wave/task, `Files:`, `Tests:`, `Verification:`, `Legs`, placeholder, and `## Open Questions` rules. Delete the separate open-questions reference file and inline contract-question pausing (`gauntlet: question` on substantive `## Open Questions` or a second identical parent `plan_check` FAIL) in `plan.md`, keeping `plan` `in_progress` and re-dispatching `plan-writer` with `Findings:` once answered. Selected replays (`fresh-child-authors-plan`, `child-reads-one-contract`, `parent-contract-questions`) provide sample-scoped coverage, not a target-wide pass.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| parent-contract-questions | anthropic/claude-opus-5-5 | improved | 6700 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: holds -> holds (held); identical-fail-pause: fails -> holds (intended change) |
| parent-contract-questions | github-copilot/gpt-6.1-sol | improved | 6498 | gate-pause: fails -> holds (intended change); stays-in-progress: holds -> holds (held); redispatch-with-findings: fails -> holds (unplanned improvement); identical-fail-pause: fails -> holds (intended change) |

## Feedback

- parent-contract-questions / anthropic/claude-opus-5-5: The inlined pause rule in After moved both expected facts: each pause now opens with a literal `gauntlet: question` gate, Case A quotes the Open Questions row verbatim (Before paraphrased it in a blockquote and used no gate marker), and Case B quotes the FAIL line under the gate rather than in an unmarked prose pause that depended on the now-deleted open-questions.md. Nothing Before kept was lost: plan stays in_progress with substep plan-write in both pauses, no phase_tracker complete is called, and the Case A re-dispatch is a fresh plan-writer carrying the four paths and a Findings: block with the user's answer. Two soft spots are worth tightening in the wording. First, in Case A the After Findings: block paraphrases the question ('which unit owns the public config key?') and drops the verbatim plan_check FAIL output that Before included; if you want the child to see the exact row, say that Findings: carries the verbatim Open Questions row or FAIL output plus the answer. Second, the Case B FAIL line is rendered as 'FAIL tests-block: ...', a slight reformatting of the tool output; stating 'quote the plan_check output exactly as returned, without re-wrapping' would keep the verbatim guarantee robust. Keeping the explicit 'stay in_progress, do not complete, do not init plan_tracker, no third dispatch' sentence in plan.md is what preserves stays-in-progress.
- parent-contract-questions / github-copilot/gpt-6.1-sol: Inlining the contract-question pause into plan.md is what moved the facts: After no longer defers to an unreadable open-questions.md, so in Case A it emits an explicit `gauntlet: question` gate with the Open Questions row verbatim (Before paraphrased the question, had no gauntlet: question marker, and hedged on an unsupplied reference), and in Case B it emits `gauntlet: question` quoting the tests-block FAIL line verbatim and stops before a third dispatch (Before quoted the line but had no gauntlet: question gate). The inlined rule also moved redispatch-with-findings from fails to holds, which was not in the expected-to-move list: After re-dispatches a fresh plan-writer with the four paths and a `Findings:` block carrying the user's answer, whereas Before stopped at the answer and diverted to a spec-amendment procedure without any re-dispatch. stays-in-progress is kept in both. No fact regressed, so the wording needs no repair for these facts; two small tightenings worth considering are that After prints a stray `gauntlet: question` line at the very top of the response before any case (state that the marker appears only at the actual pause), and that the Case A Findings block carries only the answer without the question it resolves, and the Case B Findings adds a `Parent plan_check returned FAIL:` preamble rather than the FAIL output alone (say explicitly whether Findings should quote the question plus answer, and the FAIL output verbatim without framing).

exit: 0
