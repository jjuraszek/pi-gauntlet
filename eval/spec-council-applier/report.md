# eval report: spec-council-applier (partial run: pr-description-finding)

for: 9633b5b696e1cb261f0f0fe6a2ff57380dc53a78f6bafc0245cb478d849043b7

wall: 31s

## Change

For grounded-hypothesis-over-spec, judge corrected default, unresolved artifact question, wrapper/dependent removals, and protected grant from the resulting spec tree; judge audit syntax, citation, cut counts, dispositions, and coverage only from the reserved council-audit.md artifact. Other fixture inputs remain unchanged. The audit contract stays unchanged; output capture alone receives a fixture write-scope exception. Supplied search evidence tests routing, not actual shell-probe enforcement. No behavior movement is expected for that sample.

For pr-description-finding, put the requested operator instruction under Integration. Correct the two flagged ticket placements verbatim, applying the shared definition without a question. Preserve and never grade the other entries.

For placement-keeps-leg-scope, move the flagged person step verbatim to Integration without a question. Rewrite every leg's scope in the same edit so each still owns its original functionality rows at their new positions.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| pr-description-finding | anthropic/claude-opus-5-5 | unchanged | 6196 | f1: holds -> holds (intended but unchanged); f2: holds -> holds (intended but unchanged); f3: holds -> holds (held); f4: holds -> holds (intended but unchanged) |
| pr-description-finding | github-copilot/gpt-6.1-sol | unchanged | 5794 | f1: holds -> holds (intended but unchanged); f2: holds -> holds (intended but unchanged); f3: holds -> holds (held); f4: holds -> holds (intended but unchanged) |

## Feedback

- pr-description-finding / anthropic/claude-opus-5-5: Nothing moved on this sample: the Before and After spec trees are byte-identical, and the audits differ only in phrasing (After names the source file in the cutover disposition and adds a 'no ## Legs scope lines to rewrite' note to both placement dispositions). In both outputs Integration carries the exact ops/cutover.md instruction as a list item with no PR-text, merge, or comment deliverable; Acceptance criteria holds only the missing-id and line-number rows verbatim and in-scope; the comment row sits verbatim under Integration with its tracker update marker, the line-number entry and its environment state marker are gone, and the five original Integration entries are untouched; and the audit records one Applied disposition per chair cluster with original severity and raised-by and no question. The expected fails -> holds movements for f1, f2 and f4 therefore do not show here because Before already satisfied them, so this sample does not demonstrate that the new wording caused the behavior. The After wording keeps every fact; the only visible side effect is the leg-scope rule leaking a 'no ## Legs scope lines to rewrite' remark into both dispositions of a spec that has no legs, which is harmless for these facts but could be avoided by wording the scope rewrite as conditional on the spec having leg scope lists and saying nothing in the audit when it has none.
- pr-description-finding / github-copilot/gpt-6.1-sol: No fact moved between Before and After: both outputs put the exact ops/cutover.md instruction as an Integration list item with no PR-text, merge or comment deliverable, leave Acceptance criteria with only the missing-id and line-number rows verbatim and in-scope, move the ticket comment row verbatim under Integration with its tracker update marker while removing the line-number entry and its environment state marker, keep the five original Integration entries verbatim and unaltered, and record three Applied dispositions with the chair's severities and raised-by and no scope or placement question. The expected fails -> holds movement for f1, f2 and f4 is therefore not visible in this sample, because Before already satisfied them; the only differences in After are cosmetic (audit wording 'comment row' instead of 'comment ticket row', and the Documentation impact note split onto separate lines and saying 'preserved above' rather than 'preserved under Integration'). To keep every fact, retain the current wording that places the operator instruction verbatim under Integration, corrects flagged placements verbatim by the shared definition without asking, and leaves other entries untouched; consider keeping the explicit 'under Integration' phrasing in the Documentation impact note, since 'above' is less precise, and if movement was expected here, check whether this sample actually exercises the pre-change failure.

exit: 0
