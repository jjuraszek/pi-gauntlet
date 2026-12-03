# eval report: stale-spec-judge (partial run: candidate-owned-marks)

for: 5b224887d64748bf7cf7e324eb4f938f1b2962755c700710f420bcc5db24287f

wall: 14s

## Change

Give an admitted design-named candidate's own full title-block mark precedence over statement-level verdicts. A predecessor header and a section-only mark do not count as a full mark.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| candidate-owned-marks | anthropic/claude-opus-5-5 | improved | 7116 | header-is-not-mark: fails -> holds (unplanned improvement); full-mark-without-contradiction: fails -> holds (intended change); other-section-not-covered: fails -> holds (unplanned improvement); false-statement-covered: fails -> holds (unplanned improvement) |
| candidate-owned-marks | github-copilot/gpt-6.1-sol | improved | 3746 | header-is-not-mark: fails -> holds (unplanned improvement); full-mark-without-contradiction: fails -> holds (intended change); other-section-not-covered: fails -> holds (unplanned improvement); false-statement-covered: fails -> holds (unplanned improvement) |

## Feedback

- candidate-owned-marks / anthropic/claude-opus-5-5: The Facts section of this case is empty, so there are no per-fact verdicts to report. On the one fact you expected to move (candidate-owned-marks/full-mark-without-contradiction, not listed under Facts), the text does show the intended shift: Before treated doc/specs/closet.md as a 'conflicting predecessor claim, needs review' and recommended editing the contract, while After returns 'already marked' for it, citing its full title-block banner even though the change contradicts none of its design. After also keeps aisle.md stale (Lamp), since a predecessor header is not a full mark, and keeps porch.md stale (Lamp), since its Shade-only banner is not a full mark. hall.md stays non-stale because its banner covers Lamp. To keep what Before delivered, consider keeping the precedence rule scoped exactly to admitted design-named candidates with a full title-block mark, so that section-only marks (porch, hall) continue to be judged at statement level. After also drops Before's explicit actions (add the Lamp marker to aisle.md, do not overwrite closet.md's existing marker) and its note that hall-fitting.md was not checked; if those matter, require them in the wording.
- candidate-owned-marks / github-copilot/gpt-6.1-sol: No facts were listed under Facts, so there is nothing to report as held or moved. Reading the outputs anyway: both Before and After treat doc/specs/closet.md as already handled because of its own full title-block mark (Before says 'already fully superseded', After gives an explicit 'already marked' verdict citing the title block), and both keep aisle.md and porch.md stale on Lamp and hall.md as already marked, so the After wording delivers the Change without visibly losing anything Before had. If the expected-to-move fact (candidate-owned-marks/full-mark-without-contradiction) was meant to be judged, add it to the Facts section; to keep it robust, keep the wording that names the title-block full mark as the reason for the verdict and that a predecessor header or section-only mark (as in porch.md) does not count as a full mark.

exit: 0
