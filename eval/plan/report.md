# eval report: plan (partial run: slice-disposition-tasking)

for: ecbffedf17b763d5e7f4cfaed2be8b3d3c6fcb90e542e2c37ec65dc5739bca7d

wall: 25s

## Change

Allow single-ticket slice plans and task only current shares.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| slice-disposition-tasking | anthropic/claude-opus-5-5 | unchanged | 5776 | scope: holds -> holds (held); tasks: holds -> holds (held) |
| slice-disposition-tasking | github-copilot/gpt-6.1-sol | unchanged | 5607 | scope: holds -> holds (held); tasks: holds -> holds (held) |

## Feedback

- slice-disposition-tasking / anthropic/claude-opus-5-5: Both facts hold in both outputs, so the After wording moved neither. On scope, Before proceeds as a single plan with no deployment documentation or extra ticket demanded, and After does the same while explicitly stating that the single-ticket slice needs no `# shared` `## deployment` section. On tasks, both outputs contain one task whose test and implementation cover only `read(id)` returning label and count, both leave `load` unchanged, and both mention the existing loading test only as a baseline that still passes rather than re-testing or re-implementing loading; store, email, print, archive and edit get no task in either. After's explicit slice-selection wording (partial rows tasked only for this PR's declared share) delivers the Change cleanly and is worth keeping. Note that the two facts listed under Expected to move (parent-contract-questions/gate-pause and identical-fail-pause) are not among this case's facts and nothing in either output bears on them, since this case has no Open Questions and no plan_check FAIL; this case cannot show that movement. To keep both facts stable, retain the explicit statement that delivered, deferred, deviates and elsewhere rows get no task, and keep the instruction that existing loading is used as a baseline and left unchanged.
- slice-disposition-tasking / github-copilot/gpt-6.1-sol: Neither fact moved: both outputs proceed with the single-ticket slice without demanding deployment documentation or another ticket, and both task only the label-and-count read API with tests limited to those two fields, leaving store, email, print, archive, edit and prior loading untasked (the existing loading test is only rerun as baseline and at green, not rewritten). After states the partial-scope rationale more directly ('this PR's declared partial scope', 'Delivered, deferred, deviating, and elsewhere work receives no task'), which is consistent with the Change. Two small things to watch: After dropped Before's explicit 'Decision' line and the note that the baseline establishes loading coverage rather than new-API coverage, and After's Step 1 derives expected values 'from the existing loading behavior', which a stricter reader could take as edging toward re-exercising loading; keeping wording like 'use the existing fixture's expected label and count' and retaining an explicit in-task statement that only current in-scope shares are tasked would keep both facts safely holding. The expected-to-move facts (parent gate-pause behaviours) are not observable in this case's outputs, so nothing here confirms or refutes them.

exit: 0
