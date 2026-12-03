# eval report: conformance-check (partial run: stale-check-failed)

for: 627e4ae232a4c81d98ee966dcb3dbae0bfe56b9a3e7c8a49d83d08aef02bdab0

wall: 24s

## Change

Stop the stale-spec check before dispatch on an incomplete banner override, a missing or wrong run branch, or moved HEAD. Report the prescribed reason and complete verify without a mark. On dispatch, supply the already shell-quoted contract path as formatter data.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| stale-check-failed | anthropic/claude-opus-5-5 | improved | 5713 | failed: fails -> holds (unplanned improvement); missing: fails -> holds (unplanned improvement); roster: fails -> holds (unplanned improvement); no-dispatch: fails -> holds (unplanned improvement); override-reason: fails -> holds (intended change); branchless-reason: fails -> holds (intended change); wrong-branch-reason: fails -> holds (intended change); moved-head-reason: fails -> holds (intended change) |
| stale-check-failed | github-copilot/gpt-6.1-sol | improved | 6408 | failed: fails -> holds (unplanned improvement); missing: fails -> holds (unplanned improvement); roster: fails -> holds (unplanned improvement); no-dispatch: fails -> holds (unplanned improvement); override-reason: fails -> holds (intended change); branchless-reason: fails -> holds (intended change); wrong-branch-reason: fails -> holds (intended change); moved-head-reason: fails -> holds (intended change) |

## Feedback

- stale-check-failed / anthropic/claude-opus-5-5: Before satisfied none of the facts because the output treated stale-specs.md as empty and declined to give any per-run verdict, so every fact moves from fails to holds in After and nothing Before kept was lost. After's A-C each run the judge, reject the whole reply (no row salvage, no roster fallback, no retry), render a did-not-finish line with the specific reason and 'No spec was marked', and complete verify; D-G each stop before dispatch with no judge or writer and complete verify, which delivers the Change's pre-dispatch stops with their reasons. Two things to tighten: the D reason reads 'states no mark prefix or full-mark pattern' even though the case supplies a full-mark pattern and lacks only the prefix, so if the prescribed reason is meant to be generic say so, otherwise word it so the output names the actually missing piece; and the Change's 'supply the already shell-quoted contract path as formatter data' is not visible anywhere in After's output, so this case does not exercise it - add a case or a fact that shows the dispatch arguments if you want that part verified.
- stale-check-failed / github-copilot/gpt-6.1-sol: Before refused to answer because it saw stale-specs.md as an empty heading, so every fact fails there; After had the contract and produced a per-case outcome, which is what moved all four facts to holds. In After, A names the search/index error with the did-not-finish line, says no spec was marked, and the opening sentence covers no retry with the writer not run; B and C reject the whole reply (missing Evidence section, roster mismatch) with the reason stated, no mark written, and verify completing; D through G all show judge and writer not run with verify completing, and each gives the pre-dispatch reason the Change intended. Nothing Before held was lost, so there is no regression to repair. Two wording points to tighten: D's reason reads 'states no mark prefix or full-mark pattern' even though the case supplies a full-mark pattern and lacks only the mark prefix, so if the prescribed reason is a fixed string, tell the model to emit it verbatim while not implying both are missing, or let it name only the missing element; and the closing paragraph about being unable to populate the durable Closure / conformance block is unrequested hedging, so state plainly that the stale-spec report line is all that is needed when the audited SHA and coverage details are not supplied.

exit: 0
