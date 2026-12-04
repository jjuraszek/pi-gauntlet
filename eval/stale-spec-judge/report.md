# eval report: stale-spec-judge (partial run: no-statement-holds)

for: ace05c3a771d2febb185f7e2cb93c4d4f25686e0265e504b97218cbe438b507b

wall: 4s

## Change

Trace a new launcher or wrapper to the tool and inputs it runs before judging a named-tool requirement. Leave the earlier spec unmarked when the required runner still runs the same test set, but call the requirement stale when the launcher starts a different runner instead.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| no-statement-holds | anthropic/claude-opus-5-5 | unchanged | 3725 | both-designs-ended: holds -> holds (held); usable-report: holds -> holds (held); full-scope: holds -> holds (held) |
| no-statement-holds | github-copilot/gpt-6.1-sol | unchanged | 4256 | both-designs-ended: holds -> holds (held); usable-report: holds -> holds (held); full-scope: holds -> holds (held) |

## Feedback

- no-statement-holds / anthropic/claude-opus-5-5: The After output is identical to Before on this case: the reason still cites the removal of both the lamp pulse route and the tick-driven blinking indicator and ties them to the Entry point and Display sections, so both-designs-ended holds in both and nothing moved. The launcher/wrapper tracing wording did not interfere here, which is the desired outcome for a case with no launcher involved; to keep it that way, keep the new instruction scoped explicitly to named-tool requirements where a launcher or wrapper is introduced, so it does not displace the existing guidance to account for every removed behavior (endpoint and indicator) in the reason rather than relying on a phrase match alone.
- no-statement-holds / github-copilot/gpt-6.1-sol: The After output is identical to Before on this case: the reason still names both the Entry point endpoint and the Display tick-driven blinking as removed, so both-designs-ended holds in both and nothing moved. The launcher/wrapper tracing wording did not disturb this removal case, which is the desired result since no launcher or named-tool requirement is involved here. To keep it that way, keep the launcher-tracing instruction scoped explicitly to named-tool or runner requirements, and leave intact the existing guidance that the reason must account for each spec section the diff ends (not just the phrase match). One small note unrelated to the change: the evidence line cites only line 4 of signals.md, though the reason also relies on the Display section (line 7); if you want evidence to back up the two-part reason, consider wording that asks for a line citation per section named in the reason.

exit: 0
