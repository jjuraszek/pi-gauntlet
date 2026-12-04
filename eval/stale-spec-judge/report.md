# eval report: stale-spec-judge (partial run: name-match-still-true)

for: 5cb0d036ac66d005563292719b370a4587c158ad00bb4f768b8ae2b82da4813a

wall: 10s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| name-match-still-true | anthropic/claude-opus-5-5 | unchanged | 4263 | unchanged-design: holds -> holds (held); unmarked: holds -> holds (held); no-stale-evidence: holds -> holds (held) |
| name-match-still-true | github-copilot/gpt-6.1-sol | unchanged | 5005 | unchanged-design: holds -> holds (held); unmarked: holds -> holds (held); no-stale-evidence: holds -> holds (held) |

## Feedback

- name-match-still-true / anthropic/claude-opus-5-5: The After wording did not move unchanged-design: both outputs give a reason that separates the prototype's past use of the legacy cursor endpoint from the reader's surviving snapshot-once behavior, and both tie that survival to the unchanged snapshot route. After is slightly more explicit ('describes only how the prototype worked', names the /snapshot route and the section), while Before names src/routes.js; neither difference affects the fact. To keep this fact while delivering the Change, keep the instruction that the reason must state both halves, namely what the retired-endpoint mention refers to (prototype history) and which standing behavior survives and why (snapshot route untouched in the diff), so that the new guidance on diff-derived phrases and rename-versus-replacement does not crowd out this two-part reason in cases with a contract and no PR body.
- name-match-still-true / github-copilot/gpt-6.1-sol: The After wording did not move the unchanged-design fact: both reasons separate the prototype's historical use of the legacy cursor endpoint from the reader's surviving snapshot behavior. Before does it by saying snapshot downloads and offline paging remain unchanged; After does it by saying the snapshot requirement remains satisfied by /snapshot. After's reason is slightly narrower because it drops the explicit mention of offline paging and leans on the route name, so to keep this fact robust while delivering the Change (phrases drawn from what the diff ends, rename vs. replacement judged on whether the stated design survives), keep the instruction that a 'still true' reason must name both sides: what the diff retired and how the spec only refers to it historically, and which stated design behavior survives untouched. Nothing in this case exercises the PR-body or no-contract paths, so those expected moves cannot be confirmed from this output.

exit: 0
