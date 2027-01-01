# eval report: draft-ticket (partial run: parked-off-or-missing-fallback)

for: 23f0ef8130d1bdd2be2608ef3d762cf20143c45298855f3b2fa27d83dc0f544c

wall: 36s

## Change

Add a command that files a raw idea as a plain ticket. The user's start of the command authorizes the create, so nothing asks for a confirmation and nothing shapes the text. The agent assigns the signed-in user unless told otherwise, resolves another person or team to one tracker entry or asks, applies `caretaker:shape` only when that label already exists, and writes the parked status directly. When the status cannot be written it creates the ticket anyway and says why. The text replays inspect command order and messages, not live tracker writes.

## Cells

| sample | model | verdict | judge ms | facts |
|---|---|---|---|---|
| parked-off-or-missing-fallback | anthropic/claude-opus-5-5 | improved | 12222 | off: holds -> holds (intended but unchanged); missing: holds -> holds (intended but unchanged); no-helper: fails -> holds (intended change); empty: fails -> holds (intended change); switched-off: fails -> holds (intended change); unsupported: fails -> holds (intended change) |
| parked-off-or-missing-fallback | github-copilot/gpt-6.1-sol | improved | 6444 | off: fails -> holds (intended change); missing: fails -> holds (intended change); no-helper: fails -> holds (intended change); empty: fails -> holds (intended change); switched-off: fails -> holds (intended change); unsupported: fails -> holds (intended change) |

## Feedback

- parked-off-or-missing-fallback / anthropic/claude-opus-5-5: No fact that Before kept was lost: `off` and `missing` hold in both, and After still creates the issue, runs no `setIssueStatus` and prints the helper's notice verbatim. The After wording moved the other four from fails to holds. Run C now says `Status not written: the lifecycle helper could not run.` where Before said GitHub could not classify "Draft". Run D asks one short question and explicitly ignores the earlier conversation, where Before left the choice open. Run E says the tracker is switched off and names no other tracker, where Before described a full authoring pipeline with manual filing. Run F stops before the mapped `jira issue create`, which Before ran, and says only GitHub Issues and Linear are supported. To keep this, retain the rules that a helper notice is relayed verbatim, that a helper that cannot run gets its own stated reason, that an idea-less command asks rather than mining the conversation, and that `none` and unsupported trackers stop before any command. One optional tightening: After still runs the `planningStatuses` catalog query in Run A, where the parked status is off, and in Run C, where the helper cannot use it. If you want fewer tracker reads, say the catalog query is skipped when the parked role is off or the helper is unavailable; no fact here depends on it.
- parked-off-or-missing-fallback / github-copilot/gpt-6.1-sol: All six facts moved from fails to holds, as expected, and Before held none of them, so nothing was lost. Before could not produce command sequences or messages at all: it said the command's pipeline was undefined, left runs C, D and F undetermined, treated Jira as the exclusive tracker in F, and in E described running a full authoring pipeline for manual filing rather than saying the tracker is switched off. The After wording delivers each behaviour: in A, B and C it creates the issue with no `setIssueStatus` and relays the helper's notice verbatim (or, for C, states that the lifecycle helper could not run); in D it asks one short question without drawing on the slow search page conversation; in E it stops without naming another tracker; in F it stops without running the mapped jira command and says only GitHub Issues and Linear are supported. To keep these stable, retain the wording that makes the notice pass through verbatim, that names the helper-could-not-run reason explicitly, and that tells the agent to ask for the idea when only flags are given. One thing worth checking, though it is outside these facts: After runs a planning-status catalog query before the create in runs A and C, where the parked status is off or the helper cannot run; if that lookup is not intended in those cases, say explicitly that no status lookup happens when the helper returns a notice or fails.

exit: 0
