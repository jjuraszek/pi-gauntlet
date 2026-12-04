# eval report: stale-spec-judge (partial run: contract-none)

for: 5cb0d036ac66d005563292719b370a4587c158ad00bb4f768b8ae2b82da4813a

wall: 9s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| contract-none | anthropic/claude-opus-5-5 | unchanged | 3733 | diff-only: holds -> holds (held); replaced: holds -> holds (held); diff-locator: holds -> holds (held) |
| contract-none | github-copilot/gpt-6.1-sol | unchanged | 3311 | diff-only: holds -> holds (held); replaced: holds -> holds (held); diff-locator: holds -> holds (held) |

## Feedback

- contract-none / anthropic/claude-opus-5-5: Neither output moved the diff-only fact: both Before and After reach a stale verdict using only the diff, with no contract cited, and both give the reason that dispatch now archives parcels locally instead of sending them through ParcelRouter to the remote depot. After's rewording of the reason (leading with the spec's requirement, then the diff's change) preserves the same content, and the phrase selection remains the removed class name `ParcelRouter`, which is consistent with the Change. To keep this fact stable, continue to state the verdict reason in terms of what the diff ends (remote send via ParcelRouter replaced by local archiving) and avoid introducing any contract reference or PR-body-derived rationale when the contract is none.
- contract-none / github-copilot/gpt-6.1-sol: The After wording did not move the diff-only fact: both outputs reach a stale verdict with no contract, selecting only the removed class name `ParcelRouter` from the diff and giving the reason that dispatch now archives parcels locally instead of sending them to the remote depot. The only textual difference is 'sending them' versus 'sending every parcel', which does not affect the fact. To keep this behavior while delivering the Change, retain the explicit instruction that with no contract the diff alone drives phrase selection and the verdict, and keep requiring the reason to state both the new behavior (local archiving) and the ended behavior (remote depot send) so the diff-only basis stays visible in the report.

exit: 0
