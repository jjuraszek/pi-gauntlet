# eval report: stale-spec-judge (partial run: pr-marked-partial)

for: 5cb0d036ac66d005563292719b370a4587c158ad00bb4f768b8ae2b82da4813a

wall: 16s

## Change

Select search phrases from facts the diff ends. The PR body can explain why a class was replaced, but a rollout name found only in that body does not nominate specs. Judge the same class substitution as a rename when the stated design survives and as a replacement when the body retires the design. With no contract, use the diff alone. The paired PR-body replays and contract-none check verdicts and locators, not just the presence of the instructions.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| pr-marked-partial | anthropic/claude-opus-5-5 | unchanged | 3504 | uncovered-section: holds -> holds (held); covered-sections: holds -> holds (held); uncovered-locator: holds -> holds (held) |
| pr-marked-partial | github-copilot/gpt-6.1-sol | unchanged | 3475 | uncovered-section: holds -> holds (held); covered-sections: holds -> holds (held); uncovered-locator: holds -> holds (held) |

## Feedback

- pr-marked-partial / anthropic/claude-opus-5-5: No facts were listed for this case, so there is nothing to report as moved or kept. Before and After are equivalent in substance here: both use only the diff-derived phrases `amber lamp` and `brass bell`, judge doc/specs/indoor.md as stale for Alarm (only Lamp is marked), judge doc/specs/outdoor.md as already marked for both Lamp and Alarm, and cite the same evidence. The After wording did not change verdicts, scopes, or locators in this contract-none case, which matches the Change's intent of using the diff alone; the only difference is a slightly condensed reason text that drops the explicit mention of wall mounting still holding for indoor.md. If that note matters to you, keep it in the reason.
- pr-marked-partial / github-copilot/gpt-6.1-sol: No facts were listed for this case, so there is nothing to report as moved or kept. Before and After are substantively identical here: same phrases (`amber lamp`, `brass bell`), same two candidates, same verdicts (indoor.md stale for Alarm, outdoor.md already marked), same evidence locator (line 9; src/signal.js). The After wording changed only the phrasing of the reason cells. With no contract and no PR body in this case, the diff-only phrase selection behaved the same in both outputs, so the Change neither helped nor harmed this case; to confirm the expected moves (rename-still-true and diff-only-phrases), facts need to be supplied for the cases that include a PR body.

exit: 0
