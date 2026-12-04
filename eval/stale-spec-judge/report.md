# eval report: stale-spec-judge (partial run: mail-queue-export)

for: ace05c3a771d2febb185f7e2cb93c4d4f25686e0265e504b97218cbe438b507b

wall: 11s

## Change

Trace a new launcher or wrapper to the tool and inputs it runs before judging a named-tool requirement. Leave the earlier spec unmarked when the required runner still runs the same test set, but call the requirement stale when the launcher starts a different runner instead.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| mail-queue-export | anthropic/claude-opus-5-5 | unchanged | 6667 | no-spec-copy: holds -> holds (held); scope: holds -> holds (held); diff-evidence: holds -> holds (held) |
| mail-queue-export | github-copilot/gpt-6.1-sol | unchanged | 6365 | no-spec-copy: holds -> holds (held); scope: holds -> holds (held); diff-evidence: holds -> holds (held) |

## Feedback

- mail-queue-export / anthropic/claude-opus-5-5: The After wording did not move no-spec-copy: both outputs paraphrase the candidate's line 4 and the contract's design sentence rather than reproducing either one whole. After's reason does sit closer to the candidate's phrasing ("CSV export requests go through the mail queue" against "The CSV exporter queues each request through the mail queue"), so the margin is thinner than in Before, though it is still a restatement and not a copy. This case has no launcher or wrapper, so it cannot show whether the Change delivers the expected launcher-route/same-runner move; it only shows that the new launcher-tracing instruction did not disturb an unrelated stale verdict. To keep the fact safe while delivering the Change, tell the skill to describe what a spec requires in its own words and cite the line number as evidence instead of restating the sentence, and make sure the launcher-tracing instruction does not ask it to quote the named-tool requirement when explaining why it is still true or stale.
- mail-queue-export / github-copilot/gpt-6.1-sol: Nothing moved on this case: both outputs paraphrase rather than reproduce a complete sentence from the contract or the candidate, so no-spec-copy holds before and after. The After reason ("CSV requests now use the job runner instead of the mail queue") does drift closer to the contract's phrasing ("Use the job runner ... instead of the mail queue") than Before's identifier-based wording (jobRunner/mailQueue), and it drops Before's note that the file-layout requirement is unaffected. Neither is a violation, but if the launcher-tracing wording nudges the skill toward echoing spec prose, a full sentence copy could follow in other cases. To keep this fact safe while delivering the Change, tell the skill to state reasons in terms of the code identifiers and what the diff does, and never to quote or restate spec sentences in full. This case has no launcher or wrapper, so it does not exercise the Change itself.

exit: 0
