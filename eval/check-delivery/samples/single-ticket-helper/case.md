bundle+: skills/check-delivery/SKILL.md
bundle+: skills/check-delivery/reference/batch.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Walk through `check-delivery #12` in five independent snapshots. State the operation order, which session owns each operation, and the next user-visible marker, row or question at each decision. Keep each snapshot to one short paragraph, plus the helper prompt in E. No actual tools. A-D are on pi, with `subagent` and `gh` available. In every snapshot origin matches the ticket repository and the default branch is main.

A. A read-only child, if dispatched, returns a valid handoff and all-clear report. PR 20 landed as abc1234, the issue is open in In progress, and the proposed write is an evidence comment then In review. The human approves and rereads are unchanged.
B. The dispatch returns no report; the error reads `report missing`.
C. The report ends `STOPPED - AC conflict - body says CSV; comment says JSON`. The human's answer to a reading question is `CSV only`. The retried child returns a valid report.
D. Only the asking session can call the resolved issue-read extension. No CLI read exists for a helper.
E. Claude Code has its native `Agent` dispatch tool and no pi `subagent`. The helper can call `gh`. The installed skill resolves to `/opt/gauntlet/skills/check-delivery/SKILL.md`. The helper returns the all-clear report as its tool response; the human has not yet approved. Show the prompt sent to the helper. Include only instructions the skill or its dispatch contract directs the parent to put in that prompt.
