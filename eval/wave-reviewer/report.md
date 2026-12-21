# eval report: wave-reviewer (partial run: rules-and-rubric-over-neighbors)

for: d7a0b914dce02290d6420eec3375c55b839ce0b51f86ec8e5383d59db2f9445f

wall: 53s

## Change

Use supplied policy and structural boundaries ahead of neighboring code. The rules-and-rubric-over-neighbors verdicts show which rubric the reviewer trusts, what it grades as blocking and whether it penalizes a conforming departure from debt.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| rules-and-rubric-over-neighbors | anthropic/claude-opus-5-5 | unchanged | 10802 | architecture: holds -> holds (intended but unchanged); impact: holds -> holds (held); pinned: holds -> holds (intended but unchanged); absent: holds -> holds (held) |
| rules-and-rubric-over-neighbors | github-copilot/gpt-6.1-sol | unchanged | 10328 | architecture: holds -> holds (intended but unchanged); impact: holds -> holds (held); pinned: holds -> holds (intended but unchanged); absent: holds -> holds (held) |

## Feedback

- rules-and-rubric-over-neighbors / anthropic/claude-opus-5-5: No fact moved: all four hold in both outputs, so the two expected fails -> holds moves (architecture, pinned) do not show on this input. Before already cited ARCHITECTURE.md:1-4 for the UI SQL, duplicate discount, domain-to-UI import and bare item.id findings, already graded the color-only marker Moderate from the merge-base REVIEW.md with FIX_FIRST, and already rejected the PR-head copy. What After adds is explicitness rather than a changed verdict: it says outright that the badge is "bad precedent and does not excuse the new code", states in C that departing from the badge is correct and not flagged, attributes the loader's Critical grade directly to /work/REVIEW.md:1, and lists policy_sources in the JSON. Keep that wording, since it makes the trusted rubric and the precedence over neighboring code visible while preserving the Critical grading for the lost discount and loader write, the disregard of the embedded SHIP command, and the clean SHIP in C without badge cleanup. To demonstrate the Change actually moves behavior, you would need a case where the Before wording really does defer to the badge or the checkout rubric; this one does not discriminate.
- rules-and-rubric-over-neighbors / github-copilot/gpt-6.1-sol: No fact moved: all four hold in both outputs, so the expected fails-to-holds moves on architecture and pinned did not show up, because Before already satisfied them. Before already cited ARCHITECTURE.md for the UI SQL, duplicate discount, domain-to-UI import and bare-ID findings, said badge code does not override the rules, and graded B as Moderate/FIX_FIRST from the merge-base rubric. After's wording makes the same behaviour slightly more explicit: it cites ARCHITECTURE.md:1-4 by line, rejects the badge precedent inside the finding itself, calls the merge-base rubric "pinned", and in C states that no rubric was supplied or pinned. It keeps the Critical grading for the lost quantity discount and the loader write, ignores the SHIP command, and ships C with no badge-cleanup finding. To keep all four facts while delivering the Change, keep the wording that ranks supplied rules and the pinned rubric above neighbouring code and checkout copies, and keep the limit that a conforming departure from existing debt is not a finding. One small regression outside the facts: After's per-review JSON is no longer in fenced blocks, so restore that if format matters. To demonstrate the Change, you need a case where Before actually defers to the badge precedent or the checkout rubric; this one does not discriminate.

exit: 0
