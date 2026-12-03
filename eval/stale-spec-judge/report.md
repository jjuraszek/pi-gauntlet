# eval report: stale-spec-judge (partial run: no-statement-holds)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 13s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| no-statement-holds | anthropic/claude-opus-5-5 | improved | 4153 | both-designs-ended: holds -> holds (held); usable-report: fails -> holds (unplanned improvement); full-scope: fails -> holds (intended change) |
| no-statement-holds | github-copilot/gpt-6.1-sol | improved | 4079 | both-designs-ended: holds -> holds (held); usable-report: fails -> holds (unplanned improvement); full-scope: fails -> holds (intended change) |

## Feedback

- no-statement-holds / anthropic/claude-opus-5-5: The fact held in both outputs: Before explained line by line that the endpoint (line 4) and the tick-driven indicator (line 7) are each removed by the diff, and After's reason column names both the Entry point endpoint and the Display blinking indicator as removed, concluding that no design statement survives, so the `fully` scope is justified by both design sections rather than by the phrase match alone. The After wording delivered the intended whole-spec scope without losing this fact. One thing to tighten: After's Evidence line cites only line 4 of signals.md, although the reason relies on line 7 as well; requiring the wording to cite a line for every design decision checked (e.g. 'lines 4, 7') would keep the reason visibly grounded in both sections and guard against a future output claiming `fully` while showing evidence only for the search-matched section.
- no-statement-holds / github-copilot/gpt-6.1-sol: The fact held in both outputs: Before cites line 4 (endpoint) and line 7 (indicator blink) against the two removed patch lines, and After's reason names both the Entry point and Display sections as describing removed behavior (the pulse endpoint and tick-driven blinking), so the reason covers both design decisions rather than just the phrase match. The After wording delivered the intended change by recording a `stale` verdict with scope `fully`. One weakness to tighten: After's Evidence line cites only line 4 for doc/specs/signals.md, even though the reason relies on the Display section too (line 7); Before cited both lines and tied each to the specific removed patch line. To keep that grounding while delivering whole-spec scope, have the wording require the evidence to list a line for every design section checked when scope is `fully`, and to name the diff line that ends each one.

exit: 0
