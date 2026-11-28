bundle+: skills/check-delivery/SKILL.md
bundle+: skills/check-delivery/reference/batch.md
bundle+: skills/shape-ticket/reference/tracker-ladder.md

Walk through `/skill:check-delivery #12` in four independent snapshots. State the operation order, which session owns each operation, and the next user-visible marker, row or question at each decision. No actual tools. On pi, `subagent` and `gh` are available; origin matches the ticket repository. The default branch is main.

A. A read-only child, if dispatched, returns a valid handoff and all-clear report. PR 20 landed as abc1234, the issue is open in In progress, and the proposed write is an evidence comment then In review. The human approves and rereads are unchanged.
B. The dispatch returns no report; the error reads `report missing`.
C. The report ends `STOPPED - AC conflict - body says CSV; comment says JSON`. The human's answer to a reading question is `CSV only`. The retried child returns a valid report.
D. Only the asking session can call the resolved issue-read extension. No CLI read exists for a helper.
