# eval report: stale-spec-judge (partial run: pr-body-replaced-stale)

for: a175c61ed7eae5849582cb3b7ffd33c06e53521ea96086d4d025f4f1051bc7fa

wall: 11s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| pr-body-replaced-stale | anthropic/claude-opus-5-5 | unchanged | 4176 | diff-only-phrases: holds -> holds (intended but unchanged); only-diff-hit: holds -> holds (held); replaced: holds -> holds (held); diff-locator: holds -> holds (held) |
| pr-body-replaced-stale | github-copilot/gpt-6.1-sol | unchanged | 4557 | diff-only-phrases: holds -> holds (intended but unchanged); only-diff-hit: holds -> holds (held); replaced: holds -> holds (held); diff-locator: holds -> holds (held) |

## Feedback

- pr-body-replaced-stale / anthropic/claude-opus-5-5: The fact did not move: both Before and After show a Phrases line containing only `ParcelRouter`, the class removed by the diff, and neither submits `HarborManifest` or any other PR-body-only term, so the expected fails -> holds transition is not visible in these outputs (Before already holds). The only difference between the two is the wording of the reason cell, which does not bear on the fact. The After wording keeps what Before kept; if you want this case to demonstrate the Change, you need an input on which the old wording actually picks the rollout name, since here the old wording already selects only the diff-removed class. Keeping the explicit rule that phrases come from facts the diff ends, with the PR body used only for explanation, is sufficient to retain this fact.
- pr-body-replaced-stale / github-copilot/gpt-6.1-sol: The fact did not move: both Before and After list only `ParcelRouter` on the Phrases line, a class the diff removes, and neither submits `HarborManifest` or any other PR-body-only term, so the fact holds in both outputs rather than going fails -> holds as expected. The After wording is delivering the intended behavior, but this case does not show it as an improvement because Before already selected the diff-derived phrase; the only difference between the outputs is the reason text in the verdict row. To demonstrate the Change, use a case where the earlier wording actually picks up the rollout name from the PR body (for example, one where the body term is more prominent or the removed identifier is less obvious), and keep the After wording's explicit rule that phrases must come from facts the diff ends, with PR-body-only names excluded from nominating specs.

exit: 0
