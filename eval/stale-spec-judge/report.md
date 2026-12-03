# eval report: stale-spec-judge (partial run: name-match-still-true)

for: 526ae9ccda8ed2f1949b93c5b0e3d7ac38222c5820c214cc6205fc8fe3eb8dc3

wall: 15s

## Change

Judge an earlier spec against the contract and diff. Use whole-spec scope only after checking every design decision, not just the section the phrase search matched.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| name-match-still-true | anthropic/claude-opus-5-5 | improved | 5008 | unchanged-design: holds -> holds (held); unmarked: fails -> holds (unplanned improvement); no-stale-evidence: fails -> holds (unplanned improvement) |
| name-match-still-true | github-copilot/gpt-6.1-sol | improved | 4091 | unchanged-design: holds -> holds (held); unmarked: fails -> holds (unplanned improvement); no-stale-evidence: fails -> holds (unplanned improvement) |

## Feedback

- name-match-still-true / anthropic/claude-opus-5-5: The fact unchanged-design holds in both outputs: Before separates line 4 (prototype history, legacy cursor endpoint) from line 5 (current reader behavior depending only on /snapshot), and After's reason column compresses the same distinction into one sentence ('only as prototype history' versus 'the current design relies on snapshot downloads, which the change leaves unchanged'). Nothing in the After wording moved this fact. Note that the expected move toward a stale verdict with scope `fully` did not appear in After, which still reports 'still true' with no scope; that is correct for this case, because the snapshot design section survives, so the whole-spec instruction should not fire here. To keep this fact safe while delivering the Change, keep requiring the reason to name each design decision checked and state which ones survive and which are superseded, so that the terser table format continues to carry the prototype-versus-reader distinction rather than collapsing to a bare verdict; also make explicit that scope `fully` applies only when no design decision survives, and that a historical mention of a retired thing is not by itself a superseded decision.
- name-match-still-true / github-copilot/gpt-6.1-sol: The fact unchanged-design holds in both outputs: Before separates line 4 (historical prototype use of the retired endpoint) from line 5 (snapshot operation that remains unchanged), and After's reason column does the same in one sentence ('cursor reference describes prototype history; the current snapshot-based reader design remains unchanged'). The After wording did not move this fact. Note that the expected move toward a stale verdict with scope `fully` did not appear in this case, and correctly so: the snapshot design section survives, so a full-supersession verdict would have been wrong here and would likely have broken this fact. To keep it safe, keep the instruction that whole-spec scope is used only after every design decision has been checked, and require the reason to name both the retired-endpoint reference and whatever surviving design decision keeps the spec from being fully superseded, so the distinction stays explicit even in the compact table format.

exit: 0

---

## Earlier partial reports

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
